import {
  DEBIL_SIGN,
  EXALT_SIGN,
  KARANAS,
  NAKSHATRAS,
  NATURAL_FRIENDS,
  OWN_SIGNS,
  PAN_YOGAS,
  PLANET_ORDER,
  SEVEN_PLANETS,
  SIGNS,
  TITHIS,
  VARAS,
  VIM_ORDER,
  VIM_YEARS,
  YOGINI_ORDER,
  type PlanetCode,
  type SevenPlanet,
} from './astroData';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function norm360(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

export function normSign(lon: number): number {
  return Math.floor(norm360(lon) / 30);
}

export function degInSign(lon: number): number {
  return norm360(lon) % 30;
}

export function formatDeg(deg: number): string {
  const d = Math.floor(deg);
  const mFull = (deg - d) * 60;
  const m = Math.floor(mFull);
  const s = Math.floor((mFull - m) * 60);
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″`;
}

export function formatDegShort(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}′`;
}

export function toJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

export function lahiriAyanamsa(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  return 23.85675 + 1.396042 * t + 0.000308 * t * t;
}

function solveKepler(Mrad: number, e: number): number {
  let E = Mrad;
  for (let i = 0; i < 6; i++) {
    E = E - (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
  }
  return E;
}

interface OrbitalElements {
  L0: number;
  L1: number;
  w0: number;
  w1: number;
  e0: number;
  e1: number;
  a: number;
  i0: number;
  O0: number;
  O1: number;
}

const PLANET_ELEMENTS: Record<'Me' | 'Ve' | 'Ma' | 'Ju' | 'Sa', OrbitalElements> = {
  Me: { L0: 252.250906, L1: 149472.6746358, w0: 77.456119, w1: 1.5564776, e0: 0.20563175, e1: 0.000020407, a: 0.38709831, i0: 7.004986, O0: 48.330893, O1: 1.1861883 },
  Ve: { L0: 181.979801, L1: 58517.8156760, w0: 131.563703, w1: 1.4022288, e0: 0.00677192, e1: -0.000047765, a: 0.72332982, i0: 3.394662, O0: 76.679920, O1: 0.9011206 },
  Ma: { L0: 355.433000, L1: 19140.2993039, w0: 336.060234, w1: 1.8410449, e0: 0.09340065, e1: 0.000090484, a: 1.52367934, i0: 1.849726, O0: 49.558093, O1: 0.7720959 },
  Ju: { L0: 34.351519, L1: 3034.9056606, w0: 14.331207, w1: 1.6126352, e0: 0.04849793, e1: 0.000163225, a: 5.2026032, i0: 1.303267, O0: 100.464407, O1: 1.0209774 },
  Sa: { L0: 50.077444, L1: 1222.1138488, w0: 93.057237, w1: 1.9637613, e0: 0.05554814, e1: -0.000346641, a: 9.5549091, i0: 2.488879, O0: 113.665503, O1: 0.8770880 },
};

function earthHelioXY(t: number): { x: number; y: number; sunTropLon: number } {
  const L = norm360(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
  const M = norm360(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
  const Mrad = M * DEG2RAD;
  const C =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const sunTropLon = norm360(L + C);
  const e = 0.016708634 - 0.000042037 * t;
  const v = (M + C) * DEG2RAD;
  const R = (1.000001018 * (1 - e * e)) / (1 + e * Math.cos(v));
  const earthLon = norm360(sunTropLon + 180) * DEG2RAD;
  return { x: R * Math.cos(earthLon), y: R * Math.sin(earthLon), sunTropLon };
}

function moonTropLon(t: number): number {
  const Lp = norm360(218.3164477 + 481267.88123421 * t - 0.0015786 * t * t);
  const D = norm360(297.8501921 + 445267.1114034 * t - 0.0018819 * t * t);
  const M = norm360(357.5291092 + 35999.0502909 * t - 0.0001536 * t * t);
  const Mp = norm360(134.9633964 + 477198.8675055 * t + 0.0087414 * t * t);
  const F = norm360(93.2720950 + 483202.0175233 * t - 0.0036539 * t * t);

  const d = D * DEG2RAD;
  const m = M * DEG2RAD;
  const mp = Mp * DEG2RAD;
  const f = F * DEG2RAD;

  const lon =
    Lp +
    6.288774 * Math.sin(mp) +
    1.274027 * Math.sin(2 * d - mp) +
    0.658314 * Math.sin(2 * d) +
    0.213618 * Math.sin(2 * mp) -
    0.185116 * Math.sin(m) -
    0.114332 * Math.sin(2 * f) +
    0.058793 * Math.sin(2 * d - 2 * mp) +
    0.057066 * Math.sin(2 * d - m - mp) +
    0.053322 * Math.sin(2 * d + mp) +
    0.045758 * Math.sin(2 * d - m) -
    0.040923 * Math.sin(m - mp) -
    0.034720 * Math.sin(d) -
    0.030383 * Math.sin(m + mp) +
    0.015327 * Math.sin(2 * d - 2 * f) -
    0.012528 * Math.sin(mp + 2 * f) +
    0.010980 * Math.sin(mp - 2 * f) +
    0.010675 * Math.sin(4 * d - mp);
  return norm360(lon);
}

export function getPlanetSiderealLon(code: PlanetCode, date: Date): number {
  const jd = toJulianDay(date);
  const t = (jd - 2451545.0) / 36525.0;
  const ayan = lahiriAyanamsa(jd);

  if (code === 'Su') {
    const earth = earthHelioXY(t);
    return norm360(earth.sunTropLon - ayan);
  }
  if (code === 'Mo') {
    return norm360(moonTropLon(t) - ayan);
  }
  if (code === 'Ra') {
    const omega = norm360(125.04452 - 1934.136261 * t + 0.0020708 * t * t);
    return norm360(omega - ayan);
  }
  if (code === 'Ke') {
    const omega = norm360(125.04452 - 1934.136261 * t + 0.0020708 * t * t);
    return norm360(omega + 180 - ayan);
  }

  const el = PLANET_ELEMENTS[code];
  const L = norm360(el.L0 + el.L1 * t);
  const w = norm360(el.w0 + el.w1 * t);
  const O = norm360(el.O0 + el.O1 * t);
  const e = el.e0 + el.e1 * t;
  const M = norm360(L - w) * DEG2RAD;
  const E = solveKepler(M, e);
  const xv = el.a * (Math.cos(E) - e);
  const yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.sqrt(xv * xv + yv * yv);

  const wArg = (w - O) * DEG2RAD;
  const Orad = O * DEG2RAD;
  const irad = el.i0 * DEG2RAD;

  const xh = r * (Math.cos(Orad) * Math.cos(v + wArg) - Math.sin(Orad) * Math.sin(v + wArg) * Math.cos(irad));
  const yh = r * (Math.sin(Orad) * Math.cos(v + wArg) + Math.cos(Orad) * Math.sin(v + wArg) * Math.cos(irad));

  const earth = earthHelioXY(t);
  const gx = xh - earth.x;
  const gy = yh - earth.y;
  const tropLon = norm360(Math.atan2(gy, gx) * RAD2DEG);
  return norm360(tropLon - ayan);
}

export function getAscendantSidereal(date: Date, lat: number, lon: number): { asc: number; mc: number } {
  const jd = toJulianDay(date);
  const d = jd - 2451545.0;
  const t = d / 36525.0;
  const ayan = lahiriAyanamsa(jd);

  // Greenwich Mean Sidereal Time in degrees
  const gmst = norm360(280.46061837 + 360.98564736629 * d + 0.000387933 * t * t);
  const lst = norm360(gmst + lon);
  const ramc = lst * DEG2RAD;
  const eps = (23.439291 - 0.0130042 * t) * DEG2RAD;
  const phi = lat * DEG2RAD;

  const num = Math.cos(ramc);
  const den = -(Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(ramc));
  let ascTrop = norm360(Math.atan2(num, den) * RAD2DEG);

  // Verify quadrant
  if (Math.cos(ascTrop * DEG2RAD) * Math.cos(ramc) + Math.sin(ascTrop * DEG2RAD) * Math.sin(ramc) * Math.cos(eps) < 0) {
    // fallback classic check: asc should be roughly LST + 90 deg modulo 180 check
  }
  // MC calculation
  let mcTrop = norm360(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * RAD2DEG);
  if (Math.abs(((mcTrop - lst + 540) % 360) - 180) < 90) {
    mcTrop = norm360(mcTrop + 180);
  }

  return { asc: norm360(ascTrop - ayan), mc: norm360(mcTrop - ayan) };
}

export function getNakshatra(lon: number): { index: number; pada: number; frac: number; lord: PlanetCode } {
  const n = norm360(lon);
  const span = 360 / 27;
  const index = Math.floor(n / span) % 27;
  const within = n - index * span;
  const pada = Math.floor(within / (span / 4)) + 1;
  const frac = within / span;
  return { index, pada, frac, lord: NAKSHATRAS[index].lord };
}

export function getKPLords(lon: number): { star: PlanetCode; sub: PlanetCode; subsub: PlanetCode } {
  const n = norm360(lon);
  const span = 360 / 27;
  const nakIdx = Math.floor(n / span) % 27;
  const star = NAKSHATRAS[nakIdx].lord;
  const withinNak = n - nakIdx * span;
  const startIdx = VIM_ORDER.indexOf(star);

  let acc = 0;
  let sub: PlanetCode = star;
  let subStart = 0;
  let subSpan = span;

  for (let i = 0; i < 9; i++) {
    const p = VIM_ORDER[(startIdx + i) % 9];
    const pSpan = span * (VIM_YEARS[p] / 120);
    if (withinNak >= acc && withinNak < acc + pSpan + 1e-9) {
      sub = p;
      subStart = acc;
      subSpan = pSpan;
      break;
    }
    acc += pSpan;
  }

  const withinSub = Math.max(0, withinNak - subStart);
  const subIdx = VIM_ORDER.indexOf(sub);
  let acc2 = 0;
  let subsub: PlanetCode = sub;
  for (let i = 0; i < 9; i++) {
    const p = VIM_ORDER[(subIdx + i) % 9];
    const pSpan = subSpan * (VIM_YEARS[p] / 120);
    if (withinSub >= acc2 && withinSub < acc2 + pSpan + 1e-9) {
      subsub = p;
      break;
    }
    acc2 += pSpan;
  }
  return { star, sub, subsub };
}

export function getDignity(code: PlanetCode, sign: number): 'exalted' | 'own' | 'friend' | 'neutral' | 'enemy' | 'debilitated' {
  if (EXALT_SIGN[code] === sign) return 'exalted';
  if (DEBIL_SIGN[code] === sign) return 'debilitated';
  if (OWN_SIGNS[code].includes(sign)) return 'own';
  if (code === 'Ra' || code === 'Ke') return 'neutral';
  const signLord = SIGNS[sign].lord;
  if (NATURAL_FRIENDS[code].friends.includes(signLord)) return 'friend';
  if (NATURAL_FRIENDS[code].enemies.includes(signLord)) return 'enemy';
  return 'neutral';
}

export function getAvastha(deg: number, sign: number): 'bal' | 'kumar' | 'yuva' | 'vriddha' | 'mrita' {
  const isOdd = sign % 2 === 0;
  const order: Array<'bal' | 'kumar' | 'yuva' | 'vriddha' | 'mrita'> = isOdd
    ? ['bal', 'kumar', 'yuva', 'vriddha', 'mrita']
    : ['mrita', 'vriddha', 'yuva', 'kumar', 'bal'];
  return order[Math.min(4, Math.floor(deg / 6))];
}

function isCombust(code: PlanetCode, lon: number, sunLon: number): boolean {
  if (code === 'Su' || code === 'Ra' || code === 'Ke') return false;
  const diff = Math.min(norm360(lon - sunLon), norm360(sunLon - lon));
  const limit: Record<string, number> = { Mo: 12, Ma: 17, Me: 13, Ju: 11, Ve: 9, Sa: 15 };
  return diff <= (limit[code] ?? 10);
}

export function getVargaSign(lon: number, div: number): number {
  const n = norm360(lon);
  const sign = Math.floor(n / 30);
  const deg = n % 30;
  const odd = sign % 2 === 0;
  const part = Math.floor((deg * div) / 30);

  switch (div) {
    case 1:
      return sign;
    case 2: // Hora
      return odd ? (deg < 15 ? 4 : 3) : deg < 15 ? 3 : 4;
    case 3: // Drekkana
      return (sign + part * 4) % 12;
    case 4: // Chaturthamsha
      return (sign + part * 3) % 12;
    case 7: // Saptamsha
      return (odd ? sign + part : sign + 6 + part) % 12;
    case 9: // Navamsha
      return (Math.floor(n / (30 / 9))) % 12;
    case 10: // Dashamsha
      return (odd ? sign + part : sign + 8 + part) % 12;
    case 12: // Dwadashamsha
      return (sign + part) % 12;
    case 16: {
      const start = [0, 4, 8][sign % 3];
      return (start + part) % 12;
    }
    case 20: {
      const start = [0, 8, 4][sign % 3];
      return (start + part) % 12;
    }
    case 24:
      return (odd ? 4 + part : 3 + part) % 12;
    case 27: {
      const start = [0, 3, 6, 9][sign % 4];
      return (start + part) % 12;
    }
    case 30: { // Trimshamsha (Parashari unequal parts)
      if (odd) {
        if (deg < 5) return 0;
        if (deg < 10) return 10;
        if (deg < 18) return 8;
        if (deg < 25) return 2;
        return 6;
      } else {
        if (deg < 5) return 1;
        if (deg < 12) return 5;
        if (deg < 20) return 11;
        if (deg < 25) return 9;
        return 7;
      }
    }
    case 40:
      return ((odd ? 0 : 6) + part) % 12;
    case 45: {
      const start = [0, 4, 8][sign % 3];
      return (start + part) % 12;
    }
    case 60:
      return (sign + part) % 12;
    default:
      return sign;
  }
}

export interface PlanetPosition {
  code: PlanetCode;
  lon: number;
  sign: number;
  deg: number;
  house: number;
  chalit: number;
  nak: number;
  pada: number;
  nakLord: PlanetCode;
  retro: boolean;
  combust: boolean;
  dignity: 'exalted' | 'own' | 'friend' | 'neutral' | 'enemy' | 'debilitated';
  avastha: 'bal' | 'kumar' | 'yuva' | 'vriddha' | 'mrita';
  kp: { star: PlanetCode; sub: PlanetCode; subsub: PlanetCode };
}

export interface DashaNode {
  lord: PlanetCode;
  start: Date;
  end: Date;
  children?: DashaNode[];
}

export interface BhavaCusp {
  house: number;
  mid: number;
  start: number;
  end: number;
  sign: number;
  lord: SevenPlanet;
}

export interface BirthPanchang {
  tithiIdx: number;
  tithiNameEn: string;
  tithiNameHi: string;
  pakshaEn: string;
  pakshaHi: string;
  varaIdx: number;
  varaEn: string;
  varaHi: string;
  varaLord: SevenPlanet;
  yogaIdx: number;
  yogaEn: string;
  yogaHi: string;
  karanaEn: string;
  karanaHi: string;
  nakIdx: number;
  nakEn: string;
  nakHi: string;
  nakPada: number;
  sunrise: string;
  sunset: string;
  rahuKaal: string;
  abhijit: string;
}

export interface BirthInput {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  city: string;
  lat: number;
  lon: number;
  tzOffset: number;
}

export interface KundliChart {
  date: Date;
  lat: number;
  lon: number;
  tzOffset: number;
  ayanamsa: number;
  lagna: number;
  lagnaSign: number;
  lagnaDeg: number;
  mc: number;
  moonSign: number;
  sunSign: number;
  nak: number;
  pada: number;
  planets: Record<PlanetCode, PlanetPosition>;
  bhavas: BhavaCusp[];
  dasha: DashaNode[];
  yogini: Array<{ nameEn: string; nameHi: string; lord: PlanetCode; start: Date; end: Date }>;
  charaDasha: Array<{ sign: number; start: Date; end: Date; years: number }>;
  panchang: BirthPanchang;
  houseLord: (h: number) => SevenPlanet;
}

export function localToUtcDate(dateStr: string, timeStr: string, tzOffset: number): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const utcMs = Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0) - tzOffset * 3600000;
  return new Date(utcMs);
}

function formatClock(hoursFloat: number): string {
  const h = ((hoursFloat % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function estimateSunTimes(date: Date, lat: number, lon: number, tzOffset: number): { sunriseH: number; sunsetH: number; sunriseStr: string; sunsetStr: string } {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - startOfYear) / 86400000);
  const decl = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81)) * DEG2RAD;
  const latRad = lat * DEG2RAD;
  const cosH = Math.max(-0.98, Math.min(0.98, -Math.tan(latRad) * Math.tan(decl)));
  const halfDayHours = (Math.acos(cosH) * RAD2DEG) / 15;
  const b = ((2 * Math.PI) / 365) * (dayOfYear - 81);
  const eotMin = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const solarNoonLocal = 12 + tzOffset - lon / 15 - eotMin / 60;
  const sunriseH = solarNoonLocal - halfDayHours;
  const sunsetH = solarNoonLocal + halfDayHours;
  return { sunriseH, sunsetH, sunriseStr: formatClock(sunriseH), sunsetStr: formatClock(sunsetH) };
}

export function computePanchang(date: Date, lat: number, lon: number, tzOffset: number): BirthPanchang {
  const su = getPlanetSiderealLon('Su', date);
  const mo = getPlanetSiderealLon('Mo', date);
  const diff = norm360(mo - su);
  const tithiRaw = Math.floor(diff / 12); // 0..29
  const isShukla = tithiRaw < 15;
  const tithiIdx = tithiRaw === 29 ? 15 : tithiRaw % 15;
  const yogaIdx = Math.floor(norm360(su + mo) / (360 / 27)) % 27;
  const karanaHalf = Math.floor(diff / 6); // 0..59
  const karanaIdx = karanaHalf === 0 ? 10 : karanaHalf >= 57 ? karanaHalf - 50 : ((karanaHalf - 1) % 7);

  const localDate = new Date(date.getTime() + tzOffset * 3600000);
  const varaIdx = localDate.getUTCDay();
  const nakInfo = getNakshatra(mo);
  const times = estimateSunTimes(date, lat, lon, tzOffset);
  const dayLen = times.sunsetH - times.sunriseH;
  const partLen = dayLen / 8;
  const rahuSlots = [8, 2, 7, 5, 6, 4, 3]; // Sun=8th, Mon=2nd...
  const rStart = times.sunriseH + (rahuSlots[varaIdx] - 1) * partLen;
  const rEnd = rStart + partLen;
  const abhMid = (times.sunriseH + times.sunsetH) / 2;

  return {
    tithiIdx,
    tithiNameEn: TITHIS[tithiIdx][0],
    tithiNameHi: TITHIS[tithiIdx][1],
    pakshaEn: isShukla ? 'Shukla Paksha' : 'Krishna Paksha',
    pakshaHi: isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष',
    varaIdx,
    varaEn: VARAS[varaIdx][0],
    varaHi: VARAS[varaIdx][1],
    varaLord: VARAS[varaIdx][2],
    yogaIdx,
    yogaEn: PAN_YOGAS[yogaIdx][0],
    yogaHi: PAN_YOGAS[yogaIdx][1],
    karanaEn: KARANAS[karanaIdx][0],
    karanaHi: KARANAS[karanaIdx][1],
    nakIdx: nakInfo.index,
    nakEn: NAKSHATRAS[nakInfo.index].en,
    nakHi: NAKSHATRAS[nakInfo.index].hi,
    nakPada: nakInfo.pada,
    sunrise: times.sunriseStr,
    sunset: times.sunsetStr,
    rahuKaal: `${formatClock(rStart)} – ${formatClock(rEnd)}`,
    abhijit: `${formatClock(abhMid - 0.4)} – ${formatClock(abhMid + 0.4)}`,
  };
}

function buildBhavas(asc: number, mc: number): BhavaCusp[] {
  const ic = norm360(mc + 180);
  const dsc = norm360(asc + 180);
  const arc = (a: number, b: number) => norm360(b - a);
  const mids: number[] = [];
  mids[0] = asc;
  mids[9] = mc;
  mids[6] = dsc;
  mids[3] = ic;
  const a10_1 = arc(mc, asc) / 3;
  mids[10] = norm360(mc + a10_1);
  mids[11] = norm360(mc + 2 * a10_1);
  const a1_4 = arc(asc, ic) / 3;
  mids[1] = norm360(asc + a1_4);
  mids[2] = norm360(asc + 2 * a1_4);
  const a4_7 = arc(ic, dsc) / 3;
  mids[4] = norm360(ic + a4_7);
  mids[5] = norm360(ic + 2 * a4_7);
  const a7_10 = arc(dsc, mc) / 3;
  mids[7] = norm360(dsc + a7_10);
  mids[8] = norm360(dsc + 2 * a7_10);

  return mids.map((mid, idx) => {
    const prev = mids[(idx + 11) % 12];
    const next = mids[(idx + 1) % 12];
    const start = norm360(prev + arc(prev, mid) / 2);
    const end = norm360(mid + arc(mid, next) / 2);
    const s = normSign(mid);
    return { house: idx + 1, mid, start, end, sign: s, lord: SIGNS[s].lord };
  });
}

function findChalitHouse(lon: number, bhavas: BhavaCusp[]): number {
  const n = norm360(lon);
  for (const b of bhavas) {
    if (b.start <= b.end) {
      if (n >= b.start && n < b.end) return b.house;
    } else {
      if (n >= b.start || n < b.end) return b.house;
    }
  }
  return 1;
}

const YEAR_MS = 365.2425 * 86400000;

export function buildVimshottariDasha(birthDate: Date, moonLon: number): DashaNode[] {
  const nak = getNakshatra(moonLon);
  const startLordIdx = VIM_ORDER.indexOf(nak.lord);
  const balanceFrac = 1 - nak.frac;

  const nodes: DashaNode[] = [];
  let cursor = birthDate.getTime();

  for (let i = 0; i < 9; i++) {
    const lord = VIM_ORDER[(startLordIdx + i) % 9];
    const fullYears = VIM_YEARS[lord];
    const actualYears = i === 0 ? fullYears * balanceFrac : fullYears;
    const endMs = cursor + actualYears * YEAR_MS;
    const nominalStartMs = i === 0 ? cursor - fullYears * nak.frac * YEAR_MS : cursor;
    const children: DashaNode[] = [];
    let subCur = nominalStartMs;
    const subIdxStart = VIM_ORDER.indexOf(lord);
    for (let j = 0; j < 9; j++) {
      const adLord = VIM_ORDER[(subIdxStart + j) % 9];
      const adDur = fullYears * (VIM_YEARS[adLord] / 120) * YEAR_MS;
      const adEnd = subCur + adDur;
      if (adEnd > birthDate.getTime()) {
        const pdNodes: DashaNode[] = [];
        let pdCur = subCur;
        const pdIdxStart = VIM_ORDER.indexOf(adLord);
        for (let k = 0; k < 9; k++) {
          const pdLord = VIM_ORDER[(pdIdxStart + k) % 9];
          const pdDur = adDur * (VIM_YEARS[pdLord] / 120);
          pdNodes.push({ lord: pdLord, start: new Date(pdCur), end: new Date(pdCur + pdDur) });
          pdCur += pdDur;
        }
        children.push({
          lord: adLord,
          start: new Date(Math.max(subCur, birthDate.getTime())),
          end: new Date(adEnd),
          children: pdNodes,
        });
      }
      subCur = adEnd;
    }
    nodes.push({ lord, start: new Date(cursor), end: new Date(endMs), children });
    cursor = endMs;
  }
  return nodes;
}

export function getActiveDasha(dasha: DashaNode[], when: Date): {
  md: DashaNode;
  ad: DashaNode;
  pd: DashaNode;
  sookshma: PlanetCode;
  prana: PlanetCode;
} {
  const t = when.getTime();
  const md = dasha.find((n) => n.start.getTime() <= t && t < n.end.getTime()) || dasha[0];
  const ads = md.children || [];
  const ad = ads.find((n) => n.start.getTime() <= t && t < n.end.getTime()) || ads[0] || md;
  const pds = ad.children || [];
  const pd = pds.find((n) => n.start.getTime() <= t && t < n.end.getTime()) || pds[0] || ad;

  // Sookshma & Prana proportional subdivision
  const pdSpan = Math.max(1, pd.end.getTime() - pd.start.getTime());
  const pdPos = Math.max(0, Math.min(0.999999, (t - pd.start.getTime()) / pdSpan));
  const sIdx = VIM_ORDER.indexOf(pd.lord);
  let acc = 0;
  let sookshma: PlanetCode = pd.lord;
  let sStart = 0;
  let sWidth = 1;
  for (let i = 0; i < 9; i++) {
    const l = VIM_ORDER[(sIdx + i) % 9];
    const w = VIM_YEARS[l] / 120;
    if (pdPos >= acc && pdPos < acc + w) {
      sookshma = l;
      sStart = acc;
      sWidth = w;
      break;
    }
    acc += w;
  }
  const withinS = (pdPos - sStart) / sWidth;
  const prIdx = VIM_ORDER.indexOf(sookshma);
  let acc2 = 0;
  let prana: PlanetCode = sookshma;
  for (let i = 0; i < 9; i++) {
    const l = VIM_ORDER[(prIdx + i) % 9];
    const w = VIM_YEARS[l] / 120;
    if (withinS >= acc2 && withinS < acc2 + w) {
      prana = l;
      break;
    }
    acc2 += w;
  }
  return { md, ad, pd, sookshma, prana };
}

function buildYoginiDasha(birthDate: Date, moonLon: number) {
  const nak = getNakshatra(moonLon);
  const startIdx = (nak.index + 3) % 8;
  const result: Array<{ nameEn: string; nameHi: string; lord: PlanetCode; start: Date; end: Date }> = [];
  let cursor = birthDate.getTime();
  for (let cycle = 0; cycle < 3; cycle++) {
    for (let i = 0; i < 8; i++) {
      const y = YOGINI_ORDER[(startIdx + i) % 8];
      const yrs = cycle === 0 && i === 0 ? y.years * (1 - nak.frac) : y.years;
      const end = cursor + yrs * YEAR_MS;
      result.push({ nameEn: y.nameEn, nameHi: y.nameHi, lord: y.lord, start: new Date(cursor), end: new Date(end) });
      cursor = end;
    }
  }
  return result;
}

function buildCharaDasha(birthDate: Date, lagnaSign: number, planets: Record<PlanetCode, PlanetPosition>) {
  const direct = [0, 1, 2, 6, 7, 8].includes(lagnaSign);
  const res: Array<{ sign: number; start: Date; end: Date; years: number }> = [];
  let cursor = birthDate.getTime();
  for (let i = 0; i < 12; i++) {
    const sign = direct ? (lagnaSign + i) % 12 : (lagnaSign - i + 12) % 12;
    const lord = SIGNS[sign].lord;
    const lordSign = planets[lord].sign;
    let dist = direct ? (lordSign - sign + 12) % 12 : (sign - lordSign + 12) % 12;
    if (dist === 0) dist = 12;
    if (OWN_SIGNS[lord].includes(lordSign)) dist = 12;
    const end = cursor + dist * YEAR_MS;
    res.push({ sign, start: new Date(cursor), end: new Date(end), years: dist });
    cursor = end;
  }
  return res;
}

export function computeKundli(date: Date, lat: number, lon: number, tzOffset: number): KundliChart {
  const jd = toJulianDay(date);
  const ayanamsa = lahiriAyanamsa(jd);
  const { asc, mc } = getAscendantSidereal(date, lat, lon);
  const lagnaSign = normSign(asc);
  const lagnaDeg = degInSign(asc);
  const bhavas = buildBhavas(asc, mc);

  const sunLon = getPlanetSiderealLon('Su', date);
  const nextDate = new Date(date.getTime() + 6 * 3600000);

  const planets = {} as Record<PlanetCode, PlanetPosition>;
  for (const code of PLANET_ORDER) {
    const pLon = getPlanetSiderealLon(code, date);
    const pNext = getPlanetSiderealLon(code, nextDate);
    let diff = pNext - pLon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const retro = code === 'Ra' || code === 'Ke' ? true : diff < 0;
    const sign = normSign(pLon);
    const deg = degInSign(pLon);
    const nak = getNakshatra(pLon);

    planets[code] = {
      code,
      lon: pLon,
      sign,
      deg,
      house: (sign - lagnaSign + 12) % 12 + 1,
      chalit: findChalitHouse(pLon, bhavas),
      nak: nak.index,
      pada: nak.pada,
      nakLord: nak.lord,
      retro,
      combust: isCombust(code, pLon, sunLon),
      dignity: getDignity(code, sign),
      avastha: getAvastha(deg, sign),
      kp: getKPLords(pLon),
    };
  }

  const dasha = buildVimshottariDasha(date, planets.Mo.lon);
  const yogini = buildYoginiDasha(date, planets.Mo.lon);
  const charaDasha = buildCharaDasha(date, lagnaSign, planets);
  const panchang = computePanchang(date, lat, lon, tzOffset);

  return {
    date,
    lat,
    lon,
    tzOffset,
    ayanamsa,
    lagna: asc,
    lagnaSign,
    lagnaDeg,
    mc,
    moonSign: planets.Mo.sign,
    sunSign: planets.Su.sign,
    nak: planets.Mo.nak,
    pada: planets.Mo.pada,
    planets,
    bhavas,
    dasha,
    yogini,
    charaDasha,
    panchang,
    houseLord: (h: number) => SIGNS[(lagnaSign + h - 1) % 12].lord,
  };
}

// Classical Parashari Ashtakavarga tables (houses 1..12 from each contributing body)
const ASHTAK_TABLES: Record<SevenPlanet, Record<SevenPlanet | 'As', number[]>> = {
  Su: {
    Su: [1, 2, 4, 7, 8, 9, 10, 11],
    Mo: [3, 6, 10, 11],
    Ma: [1, 2, 4, 7, 8, 9, 10, 11],
    Me: [3, 5, 6, 9, 10, 11, 12],
    Ju: [5, 6, 9, 11],
    Ve: [6, 7, 12],
    Sa: [1, 2, 4, 7, 8, 9, 10, 11],
    As: [3, 4, 6, 10, 11, 12],
  },
  Mo: {
    Su: [3, 6, 7, 8, 10, 11],
    Mo: [1, 3, 6, 7, 10, 11],
    Ma: [2, 3, 5, 6, 9, 10, 11],
    Me: [1, 3, 4, 5, 7, 8, 10, 11],
    Ju: [1, 4, 7, 8, 10, 11, 12],
    Ve: [3, 4, 5, 7, 9, 10, 11],
    Sa: [3, 5, 6, 11],
    As: [3, 6, 10, 11],
  },
  Ma: {
    Su: [3, 5, 6, 10, 11],
    Mo: [3, 6, 11],
    Ma: [1, 2, 4, 7, 8, 10, 11],
    Me: [3, 5, 6, 11],
    Ju: [6, 10, 11, 12],
    Ve: [6, 8, 11, 12],
    Sa: [1, 4, 7, 8, 9, 10, 11],
    As: [1, 3, 6, 10, 11],
  },
  Me: {
    Su: [5, 6, 9, 11, 12],
    Mo: [2, 4, 6, 8, 10, 11],
    Ma: [1, 2, 4, 7, 8, 9, 10, 11],
    Me: [1, 3, 5, 6, 9, 10, 11, 12],
    Ju: [6, 8, 11, 12],
    Ve: [1, 2, 3, 4, 5, 8, 9, 11],
    Sa: [1, 2, 4, 7, 8, 9, 10, 11],
    As: [1, 2, 4, 6, 8, 10, 11],
  },
  Ju: {
    Su: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Mo: [2, 5, 7, 9, 11],
    Ma: [1, 2, 4, 7, 8, 10, 11],
    Me: [1, 2, 4, 5, 6, 9, 10, 11],
    Ju: [1, 2, 3, 4, 7, 8, 10, 11],
    Ve: [2, 5, 6, 9, 10, 11],
    Sa: [3, 5, 6, 12],
    As: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Ve: {
    Su: [8, 11, 12],
    Mo: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Ma: [3, 5, 6, 9, 11, 12],
    Me: [3, 5, 6, 9, 11],
    Ju: [5, 8, 9, 10, 11],
    Ve: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Sa: [3, 4, 5, 8, 9, 10, 11],
    As: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Sa: {
    Su: [1, 2, 4, 7, 8, 10, 11],
    Mo: [3, 6, 11],
    Ma: [3, 5, 6, 10, 11, 12],
    Me: [6, 8, 9, 10, 11, 12],
    Ju: [5, 6, 11, 12],
    Ve: [6, 11, 12],
    Sa: [3, 5, 6, 11],
    As: [1, 3, 4, 6, 10, 11],
  },
};

export function computeAshtakavarga(chart: KundliChart): {
  bav: Record<SevenPlanet, number[]>;
  sav: number[];
  savByHouse: number[];
} {
  const bav = {} as Record<SevenPlanet, number[]>;
  const sav = new Array(12).fill(0);

  for (const p of SEVEN_PLANETS) {
    const arr = new Array(12).fill(0);
    const rules = ASHTAK_TABLES[p];
    for (const ref of [...SEVEN_PLANETS, 'As'] as Array<SevenPlanet | 'As'>) {
      const refSign = ref === 'As' ? chart.lagnaSign : chart.planets[ref].sign;
      for (const h of rules[ref]) {
        const signIdx = (refSign + h - 1) % 12;
        arr[signIdx] += 1;
        sav[signIdx] += 1;
      }
    }
    bav[p] = arr;
  }

  const savByHouse = Array.from({ length: 12 }, (_, h) => sav[(chart.lagnaSign + h) % 12]);
  return { bav, sav, savByHouse };
}

export function computePanchadhaMaitri(chart: KundliChart): Record<SevenPlanet, Record<SevenPlanet, 'best' | 'friend' | 'neutral' | 'enemy' | 'bitter'>> {
  const out = {} as Record<SevenPlanet, Record<SevenPlanet, 'best' | 'friend' | 'neutral' | 'enemy' | 'bitter'>>;
  for (const p of SEVEN_PLANETS) {
    out[p] = {} as Record<SevenPlanet, 'best' | 'friend' | 'neutral' | 'enemy' | 'bitter'>;
    for (const q of SEVEN_PLANETS) {
      if (p === q) {
        out[p][q] = 'neutral';
        continue;
      }
      const nat = NATURAL_FRIENDS[p].friends.includes(q) ? 1 : NATURAL_FRIENDS[p].enemies.includes(q) ? -1 : 0;
      const dist = (chart.planets[q].sign - chart.planets[p].sign + 12) % 12 + 1;
      const temp = [2, 3, 4, 10, 11, 12].includes(dist) ? 1 : -1;
      const sum = nat + temp;
      out[p][q] = sum >= 2 ? 'best' : sum === 1 ? 'friend' : sum === 0 ? 'neutral' : sum === -1 ? 'enemy' : 'bitter';
    }
  }
  return out;
}

export function computeAspects(chart: KundliChart): Array<{ from: PlanetCode; to: PlanetCode; houseDist: number; kind: 'full' | 'special' }> {
  const list: Array<{ from: PlanetCode; to: PlanetCode; houseDist: number; kind: 'full' | 'special' }> = [];
  for (const a of SEVEN_PLANETS) {
    const special = a === 'Ma' ? [4, 8] : a === 'Ju' ? [5, 9] : a === 'Sa' ? [3, 10] : [];
    for (const b of PLANET_ORDER) {
      if (a === b) continue;
      const dist = (chart.planets[b].sign - chart.planets[a].sign + 12) % 12 + 1;
      if (dist === 7) list.push({ from: a, to: b, houseDist: dist, kind: 'full' });
      else if (special.includes(dist)) list.push({ from: a, to: b, houseDist: dist, kind: 'special' });
    }
  }
  return list;
}

export function computeYogasAndDoshas(chart: KundliChart) {
  const p = chart.planets;
  const yogas: string[] = [];

  const juMo = (p.Ju.sign - p.Mo.sign + 12) % 12 + 1;
  if ([1, 4, 7, 10].includes(juMo)) yogas.push('gajakesari');
  if (p.Su.sign === p.Me.sign) yogas.push('budhaditya');
  const moMa = (p.Ma.sign - p.Mo.sign + 12) % 12 + 1;
  if ([1, 7].includes(moMa)) yogas.push('chandraMangal');
  if (p.Ju.sign === p.Ma.sign) yogas.push('guruMangal');

  const mahapurusha: Array<[SevenPlanet, string]> = [
    ['Ma', 'ruchaka'],
    ['Me', 'bhadra'],
    ['Ju', 'hamsa'],
    ['Ve', 'malavya'],
    ['Sa', 'shasha'],
  ];
  for (const [code, key] of mahapurusha) {
    if ([1, 4, 7, 10].includes(p[code].house) && (p[code].dignity === 'own' || p[code].dignity === 'exalted')) {
      yogas.push(key);
    }
  }

  const kendraLords = [1, 4, 7, 10].map((h) => chart.houseLord(h));
  const trikonaLords = [5, 9].map((h) => chart.houseLord(h));
  let hasRaj = false;
  for (const kl of kendraLords) {
    for (const tl of trikonaLords) {
      if (kl !== tl && p[kl].sign === p[tl].sign) hasRaj = true;
    }
  }
  if (hasRaj) yogas.push('rajYoga');

  const l2 = chart.houseLord(2);
  const l11 = chart.houseLord(11);
  if (p[l2].sign === p[l11].sign || [2, 5, 9, 11].includes(p[l2].house) || [2, 5, 9, 11].includes(p[l11].house)) {
    yogas.push('dhanaYoga');
  }

  // Doshas
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const manglik = manglikHouses.includes(p.Ma.house);
  const manglikCancelled =
    manglik &&
    (p.Ma.dignity === 'own' ||
      p.Ma.dignity === 'exalted' ||
      p.Ju.sign === p.Ma.sign ||
      [1, 4, 7, 10].includes((p.Ma.sign - p.Ju.sign + 12) % 12 + 1));

  // Kaal Sarp check: all 7 planets strictly between Ra and Ke arc
  const ra = p.Ra.lon;
  const ke = p.Ke.lon;
  const sideA = SEVEN_PLANETS.every((c) => norm360(p[c].lon - ra) < norm360(ke - ra));
  const sideB = SEVEN_PLANETS.every((c) => norm360(p[c].lon - ke) < norm360(ra - ke));
  const kaalSarp = sideA || sideB;

  const pitra = p.Su.sign === p.Ra.sign || p.Su.sign === p.Ke.sign || p.Su.house === 9 && (p.Sa.sign === p.Su.sign);
  const guruChandal = p.Ju.sign === p.Ra.sign || p.Ju.sign === p.Ke.sign;
  const grahan = p.Mo.sign === p.Ra.sign || p.Mo.sign === p.Ke.sign || p.Su.sign === p.Ra.sign || p.Su.sign === p.Ke.sign;
  const vish = p.Mo.sign === p.Sa.sign;
  const gandmool = [0, 8, 9, 17, 18, 26].includes(chart.nak);

  // Sade Sati right now
  const nowSatSign = normSign(getPlanetSiderealLon('Sa', new Date()));
  const satDiff = (nowSatSign - chart.moonSign + 12) % 12;
  const sadeSatiActive = satDiff === 11 || satDiff === 0 || satDiff === 1;
  const sadeSatiPhase: 'rising' | 'peak' | 'setting' | 'none' =
    satDiff === 11 ? 'rising' : satDiff === 0 ? 'peak' : satDiff === 1 ? 'setting' : 'none';
  const dhaiyaActive = satDiff === 3 || satDiff === 7;

  return {
    yogas,
    doshas: {
      manglik,
      manglikCancelled,
      kaalSarp,
      pitra,
      guruChandal,
      grahan,
      vish,
      gandmool,
      sadeSatiActive,
      sadeSatiPhase,
      dhaiyaActive,
    },
  };
}
