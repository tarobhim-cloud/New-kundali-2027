import { useState, useMemo } from 'react';
import {
  LUCKY_COLORS,
  LUCKY_DAYS,
  MONTHS,
  NAKSHATRAS,
  PLANETS,
  REMEDIES,
  SIGNS,
  type Lang,
} from '../lib/astroData';
import { formatDegShort, type BirthInput, type KundliChart } from '../lib/astroEngine';
import { computeVarshphal, formatDateTime, formatShortDate } from '../lib/varshphalEngine';
import { KundliSvg, extractChartData } from './KundliSvg';

interface VarshphalViewProps {
  chart: KundliChart;
  person: BirthInput;
  lang: Lang;
  chartStyle: 'north' | 'south';
  setChartStyle: (s: 'north' | 'south') => void;
  year: number;
}

const RATING_TEXT: Record<string, { label: [string, string]; cls: string; dot: string; bar: string }> = {
  strong: { label: ['Strong', 'प्रबल शुभ'], cls: 'text-[var(--good)]', dot: 'bg-[var(--good)]', bar: 'bg-[var(--good)]' },
  good: { label: ['Favourable', 'अनुकूल'], cls: 'text-[var(--brand)]', dot: 'bg-[var(--brand)]', bar: 'bg-[var(--brand)]' },
  mixed: { label: ['Mixed', 'मिश्रित'], cls: 'text-[var(--warn)]', dot: 'bg-[var(--warn)]', bar: 'bg-[var(--warn)]' },
  careful: { label: ['Careful', 'सावधानी'], cls: 'text-[var(--bad)]', dot: 'bg-[var(--bad)]', bar: 'bg-[var(--bad)]' },
};

const TONE_TEXT: Record<'good' | 'mixed' | 'careful', { label: [string, string]; cls: string }> = {
  good: { label: ['Favourable', 'शुभ'], cls: 'text-[var(--good)]' },
  mixed: { label: ['Mixed', 'मिश्रित'], cls: 'text-[var(--warn)]' },
  careful: { label: ['Careful', 'सावधानी'], cls: 'text-[var(--bad)]' },
};

