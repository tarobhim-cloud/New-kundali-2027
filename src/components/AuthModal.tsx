import { useState, useEffect, type FormEvent } from 'react';
import { X, Mail, Lock, Eye, EyeOff, Loader2, CheckCircle2, AlertCircle, User, Phone } from 'lucide-react';
import { type Lang } from '../lib/astroData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { isValidMobile, normalizeMobile, syncUserProfile } from '../lib/supabaseDb';

export type AuthMode = 'login' | 'signup' | 'forgot' | 'recovery';

export interface AuthSessionPayload {
  user: {
    id: string;
    email: string;
    fullName: string;
    mobileNumber: string;
  };
  accessToken: string | null;
  source: 'server' | 'client';
}

interface AuthModalProps {
  open: boolean;
  initialMode?: AuthMode;
  lang: Lang;
  onClose: () => void;
  onAuthSuccess?: (session: AuthSessionPayload) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapAuthError(message: string, lang: Lang): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials') || m.includes('invalid_credentials')) {
    return lang === 'hi'
      ? 'ईमेल या पासवर्ड गलत है। कृपया दोबारा जाँचें।'
      : 'Incorrect email or password. Please try again.';
  }
  if (m.includes('email not confirmed') || m.includes('email_not_confirmed')) {
    return lang === 'hi'
      ? 'आपका ईमेल अभी वेरिफाई नहीं हुआ है। कृपया अपने ईमेल इनबॉक्स में भेजे गए लिंक से वेरिफिकेशन पूरा करें, फिर लॉग इन करें।'
      : 'Your email is not verified yet. Please complete email verification using the link sent to your inbox, then sign in.';
  }
  if (m.includes('already registered') || m.includes('already_registered')) {
    return lang === 'hi'
      ? 'यह ईमेल पहले से पंजीकृत है। कृपया लॉग इन करें।'
      : 'This email is already registered. Please sign in instead.';
  }
  if (m.includes('rate limit') || m.includes('rate_limited') || m.includes('too many requests')) {
    return lang === 'hi'
      ? 'बहुत अधिक प्रयास हुए हैं। कृपया कुछ देर बाद फिर कोशिश करें।'
      : 'Too many attempts. Please wait a moment and try again.';
  }
  if (m.includes('invalid_mobile')) {
    return lang === 'hi'
      ? 'कृपया सही मोबाइल नंबर दर्ज करें (10–15 अंक)।'
      : 'Please enter a valid mobile number (10–15 digits).';
  }
  if (m.includes('invalid_name')) {
    return lang === 'hi'
      ? 'कृपया अपना पूरा नाम दर्ज करें।'
      : 'Please enter your full name.';
  }
  if (m.includes('service_unavailable')) {
    return lang === 'hi'
      ? 'लॉग इन सेवा अभी उपलब्ध नहीं है। कृपया कुछ देर बाद पुनः प्रयास करें।'
      : 'Sign-in service is temporarily unavailable. Please try again shortly.';
  }
  if (m.includes('password') && m.includes('6')) {
    return lang === 'hi'
      ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
      : 'Password must be at least 6 characters long.';
  }
  return lang === 'hi'
    ? 'प्रमाणीकरण पूरा नहीं हो सका। कृपया कुछ देर बाद पुनः प्रयास करें।'
    : 'Unable to complete authentication. Please try again.';
}

