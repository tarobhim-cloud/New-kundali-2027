import { PLANETS, SIGNS, type Lang, type PlanetCode } from '../lib/astroData';
import { getVargaSign, type KundliChart } from '../lib/astroEngine';

export interface ChartData {
  lagnaSign: number;
  planetsBySign: Record<number, Array<{ code: PlanetCode; retro?: boolean; deg?: number }>>;
}

export function extractChartData(chart: KundliChart, div = 1, overrideLagnaSign?: number): ChartData {
  const planetsBySign: Record<number, Array<{ code: PlanetCode; retro?: boolean; deg?: number }>> = {};
  const lagnaSign =
    overrideLagnaSign !== undefined
      ? overrideLagnaSign
      : div === 1
      ? chart.lagnaSign
      : getVargaSign(chart.lagna, div);

  (Object.keys(chart.planets) as PlanetCode[]).forEach((code) => {
    const p = chart.planets[code];
    const s = div === 1 ? p.sign : getVargaSign(p.lon, div);
    if (!planetsBySign[s]) planetsBySign[s] = [];
    planetsBySign[s].push({
      code,
      retro: p.retro && code !== 'Ra' && code !== 'Ke',
      deg: p.deg,
    });
  });

  return { lagnaSign, planetsBySign };
}

export function extractChalitChartData(chart: KundliChart): ChartData {
  const planetsBySign: Record<number, Array<{ code: PlanetCode; retro?: boolean }>> = {};
  (Object.keys(chart.planets) as PlanetCode[]).forEach((code) => {
    const p = chart.planets[code];
    const s = (chart.lagnaSign + p.chalit - 1) % 12;
    if (!planetsBySign[s]) planetsBySign[s] = [];
    planetsBySign[s].push({
      code,
      retro: p.retro && code !== 'Ra' && code !== 'Ke',
    });
  });
  return { lagnaSign: chart.lagnaSign, planetsBySign };
}

interface KundliSvgProps {
  data: ChartData;
  style: 'north' | 'south';
  lang: Lang;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

// North Indian house centers on a 300x300 viewBox
const NORTH_CENTERS: Array<[number, number, number, number]> = [
  // [cx, cy, signNumX, signNumY]
  [150, 74, 150, 126],   // H1 (top diamond)
  [76, 36, 76, 62],      // H2 (top-left triangle)
  [36, 76, 64, 76],      // H3 (left-top triangle)
  [74, 150, 124, 150],   // H4 (left diamond)
  [36, 224, 64, 224],    // H5 (left-bottom triangle)
  [76, 264, 76, 238],    // H6 (bottom-left triangle)
  [150, 226, 150, 178],  // H7 (bottom diamond)
  [224, 264, 224, 238],  // H8 (bottom-right triangle)
  [264, 224, 236, 224],  // H9 (right-bottom triangle)
  [226, 150, 176, 150],  // H10 (right diamond)
  [264, 76, 236, 76],    // H11 (right-top triangle)
  [224, 36, 224, 62],    // H12 (top-right triangle)
];

// South Indian sign positions (row, col) in 4x4 grid (signs 0=Ari..11=Pis)
const SOUTH_GRID: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3], // Ari, Tau, Gem
  [1, 3], [2, 3], [3, 3], // Can, Leo, Vir
  [3, 2], [3, 1], [3, 0], // Lib, Sco, Sag
  [2, 0], [1, 0], [0, 0], // Cap, Aqu, Pis
];

