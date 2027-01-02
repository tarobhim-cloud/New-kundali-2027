import { useState, useMemo, useEffect } from 'react';
import { Moon, Sun, Globe, ArrowLeft, LogIn, LogOut, User as UserIcon, Lock, UserPlus, Loader2 } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { type Lang } from './lib/astroData';
import { computeKundli, localToUtcDate, type BirthInput } from './lib/astroEngine';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  deleteKundliProfile,
  fetchKundliProfiles,
  fetchUserProfile,
  saveKundliProfile,
  syncUserProfile,
  type UserProfileRecord,
} from './lib/supabaseDb';
import { CelestialBackground } from './components/CelestialBackground';
import { VarshphalHome } from './components/VarshphalHome';
import { VarshphalView } from './components/VarshphalView';
import { AuthModal, type AuthMode, type AuthSessionPayload } from './components/AuthModal';
import {
  PolicyPages,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_INTL,
  type PolicyPageId,
} from './components/PolicyPages';

const POLICY_IDS: PolicyPageId[] = ['privacy', 'terms', 'disclaimer', 'contact'];

function readPolicyFromHash(): PolicyPageId | null {
  if (typeof window === 'undefined') return null;
  const h = window.location.hash.replace(/^#\/?/, '').toLowerCase() as PolicyPageId;
  return POLICY_IDS.includes(h) ? h : null;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (readJson<string>('osug_lang', 'hi') === 'en' ? 'en' : 'hi'));
  const [dark, setDark] = useState<boolean>(() => readJson<boolean>('osug_theme_v2_dark', true));
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>(() =>
    readJson<string>('osug_style', 'north') === 'south' ? 'south' : 'north'
  );
  const FIXED_YEAR = 2027;
  const [profiles, setProfiles] = useState<BirthInput[]>([]);
  const [activePerson, setActivePerson] = useState<BirthInput | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [serverToken, setServerToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyPageId | null>(() => readPolicyFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setActivePolicy(readPolicyFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openPolicy = (next: PolicyPageId | null) => {
    setActivePolicy(next);
    if (next) {
      window.history.replaceState(null, '', `#${next}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const sessionUser = data.session?.user ?? null;
      const verified = Boolean(
        sessionUser?.email_confirmed_at ||
          (sessionUser as { confirmed_at?: string | null } | null)?.confirmed_at
      );
      if (sessionUser && !verified) {
        void supabase?.auth.signOut();
        setUser(null);
      } else {
        setUser(sessionUser);
      }
      setAuthLoading(false);
    }).catch(() => {
      if (active) setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      const rawUser = session?.user ?? null;
      const verified = Boolean(
        rawUser?.email_confirmed_at ||
          (rawUser as { confirmed_at?: string | null } | null)?.confirmed_at
      );
      if (rawUser && !verified && event !== 'PASSWORD_RECOVERY') {
        setUser(null);
        setUserProfile(null);
        setProfiles([]);
        setActivePerson(null);
        setAuthLoading(false);
        return;
      }
      setUser(rawUser);
      setAuthLoading(false);
      if (!rawUser) {
        setUserProfile(null);
        setProfiles([]);
        setActivePerson(null);
      }
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('recovery');
        setAuthModalOpen(true);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load user's profile (name/mobile) and saved Kundli/Varshphal clients from Supabase
  useEffect(() => {
    if (!user || !supabase || serverToken) return;
    let active = true;

    (async () => {
      await syncUserProfile(user);
      const prof = await fetchUserProfile(user);
      if (active) setUserProfile(prof);

      const saved = await fetchKundliProfiles(user.id);
      if (active && !saved.error) {
        setProfiles(saved.profiles);
      }
    })();

    return () => {
      active = false;
    };
  }, [user, serverToken]);

  const activeUserId = user?.id ?? userProfile?.id ?? null;
  const activeUserEmail = user?.email ?? userProfile?.email ?? null;
  const isAuthenticated = Boolean(activeUserId);

  const handleAuthSuccess = async (session: AuthSessionPayload) => {
    setUserProfile({
      id: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      mobileNumber: session.user.mobileNumber,
    });
    if (session.source === 'server' && session.accessToken) {
      setServerToken(session.accessToken);
      try {
        const res = await fetch('/api/profiles', {
          headers: { Authorization: `Bearer ${session.accessToken}` },
        });
        if (res.ok) {
          const data = (await res.json()) as { profiles?: BirthInput[] };
          if (Array.isArray(data.profiles)) setProfiles(data.profiles);
        }
      } catch {
        // ignore load error
      }
    }
  };

  const handleSignOut = async () => {
    if (serverToken) {
      await fetch('/api/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${serverToken}` },
      }).catch(() => undefined);
    }
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setUserProfile(null);
    setServerToken(null);
    setProfiles([]);
    setActivePerson(null);
    setSyncNotice(null);
  };

  const chart = useMemo(() => {
    if (!activePerson) return null;
    const utcDate = localToUtcDate(activePerson.date, activePerson.time, activePerson.tzOffset);
    return computeKundli(utcDate, activePerson.lat, activePerson.lon, activePerson.tzOffset);
  }, [activePerson]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('osug_theme_v2_dark', JSON.stringify(dark));
      localStorage.setItem('osug_lang', JSON.stringify(lang));
      localStorage.setItem('osug_style', JSON.stringify(chartStyle));
    } catch {
      // ignore storage errors
    }
  }, [dark, lang, chartStyle]);

  // Block Print (Ctrl/Cmd+P) & Save (Ctrl/Cmd+S) so reports are strictly view-only
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['p', 's'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  const handleGenerate = async (next: BirthInput) => {
    if (!activeUserId) {
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }

    setProfiles((prev) => {
      const exists = prev.some((p) => p.id === next.id);
      return exists ? prev.map((p) => (p.id === next.id ? next : p)) : [next, ...prev.slice(0, 49)];
    });
    setActivePerson(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let saved = false;
    if (serverToken) {
      try {
        const res = await fetch('/api/profiles', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${serverToken}`,
          },
          body: JSON.stringify(next),
        });
        if (res.ok) {
          const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
          saved = Boolean(data.ok);
        }
      } catch {
        saved = false;
      }
    }
    if (!saved && user) {
      const result = await saveKundliProfile(user.id, next);
      saved = result.ok;
    }

    // Never show noisy technical save errors to users while they view their generated report
    setSyncNotice(null);
  };

  const handleDeleteProfile = async (id: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    if (activePerson?.id === id) setActivePerson(null);
    if (serverToken) {
      await fetch(`/api/profiles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${serverToken}` },
      }).catch(() => undefined);
    } else if (user) {
      await deleteKundliProfile(user.id, id);
    }
  };

  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  return (
    <>
      <div className="print-blocked-msg">
        {t(
          'Printing and downloading are disabled for this report.',
          'इस रिपोर्ट का प्रिंट और डाउनलोड प्रतिबंधित है — इसे केवल स्क्रीन पर देखा जा सकता है।'
        )}
      </div>

      <div className="app-shell relative flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)]">
        <CelestialBackground />

        <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/75 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6">
            <button
              onClick={() => {
                openPolicy(null);
                setActivePerson(null);
              }}
              className="whitespace-nowrap shrink-0 font-display text-[18px] font-bold tracking-tight text-[var(--ink)] cursor-pointer"
            >
              {t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}
            </button>

            <div className="flex items-center gap-2 shrink-0">
              {isAuthenticated ? (
                <div className="flex items-center gap-1.5">
                  <span
                    className="hidden sm:inline-flex items-center gap-1.5 max-w-[190px] truncate rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink)]"
                    title={activeUserEmail ?? undefined}
                  >
                    <UserIcon className="h-3.5 w-3.5 shrink-0 text-[var(--gold)]" />
                    <span className="truncate">{userProfile?.fullName || activeUserEmail}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition-colors cursor-pointer"
                    aria-label={t('Sign out', 'लॉग आउट')}
                  >
                    <LogOut className="h-3.5 w-3.5 text-[var(--muted)]" />
                    <span className="hidden sm:inline">{t('Logout', 'लॉग आउट')}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--gold)]/50 bg-[var(--brand)] px-3 py-1.5 text-[12px] font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer"
                  aria-label={t('Sign in', 'लॉग इन')}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  {t('Login', 'लॉग इन')}
                </button>
              )}
              <button
                onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition-colors cursor-pointer"
                aria-label={t('Switch language', 'भाषा बदलें')}
              >
                <Globe className="h-3.5 w-3.5 text-[var(--muted)]" />
                {lang === 'hi' ? 'EN' : 'हिन्दी'}
              </button>
              <button
                onClick={() => setDark(!dark)}
                className="inline-flex items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2 text-[var(--ink)] hover:border-[var(--gold)] transition-colors cursor-pointer"
                aria-label={dark ? t('Light mode', 'लाइट मोड') : t('Dark mode', 'डार्क मोड')}
              >
                {dark ? <Sun className="h-4 w-4 text-[var(--gold)]" /> : <Moon className="h-4 w-4 text-[var(--muted)]" />}
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 mx-auto w-full flex-1 max-w-[1200px] px-4 sm:px-6 py-6 sm:py-8">
          {activePolicy ? (
            <PolicyPages
              page={activePolicy}
              lang={lang}
              onSelectPage={(p) => openPolicy(p)}
              onBack={() => openPolicy(null)}
            />
          ) : authLoading ? (
            <div className="mx-auto mt-16 flex max-w-md flex-col items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-10 text-center shadow-2xl backdrop-blur-md">
              <Loader2 className="h-7 w-7 animate-spin text-[var(--gold)]" />
              <p className="m-0 mt-3 text-[14px] text-[var(--muted)]">
                {t('Checking your session...', 'आपका लॉग इन सेशन जाँचा जा रहा है...')}
              </p>
            </div>
          ) : !isAuthenticated ? (
            <section className="mx-auto mt-6 max-w-xl text-center">
              <h1 className="m-0 font-display text-[34px] sm:text-[42px] font-bold tracking-tight text-[var(--ink)]">
                {t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}
              </h1>
              <div className="mt-6 rounded-2xl border border-[var(--gold)]/35 bg-[var(--surface)] p-7 sm:p-9 shadow-2xl backdrop-blur-md">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--gold)]/40 bg-[var(--gold-soft)]">
                  <Lock className="h-6 w-6 text-[var(--gold-ink)]" />
                </div>
                <h2 className="m-0 font-display text-[22px] font-bold text-[var(--ink)]">
                  {t('Login Required to Continue', 'फॉर्म खोलने के लिए लॉग इन आवश्यक है')}
                </h2>
                <p className="m-0 mt-2.5 text-[14px] leading-relaxed text-[var(--muted)]">
                  {t(
                    'Please sign in or create an account to access the 2027 Varshphal & Kundli form and securely save your client records.',
                    '2027 वर्ष फल एवं कुंडली फॉर्म का उपयोग करने और अपना क्लाइंट डेटा सुरक्षित रूप से सेव करने के लिए कृपया लॉग इन या नया खाता बनाएँ।'
                  )}
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-[14px] font-bold text-white shadow-lg hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <LogIn className="h-4 w-4" />
                    {t('Sign In', 'लॉग इन करें')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--gold)]/50 bg-[var(--panel)] px-6 py-3 text-[14px] font-bold text-[var(--ink)] hover:border-[var(--gold)] transition-colors cursor-pointer"
                  >
                    <UserPlus className="h-4 w-4 text-[var(--gold)]" />
                    {t('Create Account', 'नया खाता बनाएँ')}
                  </button>
                </div>
              </div>
            </section>
          ) : !activePerson || !chart ? (
            <>
              {syncNotice && (
                <div className="mb-4 rounded-xl border border-[var(--warn)]/40 bg-[var(--warn)]/10 px-4 py-2.5 text-[12.5px] text-[var(--ink)]">
                  {syncNotice}
                </div>
              )}
              <VarshphalHome
                lang={lang}
                chartStyle={chartStyle}
                setChartStyle={setChartStyle}
                savedProfiles={profiles}
                onGenerate={handleGenerate}
                onSelectSaved={(p) => {
                  setActivePerson(p);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onDeleteSaved={handleDeleteProfile}
              />
            </>
          ) : (
            <div
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-8 shadow-2xl backdrop-blur-md select-none"
              onContextMenu={(e) => e.preventDefault()}
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[13px]">
                  <span className="font-display text-[18px] font-bold text-[var(--ink)]">{activePerson.name}</span>
                  <span className="text-[var(--muted)]" aria-hidden="true">·</span>
                  <span className="font-mono-num text-[var(--muted)]">{activePerson.date}</span>
                  <span className="text-[var(--muted)]" aria-hidden="true">·</span>
                  <span className="font-mono-num text-[var(--muted)]">{activePerson.time}</span>
                  <span className="text-[var(--muted)]" aria-hidden="true">·</span>
                  <span className="text-[var(--muted)]">{activePerson.city}</span>
                </div>

                <button
                  onClick={() => setActivePerson(null)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {t('New Client', 'नया क्लाइंट')}
                </button>
              </div>

              <VarshphalView
                chart={chart}
                person={activePerson}
                lang={lang}
                chartStyle={chartStyle}
                setChartStyle={setChartStyle}
                year={FIXED_YEAR}
              />
            </div>
          )}
        </main>

        <footer className="relative z-10 mt-auto border-t border-[var(--line)] bg-[var(--bg)]/75 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left">
            <nav
              aria-label={t('Legal & Contact Links', 'कानूनी एवं संपर्क लिंक')}
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-[var(--muted)]"
            >
              <button
                type="button"
                onClick={() => openPolicy('privacy')}
                className={`hover:text-[var(--gold-ink)] transition-colors cursor-pointer ${activePolicy === 'privacy' ? 'text-[var(--gold-ink)] font-semibold' : ''}`}
              >
                {t('Privacy Policy', 'गोपनीयता नीति')}
              </button>
              <button
                type="button"
                onClick={() => openPolicy('terms')}
                className={`hover:text-[var(--gold-ink)] transition-colors cursor-pointer ${activePolicy === 'terms' ? 'text-[var(--gold-ink)] font-semibold' : ''}`}
              >
                {t('Terms & Conditions', 'नियम एवं शर्तें')}
              </button>
              <button
                type="button"
                onClick={() => openPolicy('disclaimer')}
                className={`hover:text-[var(--gold-ink)] transition-colors cursor-pointer ${activePolicy === 'disclaimer' ? 'text-[var(--gold-ink)] font-semibold' : ''}`}
              >
                {t('Disclaimer', 'ज्योतिष डिस्क्लेमर')}
              </button>
              <button
                type="button"
                onClick={() => openPolicy('contact')}
                className={`hover:text-[var(--gold-ink)] transition-colors cursor-pointer ${activePolicy === 'contact' ? 'text-[var(--gold-ink)] font-semibold' : ''}`}
              >
                {t('Contact Us', 'संपर्क करें')}
              </button>
            </nav>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12px] text-[var(--muted)]">
              <a
                href={`tel:+91${CONTACT_PHONE}`}
                className="font-mono-num hover:text-[var(--gold-ink)] transition-colors"
              >
                {CONTACT_PHONE_INTL}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="hover:text-[var(--gold-ink)] transition-colors"
              >
                {CONTACT_EMAIL}
              </a>
              <span aria-hidden="true">·</span>
              <span>© {FIXED_YEAR} {t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}</span>
            </div>
          </div>
        </footer>
      </div>

      <AuthModal
        open={authModalOpen}
        initialMode={authMode}
        lang={lang}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </>
  );
}
