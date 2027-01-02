import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PROD = NODE_ENV === 'production';

const DEFAULT_SUPABASE_URL = 'https://qufkoiiptzxhexqgslsi.supabase.co';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TABLE_NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}(:\d{2})?$/;

function getSupabaseConfig(): { url: string; secretKey: string; userTable: string } | null {
  const rawUrl = (process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
  const secretKey = (
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    ''
  );
  const rawTable = (process.env.SUPABASE_USER_TABLE?.trim() || 'User');
  const userTable = TABLE_NAME_RE.test(rawTable) ? rawTable : 'User';

  if (!secretKey || secretKey === 'YOUR_SUPABASE_SECRET_KEY') {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    return { url: parsed.origin, secretKey, userTable };
  } catch {
    return null;
  }
}

function supabaseHeaders(key: string, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: key,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Supabase sb_secret_ keys are opaque API keys (not JWTs) and must only be sent in `apikey`.
  // Legacy JWT service_role keys (eyJ...) still require Authorization: Bearer.
  if (!key.startsWith('sb_secret_') && !key.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

function normalizeMobile(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+')) {
    return '+' + cleaned.slice(1).replace(/\D/g, '');
  }
  return cleaned.replace(/\D/g, '');
}

// Simple in-memory rate limiter for auth endpoints
const authHits = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests = 25, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = authHits.get(key);
  if (!entry || now > entry.resetAt) {
    authHits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

interface VerifiedUser {
  id: string;
  email: string;
  fullName: string;
  mobileNumber: string;
}

async function verifyBearerUser(
  req: express.Request,
  cfg: { url: string; secretKey: string }
): Promise<VerifiedUser | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token || token.length > 4096) return null;

  try {
    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: cfg.secretKey,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      id?: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    };
    if (!data.id || !data.email) return null;
    const meta = data.user_metadata ?? {};
    return {
      id: data.id,
      email: data.email,
      fullName: typeof meta.full_name === 'string' ? meta.full_name : '',
      mobileNumber: typeof meta.mobile_number === 'string' ? meta.mobile_number : '',
    };
  } catch {
    return null;
  }
}

// Safely save non-secret registration fields to the configured Supabase User table
async function insertIntoUserTable(
  cfg: { url: string; secretKey: string; userTable: string },
  user: VerifiedUser
): Promise<boolean> {
  const endpoint = `${cfg.url}/rest/v1/${encodeURIComponent(cfg.userTable)}`;

  // Never store plaintext passwords in public profile tables.
  // Try standard column-name layouts to match existing table schema cleanly.
  const candidates: Array<Record<string, string>> = [
    { id: user.id, email: user.email, full_name: user.fullName, mobile_number: user.mobileNumber },
    { id: user.id, email: user.email, name: user.fullName, phone: user.mobileNumber },
    { id: user.id, email: user.email, name: user.fullName, mobile: user.mobileNumber },
    { email: user.email, full_name: user.fullName, mobile_number: user.mobileNumber },
    { email: user.email, name: user.fullName, mobile: user.mobileNumber },
    { email: user.email, name: user.fullName, phone: user.mobileNumber },
    { email: user.email, full_name: user.fullName, mobile: user.mobileNumber },
    { email: user.email, full_name: user.fullName, phone: user.mobileNumber },
  ];

  for (const row of candidates) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey, {
          Prefer: 'return=minimal,resolution=merge-duplicates',
        }),
        body: JSON.stringify(row),
      });
      if (res.ok || res.status === 409) {
        return true;
      }
      const errBody = (await res.json().catch(() => ({}))) as { code?: string };
      // Continue trying next candidate only on missing-column schema mismatch
      if (errBody.code !== 'PGRST204' && errBody.code !== '42703') {
        console.warn(`[Auth] User table insert returned HTTP ${res.status}${errBody.code ? ` (${errBody.code})` : ''}.`);
        return false;
      }
    } catch {
      return false;
    }
  }
  return false;
}

