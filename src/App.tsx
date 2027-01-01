import { useState, useMemo, useEffect } from 'react';
import { Moon, Sun, Globe, ArrowLeft } from 'lucide-react';
import { type Lang } from './lib/astroData';
import { computeKundli, localToUtcDate, type BirthInput } from './lib/astroEngine';
import { CelestialBackground } from './components/CelestialBackground';
import { VarshphalHome } from './components/VarshphalHome';
import { VarshphalView } from './components/VarshphalView';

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
  const [profiles, setProfiles] = useState<BirthInput[]>(() => readJson<BirthInput[]>('osug_profiles', []));
  const [activePerson, setActivePerson] = useState<BirthInput | null>(null);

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
      localStorage.setItem('osug_profiles', JSON.stringify(profiles));
    } catch {
      // ignore storage errors
    }
  }, [dark, lang, chartStyle, profiles]);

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

  const handleGenerate = (next: BirthInput) => {
    setProfiles((prev) => {
      const exists = prev.some((p) => p.id === next.id);
      return exists ? prev.map((p) => (p.id === next.id ? next : p)) : [next, ...prev.slice(0, 14)];
    });
    setActivePerson(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    if (activePerson?.id === id) setActivePerson(null);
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

      <div className="app-shell relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
        <CelestialBackground />

        <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/75 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6">
            <button
              onClick={() => setActivePerson(null)}
              className="whitespace-nowrap shrink-0 font-display text-[18px] font-bold tracking-tight text-[var(--ink)] cursor-pointer"
            >
              {t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}
            </button>

            <div className="flex items-center gap-2 shrink-0">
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

        <main className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 py-6 sm:py-8">
          {!activePerson || !chart ? (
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
      </div>
    </>
  );
}