export function AuthModal({
  open,
  initialMode = 'login',
  lang,
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
      setNotice(null);
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const cleanMobile = normalizeMobile(mobileNumber);

    if (mode === 'signup') {
      if (cleanName.length < 2) {
        setError(t('Please enter your full name.', 'कृपया अपना पूरा नाम दर्ज करें।'));
        return;
      }
      if (!isValidMobile(cleanMobile)) {
        setError(
          t(
            'Please enter a valid mobile number (10–15 digits).',
            'कृपया सही मोबाइल नंबर दर्ज करें (10–15 अंक)।'
          )
        );
        return;
      }
    }

    if (mode !== 'recovery' && !EMAIL_RE.test(cleanEmail)) {
      setError(t('Please enter a valid email address.', 'कृपया सही ईमेल पता दर्ज करें।'));
      return;
    }

    if (mode !== 'forgot') {
      if (password.length < 6) {
        setError(
          t('Password must be at least 6 characters.', 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।')
        );
        return;
      }
      if ((mode === 'signup' || mode === 'recovery') && password !== confirmPassword) {
        setError(t('Passwords do not match.', 'दोनों पासवर्ड एक जैसे नहीं हैं।'));
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        // Primary path: server-side POST /api/register (saves to Supabase Auth + public."User" securely)
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: cleanName,
            mobileNumber: cleanMobile,
            email: cleanEmail,
            password,
          }),
        });

        const contentType = res.headers.get('content-type') || '';
        const isJson = contentType.includes('application/json');
        const payload = (isJson ? await res.json().catch(() => ({})) : {}) as {
          ok?: boolean;
          error?: string;
          accessToken?: string | null;
          user?: { id: string; email: string; fullName: string; mobileNumber: string };
        };

        if (res.ok && isJson && payload.ok && payload.user) {
          setPassword('');
          setConfirmPassword('');
          setFullName('');
          setMobileNumber('');
          setEmail(cleanEmail);
          setError(null);
          setMode('login');
          setNotice(
            t(
              'Account created successfully! Please verify your email if a confirmation link was sent, then sign in below.',
              'खाता सफलतापूर्वक बन गया है! कृपया अपने ईमेल इनबॉक्स में वेरिफिकेशन संदेश जाँचें और अब नीचे लॉग इन करें।'
            )
          );
          return;
        }

        // If backend route isn't available/configured (e.g., static hosting or missing env) and client key exists, fall back cleanly
        const shouldFallback = res.status === 503 || res.status === 404 || res.status === 405 || !isJson;
        if (shouldFallback && isSupabaseConfigured && supabase) {
          const e164 = cleanMobile.startsWith('+')
            ? cleanMobile
            : cleanMobile.length === 10 && /^[6-9]/.test(cleanMobile)
            ? `+91${cleanMobile}`
            : `+${cleanMobile}`;
          const { data, error: signUpErr } = await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: {
              emailRedirectTo: window.location.origin,
              data: {
                full_name: cleanName.slice(0, 100),
                name: cleanName.slice(0, 100),
                mobile_number: e164,
                phone: e164,
                phone_number: e164,
                mobile: e164,
              },
            },
          });
          if (signUpErr) {
            setError(mapAuthError(signUpErr.message, lang));
            return;
          }
          setPassword('');
          setConfirmPassword('');
          setFullName('');
          setMobileNumber('');
          setEmail(cleanEmail);
          if (data.session && data.user) {
            await syncUserProfile(data.user, {
              fullName: cleanName,
              mobileNumber: cleanMobile,
            });
            await supabase.auth.signOut().catch(() => undefined);
          }
          setError(null);
          setMode('login');
          setNotice(
            t(
              'Account created successfully! Please check your email inbox to verify your account, then sign in here.',
              'खाता सफलतापूर्वक बन गया है! कृपया अपने ईमेल इनबॉक्स में भेजे गए वेरिफिकेशन लिंक से पुष्टि करें, फिर यहाँ लॉग इन करें।'
            )
          );
          return;
        }

        setError(mapAuthError(payload.error || 'registration_failed', lang));
        return;
      }

      if (mode === 'login') {
        // Primary path: server-side POST /api/login (keeps secret keys strictly on the server)
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, password }),
        });

        const contentType = res.headers.get('content-type') || '';
        const isJson = contentType.includes('application/json');
        const payload = (isJson ? await res.json().catch(() => ({})) : {}) as {
          ok?: boolean;
          error?: string;
          accessToken?: string;
          user?: { id: string; email: string; fullName: string; mobileNumber: string };
        };

        if (res.ok && isJson && payload.ok && payload.user && payload.accessToken) {
          setPassword('');
          onAuthSuccess?.({
            user: payload.user,
            accessToken: payload.accessToken,
            source: 'server',
          });
          onClose();
          return;
        }

        const shouldFallback = res.status === 503 || res.status === 404 || res.status === 405 || !isJson;
        if (shouldFallback && isSupabaseConfigured && supabase) {
          const { data, error: signInErr } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });
          if (signInErr) {
            setError(mapAuthError(signInErr.message, lang));
            return;
          }
          const isEmailVerified = Boolean(
            data.user?.email_confirmed_at ||
              (data.user as { confirmed_at?: string | null } | null)?.confirmed_at
          );
          if (!data.user || !isEmailVerified) {
            await supabase.auth.signOut().catch(() => undefined);
            setPassword('');
            setError(mapAuthError('email_not_confirmed', lang));
            return;
          }
          setPassword('');
          if (data.user) {
            const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
            onAuthSuccess?.({
              user: {
                id: data.user.id,
                email: data.user.email ?? cleanEmail,
                fullName:
                  typeof meta.full_name === 'string'
                    ? meta.full_name
                    : typeof meta.name === 'string'
                    ? meta.name
                    : '',
                mobileNumber:
                  typeof meta.mobile_number === 'string'
                    ? meta.mobile_number
                    : typeof meta.phone === 'string'
                    ? meta.phone
                    : data.user.phone ?? '',
              },
              accessToken: data.session?.access_token ?? null,
              source: 'client',
            });
          }
          onClose();
          return;
        }

        setError(mapAuthError(payload.error || 'invalid_credentials', lang));
        return;
      }

      if (!isSupabaseConfigured || !supabase) {
        setError(
          t(
            'Password reset is temporarily unavailable. Please contact support.',
            'पासवर्ड रीसेट सेवा अभी उपलब्ध नहीं है। कृपया सहायता टीम से संपर्क करें।'
          )
        );
        return;
      }

      if (mode === 'forgot') {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: window.location.origin,
        });
        if (resetErr) {
          setError(mapAuthError(resetErr.message, lang));
          return;
        }
        setNotice(
          t(
            'If an account exists for that email, a password reset link has been sent.',
            'यदि इस ईमेल से खाता बना है, तो पासवर्ड रीसेट लिंक भेज दिया गया है।'
          )
        );
      } else if (mode === 'recovery') {
        const { error: updateErr } = await supabase.auth.updateUser({ password });
        if (updateErr) {
          setError(mapAuthError(updateErr.message, lang));
          return;
        }
        setPassword('');
        setConfirmPassword('');
        setNotice(
          t('Your password has been updated successfully.', 'आपका पासवर्ड सफलतापूर्वक बदल दिया गया है।')
        );
        setTimeout(() => onClose(), 900);
      }
    } catch {
      setError(
        t(
          'Network error. Please check your connection and try again.',
          'नेटवर्क त्रुटि। कृपया अपना कनेक्शन जाँचें और पुनः प्रयास करें।'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const title =
    mode === 'login'
      ? t('Sign In', 'लॉग इन करें')
      : mode === 'signup'
      ? t('Create Account', 'नया खाता बनाएँ')
      : mode === 'forgot'
      ? t('Reset Password', 'पासवर्ड रीसेट करें')
      : t('Set New Password', 'नया पासवर्ड सेट करें');

  const subtitle =
    mode === 'login'
      ? t('Access your account with email & password', 'ईमेल और पासवर्ड से अपने खाते में प्रवेश करें')
      : mode === 'signup'
      ? t('Register with your name, mobile & email', 'नाम, मोबाइल नंबर और ईमेल से नया खाता बनाएँ')
      : mode === 'forgot'
      ? t('We will send a reset link to your email', 'हम आपके ईमेल पर रीसेट लिंक भेजेंगे')
      : t('Choose a strong new password', 'एक मज़बूत नया पासवर्ड चुनें');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 id="auth-modal-title" className="m-0 font-display text-[22px] font-bold text-[var(--ink)]">
              {title}
            </h2>
            <p className="m-0 mt-1 text-[13px] text-[var(--muted)]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close', 'बंद करें')}
            className="rounded-lg border border-[var(--line)] bg-[var(--panel)] p-1.5 text-[var(--muted)] hover:border-[var(--gold)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {(mode === 'login' || mode === 'signup') && (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-1 text-[13px] font-semibold">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[var(--brand)] text-white shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {t('Login', 'लॉग इन')}
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`rounded-lg py-2 transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[var(--brand)] text-white shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {t('Sign Up', 'साइन अप')}
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-[var(--bad)]/40 bg-[var(--bad)]/10 p-3 text-[12.5px] leading-relaxed text-[var(--bad)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2 rounded-xl border border-[var(--good)]/40 bg-[var(--good)]/10 p-3 text-[12.5px] leading-relaxed text-[var(--good)]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === 'signup' && (
            <>
              <label className="block space-y-1.5">
                <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                  {t('Full Name', 'पूरा नाम')}
                </span>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('Enter your full name', 'अपना पूरा नाम लिखें')}
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] py-2.5 pl-9 pr-3 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--gold)] focus:outline-none"
                  />
                </div>
              </label>

              <label className="block space-y-1.5">
                <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                  {t('Mobile Number', 'मोबाइल नंबर')}
                </span>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                  <input
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                    maxLength={18}
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] py-2.5 pl-9 pr-3 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--gold)] focus:outline-none"
                  />
                </div>
              </label>
            </>
          )}

          {mode !== 'recovery' && (
            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                {t('Email Address', 'ईमेल पता')}
              </span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] py-2.5 pl-9 pr-3 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--gold)] focus:outline-none"
                />
              </div>
            </label>
          )}

          {mode !== 'forgot' && (
            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                {mode === 'recovery' ? t('New Password', 'नया पासवर्ड') : t('Password', 'पासवर्ड')}
              </span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] py-2.5 pl-9 pr-10 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--gold)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t('Hide password', 'पासवर्ड छिपाएँ') : t('Show password', 'पासवर्ड दिखाएँ')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
          )}

          {(mode === 'signup' || mode === 'recovery') && (
            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                {t('Confirm Password', 'पासवर्ड की पुष्टि करें')}
              </span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] py-2.5 pl-9 pr-3 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--gold)] focus:outline-none"
                />
              </div>
            </label>
          )}

          {mode === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="text-[12.5px] font-medium text-[var(--gold-ink)] hover:underline cursor-pointer"
              >
                {t('Forgot password?', 'पासवर्ड भूल गए?')}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-[14px] font-bold text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'login'
              ? t('Sign In', 'लॉग इन करें')
              : mode === 'signup'
              ? t('Create Account', 'खाता बनाएँ')
              : mode === 'forgot'
              ? t('Send Reset Link', 'रीसेट लिंक भेजें')
              : t('Update Password', 'पासवर्ड अपडेट करें')}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full text-center text-[13px] font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              {t('Back to Sign In', 'लॉग इन पर वापस जाएँ')}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