async function startServer(): Promise<void> {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '100kb' }));

  // Health check endpoint for hosting providers (Cloud Run, Render, Railway, etc.)
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      app: 'sampurna-varshphal-2027',
      env: NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  // Server-side user registration: creates Supabase Auth user + saves profile row to public."User"
  app.post('/api/register', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`reg:${ip}`, 20)) {
      res.status(429).json({ error: 'rate_limited' });
      return;
    }

    const cfg = getSupabaseConfig();
    if (!cfg) {
      res.status(503).json({ error: 'service_unavailable' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const rawMobile = typeof body.mobileNumber === 'string' ? body.mobileNumber : '';
    const mobileNumber = normalizeMobile(rawMobile);
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({ error: 'invalid_name' });
      return;
    }
    if (!/^\+?[0-9]{10,15}$/.test(mobileNumber)) {
      res.status(400).json({ error: 'invalid_mobile' });
      return;
    }
    if (!EMAIL_RE.test(email) || email.length > 160) {
      res.status(400).json({ error: 'invalid_email' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'invalid_password' });
      return;
    }

    try {
      // 1. Create account in Supabase Auth (handles secure password hashing internally)
      const createRes = await fetch(`${cfg.url}/auth/v1/admin/users`, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey),
        body: JSON.stringify({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            mobile_number: mobileNumber,
          },
        }),
      });

      const createData = (await createRes.json().catch(() => ({}))) as {
        id?: string;
        email?: string;
        msg?: string;
        message?: string;
        error_code?: string;
      };

      if (!createRes.ok || !createData.id) {
        const msg = `${createData.msg ?? ''} ${createData.message ?? ''} ${createData.error_code ?? ''}`.toLowerCase();
        if (createRes.status === 422 || msg.includes('already') || msg.includes('exists')) {
          res.status(409).json({ error: 'already_registered' });
          return;
        }
        console.warn(`[Auth] Supabase create user returned HTTP ${createRes.status}${createData.error_code ? ` (${createData.error_code})` : ''}.`);
        res.status(502).json({ error: 'registration_failed' });
        return;
      }

      const verifiedUser: VerifiedUser = {
        id: createData.id,
        email,
        fullName,
        mobileNumber,
      };

      // 2. Save user profile row into public."User" table (no plaintext password)
      const savedToTable = await insertIntoUserTable(cfg, verifiedUser);

      // Best-effort sync into public.user_profiles if present
      await fetch(`${cfg.url}/rest/v1/user_profiles`, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey, {
          Prefer: 'return=minimal,resolution=merge-duplicates',
        }),
        body: JSON.stringify({
          id: verifiedUser.id,
          email: verifiedUser.email,
          full_name: verifiedUser.fullName,
          mobile_number: verifiedUser.mobileNumber,
          updated_at: new Date().toISOString(),
        }),
      }).catch(() => undefined);

      // 3. Issue a verified session token via Supabase Auth password grant
      let accessToken: string | null = null;
      const tokenRes = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey),
        body: JSON.stringify({ email, password }),
      }).catch(() => null);

      if (tokenRes && tokenRes.ok) {
        const tokenData = (await tokenRes.json().catch(() => ({}))) as { access_token?: string };
        if (typeof tokenData.access_token === 'string') {
          accessToken = tokenData.access_token;
        }
      }

      res.status(201).json({
        ok: true,
        savedToUserTable: savedToTable,
        accessToken,
        user: verifiedUser,
      });
    } catch {
      res.status(502).json({ error: 'registration_failed' });
    }
  });

  // Server-side login proxy (keeps SUPABASE_SECRET_KEY exclusively on the server)
  app.post('/api/login', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`login:${ip}`, 30)) {
      res.status(429).json({ error: 'rate_limited' });
      return;
    }

    const cfg = getSupabaseConfig();
    if (!cfg) {
      res.status(503).json({ error: 'service_unavailable' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!EMAIL_RE.test(email) || password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'invalid_credentials' });
      return;
    }

    try {
      const tokenRes = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey),
        body: JSON.stringify({ email, password }),
      });

      if (!tokenRes.ok) {
        res.status(401).json({ error: 'invalid_credentials' });
        return;
      }

      const tokenData = (await tokenRes.json().catch(() => ({}))) as {
        access_token?: string;
        user?: { id?: string; email?: string; user_metadata?: Record<string, unknown> };
      };

      if (!tokenData.access_token || !tokenData.user?.id || !tokenData.user?.email) {
        res.status(401).json({ error: 'invalid_credentials' });
        return;
      }

      const meta = tokenData.user.user_metadata ?? {};
      res.status(200).json({
        ok: true,
        accessToken: tokenData.access_token,
        user: {
          id: tokenData.user.id,
          email: tokenData.user.email,
          fullName: typeof meta.full_name === 'string' ? meta.full_name : '',
          mobileNumber: typeof meta.mobile_number === 'string' ? meta.mobile_number : '',
        },
      });
    } catch {
      res.status(502).json({ error: 'login_failed' });
    }
  });

  app.post('/api/logout', async (req, res) => {
    const cfg = getSupabaseConfig();
    const header = req.headers.authorization;
    if (cfg && header && header.startsWith('Bearer ')) {
      const token = header.slice(7).trim();
      await fetch(`${cfg.url}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: cfg.secretKey,
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => undefined);
    }
    res.status(200).json({ ok: true });
  });

  // Protected Kundli client-record routes (strictly scoped to verified Bearer user)
  app.get('/api/profiles', async (req, res) => {
    const cfg = getSupabaseConfig();
    if (!cfg) {
      res.status(503).json({ error: 'service_unavailable' });
      return;
    }
    const user = await verifyBearerUser(req, cfg);
    if (!user) {
      res.status(401).json({ error: 'unauthorized' });
      return;
    }

    try {
      const q = new URLSearchParams({
        select: 'id,name,gender,birth_date,birth_time,city,lat,lon,tz_offset,updated_at',
        user_id: `eq.${user.id}`,
        order: 'updated_at.desc',
        limit: '50',
      });
      const dbRes = await fetch(`${cfg.url}/rest/v1/kundli_profiles?${q.toString()}`, {
        method: 'GET',
        headers: supabaseHeaders(cfg.secretKey),
      });
      if (!dbRes.ok) {
        res.status(200).json({ profiles: [], savedError: true });
        return;
      }
      const rows = (await dbRes.json()) as Array<{
        id: string;
        name: string;
        gender: 'male' | 'female' | 'other';
        birth_date: string;
        birth_time: string;
        city: string;
        lat: number;
        lon: number;
        tz_offset: number;
      }>;
      res.status(200).json({
        profiles: rows.map((row) => ({
          id: row.id,
          name: row.name,
          gender: row.gender,
          date: row.birth_date,
          time: row.birth_time,
          city: row.city,
          lat: Number(row.lat),
          lon: Number(row.lon),
          tzOffset: Number(row.tz_offset),
        })),
      });
    } catch {
      res.status(200).json({ profiles: [], savedError: true });
    }
  });

  app.post('/api/profiles', async (req, res) => {
    const cfg = getSupabaseConfig();
    if (!cfg) {
      res.status(503).json({ error: 'service_unavailable' });
      return;
    }
    const user = await verifyBearerUser(req, cfg);
    if (!user) {
      res.status(401).json({ error: 'unauthorized' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const id = typeof body.id === 'string' ? body.id.trim().slice(0, 100) : '';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const gender = body.gender === 'female' || body.gender === 'other' ? body.gender : 'male';
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const time = typeof body.time === 'string' ? body.time.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim().slice(0, 200) : '';
    const lat = Number(body.lat);
    const lon = Number(body.lon);
    const tzOffset = Number(body.tzOffset);

    if (
      !id ||
      !name ||
      !city ||
      !DATE_RE.test(date) ||
      !TIME_RE.test(time) ||
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lon) ||
      lon < -180 ||
      lon > 180 ||
      !Number.isFinite(tzOffset) ||
      tzOffset < -14 ||
      tzOffset > 14
    ) {
      res.status(400).json({ error: 'invalid_input' });
      return;
    }

    try {
      const dbRes = await fetch(`${cfg.url}/rest/v1/kundli_profiles`, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey, {
          Prefer: 'return=minimal,resolution=merge-duplicates',
        }),
        body: JSON.stringify({
          id,
          user_id: user.id,
          name,
          gender,
          birth_date: date,
          birth_time: time,
          city,
          lat,
          lon,
          tz_offset: tzOffset,
          updated_at: new Date().toISOString(),
        }),
      });
      res.status(dbRes.ok ? 200 : 502).json({ ok: dbRes.ok });
    } catch {
      res.status(502).json({ ok: false });
    }
  });

  app.delete('/api/profiles/:id', async (req, res) => {
    const cfg = getSupabaseConfig();
    if (!cfg) {
      res.status(503).json({ error: 'service_unavailable' });
      return;
    }
    const user = await verifyBearerUser(req, cfg);
    if (!user) {
      res.status(401).json({ error: 'unauthorized' });
      return;
    }

    const safeId = (req.params.id ?? '').trim().slice(0, 100);
    if (!safeId) {
      res.status(400).json({ error: 'invalid_id' });
      return;
    }

    try {
      const q = new URLSearchParams({
        user_id: `eq.${user.id}`,
        id: `eq.${safeId}`,
      });
      const dbRes = await fetch(`${cfg.url}/rest/v1/kundli_profiles?${q.toString()}`, {
        method: 'DELETE',
        headers: supabaseHeaders(cfg.secretKey),
      });
      res.status(dbRes.ok ? 200 : 502).json({ ok: dbRes.ok });
    } catch {
      res.status(502).json({ ok: false });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');

  if (!IS_PROD) {
    // Development mode: mount Vite dev server as Express middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (!fs.existsSync(distIndex)) {
      throw new Error(
        `Production build not found at ${distIndex}. Run "npm run build" before starting the server.`
      );
    }

    // Serve static assets from dist/ (including hashed JS/CSS and india-cities.json)
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );

    // Handle missing API routes explicitly before SPA fallback
    app.use('/api', (_req, res) => {
      res.status(404).json({ error: 'Not found' });
    });

    // SPA fallback: return index.html for all client-side GET routes
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(distIndex);
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(
      `[Sampurna Varshphal 2027] Server running in ${NODE_ENV} mode at http://${HOST}:${PORT}`
    );
    if (!getSupabaseConfig()) {
      console.warn(
        '[Auth] SUPABASE_SECRET_KEY is not set in environment; /api/register and /api/login will return 503 until configured in Settings -> Secrets.'
      );
    }
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