export function KundliSvg({ data, style, lang, title, subtitle, compact = false }: KundliSvgProps) {
  const labelFor = (p: { code: PlanetCode; retro?: boolean }) => {
    const base = lang === 'hi' ? PLANETS[p.code].shortHi : PLANETS[p.code].shortEn;
    return p.retro ? `${base}*` : base;
  };

  return (
    <figure className="m-0 flex flex-col">
      {title && (
        <figcaption className="mb-2 flex items-baseline justify-between gap-2">
          <span className={`font-semibold text-[var(--ink)] ${compact ? 'text-[13px]' : 'text-[14px]'}`}>{title}</span>
          {subtitle && <span className="text-[11px] text-[var(--muted)]">{subtitle}</span>}
        </figcaption>
      )}
      <div
        className="relative aspect-square w-full overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel)]"
        role="img"
        aria-label={title || (lang === 'hi' ? 'कुण्डली चार्ट' : 'Kundli chart')}
      >
        {style === 'north' ? (
          <svg viewBox="0 0 300 300" className="h-full w-full block">
            {/* Background subtle frame */}
            <rect x="6" y="6" width="288" height="288" fill="var(--surface)" stroke="var(--brand)" strokeWidth="1.6" />
            {/* Diagonals */}
            <line x1="6" y1="6" x2="294" y2="294" stroke="var(--brand)" strokeWidth="1.1" strokeOpacity="0.65" />
            <line x1="294" y1="6" x2="6" y2="294" stroke="var(--brand)" strokeWidth="1.1" strokeOpacity="0.65" />
            {/* Inner diamond */}
            <polygon points="150,6 294,150 150,294 6,150" fill="none" stroke="var(--brand)" strokeWidth="1.2" />
            {/* Subtle highlight in Lagna diamond */}
            <polygon points="150,6 222,78 150,150 78,78" fill="var(--gold)" fillOpacity="0.09" />

            {NORTH_CENTERS.map(([cx, cy, sx, sy], hIdx) => {
              const signIdx = (data.lagnaSign + hIdx) % 12;
              const list = data.planetsBySign[signIdx] || [];
              const fontSize = list.length >= 4 ? (compact ? 11 : 12) : compact ? 13 : 14;
              const perRow = list.length >= 4 ? 2 : list.length >= 2 ? 2 : 1;
              const rows: Array<typeof list> = [];
              for (let i = 0; i < list.length; i += perRow) {
                rows.push(list.slice(i, i + perRow));
              }
              return (
                <g key={hIdx}>
                  <text
                    x={sx}
                    y={sy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={compact ? 10 : 11}
                    fontWeight="600"
                    fill={hIdx === 0 ? 'var(--gold-ink)' : 'var(--muted)'}
                    className="font-mono-num"
                  >
                    {signIdx + 1}
                  </text>
                  {rows.map((row, rIdx) => {
                    const yOffset = (rIdx - (rows.length - 1) / 2) * (fontSize + 3);
                    return (
                      <text
                        key={rIdx}
                        x={cx}
                        y={cy + yOffset}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={fontSize}
                        fontWeight="700"
                        fill="var(--ink)"
                      >
                        {row.map((pl, pi) => (
                          <tspan key={pl.code} dx={pi === 0 ? 0 : 4} fill={PLANETS[pl.code].color}>
                            {labelFor(pl)}
                          </tspan>
                        ))}
                      </text>
                    );
                  })}
                  {hIdx === 0 && list.length === 0 && (
                    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="600" fill="var(--gold-ink)">
                      {lang === 'hi' ? 'लग्न' : 'Asc'}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        ) : (
          <svg viewBox="0 0 300 300" className="h-full w-full block">
            <rect x="6" y="6" width="288" height="288" fill="var(--surface)" stroke="var(--brand)" strokeWidth="1.6" />
            {/* 4x4 grid lines skipping center 2x2 */}
            <line x1="78" y1="6" x2="78" y2="294" stroke="var(--brand)" strokeWidth="1" strokeOpacity="0.6" />
            <line x1="222" y1="6" x2="222" y2="294" stroke="var(--brand)" strokeWidth="1" strokeOpacity="0.6" />
            <line x1="6" y1="78" x2="294" y2="78" stroke="var(--brand)" strokeWidth="1" strokeOpacity="0.6" />
            <line x1="6" y1="222" x2="294" y2="222" stroke="var(--brand)" strokeWidth="1" strokeOpacity="0.6" />
            <line x1="150" y1="6" x2="150" y2="78" stroke="var(--brand)" strokeWidth="1" strokeOpacity="0.6" />
            <line x1="150" y1="222" x2="150" y2="294" stroke="var(--brand)" strokeWidth="1" strokeOpacity="0.6" />
            <line x1="6" y1="150" x2="78" y2="150" stroke="var(--brand)" strokeWidth="1" strokeOpacity="0.6" />
            <line x1="222" y1="150" x2="294" y2="150" stroke="var(--brand)" strokeWidth="1" strokeOpacity="0.6" />

            {/* Center label */}
            <rect x="78" y="78" width="144" height="144" fill="var(--panel)" />
            <text x="150" y="142" textAnchor="middle" fontSize={compact ? 11 : 13} fontWeight="700" fill="var(--ink)">
              {title ? title.split(' ')[0] : lang === 'hi' ? 'कुण्डली' : 'Kundli'}
            </text>
            <text x="150" y="162" textAnchor="middle" fontSize={compact ? 10 : 11} fill="var(--muted)">
              {SIGNS[data.lagnaSign][lang]} {lang === 'hi' ? 'लग्न' : 'Asc'}
            </text>

            {SOUTH_GRID.map(([row, col], sIdx) => {
              const x = 6 + col * 72;
              const y = 6 + row * 72;
              const isLagna = sIdx === data.lagnaSign;
              const list = data.planetsBySign[sIdx] || [];
              return (
                <g key={sIdx}>
                  {isLagna && (
                    <>
                      <rect x={x + 1} y={y + 1} width="70" height="70" fill="var(--gold)" fillOpacity="0.12" />
                      <line x1={x} y1={y + 14} x2={x + 14} y2={y} stroke="var(--gold-ink)" strokeWidth="1.4" />
                    </>
                  )}
                  <text
                    x={x + 6}
                    y={y + 13}
                    fontSize={9}
                    fontWeight="600"
                    fill={isLagna ? 'var(--gold-ink)' : 'var(--muted)'}
                  >
                    {lang === 'hi' ? SIGNS[sIdx].shortHi : SIGNS[sIdx].shortEn}
                  </text>
                  {isLagna && (
                    <text x={x + 66} y={y + 13} textAnchor="end" fontSize={9} fontWeight="700" fill="var(--gold-ink)">
                      {lang === 'hi' ? 'ल' : 'Asc'}
                    </text>
                  )}
                  <text
                    x={x + 36}
                    y={y + 42}
                    textAnchor="middle"
                    fontSize={list.length >= 3 ? 11 : 13}
                    fontWeight="700"
                    fill="var(--ink)"
                  >
                    {list.slice(0, 3).map((pl, pi) => (
                      <tspan key={pl.code} dx={pi === 0 ? 0 : 3} fill={PLANETS[pl.code].color}>
                        {labelFor(pl)}
                      </tspan>
                    ))}
                  </text>
                  {list.length > 3 && (
                    <text x={x + 36} y={y + 58} textAnchor="middle" fontSize={11} fontWeight="700" fill="var(--ink)">
                      {list.slice(3).map((pl, pi) => (
                        <tspan key={pl.code} dx={pi === 0 ? 0 : 3} fill={PLANETS[pl.code].color}>
                          {labelFor(pl)}
                        </tspan>
                      ))}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </figure>
  );
}
