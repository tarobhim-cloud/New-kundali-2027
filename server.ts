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

// Convert a validated mobile number into E.164 format for Supabase Auth `auth.users.phone`
function toE164Phone(normalized: string): string {
  if (normalized.startsWith('+')) return normalized;
  if (normalized.length === 10 && /^[6-9]/.test(normalized)) {
    return `+91${normalized}`;
  }
  return `+${normalized}`;
}

function extractMobileFromUser(
  meta: Record<string, unknown>,
  authPhone?: string
): string {
  const candidates = [meta.mobile_number, meta.phone, meta.phone_number, meta.mobile, authPhone];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim();
  }
  return '';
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
      phone?: string;
      email_confirmed_at?: string | null;
      confirmed_at?: string | null;
      user_metadata?: Record<string, unknown>;
    };
    if (!data.id || !data.email) return null;
    if (!data.email_confirmed_at && !data.confirmed_at) return null;
    const meta = data.user_metadata ?? {};
    return {
      id: data.id,
      email: data.email,
      fullName: typeof meta.full_name === 'string' ? meta.full_name : typeof meta.name === 'string' ? meta.name : '',
      mobileNumber: extractMobileFromUser(meta, data.phone),
    };
  } catch {
    return null;
  }
}

// Cache PostgREST OpenAPI table property definitions briefly to match real column names exactly
const tableSchemaCache = new Map<string, { props: Record<string, { type?: string; format?: string }>; expiresAt: number }>();

