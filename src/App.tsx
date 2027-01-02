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
import { LandingShowcase } from './components/LandingShowcase';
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
      await saveKundliProfile(user.id, next);
    }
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

  const scrollToSection = (id: string) => {
    openPolicy(null);
    setActivePerson(null);
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const formGateOrWorkspace = authLoading ? (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)] p-10 text-center shadow-lg">
      <Loader2 className="h-7 w-7 animate-spin text-[#f5821f]" />
      <p className="m-0 mt-3 text-[14px] text-[var(--muted)]">
        {t('Checking your session...', 'आपका लॉग इन सेशन जाँचा जा रहा है...')}
      </p>
    </div>
  ) : !isAuthenticated ? (
    <div className="mx-auto max-w-2xl rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)] p-8 sm:p-10 text-center shadow-xl">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[#f5821f]">
        <Lock className="h-6 w-6" />
      </div>
      <h2 className="m-0 font-display text-[24px] sm:text-[28px] font-bold text-[var(--ink)]">
        {t('Login Required for Kundli & Varshphal Form', 'कुंडली एवं वर्षफल फॉर्म खोलने के लिए लॉग इन आवश्यक है')}
      </h2>
      <p className="m-0 mx-auto mt-3 max-w-[520px] text-[14.5px] leading-relaxed text-[var(--muted)]">
        {t(
          'Please sign in or create an account to generate your personalized 2027 Varshphal report and save client records securely.',
          '2027 वर्ष फल एवं कुंडली रिपोर्ट बनाने और अपना क्लाइंट डेटा सुरक्षित रूप से सेव करने के लिए कृपया लॉग इन या नया खाता बनाएँ।'
        )}
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={() => {
            setAuthMode('login');
            setAuthModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f5821f] px-7 py-3 text-[14px] font-bold text-white shadow-md hover:bg-[#ff9436] transition-colors cursor-pointer"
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
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-[var(--panel)] px-7 py-3 text-[14px] font-bold text-[var(--ink)] hover:border-[#f5821f] transition-colors cursor-pointer"
        >
          <UserPlus className="h-4 w-4 text-[#f5821f]" />
          {t('Create Account', 'नया खाता बनाएँ')}
        </button>
      </div>
    </div>
  ) : (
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
  );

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

        {/* Signature Saffron Orange Top Bar */}
        <header className="sticky top-0 z-40 bg-[#f27b13] text-white shadow-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => {
                openPolicy(null);
                setActivePerson(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="whitespace-nowrap shrink-0 font-display text-[19px] font-bold tracking-tight text-white cursor-pointer"
            >
              {t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}
            </button>

            <nav
              aria-label={t('Primary navigation', 'मुख्य नेविगेशन')}
              className="hidden md:flex items-center gap-6 text-[13.5px] font-semibold text-white/95"
            >
              <button
                type="button"
                onClick={() => scrollToSection('home-section')}
                className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 cursor-pointer"
              >
                {t('Home', 'होम')}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('zodiac-section')}
                className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 cursor-pointer"
              >
                {t('Horoscope', 'राशिफल')}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('services-section')}
                className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 cursor-pointer"
              >
                {t('Services', 'सेवाएँ')}
              </button>
              <button
                type="button"
                onClick={() => openPolicy('contact')}
                className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 cursor-pointer"
              >
                {t('Contact', 'संपर्क')}
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              {isAuthenticated ? (
                <div className="flex items-center gap-1.5">
                  <span
                    className="hidden sm:inline-flex items-center gap-1.5 max-w-[160px] truncate rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-semibold text-white"
                    title={activeUserEmail ?? undefined}
                  >
                    <UserIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{userProfile?.fullName || activeUserEmail}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#0a1b28] hover:bg-white/90 transition-colors cursor-pointer"
                    aria-label={t('Sign out', 'लॉग आउट')}
                  >
                    <LogOut className="h-3.5 w-3.5" />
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
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#0a1b28] hover:bg-white/90 transition-colors cursor-pointer"
                  aria-label={t('Sign in', 'लॉग इन')}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  {t('Login', 'लॉग इन')}
                </button>
              )}

              <button
                type="button"
                onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full bg-white/15 px-2.5 py-1.5 text-[12px] font-semibold text-white hover:bg-white/25 transition-colors cursor-pointer"
                aria-label={t('Switch language', 'भाषा बदलें')}
              >
                <Globe className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'EN' : 'हिं'}
              </button>

              <button
                type="button"
                onClick={() => setDark(!dark)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                aria-label={dark ? t('Light mode', 'लाइट मोड') : t('Dark mode', 'डार्क मोड')}
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 flex-1 w-full">
          {activePolicy ? (
            <div className="mx-auto max-w-[1140px] px-4 py-8 sm:px-6">
              <PolicyPages
                page={activePolicy}
                lang={lang}
                onSelectPage={(p) => openPolicy(p)}
                onBack={() => openPolicy(null)}
              />
            </div>
          ) : activePerson && chart && isAuthenticated ? (
            <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8">
              <div
                className="rounded-2xl border border-[var(--line)] bg-[var(--surface-solid)] p-5 sm:p-8 shadow-2xl select-none"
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
                    type="button"
                    onClick={() => setActivePerson(null)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-[var(--line)] bg-[var(--panel)] px-4 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[#f5821f] transition-colors cursor-pointer"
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
            </div>
          ) : (
            <LandingShowcase
              lang={lang}
              isAuthenticated={isAuthenticated}
              onOpenLogin={() => {
                setAuthMode('login');
                setAuthModalOpen(true);
              }}
              onOpenSignup={() => {
                setAuthMode('signup');
                setAuthModalOpen(true);
              }}
              onOpenContact={() => openPolicy('contact')}
              onScrollToForm={() => {
                if (!isAuthenticated) {
                  document.getElementById('varshphal-form')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  document.getElementById('varshphal-form')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              formSlot={formGateOrWorkspace}
            />
          )}
        </main>

        {/* Premium Dark Obsidian Footer matching reference */}
        <footer className="relative z-10 mt-auto bg-[#06090c] text-[#d6e0e7]">
          <div className="border-b border-[#182732]">
            <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 py-7 sm:flex-row sm:px-6">
              <div>
                <h3 className="m-0 font-display text-[20px] font-bold text-white">
                  {t('Need Our Astrology Guidance?', 'क्या आपको ज्योतिष मार्गदर्शन चाहिए?')}
                </h3>
                <p className="m-0 mt-1 text-[13px] text-[#8ea5b6]">
                  {t(
                    'Speak directly for Varshphal 2027, remedies, and personalized consultation.',
                    'वर्षफल 2027, उपाय और व्यक्तिगत परामर्श के लिए सीधे संपर्क करें।'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openPolicy('contact')}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#f5821f] px-7 py-2.5 text-[13.5px] font-bold text-white shadow-md transition-colors hover:bg-[#ff9436] cursor-pointer"
              >
                {t('Contact Us', 'संपर्क करें')}
              </button>
            </div>
          </div>

          <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
            <div>
              <div className="font-display text-[19px] font-bold text-[#f5821f]">
                {t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}
              </div>
              <p className="m-0 mt-2.5 text-[12.5px] leading-relaxed text-[#8ea5b6]">
                {t(
                  'Authentic Tajik Varshphal & monthly planetary transit insights for 2027.',
                  'वर्ष 2027 के लिए ताजिक वर्षफल एवं मासिक ग्रह गोचर विश्लेषण।'
                )}
              </p>
            </div>

            <div>
              <div className="text-[12.5px] font-bold text-white">
                {t('Want to talk to us?', 'फ़ोन पर बात करें')}
              </div>
              <a
                href={`tel:+91${CONTACT_PHONE}`}
                className="mt-2 inline-block font-mono-num text-[14px] font-semibold text-[#f5821f] hover:underline"
              >
                {CONTACT_PHONE_INTL}
              </a>
            </div>

            <div>
              <div className="text-[12.5px] font-bold text-white">
                {t('Want to write to us?', 'हमें ईमेल करें')}
              </div>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-2 inline-block text-[13.5px] text-[#f5821f] hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </div>

            <div>
              <div className="text-[12.5px] font-bold text-white">
                {t('Important Links', 'महत्वपूर्ण लिंक')}
              </div>
              <nav
                aria-label={t('Legal & Contact Links', 'कानूनी एवं संपर्क लिंक')}
                className="mt-2 flex flex-col gap-1.5 text-[12.5px] text-[#9eb4c4]"
              >
                <button
                  type="button"
                  onClick={() => openPolicy('privacy')}
                  className="text-left hover:text-[#f5821f] transition-colors cursor-pointer"
                >
                  {t('Privacy Policy', 'गोपनीयता नीति')}
                </button>
                <button
                  type="button"
                  onClick={() => openPolicy('terms')}
                  className="text-left hover:text-[#f5821f] transition-colors cursor-pointer"
                >
                  {t('Terms & Conditions', 'नियम एवं शर्तें')}
                </button>
                <button
                  type="button"
                  onClick={() => openPolicy('disclaimer')}
                  className="text-left hover:text-[#f5821f] transition-colors cursor-pointer"
                >
                  {t('Astrology Disclaimer', 'ज्योतिष डिस्क्लेमर')}
                </button>
                <button
                  type="button"
                  onClick={() => openPolicy('contact')}
                  className="text-left hover:text-[#f5821f] transition-colors cursor-pointer"
                >
                  {t('Contact Us', 'संपर्क करें')}
                </button>
              </nav>
            </div>
          </div>

          <div className="border-t border-[#182732] py-4 text-center text-[12px] text-[#7c94a5]">
            © {FIXED_YEAR} {t('Complete Varshphal. All rights reserved.', 'सम्पूर्ण वर्ष फल। सर्वाधिकार सुरक्षित।')}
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
