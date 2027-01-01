import { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Clock,
  Trash2,
  Loader2,
} from 'lucide-react';
import { type Lang } from '../lib/astroData';
import { type BirthInput } from '../lib/astroEngine';
import { CITIES, COUNTRIES, searchPlacesLive, type City } from '../lib/cities';

interface VarshphalHomeProps {
  lang: Lang;
  chartStyle: 'north' | 'south';
  setChartStyle: (s: 'north' | 'south') => void;
  savedProfiles: BirthInput[];
  onGenerate: (profile: BirthInput) => void;
  onSelectSaved: (profile: BirthInput) => void;
  onDeleteSaved: (id: string) => void;
}

type CompactIndiaCity = [string, string, number, number]; // [name, state, lat, lon]

const INDIAN_STATES = [
  'All States',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

function normalizeSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

let cachedAllIndiaCities: City[] | null = null;

async function loadAllIndiaCities(): Promise<City[]> {
  if (cachedAllIndiaCities) return cachedAllIndiaCities;
  const res = await fetch('/india-cities.json');
  if (!res.ok) return [];
  const raw = (await res.json()) as CompactIndiaCity[];
  const hiMap = new Map<string, string>();
  for (const c of CITIES) {
    if (c.country === 'India') {
      hiMap.set(`${normalizeSearch(c.name)}|${normalizeSearch(c.state)}`, c.hi);
    }
  }
  const parsed: City[] = raw.map(([name, state, lat, lon]) => {
    const key = `${normalizeSearch(name)}|${normalizeSearch(state)}`;
    return {
      name,
      hi: hiMap.get(key) || name,
      state,
      country: 'India',
      lat,
      lon,
      tzOffset: 5.5,
    };
  });
  cachedAllIndiaCities = parsed;
  return parsed;
}

export function VarshphalHome({
  lang,
  chartStyle,
  setChartStyle,
  savedProfiles,
  onGenerate,
  onSelectSaved,
  onDeleteSaved,
}: VarshphalHomeProps) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [countryCode, setCountryCode] = useState('IN');
  const [stateFilter, setStateFilter] = useState('All States');
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCityName, setSelectedCityName] = useState('');
  const [lat, setLat] = useState('26.8467');
  const [lon, setLon] = useState('80.9462');
  const [tzOffset, setTzOffset] = useState('5.5');
  const [showSuggest, setShowSuggest] = useState(false);
  const [showCoords, setShowCoords] = useState(false);
  const [allIndiaCities, setAllIndiaCities] = useState<City[]>(() => cachedAllIndiaCities || []);
  const [liveResults, setLiveResults] = useState<City[]>([]);
  const [searchingLive, setSearchingLive] = useState(false);
  const [error, setError] = useState('');

  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  useEffect(() => {
    if (countryCode === 'IN' && allIndiaCities.length === 0) {
      loadAllIndiaCities()
        .then((list) => setAllIndiaCities(list))
        .catch(() => {});
    }
  }, [countryCode, allIndiaCities.length]);

  const selectedCountry = useMemo(
    () => COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0],
    [countryCode]
  );

  // Instant diacritic-insensitive search across curated CITIES + ALL 7,231 Indian cities
  const localMatches = useMemo(() => {
    const qRaw = cityQuery.trim();
    const qNorm = normalizeSearch(qRaw);
    const tokens = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];

    let pool: City[];
    if (countryCode === 'IN') {
      const seen = new Set<string>();
      const merged: City[] = [];
      // Always prioritize curated CITIES first (compound names like "Lakhimpur Kheri" & Hindi labels)
      for (const c of CITIES) {
        if (c.country !== 'India') continue;
        if (stateFilter !== 'All States' && c.state !== stateFilter) continue;
        const key = `${normalizeSearch(c.name)}|${normalizeSearch(c.state)}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(c);
        }
      }
      for (const c of allIndiaCities) {
        if (stateFilter !== 'All States' && c.state !== stateFilter) continue;
        const key = `${normalizeSearch(c.name)}|${normalizeSearch(c.state)}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(c);
        }
      }
      pool = merged;
    } else if (countryCode === 'ALL') {
      const seen = new Set<string>();
      const merged: City[] = [];
      for (const c of [...CITIES, ...allIndiaCities]) {
        const key = `${normalizeSearch(c.name)}|${normalizeSearch(c.state)}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(c);
        }
      }
      pool = merged;
    } else {
      pool = CITIES.filter((c) =>
        countryCode === 'US'
          ? c.country === 'United States'
          : countryCode === 'GB'
          ? c.country === 'United Kingdom'
          : c.country.toLowerCase().includes(selectedCountry.en.toLowerCase())
      );
    }

    if (!qNorm) return pool.slice(0, 25);

    const exact: City[] = [];
    const starts: City[] = [];
    const contains: City[] = [];
    for (let i = 0; i < pool.length; i++) {
      const c = pool[i];
      const nNorm = normalizeSearch(c.name);
      const hiLower = c.hi.toLowerCase();
      const sNorm = normalizeSearch(c.state);
      const combined = `${nNorm} ${hiLower} ${sNorm}`;

      if (nNorm === qNorm || hiLower === qRaw.toLowerCase()) {
        exact.push(c);
      } else if (nNorm.startsWith(qNorm) || hiLower.startsWith(qRaw.toLowerCase())) {
        if (starts.length < 30) starts.push(c);
      } else if (
        nNorm.includes(qNorm) ||
        hiLower.includes(qRaw.toLowerCase()) ||
        (tokens.length > 0 && tokens.every((tok) => combined.includes(tok)))
      ) {
        if (contains.length < 30) contains.push(c);
      }
    }
    return [...exact, ...starts, ...contains].slice(0, 25);
  }, [cityQuery, countryCode, stateFilter, allIndiaCities, selectedCountry.en]);

  // Fallback live Nominatim lookup if user types a tiny village not in the 7,231 list
  useEffect(() => {
    const q = cityQuery.trim();
    if (!showSuggest || q.length < 2 || q === selectedCityName || localMatches.length >= 5) {
      setLiveResults([]);
      setSearchingLive(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setSearchingLive(true);
        const found = await searchPlacesLive(q, countryCode, controller.signal);
        setLiveResults(found);
      } catch {
        // Ignore network/abort errors
      } finally {
        setSearchingLive(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cityQuery, countryCode, showSuggest, selectedCityName, localMatches.length]);

  const combinedSuggestions = useMemo(() => {
    const seen = new Set<string>();
    const merged: City[] = [];
    for (const c of [...localMatches, ...liveResults]) {
      const key = `${normalizeSearch(c.name)}-${normalizeSearch(c.state)}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(c);
      }
    }
    return merged.slice(0, 25);
  }, [localMatches, liveResults]);

  const handleCountryChange = (newCode: string) => {
    setCountryCode(newCode);
    setStateFilter('All States');
    const cObj = COUNTRIES.find((c) => c.code === newCode);
    if (cObj && cObj.code !== 'ALL') {
      setTzOffset(String(cObj.tzOffset));
    }
    setCityQuery('');
    setSelectedCityName('');
    setLiveResults([]);
  };

  const pickCity = (c: City) => {
    const display = lang === 'hi' && c.hi !== c.name ? `${c.hi} (${c.name})` : c.name;
    setCityQuery(display);
    setSelectedCityName(display);
    setLat(c.lat.toFixed(4));
    setLon(c.lon.toFixed(4));
    setTzOffset(String(c.tzOffset));
    setShowSuggest(false);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('Please enter the client name.', 'कृपया क्लाइंट का पूरा नाम दर्ज करें।'));
      return;
    }
    if (!date) {
      setError(t('Please select the date of birth.', 'कृपया जन्म तिथि चुनें।'));
      return;
    }
    if (!time) {
      setError(t('Please enter the time of birth.', 'कृपया जन्म समय दर्ज करें।'));
      return;
    }
    if (!cityQuery.trim()) {
      setError(t('Please select or enter the birth place.', 'कृपया जन्म स्थान चुनें या लिखें।'));
      return;
    }

    const parsedLat = Number(lat);
    const parsedLon = Number(lon);
    const parsedTz = Number(tzOffset);
    const cleanCity = cityQuery.includes('(')
      ? cityQuery.slice(cityQuery.indexOf('(') + 1, cityQuery.indexOf(')')).trim()
      : cityQuery.trim();

    setError('');
    onGenerate({
      id: `${Date.now()}`,
      name: name.trim(),
      gender,
      date,
      time,
      city: cleanCity || 'Lucknow',
      lat: Number.isFinite(parsedLat) ? parsedLat : 26.8467,
      lon: Number.isFinite(parsedLon) ? parsedLon : 80.9462,
      tzOffset: Number.isFinite(parsedTz) ? parsedTz : 5.5,
    });
  };

  return (
    <div className="subtle-rise mx-auto max-w-[600px] py-8 sm:py-12">
      {/* Clean Centered Title */}
      <div className="mb-8 text-center">
        <h1 className="m-0 font-display text-[38px] sm:text-[50px] font-bold leading-tight tracking-tight text-[var(--ink)]">
          {t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}
        </h1>
      </div>

      {/* Elevated Celestial Form */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-2xl backdrop-blur-md">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
              {t('Full Name', 'क्लाइंट का पूरा नाम')} <span className="text-[var(--bad)]">*</span>
            </span>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder={t('Enter full name', 'पूरा नाम लिखें')}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)]/85 px-3.5 py-2.5 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--brand)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/25"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
                {t('Gender', 'लिंग')}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-1">
                {(
                  [
                    ['male', t('Male', 'पुरुष')],
                    ['female', t('Female', 'स्त्री')],
                    ['other', t('Other', 'अन्य')],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setGender(val)}
                    className={`rounded-md py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                      gender === val
                        ? 'bg-[var(--surface-solid)] text-[var(--ink)] shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
                {t('Varshphal Year', 'वर्ष फल वर्ष')}
              </span>
              <div className="font-mono-num flex w-full items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3.5 py-2.5 text-[14px] font-bold text-[var(--gold-ink)]">
                <span>2027</span>
                <span className="text-[11px] font-medium text-[var(--muted)]">
                  {t('Jan – Dec', 'जनवरी – दिसम्बर')}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
                {t('Date of Birth', 'जन्म तिथि')} <span className="text-[var(--bad)]">*</span>
              </span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (error) setError('');
                }}
                className="font-mono-num w-full rounded-lg border border-[var(--line)] bg-[var(--bg)]/85 px-3.5 py-2.5 text-[14px] text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/25"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
                {t('Time of Birth (24h)', 'जन्म समय (24 घंटे)')} <span className="text-[var(--bad)]">*</span>
              </span>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  if (error) setError('');
                }}
                className="font-mono-num w-full rounded-lg border border-[var(--line)] bg-[var(--bg)]/85 px-3.5 py-2.5 text-[14px] text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/25"
              />
            </label>
          </div>

          {/* Country + State Selector */}
          <div className={`grid gap-4 ${countryCode === 'IN' ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
                {t('Country', 'देश')}
              </span>
              <select
                value={countryCode}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)]/85 px-3.5 py-2.5 text-[14px] text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {lang === 'hi' ? c.hi : c.en}
                  </option>
                ))}
              </select>
            </label>

            {countryCode === 'IN' && (
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
                  {t('State (Optional)', 'राज्य (वैकल्पिक)')}
                </span>
                <select
                  value={stateFilter}
                  onChange={(e) => {
                    setStateFilter(e.target.value);
                    setCityQuery('');
                    setSelectedCityName('');
                  }}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)]/85 px-3.5 py-2.5 text-[14px] text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st === 'All States' ? t('All States (7,230+ Cities)', 'सभी राज्य (7,230+ शहर)') : st}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* Complete 7,230+ Indian Cities Search + Live Village Lookup */}
          <div className="relative">
            <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
              {t('City / Town / Village', 'जन्म स्थान (शहर / कस्बा / गाँव)')} <span className="text-[var(--bad)]">*</span>
            </span>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                required
                value={cityQuery}
                onFocus={() => setShowSuggest(true)}
                onBlur={() => setTimeout(() => setShowSuggest(false), 200)}
                onChange={(e) => {
                  setCityQuery(e.target.value);
                  setSelectedCityName('');
                  setShowSuggest(true);
                  if (error) setError('');
                }}
                placeholder={t(
                  'Search any of 7,230+ Indian cities or village...',
                  'भारत का कोई भी शहर, कस्बा या गाँव खोजें...'
                )}
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)]/85 py-2.5 pl-10 pr-9 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--brand)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/25"
              />
              {searchingLive && (
                <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[var(--muted)]" />
              )}
            </div>

            {showSuggest && (combinedSuggestions.length > 0 || searchingLive) && (
              <ul className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-[var(--line)] bg-[var(--surface-solid)] py-1 shadow-2xl">
                {combinedSuggestions.map((c, idx) => (
                  <li key={`${c.name}-${c.state}-${idx}`}>
                    <button
                      type="button"
                      onMouseDown={() => pickCity(c)}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-[13px] hover:bg-[var(--panel)] transition-colors cursor-pointer"
                    >
                      <span className="min-w-0 truncate font-medium text-[var(--ink)]">
                        {lang === 'hi' && c.hi !== c.name ? `${c.hi} (${c.name})` : c.name}
                        {c.state && <span className="ml-1.5 font-normal text-[var(--muted)]">· {c.state}</span>}
                      </span>
                      <span className="font-mono-num shrink-0 text-[11px] text-[var(--muted)]">
                        {c.lat.toFixed(2)}, {c.lon.toFixed(2)}
                      </span>
                    </button>
                  </li>
                ))}
                {searchingLive && (
                  <li className="px-3.5 py-2 text-[12px] text-[var(--muted)]">
                    {t('Searching more places...', 'अन्य स्थान खोजे जा रहे हैं...')}
                  </li>
                )}
              </ul>
            )}

            <button
              type="button"
              onClick={() => setShowCoords(!showCoords)}
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              {showCoords ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              {t('Coordinates & Timezone', 'अक्षांश, देशांतर व समय क्षेत्र')}
              <span className="font-mono-num text-[11px]">
                ({Number(lat).toFixed(2)}°, {Number(lon).toFixed(2)}°, UTC{Number(tzOffset) >= 0 ? '+' : ''}{tzOffset})
              </span>
            </button>

            {showCoords && (
              <div className="mt-2.5 grid grid-cols-3 gap-2.5 border-t border-[var(--line)] pt-2.5">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">{t('Lat', 'अक्षांश')}</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="font-mono-num w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1.5 text-[12px] text-[var(--ink)]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">{t('Lon', 'देशांतर')}</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={lon}
                    onChange={(e) => setLon(e.target.value)}
                    className="font-mono-num w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1.5 text-[12px] text-[var(--ink)]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">{t('TZ', 'UTC±')}</span>
                  <input
                    type="number"
                    step="0.5"
                    value={tzOffset}
                    onChange={(e) => setTzOffset(e.target.value)}
                    className="font-mono-num w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1.5 text-[12px] text-[var(--ink)]"
                  />
                </label>
              </div>
            )}
          </div>

          <div>
            <span className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)]">
              {t('Chart Style', 'कुण्डली शैली')}
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-1">
              <button
                type="button"
                onClick={() => setChartStyle('north')}
                className={`rounded-md py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                  chartStyle === 'north'
                    ? 'bg-[var(--surface-solid)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {t('North Indian', 'उत्तर भारतीय')}
              </button>
              <button
                type="button"
                onClick={() => setChartStyle('south')}
                className={`rounded-md py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                  chartStyle === 'south'
                    ? 'bg-[var(--surface-solid)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {t('South Indian', 'दक्षिण भारतीय')}
              </button>
            </div>
          </div>

          {error && (
            <p className="m-0 text-[13px] font-medium text-[var(--bad)]" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#ffd45c] via-[#f7b500] to-[#e6a200] px-6 py-3.5 text-[15px] font-bold text-[#0b1736] shadow-lg shadow-[#f7b500]/25 hover:brightness-105 transition-all cursor-pointer"
          >
            {t('View Varshphal 2027', 'वर्ष फल 2027 देखें')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </section>

      {/* Saved Recent Clients */}
      {savedProfiles.length > 0 && (
        <section className="mt-8">
          <div className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold text-[var(--muted)]">
            <Clock className="h-3.5 w-3.5" />
            <span>{t('Recent Clients', 'पिछले क्लाइंट')}</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {savedProfiles.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 backdrop-blur-sm hover:border-[var(--gold)] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectSaved(p)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="truncate text-[13px] font-semibold text-[var(--ink)]">{p.name}</div>
                  <div className="font-mono-num truncate text-[11px] text-[var(--muted)]">
                    {p.date} · {p.city}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSaved(p.id)}
                  className="rounded p-1 text-[var(--muted)] hover:bg-[var(--bad-soft)] hover:text-[var(--bad)] cursor-pointer"
                  aria-label={t('Delete client', 'हटाएँ')}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