async function fetchTableProperties(
  cfg: { url: string; secretKey: string },
  tableName: string
): Promise<Record<string, { type?: string; format?: string }> | null> {
  const cached = tableSchemaCache.get(tableName);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.props;
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/`, {
      method: 'GET',
      headers: {
        apikey: cfg.secretKey,
        Accept: 'application/openapi+json',
        ...(!cfg.secretKey.startsWith('sb_secret_') && !cfg.secretKey.startsWith('sb_publishable_')
          ? { Authorization: `Bearer ${cfg.secretKey}` }
          : {}),
      },
    });
    if (!res.ok) return null;
    const spec = (await res.json()) as {
      definitions?: Record<string, { properties?: Record<string, { type?: string; format?: string }> }>;
    };
    const def = spec.definitions?.[tableName];
    if (!def?.properties) return null;
    tableSchemaCache.set(tableName, { props: def.properties, expiresAt: Date.now() + 5 * 60 * 1000 });
    return def.properties;
  } catch {
    return null;
  }
}

function buildRowFromSchema(
  props: Record<string, { type?: string; format?: string }>,
  user: VerifiedUser
): Record<string, string> | null {
  const row: Record<string, string> = {};
  const keys = Object.keys(props);
  const findKeys = (aliases: string[]) =>
    keys.filter((k) => aliases.includes(k.toLowerCase()));

  const idKeys = findKeys(['id', 'user_id', 'userid', 'uid']);
  for (const k of idKeys) {
    const propType = props[k]?.type;
    // Only set id if the column accepts strings/UUIDs (skip integer/serial auto-increment ids)
    if (propType === 'string') {
      row[k] = user.id;
    }
  }

  for (const k of findKeys(['email', 'email_id', 'emailid', 'user_email', 'useremail'])) {
    row[k] = user.email;
  }
  for (const k of findKeys(['full_name', 'fullname', 'name', 'user_name', 'username', 'display_name', 'displayname'])) {
    row[k] = user.fullName;
  }
  for (const k of findKeys([
    'mobile_number',
    'mobilenumber',
    'mobile',
    'mobile_no',
    'mobileno',
    'phone',
    'phone_number',
    'phonenumber',
    'phone_no',
    'phoneno',
    'contact',
    'contact_number',
    'contactnumber',
    'whatsapp',
    'whatsapp_number',
    'whatsappnumber',
  ])) {
    row[k] = user.mobileNumber;
  }

  return Object.keys(row).length > 0 ? row : null;
}

// Safely save non-secret registration fields to the configured Supabase User/users table
async function insertIntoUserTable(
  cfg: { url: string; secretKey: string; userTable: string },
  user: VerifiedUser,
  overrideTable?: string
): Promise<{ saved: boolean; mobileSaved: boolean }> {
  const targetTable = overrideTable || cfg.userTable;
  const endpoint = `${cfg.url}/rest/v1/${encodeURIComponent(targetTable)}`;
  const mobileAliasSet = new Set([
    'mobile_number',
    'mobilenumber',
    'mobile',
    'mobile_no',
    'mobileno',
    'phone',
    'phone_number',
    'phonenumber',
    'phone_no',
    'phoneno',
    'contact',
    'contact_number',
    'contactnumber',
    'whatsapp',
    'whatsapp_number',
    'whatsappnumber',
  ]);

  // Never store plaintext passwords in public profile tables.
  // Prefer exact column discovery via OpenAPI spec so mobile_number/phone/mobile/etc. always match.
  const candidates: Array<Record<string, string>> = [];
  const schemaProps = await fetchTableProperties(cfg, targetTable);
  if (schemaProps) {
    const schemaRow = buildRowFromSchema(schemaProps, user);
    if (schemaRow) candidates.push(schemaRow);
  }

  // Fallback standard column-name layouts when OpenAPI spec is unavailable
  candidates.push(
    { id: user.id, email: user.email, full_name: user.fullName, mobile_number: user.mobileNumber },
    { id: user.id, email: user.email, full_name: user.fullName, phone: user.mobileNumber },
    { id: user.id, email: user.email, full_name: user.fullName, phone_number: user.mobileNumber },
    { id: user.id, email: user.email, fullName: user.fullName, mobileNumber: user.mobileNumber },
    { id: user.id, email: user.email, name: user.fullName, mobile_number: user.mobileNumber },
    { id: user.id, email: user.email, name: user.fullName, mobileNumber: user.mobileNumber },
    { id: user.id, email: user.email, name: user.fullName, phone_number: user.mobileNumber },
    { id: user.id, email: user.email, name: user.fullName, phone: user.mobileNumber },
    { id: user.id, email: user.email, name: user.fullName, mobile: user.mobileNumber },
    { id: user.id, email: user.email, name: user.fullName, mobile_no: user.mobileNumber },
    { email: user.email, full_name: user.fullName, mobile_number: user.mobileNumber },
    { email: user.email, fullName: user.fullName, mobileNumber: user.mobileNumber },
    { email: user.email, name: user.fullName, mobile_number: user.mobileNumber },
    { email: user.email, name: user.fullName, mobile: user.mobileNumber },
    { email: user.email, name: user.fullName, mobile_no: user.mobileNumber },
    { email: user.email, name: user.fullName, phone_number: user.mobileNumber },
    { email: user.email, name: user.fullName, phone: user.mobileNumber },
    { email: user.email, full_name: user.fullName, mobile: user.mobileNumber },
    { email: user.email, full_name: user.fullName, phone: user.mobileNumber }
  );

  for (const row of candidates) {
    const hasMobileKey = Object.keys(row).some((k) => mobileAliasSet.has(k.toLowerCase()));
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey, {
          Prefer: 'return=minimal,resolution=merge-duplicates',
        }),
        body: JSON.stringify(row),
      });
      if (res.ok) {
        if (!hasMobileKey) {
          console.warn(`[Auth] Table "${targetTable}" row saved, but no mobile/phone column was found.`);
        }
        return { saved: true, mobileSaved: hasMobileKey };
      }
      if (res.status === 409) {
        // Row already exists: PATCH existing record by email so mobile & name are updated
        const emailKey = Object.keys(row).find((k) => k.toLowerCase().includes('email')) || 'email';
        const patchPayload = { ...row };
        delete patchPayload.id;
        delete patchPayload[emailKey];
        const patchRes = await fetch(
          `${endpoint}?${encodeURIComponent(emailKey)}=eq.${encodeURIComponent(user.email)}`,
          {
            method: 'PATCH',
            headers: supabaseHeaders(cfg.secretKey, { Prefer: 'return=minimal' }),
            body: JSON.stringify(patchPayload),
          }
        ).catch(() => null);
        return { saved: Boolean(patchRes?.ok ?? true), mobileSaved: Boolean(patchRes?.ok && hasMobileKey) };
      }
      const errBody = (await res.json().catch(() => ({}))) as { code?: string };
      // If table "User" doesn't exist, retry with lowercase plural "users" once
      if ((res.status === 404 || errBody.code === 'PGRST205' || errBody.code === '42P01') && !overrideTable) {
        if (targetTable !== 'users') {
          return insertIntoUserTable(cfg, user, 'users');
        }
      }
      // Continue trying next candidate only on missing-column schema mismatch
      if (errBody.code !== 'PGRST204' && errBody.code !== '42703') {
        console.warn(`[Auth] Table "${targetTable}" insert returned HTTP ${res.status}${errBody.code ? ` (${errBody.code})` : ''}.`);
        return { saved: false, mobileSaved: false };
      }
    } catch {
      return { saved: false, mobileSaved: false };
    }
  }
  console.warn(`[Auth] Could not match column names in table "${targetTable}" to save registration row.`);
  return { saved: false, mobileSaved: false };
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
      const e164Phone = toE164Phone(mobileNumber);
      const userMetadata = {
        full_name: fullName,
        name: fullName,
        mobile_number: e164Phone,
        phone: e164Phone,
        phone_number: e164Phone,
        mobile: e164Phone,
      };

      // 1. Create account in Supabase Auth with `phone` & `phone_confirm: true` so `auth.users.phone` is populated
      let createRes = await fetch(`${cfg.url}/auth/v1/admin/users`, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey),
        body: JSON.stringify({
          email,
          password,
          phone: e164Phone,
          email_confirm: true,
          phone_confirm: true,
          user_metadata: userMetadata,
        }),
      });

      let createData = (await createRes.json().catch(() => ({}))) as {
        id?: string;
        email?: string;
        phone?: string;
        msg?: string;
        message?: string;
        error_code?: string;
      };

      // If auth.users.phone fails only because of duplicate phone or phone-provider constraint,
      // retry without top-level `phone` while still keeping phone inside user_metadata & profile tables.
      if (!createRes.ok || !createData.id) {
        const errText = `${createData.msg ?? ''} ${createData.message ?? ''} ${createData.error_code ?? ''}`.toLowerCase();
        const isPhoneOnlyIssue =
          errText.includes('phone') &&
          !errText.includes('email_exists') &&
          !errText.includes('email already');

        if (isPhoneOnlyIssue) {
          console.warn(`[Auth] auth.users.phone rejected (${createData.error_code ?? createRes.status}); retrying with metadata phone.`);
          createRes = await fetch(`${cfg.url}/auth/v1/admin/users`, {
            method: 'POST',
            headers: supabaseHeaders(cfg.secretKey),
            body: JSON.stringify({
              email,
              password,
              email_confirm: true,
              user_metadata: userMetadata,
            }),
          });
          createData = (await createRes.json().catch(() => ({}))) as typeof createData;
        }
      }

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
        mobileNumber: e164Phone,
      };

      // 2. Save user profile row into public."User" (or fallback public.users) table (no plaintext password)
      const tableResult = await insertIntoUserTable(cfg, verifiedUser);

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

      if (tokenRes && !tokenRes.ok) {
        console.warn(`[Auth] Post-register token request returned HTTP ${tokenRes.status}.`);
      }

      res.status(201).json({
        ok: true,
        savedToUserTable: tableResult.saved,
        mobileSaved: tableResult.mobileSaved,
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
        const errData = (await tokenRes.json().catch(() => ({}))) as {
          error_code?: string;
          msg?: string;
          error_description?: string;
        };
        const errText = `${errData.error_code ?? ''} ${errData.msg ?? ''} ${errData.error_description ?? ''}`.toLowerCase();
        if (errText.includes('email not confirmed') || errText.includes('email_not_confirmed')) {
          res.status(401).json({ error: 'email_not_confirmed' });
          return;
        }
        if (tokenRes.status >= 500 || errText.includes('invalid api key') || errText.includes('no api key')) {
          console.warn(`[Auth] Supabase login returned HTTP ${tokenRes.status}${errData.error_code ? ` (${errData.error_code})` : ''}.`);
          res.status(502).json({ error: 'service_unavailable' });
          return;
        }
        res.status(401).json({ error: 'invalid_credentials' });
        return;
      }

      const tokenData = (await tokenRes.json().catch(() => ({}))) as {
        access_token?: string;
        user?: {
          id?: string;
          email?: string;
          phone?: string;
          email_confirmed_at?: string | null;
          confirmed_at?: string | null;
          user_metadata?: Record<string, unknown>;
        };
      };

      if (!tokenData.access_token || !tokenData.user?.id || !tokenData.user?.email) {
        res.status(401).json({ error: 'invalid_credentials' });
        return;
      }

      // Enforce verified email before granting a login session
      if (!tokenData.user.email_confirmed_at && !tokenData.user.confirmed_at) {
        await fetch(`${cfg.url}/auth/v1/logout`, {
          method: 'POST',
          headers: {
            apikey: cfg.secretKey,
            Authorization: `Bearer ${tokenData.access_token}`,
          },
        }).catch(() => undefined);
        res.status(403).json({ error: 'email_not_confirmed' });
        return;
      }

      const meta = tokenData.user.user_metadata ?? {};
      res.status(200).json({
        ok: true,
        accessToken: tokenData.access_token,
        user: {
          id: tokenData.user.id,
          email: tokenData.user.email,
          fullName: typeof meta.full_name === 'string' ? meta.full_name : typeof meta.name === 'string' ? meta.name : '',
          mobileNumber: extractMobileFromUser(meta, tokenData.user.phone),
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
        console.warn(`[Profiles] Load returned HTTP ${dbRes.status}.`);
        res.status(200).json({ profiles: [] });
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
      res.status(200).json({ profiles: [] });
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

    const record = {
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
    };

    try {
      // 1. Standard PostgREST upsert on composite primary key (user_id, id)
      let dbRes = await fetch(`${cfg.url}/rest/v1/kundli_profiles?on_conflict=user_id,id`, {
        method: 'POST',
        headers: supabaseHeaders(cfg.secretKey, {
          Prefer: 'return=minimal,resolution=merge-duplicates',
        }),
        body: JSON.stringify(record),
      });

      if (dbRes.ok) {
        res.status(200).json({ ok: true });
        return;
      }

      // 2. If table lacks composite conflict constraint, try plain insert then PATCH on 409
      const errBody = (await dbRes.json().catch(() => ({}))) as { code?: string };
      if (dbRes.status === 400 && (errBody.code === '42P10' || errBody.code === 'PGRST100')) {
        dbRes = await fetch(`${cfg.url}/rest/v1/kundli_profiles`, {
          method: 'POST',
          headers: supabaseHeaders(cfg.secretKey, {
            Prefer: 'return=minimal,resolution=merge-duplicates',
          }),
          body: JSON.stringify(record),
        });
        if (dbRes.ok) {
          res.status(200).json({ ok: true });
          return;
        }
      }

      if (dbRes.status === 409) {
        const q = new URLSearchParams({
          user_id: `eq.${user.id}`,
          id: `eq.${id}`,
        });
        const patchFields = { ...record };
        const patchRes = await fetch(`${cfg.url}/rest/v1/kundli_profiles?${q.toString()}`, {
          method: 'PATCH',
          headers: supabaseHeaders(cfg.secretKey, { Prefer: 'return=minimal' }),
          body: JSON.stringify({
            name: patchFields.name,
            gender: patchFields.gender,
            birth_date: patchFields.birth_date,
            birth_time: patchFields.birth_time,
            city: patchFields.city,
            lat: patchFields.lat,
            lon: patchFields.lon,
            tz_offset: patchFields.tz_offset,
            updated_at: patchFields.updated_at,
          }),
        });
        if (patchRes.ok) {
          res.status(200).json({ ok: true });
          return;
        }
      }

      console.warn(`[Profiles] Save returned HTTP ${dbRes.status}${errBody.code ? ` (${errBody.code})` : ''}.`);
      res.status(200).json({ ok: false });
    } catch {
      console.warn('[Profiles] Save request failed due to network error.');
      res.status(200).json({ ok: false });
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