export function VarshphalView({
  chart,
  person,
  lang,
  chartStyle,
  setChartStyle,
  year,
}: VarshphalViewProps) {
  const [selectedMonth, setSelectedMonth] = useState(0);

  const vp = useMemo(() => computeVarshphal(chart, person.date, year), [chart, person.date, year]);
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const i = lang === 'hi' ? 1 : 0;

  const activeMonth = vp.months[selectedMonth];
  const overall = RATING_TEXT[vp.overallRating];

  return (
    <div
      className="subtle-rise space-y-9 select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Clean Header — Strictly 2027 */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <h2 className="m-0 font-display text-[26px] font-bold text-[var(--ink)] tracking-tight">
            {t(`Complete Varshphal ${year}`, `सम्पूर्ण वर्ष फल ${year}`)}
          </h2>
          <p className="m-0 mt-1 text-[13px] text-[var(--muted)]">
            {t('Age', 'आयु')}: <span className="font-mono-num text-[var(--ink)] font-semibold">{vp.age}</span>
            {' · '}{t('Year Lord', 'वर्षेश')}: <strong className="text-[var(--ink)]">{PLANETS[vp.yearLord][lang]}</strong>
            {' · '}{t('Muntha', 'मुन्था')}: <strong className="text-[var(--ink)]">{SIGNS[vp.muntha][lang]} ({t(`H${vp.munthaHouse}`, `भाव ${vp.munthaHouse}`)})</strong>
            {' · '}{t('Moon Sign', 'जन्म राशि')}: <strong className="text-[var(--ink)]">{SIGNS[chart.moonSign][lang]}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono-num rounded-lg border border-[var(--gold)]/40 bg-[var(--gold-soft)] px-3 py-1 text-[13px] font-bold text-[var(--gold-ink)]">
            {year}
          </span>
          <div className="flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-0.5 text-[12px]">
            <button
              onClick={() => setChartStyle('north')}
              className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${chartStyle === 'north' ? 'bg-[var(--surface-solid)] text-[var(--ink)] shadow-sm' : 'text-[var(--muted)]'}`}
            >
              {t('North', 'उत्तर')}
            </button>
            <button
              onClick={() => setChartStyle('south')}
              className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${chartStyle === 'south' ? 'bg-[var(--surface-solid)] text-[var(--ink)] shadow-sm' : 'text-[var(--muted)]'}`}
            >
              {t('South', 'दक्षिण')}
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 01: Starting Prediction + 8 Life Area Meters */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="m-0 font-display text-[19px] font-bold text-[var(--ink)]">
            {t(`01. ${year} Key Prediction`, `01. वर्ष ${year} मुख्य प्रेडिक्शन`)}
          </h3>
          <span className={`font-display text-[14px] font-bold ${overall.cls}`}>
            {t('Overall Year', 'समग्र वर्ष')}: {overall.label[i]}
          </span>
        </div>

        <div className="rounded-xl border border-[var(--gold)]/35 bg-[var(--panel)] p-5">
          <p className="m-0 text-[15px] leading-relaxed font-medium text-[var(--ink)]">
            {lang === 'hi' ? vp.yearPrediction.headlineHi : vp.yearPrediction.headlineEn}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {vp.yearPrediction.cards.map((card) => (
              <div
                key={card.key}
                className="rounded-lg border border-[var(--line)] bg-[var(--bg)]/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-[var(--ink)]">
                    {lang === 'hi' ? card.labelHi : card.labelEn}
                  </span>
                  <span className={`text-[11px] font-semibold ${RATING_TEXT[card.tone].cls}`}>
                    {RATING_TEXT[card.tone].label[i]}
                  </span>
                </div>
                <p className="m-0 mt-1.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                  {lang === 'hi' ? card.textHi : card.textEn}
                </p>
              </div>
            ))}
          </div>

          {/* 8-Area Strength Strip from Next 12 Months */}
          <div className="mt-4 grid gap-x-5 gap-y-2 border-t border-[var(--line)] pt-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {vp.areaSummary.map((ar) => {
              const rt = RATING_TEXT[ar.rating];
              return (
                <div key={ar.k} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-[var(--ink)]">{lang === 'hi' ? ar.hi : ar.en}</span>
                    <span className={`font-mono-num font-semibold ${rt.cls}`}>{ar.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--line)]">
                    <div
                      className={`h-full rounded-full ${rt.bar}`}
                      style={{ width: `${ar.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Slim Lucky Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-[var(--line)] pt-3 text-[12.5px] text-[var(--muted)]">
            <span>
              {t('Best Months', 'श्रेष्ठ महीने')}:{' '}
              <strong className="text-[var(--good)]">
                {vp.bestMonths.map((mi) => MONTHS[mi][i]).slice(0, 5).join(', ') || '—'}
              </strong>
            </span>
            <span>
              {t('Lucky Day', 'शुभ वार')}: <strong className="text-[var(--ink)]">{LUCKY_DAYS[vp.yearLord][i]}</strong>
            </span>
            <span>
              {t('Lucky Color', 'शुभ रंग')}: <strong className="text-[var(--ink)]">{LUCKY_COLORS[vp.yearLord][i]}</strong>
            </span>
            <span>
              {t('Personal Year', 'मूलांक वर्ष')}: <strong className="font-mono-num text-[var(--ink)]">{vp.personalYear}</strong>
            </span>
            {vp.dashaChangesCount > 0 && (
              <span>
                {t('Dasha Shifts', 'दशा बदलाव')}: <strong className="font-mono-num text-[var(--ink)]">{vp.dashaChangesCount}</strong>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 02: Next 12 Months — Interactive Month-wise Breakdown (Gm + q9) */}
      <section className="space-y-4 border-t border-[var(--line)] pt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="m-0 font-display text-[19px] font-bold text-[var(--ink)]">
            {t(`02. My Next 12 Months (${year})`, `02. मेरे अगले 12 महीने — महीना-वार फलादेश (${year})`)}
          </h3>
          <span className="text-[12px] text-[var(--muted)]">
            {t('Click any month for full dasha, area ratings, transits, dates & remedies', 'किसी भी माह पर क्लिक कर दशा, 8 क्षेत्र फल, गोचर, तिथियाँ व उपाय देखें')}
          </span>
        </div>

        {/* Quick Favourable vs Careful Months Highlight */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-4 py-2.5 text-[12.5px]">
          <span>
            <strong className="text-[var(--good)]">{t('Most Favourable Months', 'सबसे अनुकूल महीने')}:</strong>{' '}
            <span className="text-[var(--ink)]">
              {vp.bestMonths.length > 0
                ? vp.bestMonths.map((mi) => MONTHS[mi][i]).join(', ')
                : t('Mixed across year', 'पूरे वर्ष मिश्रित')}
            </span>
          </span>
          {vp.carefulMonths.length > 0 && (
            <span>
              <strong className="text-[var(--bad)]">{t('Careful Months', 'सावधानी वाले महीने')}:</strong>{' '}
              <span className="text-[var(--ink)]">
                {vp.carefulMonths.map((mi) => MONTHS[mi][i]).join(', ')}
              </span>
            </span>
          )}
        </div>

        {/* 12 Month Interactive Selector */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {vp.months.map((m) => {
            const active = m.monthIdx === selectedMonth;
            const rt = RATING_TEXT[m.rating];
            const shiftCount = m.ingresses.length;
            return (
              <button
                key={m.monthIdx}
                type="button"
                onClick={() => setSelectedMonth(m.monthIdx)}
                className={`flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--gold)] bg-[var(--brand)] text-white shadow-md'
                    : 'border-[var(--line)] bg-[var(--panel)] text-[var(--ink)] hover:border-[var(--gold)]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-[13px] font-semibold">{lang === 'hi' ? m.nameHi : m.nameEn.slice(0, 3)}</span>
                  <span className={`h-2 w-2 rounded-full ${active ? 'bg-[#ffd45c]' : rt.dot}`} />
                </div>
                <span className={`font-mono-num text-[11px] mt-0.5 ${active ? 'text-white/85' : rt.cls}`}>
                  {rt.label[i]} · {shiftCount > 0 ? t(`${shiftCount} shift${shiftCount > 1 ? 's' : ''}`, `${shiftCount} गोचर`) : `${m.overallScore}%`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Month Complete Prediction Card (q9) */}
        <div className="space-y-5 rounded-xl border border-[var(--gold)]/35 bg-[var(--panel)] p-5">
          {/* Header & Overall Verdict */}
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] pb-3.5">
            <div>
              <h4 className="m-0 font-display text-[21px] font-bold text-[var(--ink)]">
                {lang === 'hi' ? activeMonth.nameHi : activeMonth.nameEn} {year}
              </h4>
              <p className="m-0 mt-1 text-[13.5px] leading-relaxed text-[var(--ink)]">
                {lang === 'hi' ? activeMonth.summaryHi : activeMonth.summaryEn}
              </p>
              <p className="m-0 mt-1.5 text-[12px] text-[var(--muted)]">
                {t('Running Dasha', 'चल रही दशा')}:{' '}
                <strong className="text-[var(--ink)]">
                  {PLANETS[activeMonth.md][lang]} › {PLANETS[activeMonth.ad][lang]} › {PLANETS[activeMonth.pd][lang]}
                </strong>
                {' · '}{t('Mudda', 'मुद्दा')}: <strong className="text-[var(--ink)]">{PLANETS[activeMonth.muddaLord][lang]}</strong>
              </p>
            </div>
            <span className={`shrink-0 rounded-lg border border-[var(--line)] bg-[var(--bg)]/70 px-3 py-1 font-display text-[13.5px] font-bold ${RATING_TEXT[activeMonth.rating].cls}`}>
              {RATING_TEXT[activeMonth.rating].label[i]} · <span className="font-mono-num">{activeMonth.overallScore}%</span>
            </span>
          </div>

          {/* What Will Be Good vs What Challenges to Expect */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-[var(--good)]/30 bg-[var(--bg)]/55 p-4">
              <h5 className="m-0 mb-2 text-[13.5px] font-bold text-[var(--good)]">
                {t('What Works in Your Favour', 'इस माह क्या अच्छा रहेगा')}
              </h5>
              <ul className="m-0 space-y-1.5 pl-4 text-[13px] leading-relaxed text-[var(--ink)]">
                {activeMonth.positives.map((item, idx) => (
                  <li key={idx}>{item[i]}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--warn)]/35 bg-[var(--bg)]/55 p-4">
              <h5 className="m-0 mb-2 text-[13.5px] font-bold text-[var(--warn)]">
                {t('Challenges & Precautions', 'इस माह क्या चैलेंजेस रहेंगे')}
              </h5>
              <ul className="m-0 space-y-1.5 pl-4 text-[13px] leading-relaxed text-[var(--ink)]">
                {activeMonth.challenges.map((item, idx) => (
                  <li key={idx}>{item[i]}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Monthly 8 Life Areas Verdict (Q9 + Caution Downgrade WC/XC) */}
          <div>
            <h5 className="m-0 mb-2 text-[13.5px] font-bold text-[var(--ink)]">
              {t('Life Area Forecast This Month', 'इस माह जीवन के 8 क्षेत्रों का फल')}
            </h5>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {activeMonth.monthAreas.map((ar) => {
                const rt = RATING_TEXT[ar.rating];
                const notes = lang === 'hi' ? ar.notesHi : ar.notesEn;
                return (
                  <div
                    key={ar.k}
                    className="rounded-lg border border-[var(--line)] bg-[var(--bg)]/55 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-bold text-[var(--ink)]">
                        {lang === 'hi' ? ar.hi : ar.en}
                      </span>
                      <span className={`text-[11px] font-semibold ${rt.cls}`}>
                        {rt.label[i]}
                      </span>
                    </div>
                    <p className="m-0 mt-1 text-[12px] leading-relaxed text-[var(--ink)]/90">
                      {lang === 'hi' ? ar.verdictHi : ar.verdictEn}
                    </p>
                    {notes.length > 0 && (
                      <p className="m-0 mt-1 text-[11px] leading-snug text-[var(--muted)]">
                        {notes.join(' · ')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Event Windows Active This Month (from Ai) */}
          {activeMonth.monthEvents.length > 0 && (
            <div className="rounded-lg border border-[var(--gold)]/30 bg-[var(--bg)]/45 p-4">
              <h5 className="m-0 mb-2 text-[13.5px] font-bold text-[var(--ink)]">
                {t('Key Event Windows This Month', 'इस माह सक्रिय शुभ व सावधानी के योग')}
              </h5>
              <ul className="m-0 list-none divide-y divide-[var(--line)]/70 p-0 text-[12.5px]">
                {activeMonth.monthEvents.map((ev, idx) => (
                  <li key={`${ev.k}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                    <span className={ev.bad ? 'font-semibold text-[var(--bad)]' : 'font-semibold text-[var(--good)]'}>
                      {ev.bad ? '⚠ ' : '✦ '}
                      {lang === 'hi' ? ev.nameHi : ev.nameEn}
                    </span>
                    <span className="font-mono-num text-[11.5px] text-[var(--muted)]">
                      {formatShortDate(ev.start, person.tzOffset, lang)} – {formatShortDate(ev.end, person.tzOffset, lang)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Chronological Changes: Sign Changes + Antardasha + Pratyantar + Mudda (q9.changes) */}
          <div className="rounded-lg border border-[var(--line)] bg-[var(--bg)]/45 p-4">
            <h5 className="m-0 mb-2 text-[13.5px] font-bold text-[var(--ink)]">
              {t('Changes This Month (Transits & Dasha Shifts)', 'इस माह के गोचर व दशा परिवर्तन (तिथि-क्रम अनुसार)')}
            </h5>
            {activeMonth.changes.length > 0 ? (
              <ul className="m-0 list-none divide-y divide-[var(--line)]/70 p-0 text-[12.5px]">
                {activeMonth.changes.map((ch, idx) => {
                  const toneCls =
                    ch.tone === 'good'
                      ? 'text-[var(--good)]'
                      : ch.tone === 'warn'
                      ? 'text-[var(--warn)]'
                      : 'text-[var(--brand)]';
                  const tagLabel =
                    ch.kind === 'ad'
                      ? t('Antardasha', 'अन्तर्दशा')
                      : ch.kind === 'pd'
                      ? t('Pratyantar', 'प्रत्यन्तर')
                      : ch.kind === 'mudda'
                      ? t('Mudda', 'मुद्दा')
                      : ch.tone === 'good'
                      ? t('Good Transit', 'शुभ गोचर')
                      : t('Careful Transit', 'सावधानी गोचर');
                  return (
                    <li key={idx} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                      <div className="min-w-0 flex-1 text-[var(--ink)]">
                        <span className={`mr-2 text-[11px] font-bold uppercase ${toneCls}`}>
                          [{tagLabel}]
                        </span>
                        <span className="leading-relaxed">{lang === 'hi' ? ch.textHi : ch.textEn}</span>
                      </div>
                      <span className="font-mono-num shrink-0 text-[11.5px] font-semibold text-[var(--gold-ink)]">
                        {formatShortDate(ch.date, person.tzOffset, lang)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="m-0 text-[13px] text-[var(--muted)]">
                {t('No major sign or dasha shifts — existing placements stay steady.', 'इस माह कोई बड़ा राशि या दशा परिवर्तन नहीं है; ग्रह वर्तमान स्थिति में स्थिर रहेंगे।')}
              </p>
            )}
          </div>

          {/* Active Transiting Planets Table (All 8 Planets) */}
          <div className="overflow-x-auto">
            <h5 className="m-0 mb-2 text-[13.5px] font-bold text-[var(--ink)]">
              {t('All 8 Active Planets & Their Effect', 'इस माह सक्रिय सभी 8 ग्रहों की स्थिति व प्रभाव')}
            </h5>
            <table className="w-full min-w-[660px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--line)] text-[12px] text-[var(--muted)]">
                  <th className="py-2 pr-3">{t('Planet', 'ग्रह')}</th>
                  <th className="py-2 pr-3">{t('Transit Sign', 'गोचर राशि')}</th>
                  <th className="py-2 pr-3">{t('House (Moon / Lagna)', 'भाव (चन्द्र / लग्न से)')}</th>
                  <th className="py-2 pr-3">{t('Effect', 'प्रभाव')}</th>
                  <th className="py-2 text-right">{t('Status', 'स्थिति')}</th>
                </tr>
              </thead>
              <tbody>
                {activeMonth.activeTransits.map((tr) => {
                  const tone = TONE_TEXT[tr.tone];
                  return (
                    <tr key={tr.planet} className="border-b border-[var(--line)]/70 last:border-b-0">
                      <td className="py-2.5 pr-3 font-semibold whitespace-nowrap" style={{ color: PLANETS[tr.planet].color }}>
                        {PLANETS[tr.planet][lang]}
                        {tr.retro && tr.planet !== 'Ra' && tr.planet !== 'Ke' && (
                          <span className="ml-1 text-[11px] font-normal text-[var(--warn)]">{t('(R)', '(वक्री)')}</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap text-[var(--ink)]">
                        <span className="font-medium">{SIGNS[tr.sign][lang]}</span>
                        <span className="ml-1.5 font-mono-num text-[11px] text-[var(--muted)]">
                          {formatDegShort(tr.deg)}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap font-mono-num text-[var(--ink)]">
                        {t(`H${tr.fromMoon}`, `${tr.fromMoon}वाँ`)}
                        <span className="mx-1 text-[var(--muted)]">/</span>
                        <span className="text-[var(--muted)]">{t(`H${tr.fromLagna}`, `${tr.fromLagna}वाँ`)}</span>
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--ink)]">
                        {lang === 'hi' ? tr.effectHi : tr.effectEn}
                      </td>
                      <td className={`py-2.5 text-right whitespace-nowrap text-[12px] font-semibold ${tone.cls}`}>
                        {tone.label[i]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Targeted Monthly Remedies + 108x Mantra */}
          <div className="rounded-lg border border-[var(--gold)]/30 bg-[var(--bg)]/55 p-4 space-y-3">
            <h5 className="m-0 text-[13.5px] font-bold text-[var(--gold-ink)]">
              {t(`Remedies & Mantra for ${activeMonth.nameEn} ${year}`, `${activeMonth.nameHi} ${year} के उपाय व मन्त्र`)}
            </h5>
            <p className="m-0 rounded border border-[var(--gold)]/25 bg-[var(--gold-soft)]/50 px-3 py-2 text-[12.5px] leading-relaxed font-medium text-[var(--ink)]">
              {lang === 'hi' ? activeMonth.mantraLineHi : activeMonth.mantraLineEn}
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {activeMonth.remedyPlanets.map((rp) => (
                <div key={rp} className="rounded-lg border border-[var(--line)] bg-[var(--panel)]/80 p-3">
                  <div className="text-[12.5px] font-bold" style={{ color: PLANETS[rp].color }}>
                    {PLANETS[rp][lang]} {t('Remedy', 'उपाय')}
                  </div>
                  <p className="m-0 mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                    {REMEDIES[rp][i]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Shubh Dates (Jg - R5) vs Caution Dates (R5) */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--line)] pt-3 text-[12.5px]">
            <span className="text-[var(--ink)]">
              <strong className="text-[var(--good)]">{t('Shubh Dates', 'शुभ तिथियाँ')}:</strong>{' '}
              <span className="font-mono-num font-semibold text-[var(--good)]">
                {activeMonth.goodDates.join(', ') || '—'}
              </span>
            </span>
            {activeMonth.badDates.length > 0 && (
              <span className="text-[var(--ink)]">
                <strong className="text-[var(--bad)]">{t('Caution Dates', 'सावधानी तिथियाँ')}:</strong>{' '}
                <span className="font-mono-num font-semibold text-[var(--bad)]">
                  {activeMonth.badDates.join(', ')}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* All 12 Months at a Glance Table (Gm mo-glance) */}
        <div className="overflow-x-auto pt-2">
          <h4 className="m-0 mb-2 text-[14px] font-semibold text-[var(--muted)]">
            {t(`The 12 Months at a Glance (${year})`, `सभी 12 महीने एक नज़र में (${year})`)}
          </h4>
          <table className="w-full min-w-[660px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--line)] text-[11.5px] text-[var(--muted)]">
                <th className="py-2 pr-3">{t('Month', 'माह')}</th>
                <th className="py-2 pr-3">{t('Rating', 'फल')}</th>
                <th className="py-2 pr-3">{t('Best For / Careful With', 'सबसे अच्छा / सावधानी')}</th>
                <th className="py-2">{t('Key Sign Changes', 'मुख्य राशि परिवर्तन')}</th>
              </tr>
            </thead>
            <tbody>
              {vp.months.map((m) => {
                const rt = RATING_TEXT[m.rating];
                const sortedAreas = [...m.monthAreas].sort((a, b) => b.score - a.score);
                const topTwo = sortedAreas.slice(0, 2).map((a) => (lang === 'hi' ? a.hi : a.en.toLowerCase()));
                const weakest = sortedAreas[sortedAreas.length - 1];
                const keyShifts = m.ingresses.filter((ev) => ['Ju', 'Sa', 'Ra', 'Ma', 'Su'].includes(ev.planet));
                return (
                  <tr
                    key={m.monthIdx}
                    onClick={() => setSelectedMonth(m.monthIdx)}
                    className={`border-b border-[var(--line)]/70 cursor-pointer transition-colors hover:bg-[var(--panel)] ${
                      m.monthIdx === selectedMonth ? 'bg-[var(--gold-soft)]/50' : ''
                    }`}
                  >
                    <td className="py-2 pr-3 font-semibold whitespace-nowrap text-[var(--ink)]">
                      {lang === 'hi' ? m.nameHi : m.nameEn.slice(0, 3)} {year}
                    </td>
                    <td className={`py-2 pr-3 whitespace-nowrap font-semibold ${rt.cls}`}>
                      {rt.label[i]}
                    </td>
                    <td className="py-2 pr-3 text-[var(--ink)]">
                      {lang === 'hi'
                        ? `${topTwo.join(' और ')} के लिए उत्तम; ${weakest.hi} में सावधानी।`
                        : `Best for ${topTwo.join(' & ')}; go carefully with ${weakest.en.toLowerCase()}.`}
                    </td>
                    <td className="py-2 text-[var(--muted)]">
                      {keyShifts.length > 0
                        ? keyShifts.map((s) => `${PLANETS[s.planet][lang]}→${SIGNS[s.toSign][lang]}`).join(', ')
                        : t('Steady', 'स्थिर')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 03: Event Timing Windows from Next 12 Months (Ai + Yg) */}
      <section className="space-y-4 border-t border-[var(--line)] pt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="m-0 font-display text-[19px] font-bold text-[var(--ink)]">
            {t(`03. Likely Events & Caution Periods (${year})`, `03. शुभ घटनाएँ व सावधानी की अवधि (${year})`)}
          </h3>
          <span className="text-[12px] text-[var(--muted)]">
            {t('Computed from Dasha + Jupiter/Saturn double transit', 'दशा व गुरु-शनि दोहरे गोचर के आधार पर')}
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Favourable Events */}
          <div className="space-y-3 rounded-xl border border-[var(--good)]/30 bg-[var(--panel)] p-4">
            <h4 className="m-0 text-[14.5px] font-bold text-[var(--good)]">
              {t('Favourable events and when they are likely', 'शुभ घटनाएँ और उनका सम्भावित समय')}
            </h4>
            {vp.favourableEvents.length > 0 ? (
              <div className="divide-y divide-[var(--line)]/70">
                {vp.favourableEvents.map((ev, idx) => (
                  <div key={`${ev.k}-${idx}`} className="py-3 first:pt-1 last:pb-1 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-[var(--ink)]">
                        ✦ {lang === 'hi' ? ev.nameHi : ev.nameEn}
                      </span>
                      <span className="font-mono-num text-[11.5px] font-semibold text-[var(--good)]">
                        {formatShortDate(ev.start, person.tzOffset, lang)} – {formatShortDate(ev.end, person.tzOffset, lang)}
                        {' · '}{ev.conf === 'high' ? t('High', 'प्रबल') : t('Medium', 'मध्यम')}
                      </span>
                    </div>
                    <p className="m-0 text-[12px] leading-relaxed text-[var(--muted)]">
                      <strong className="text-[var(--ink)]">{t('Why', 'कारण')}:</strong>{' '}
                      {(lang === 'hi' ? ev.whyHi : ev.whyEn).join('; ')}.
                    </p>
                    <p className="m-0 text-[12px] leading-relaxed text-[var(--muted)]">
                      <strong className="text-[var(--gold-ink)]">{t('Remedy', 'उपाय')}:</strong>{' '}
                      {lang === 'hi' ? ev.fixHi : ev.fixEn}{' '}
                      ({PLANETS[ev.lord][lang]}: &ldquo;{ev.mantra}&rdquo; {lang === 'hi' ? `${ev.dayHi} को 108 बार` : `108× on ${ev.dayEn}s`})
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="m-0 text-[13px] text-[var(--muted)]">
                {t('Steady year without sharp peak clusters — follow your best monthly windows above.', 'कोई विशेष तीव्र योग नहीं — ऊपर दिए गए शुभ महीनों में पहल करें।')}
              </p>
            )}
          </div>

          {/* Careful Periods */}
          <div className="space-y-3 rounded-xl border border-[var(--bad)]/30 bg-[var(--panel)] p-4">
            <h4 className="m-0 text-[14.5px] font-bold text-[var(--bad)]">
              {t('Periods that need care, and what to do', 'सावधानी की अवधि और उपाय')}
            </h4>
            {vp.carefulEvents.length > 0 ? (
              <div className="divide-y divide-[var(--line)]/70">
                {vp.carefulEvents.map((ev, idx) => (
                  <div key={`${ev.k}-${idx}`} className="py-3 first:pt-1 last:pb-1 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-[var(--ink)]">
                        ⚠ {lang === 'hi' ? ev.nameHi : ev.nameEn}
                      </span>
                      <span className="font-mono-num text-[11.5px] font-semibold text-[var(--bad)]">
                        {formatShortDate(ev.start, person.tzOffset, lang)} – {formatShortDate(ev.end, person.tzOffset, lang)}
                        {' · '}{ev.conf === 'high' ? t('Careful', 'अधिक सावधानी') : t('Moderate', 'मध्यम')}
                      </span>
                    </div>
                    <p className="m-0 text-[12px] leading-relaxed text-[var(--muted)]">
                      <strong className="text-[var(--ink)]">{t('Why', 'कारण')}:</strong>{' '}
                      {(lang === 'hi' ? ev.whyHi : ev.whyEn).join('; ')}.
                    </p>
                    <p className="m-0 text-[12px] leading-relaxed text-[var(--muted)]">
                      <strong className="text-[var(--gold-ink)]">{t('Remedy', 'उपाय')}:</strong>{' '}
                      {lang === 'hi' ? ev.fixHi : ev.fixEn}{' '}
                      ({PLANETS[ev.lord][lang]}: &ldquo;{ev.mantra}&rdquo; {lang === 'hi' ? `${ev.dayHi} को 108 बार` : `108× on ${ev.dayEn}s`})
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="m-0 text-[13px] text-[var(--muted)]">
                {t('No prolonged caution windows triggered in 2027.', 'वर्ष 2027 में कोई बड़ी दीर्घकालिक सावधानी अवधि नहीं बन रही है।')}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 04: Problems & Their Remedies (Kg) */}
      <section className="space-y-4 border-t border-[var(--line)] pt-7">
        <h3 className="m-0 font-display text-[19px] font-bold text-[var(--ink)]">
          {t(`04. Key Challenges & Targeted Remedies (${year})`, `04. समस्याएँ और उनके उपाय (${year})`)}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4">
          <table className="w-full min-w-[620px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--line)] text-[12px] text-[var(--muted)]">
                <th className="py-2 pr-3">{t('Planet', 'ग्रह')}</th>
                <th className="py-2 pr-3">{t('Problem / Reason', 'समस्या / कारण')}</th>
                <th className="py-2">{t('Remedy & Mantra', 'उपाय व मन्त्र')}</th>
              </tr>
            </thead>
            <tbody>
              {vp.problemsRemedies.map((pr) => (
                <tr key={pr.planet} className="border-b border-[var(--line)]/70 last:border-b-0">
                  <td className="py-2.5 pr-3 font-bold whitespace-nowrap" style={{ color: PLANETS[pr.planet].color }}>
                    {PLANETS[pr.planet][lang]}
                  </td>
                  <td className="py-2.5 pr-3 text-[var(--ink)]">
                    {lang === 'hi' ? pr.reasonHi : pr.reasonEn}
                  </td>
                  <td className="py-2.5 text-[var(--muted)]">
                    <div>{lang === 'hi' ? pr.remedyHi : pr.remedyEn}</div>
                    <div className="mt-0.5 text-[11.5px] font-medium text-[var(--gold-ink)]">
                      &ldquo;{pr.mantra}&rdquo; ({lang === 'hi' ? `${pr.dayHi} को 108 बार` : `108× on ${pr.dayEn}s`})
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 05: Varsha & Birth Kundli Side by Side */}
      <section className="space-y-4 border-t border-[var(--line)] pt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="m-0 font-display text-[19px] font-bold text-[var(--ink)]">
            {t(`05. Varsha & Birth Chart (${year})`, `05. वर्ष कुण्डली व जन्म कुण्डली (${year})`)}
          </h3>
          <span className="font-mono-num text-[12px] text-[var(--muted)]">
            {t('Varsha Pravesh', 'वर्ष प्रवेश')}: {formatDateTime(vp.sr, person.tzOffset, lang)} · {SIGNS[vp.vc.lagnaSign][lang]} {formatDegShort(vp.vc.lagnaDeg)}
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <KundliSvg
            data={extractChartData(vp.vc, 1)}
            style={chartStyle}
            lang={lang}
            title={t(`Varsha Kundli ${year}`, `वर्ष कुण्डली ${year}`)}
            subtitle={`${SIGNS[vp.vc.lagnaSign][lang]} · ${NAKSHATRAS[vp.vc.nak][lang]}`}
          />
          <KundliSvg
            data={extractChartData(chart, 1)}
            style={chartStyle}
            lang={lang}
            title={t('Birth Chart', 'जन्म कुण्डली')}
            subtitle={`${SIGNS[chart.lagnaSign][lang]} · ${NAKSHATRAS[chart.nak][lang]}`}
          />
        </div>
      </section>

      {/* SECTION 06: Major 2027 Shifts, Eclipses, Retrogrades & Annual Remedies */}
      <section className="grid gap-7 border-t border-[var(--line)] pt-7 lg:grid-cols-2">
        <div className="space-y-4">
          <h3 className="m-0 font-display text-[18px] font-bold text-[var(--ink)]">
            {t(`06. Key Events & Sade Sati (${year})`, `06. प्रमुख गोचर, ग्रहण व साढ़ेसाती (${year})`)}
          </h3>

          <div className="rounded-lg border border-[var(--line)] bg-[var(--panel)] p-3.5 text-[13px]">
            <strong>{t('Sade Sati / Dhaiya', 'साढ़ेसाती / ढैय्या')}: </strong>
            <span className={vp.sadeSatiInYear || vp.dhaiyaInYear ? 'font-semibold text-[var(--warn)]' : 'font-semibold text-[var(--good)]'}>
              {vp.sadeSatiInYear
                ? t('Sade Sati active — stay steady & patient.', 'साढ़ेसाती सक्रिय — धैर्य व अनुशासन रखें।')
                : vp.dhaiyaInYear
                ? t('Shani Dhaiya active — avoid hasty career steps.', 'शनि ढैय्या सक्रिय — जल्दबाज़ी से बचें।')
                : t('Not active in 2027.', 'वर्ष 2027 में सक्रिय नहीं है।')}
            </span>
          </div>

          {vp.slowTransits.length > 0 && (
            <div>
              <h4 className="m-0 mb-1.5 text-[12.5px] font-semibold text-[var(--muted)]">
                {t('Major Slow Transits', 'बड़े ग्रह परिवर्तन (गुरु / शनि / राहु)')}
              </h4>
              <ul className="m-0 list-none divide-y divide-[var(--line)]/70 p-0 text-[13px]">
                {vp.slowTransits.map((st, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2 py-1.5">
                    <span className="text-[var(--ink)]">
                      <strong>{PLANETS[st.planet][lang]}</strong> → {SIGNS[st.toSign][lang]}
                      <span className="ml-1.5 text-[12px] text-[var(--muted)]">
                        ({t(`H${st.fromMoon} from Moon`, `चन्द्र से ${st.fromMoon}वाँ`)})
                      </span>
                    </span>
                    <span className="font-mono-num text-[12px] text-[var(--muted)]">
                      {formatShortDate(st.date, person.tzOffset, lang)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {vp.eclipses.length > 0 && (
            <div>
              <h4 className="m-0 mb-1.5 text-[12.5px] font-semibold text-[var(--muted)]">
                {t('Eclipses in 2027', 'वर्ष 2027 के ग्रहण')}
              </h4>
              <ul className="m-0 list-none divide-y divide-[var(--line)]/70 p-0 text-[13px]">
                {vp.eclipses.map((ec, idx) => (
                  <li key={idx} className="flex items-center justify-between py-1.5">
                    <span className="text-[var(--ink)]">
                      {ec.solar ? t('Solar Eclipse', 'सूर्य ग्रहण') : t('Lunar Eclipse', 'चन्द्र ग्रहण')} · {SIGNS[ec.sign][lang]} ({t(`H${ec.houseFromMoon}`, `भाव ${ec.houseFromMoon}`)})
                    </span>
                    <span className="font-mono-num text-[12px] text-[var(--muted)]">
                      {formatShortDate(ec.date, person.tzOffset, lang)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="m-0 mb-1.5 text-[12.5px] font-semibold text-[var(--muted)]">
              {t('Retrograde Windows', 'वक्री ग्रह अवधि')}
            </h4>
            <table className="w-full border-collapse text-left text-[12px]">
              <tbody>
                {vp.retrogrades.map((r, idx) => (
                  <tr key={idx} className="border-b border-[var(--line)]/70 last:border-b-0">
                    <td className="py-1.5 font-semibold text-[var(--ink)]">{PLANETS[r.planet][lang]}</td>
                    <td className="py-1.5 text-[var(--muted)]">{SIGNS[r.sign][lang]}</td>
                    <td className="py-1.5 text-right font-mono-num text-[var(--ink)]">
                      {formatShortDate(r.start, person.tzOffset, lang)} – {formatShortDate(r.end, person.tzOffset, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="m-0 font-display text-[18px] font-bold text-[var(--ink)]">
            {t(`07. Simple Annual Remedies (${year})`, `07. वर्ष ${year} के सरल वार्षिक उपाय`)}
          </h3>
          {vp.remedyPlanets.map((rp) => (
            <div key={rp} className="rounded-lg border border-[var(--line)] bg-[var(--panel)] p-3.5">
              <div className="text-[13.5px] font-bold text-[var(--ink)]">
                {PLANETS[rp][lang]} {t('Remedy', 'उपाय')}
              </div>
              <p className="m-0 mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                {REMEDIES[rp][i]}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
