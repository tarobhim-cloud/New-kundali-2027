import {
  AREAS,
  DIGNITY_LABELS,
  LUCKY_COLORS,
  LUCKY_DAYS,
  MONTHS,
  NAKSHATRAS,
  NATURAL_FRIENDS,
  PLANETS,
  PLANET_ORDER,
  SEVEN_PLANETS,
  SIGNS,
  VIM_ORDER,
  VIM_YEARS,
  type PlanetCode,
  type SevenPlanet,
} from './astroData';
import {
  computeKundli,
  estimateSunTimes,
  getActiveDasha,
  getNakshatra,
  getPlanetSiderealLon,
  norm360,
  normSign,
  type KundliChart,
} from './astroEngine';

// Iterative Solar Return solver (matches target sidereal Sun longitude within < 0.002°)
export function findSolarReturn(targetSunLon: number, approxDate: Date): Date {
  let jdMs = approxDate.getTime();
  for (let i = 0; i < 12; i++) {
    const curLon = getPlanetSiderealLon('Su', new Date(jdMs));
    let diff = targetSunLon - curLon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    if (Math.abs(diff) < 0.001) break;
    // Sun moves ~0.9856°/day
    jdMs += (diff / 0.985647) * 86400000;
  }
  return new Date(jdMs);
}

// Tri-Rashi lords for Day (0) and Night (1) by Varsha Lagna sign (0..11)
const TRIRASHI_LORD: Array<[SevenPlanet, SevenPlanet]> = [
  ['Su', 'Ju'], // Aries (Fire)
  ['Ve', 'Mo'], // Taurus (Earth)
  ['Sa', 'Me'], // Gemini (Air)
  ['Ve', 'Ma'], // Cancer (Water)
  ['Ju', 'Su'], // Leo (Fire)
  ['Mo', 'Ve'], // Virgo (Earth)
  ['Me', 'Sa'], // Libra (Air)
  ['Ma', 'Ve'], // Scorpio (Water)
  ['Sa', 'Sa'], // Sagittarius (Fire)
  ['Ma', 'Ma'], // Capricorn (Earth)
  ['Ju', 'Ju'], // Aquarius (Air)
  ['Mo', 'Mo'], // Pisces (Water)
];

const DIGNITY_SCORE: Record<string, number> = {
  exalted: 5,
  own: 4,
  friend: 3,
  neutral: 2,
  enemy: 1,
  debilitated: 0,
};

function tajikAspect(fromSign: number, toSign: number, fromLord: SevenPlanet, toLord: SevenPlanet): 'friendly' | 'inimical' | null {
  const dist = (toSign - fromSign + 12) % 12 + 1;
  const friendlyHouses = [3, 5, 9, 11];
  const inimicalHouses = [1, 4, 7, 10];
  if (friendlyHouses.includes(dist)) return 'friendly';
  if (inimicalHouses.includes(dist)) {
    if (fromLord === toLord || NATURAL_FRIENDS[fromLord]?.friends.includes(toLord)) return 'friendly';
    return 'inimical';
  }
  return null;
}

export interface PanchadhikariItem {
  key: 'janma' | 'varsha' | 'muntha' | 'trirashi' | 'dinratri';
  labelEn: string;
  labelHi: string;
  lord: SevenPlanet;
  dignity: string;
  house: number;
  aspect: 'friendly' | 'inimical' | null;
  score: number;
  isYearLord: boolean;
}

export interface SahamItem {
  k: string;
  en: string;
  hi: string;
  lon: number;
  sign: number;
  deg: number;
  house: number;
  positive: boolean;
}

export interface MuddaPeriod {
  lord: PlanetCode;
  start: Date;
  end: Date;
  days: number;
  house: number;
  dignity: string;
}

export interface MasaPravesh {
  monthNo: number;
  when: Date;
  lagna: number;
  lord: SevenPlanet;
  houseFromBirth: number;
}

export interface MonthlyTransitPlanet {
  planet: PlanetCode;
  sign: number;
  deg: number;
  fromMoon: number;
  fromLagna: number;
  retro: boolean;
  ingressDate: Date | null;
  fromSign: number | null;
  tone: 'good' | 'mixed' | 'careful';
  effectEn: string;
  effectHi: string;
}

export interface PredictionCard {
  key: 'career' | 'wealth' | 'family' | 'health';
  labelEn: string;
  labelHi: string;
  tone: 'strong' | 'good' | 'mixed' | 'careful';
  textEn: string;
  textHi: string;
}

export interface YearPredictionSummary {
  headlineEn: string;
  headlineHi: string;
  cards: PredictionCard[];
}

export interface MonthlyAreaVerdict {
  k: string;
  en: string;
  hi: string;
  rating: 'strong' | 'good' | 'mixed' | 'careful';
  verdictEn: string;
  verdictHi: string;
  notesEn: string[];
  notesHi: string[];
  score: number;
}

export interface MonthlyChangeItem {
  date: Date;
  tone: 'good' | 'warn' | 'info';
  kind: 'ingress' | 'ad' | 'pd' | 'mudda';
  textEn: string;
  textHi: string;
}

export interface EventWindow {
  k: string;
  bad: boolean;
  nameEn: string;
  nameHi: string;
  start: Date;
  end: Date;
  conf: 'high' | 'medium';
  whyEn: string[];
  whyHi: string[];
  fixEn: string;
  fixHi: string;
  lord: PlanetCode;
  mantra: string;
  dayEn: string;
  dayHi: string;
}

export interface MonthEventSnippet {
  k: string;
  bad: boolean;
  nameEn: string;
  nameHi: string;
  start: Date;
  end: Date;
  conf: 'high' | 'medium';
}

export interface ProblemRemedyItem {
  planet: PlanetCode;
  reasonEn: string;
  reasonHi: string;
  remedyEn: string;
  remedyHi: string;
  mantra: string;
  dayEn: string;
  dayHi: string;
}

export interface MonthlyForecast {
  monthIdx: number;
  nameEn: string;
  nameHi: string;
  rating: 'strong' | 'good' | 'mixed' | 'careful';
  overallScore: number;
  areaScores: number[];
  bestAreaIdx: number;
  cautionAreaIdx: number;
  md: PlanetCode;
  ad: PlanetCode;
  pd: PlanetCode;
  muddaLord: PlanetCode;
  sunSign: number;
  sunHouseFromMoon: number;
  goodDates: number[];
  badDates: number[];
  ingresses: Array<{ date: Date; planet: PlanetCode; toSign: number; fromMoon: number; fromLagna: number; good: boolean; effectEn: string; effectHi: string }>;
  changes: MonthlyChangeItem[];
  monthAreas: MonthlyAreaVerdict[];
  monthEvents: MonthEventSnippet[];
  activeTransits: MonthlyTransitPlanet[];
  summaryEn: string;
  summaryHi: string;
  positives: Array<[string, string]>;
  challenges: Array<[string, string]>;
  remedyPlanet: PlanetCode;
  remedyPlanets: PlanetCode[];
  mantraLineEn: string;
  mantraLineHi: string;
}

export interface YearTransitEvent {
  date: Date;
  planet: PlanetCode;
  toSign: number;
  fromLagna: number;
  fromMoon: number;
  good: boolean;
}

export interface RetrogradePeriod {
  planet: SevenPlanet;
  start: Date;
  end: Date;
  sign: number;
  carriedOver: boolean;
}

export interface EclipseEvent {
  date: Date;
  solar: boolean;
  sign: number;
  houseFromMoon: number;
  good: boolean;
}

export interface VarshphalResult {
  year: number;
  age: number;
  sr: Date;
  isDay: boolean;
  vc: KundliChart;
  muntha: number;
  munthaHouse: number;
  munthaLord: SevenPlanet;
  office: PanchadhikariItem[];
  yearLord: SevenPlanet;
  sahams: SahamItem[];
  mudda: MuddaPeriod[];
  muddaStartLord: PlanetCode;
  masa: MasaPravesh[];
  areaSummary: Array<{ k: string; en: string; hi: string; h: number[]; score: number; pct: number; rating: 'strong' | 'good' | 'mixed' | 'careful'; bestMonths: number[]; slowMonths: number[]; houseLord: SevenPlanet; lordHouse: number }>;
  overallRating: 'strong' | 'good' | 'mixed' | 'careful';
  months: MonthlyForecast[];
  slowTransits: YearTransitEvent[];
  retrogrades: RetrogradePeriod[];
  eclipses: EclipseEvent[];
  sadeSatiInYear: boolean;
  dhaiyaInYear: boolean;
  personalYear: number;
  bestMonths: number[];
  carefulMonths: number[];
  luckyColor: [string, string];
  luckyDay: [string, string];
  remedyPlanets: PlanetCode[];
  yearPrediction: YearPredictionSummary;
  favourableEvents: EventWindow[];
  carefulEvents: EventWindow[];
  problemsRemedies: ProblemRemedyItem[];
  dashaChangesCount: number;
}

const TRANSIT_PLANETS: PlanetCode[] = ['Ju', 'Sa', 'Ra', 'Ke', 'Ma', 'Su', 'Ve', 'Me'];

// --- Decoded "Next 12 Months" (अगले 12 महीने) dictionaries from osug-app.js ---

const GOCHAR_GOOD: Record<PlanetCode, number[]> = {
  Su: [3, 6, 10, 11],
  Mo: [1, 3, 6, 7, 10, 11],
  Ma: [3, 6, 11],
  Me: [2, 4, 6, 8, 10, 11],
  Ju: [2, 5, 7, 9, 11],
  Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Sa: [3, 6, 11],
  Ra: [3, 6, 11],
  Ke: [3, 6, 11],
};

// D5: Sign ingress effects [good[en, hi], caution[en, hi]]
const INGRESS_D5: Record<Exclude<PlanetCode, 'Mo' | 'Ke'>, [[string, string], [string, string]]> = {
  Su: [
    ['status, government work and recognition improve', 'पद-प्रतिष्ठा, सरकारी काम और मान-सम्मान में लाभ'],
    ['tiredness, ego clashes, friction with seniors or father', 'थकान, अहं-टकराव, अधिकारी या पिता से मतभेद'],
  ],
  Ma: [
    ['courage, wins over rivals, gains from land or siblings', 'साहस, विरोधियों पर जीत, भूमि या भाई-बहन से लाभ'],
    ['anger, injury risk, disputes and sudden spending', 'क्रोध, चोट का भय, विवाद और अचानक खर्च'],
  ],
  Me: [
    ['trade, writing, talks and paperwork go well', 'व्यापार, लेखन, बातचीत और काग़ज़ी काम में सफलता'],
    ['misunderstandings and errors in documents', 'ग़लतफ़हमी और काग़ज़ात में भूल'],
  ],
  Ve: [
    ['comfort, romance, vehicles, clothes and harmony', 'सुख-सुविधा, प्रेम, वाहन-वस्त्र और रिश्तों में मधुरता'],
    ['spending on pleasures, coolness in relationships', 'भोग-विलास पर खर्च, रिश्तों में खटास'],
  ],
  Ju: [
    ['luck, money, marriage or children matters and respect', 'भाग्य, धन, विवाह/सन्तान के काम और मान-सम्मान'],
    ['delays in plans; take advice carefully', 'योजनाओं में देरी; सलाह सोच-समझकर लें'],
  ],
  Sa: [
    ['steady gains, reward for hard work, job stability', 'स्थिर लाभ, मेहनत का फल, नौकरी में मज़बूती'],
    ['delays, fatigue, a heavier load of duties', 'देरी, थकान, ज़िम्मेदारियों का बोझ'],
  ],
  Ra: [
    ['sudden gains, foreign links and technology help', 'अचानक लाभ, विदेश और तकनीक से फ़ायदा'],
    ['confusion, being misled, sudden obstacles', 'भ्रम, धोखे की आशंका, अचानक बाधा'],
  ],
};

// jr: Antardasha planet theme briefs
const DASHA_BRIEF_JR: Record<PlanetCode, [string, string]> = {
  Su: ['Honour, authority and matters of father and government take centre stage; recognition comes after some obstacles.', 'मान-सम्मान, अधिकार और पिता व सरकार से जुड़े विषय केंद्र में रहते हैं। कुछ रुकावटों के बाद पहचान मिलती है।'],
  Mo: ['Mind, home, mother and emotions are in focus; changes of place and journeys are likely.', 'मन, घर, माँ और भावनाएँ केंद्र में रहती हैं। बदलाव और यात्राएँ संभव हैं।'],
  Ma: ['Energy, courage, land and competition; enthusiasm needs restraint.', 'ऊर्जा, साहस, ज़मीन-जायदाद और प्रतिस्पर्धा। जोश के साथ संयम भी चाहिए।'],
  Me: ['A period of study, business, communication and intellect; new contacts form.', 'पढ़ाई, व्यापार, संवाद और बुद्धि का समय। नए संपर्क बनते हैं।'],
  Ju: ['Knowledge, wealth, children and fortune expand; faith and hope grow.', 'ज्ञान, धन, संतान और भाग्य का विस्तार। आस्था और आशा बढ़ती है।'],
  Ve: ['Love, marriage, comforts and arts; life is comparatively pleasant.', 'प्रेम, विवाह, सुख-सुविधा और कला। जीवन अपेक्षाकृत सुहाना रहता है।'],
  Sa: ['Hard work, discipline and patience; progress is slow but lasting.', 'कड़ी मेहनत, अनुशासन और धैर्य। प्रगति धीमी पर टिकाऊ होती है।'],
  Ra: ['Ambition and sudden changes; foreign links, technology and unusual paths. Avoid shortcuts.', 'महत्वाकांक्षा और अचानक बदलाव। विदेश, तकनीक और अनोखे रास्ते। शॉर्टकट से बचें।'],
  Ke: ['Detachment, intuition and closing old chapters; inner growth.', 'वैराग्य, अंतर्ज्ञान और पुराने अध्याय बंद करना। भीतरी विकास का समय।'],
};

// Q9: Area verdicts by rating for each of the 8 life areas
const AREA_VERDICTS_Q9: Record<string, Record<'strong' | 'good' | 'mixed' | 'careful', [string, string]>> = {
  career: {
    strong: ['Push for promotion, a new role or a big project.', 'पदोन्नति, नई भूमिका या बड़े प्रोजेक्ट के लिए आगे बढ़ें।'],
    good: ['Work moves steadily; good for interviews and pitches.', 'काम स्थिर गति से; इंटरव्यू और प्रस्ताव के लिए अच्छा।'],
    mixed: ['Results come slowly; finish pending work first.', 'परिणाम धीरे; पहले अधूरे काम पूरे करें।'],
    careful: ['Avoid quitting or clashing with seniors this month.', 'इस महीने नौकरी छोड़ने या अधिकारी से टकराव से बचें।'],
  },
  money: {
    strong: ['Good inflow; a sound month to invest or recover dues.', 'अच्छी आय; निवेश या रुका पैसा वसूलने का अच्छा समय।'],
    good: ['Income steady; small gains likely.', 'आय स्थिर; छोटे लाभ सम्भव।'],
    mixed: ['Income and spending both rise; keep a budget.', 'आय और खर्च दोनों बढ़ेंगे; बजट बनाकर चलें।'],
    careful: ['Do not lend or take loans; postpone big purchases.', 'उधार न दें, न लें; बड़ी ख़रीद टालें।'],
  },
  family: {
    strong: ['Happy events at home; good for property or home work.', 'घर में शुभ प्रसंग; सम्पत्ति या घर के काम के लिए अच्छा।'],
    good: ['Peace at home; family support available.', 'घर में शान्ति; परिवार का सहयोग।'],
    mixed: ['Small differences at home; talk calmly.', 'घर में छोटे मतभेद; शान्ति से बात करें।'],
    careful: ["Mother's health and home matters need attention.", 'माता के स्वास्थ्य और घरेलू मामलों पर ध्यान दें।'],
  },
  love: {
    strong: ['Strong for proposals, engagement or marriage talks.', 'रिश्ते, सगाई या विवाह की बात के लिए प्रबल।'],
    good: ['Warmth with partner; good for meeting families.', 'जीवनसाथी से प्रेम; परिवारों से मिलने के लिए अच्छा।'],
    mixed: ['Ups and downs in mood; avoid hasty words.', 'मनोदशा में उतार-चढ़ाव; जल्दबाज़ी में न बोलें।'],
    careful: ['Ego clashes likely; do not take relationship decisions now.', 'अहं-टकराव सम्भव; अभी रिश्ते का बड़ा निर्णय न लें।'],
  },
  health: {
    strong: ['Energy is high; a good time to start a fitness routine.', 'ऊर्जा अच्छी; व्यायाम शुरू करने का अच्छा समय।'],
    good: ['Health stable; keep regular routine.', 'स्वास्थ्य स्थिर; दिनचर्या नियमित रखें।'],
    mixed: ['Minor issues: sleep, digestion or seasonal illness.', 'छोटी परेशानियाँ: नींद, पाचन या मौसमी रोग।'],
    careful: ['Get check-ups; drive carefully and avoid strain.', 'जाँच कराएँ; वाहन सावधानी से चलाएँ, अधिक परिश्रम से बचें।'],
  },
  study: {
    strong: ["Excellent for exams, admissions and children's success.", 'परीक्षा, प्रवेश और सन्तान की सफलता के लिए उत्तम।'],
    good: ['Focus is good; study plans work out.', 'एकाग्रता अच्छी; पढ़ाई की योजना सफल।'],
    mixed: ['Distractions; revise more and keep a timetable.', 'ध्यान भटकेगा; दोहराव करें और समय-सारणी रखें।'],
    careful: ['Children need attention; avoid exam-time shortcuts.', 'सन्तान पर ध्यान दें; परीक्षा में शॉर्टकट से बचें।'],
  },
  travel: {
    strong: ['Travel, visa and foreign work succeed.', 'यात्रा, वीज़ा और विदेश के काम सफल।'],
    good: ['Short trips are useful and pleasant.', 'छोटी यात्राएँ लाभदायक और सुखद।'],
    mixed: ['Plan trips with buffers; delays possible.', 'यात्रा में समय रखकर चलें; देरी सम्भव।'],
    careful: ['Avoid unnecessary travel; keep documents safe.', 'अनावश्यक यात्रा से बचें; काग़ज़ात सँभालकर रखें।'],
  },
  property: {
    strong: ['Good for buying land, house or vehicle.', 'भूमि, मकान या वाहन ख़रीदने के लिए अच्छा।'],
    good: ['Property matters move forward.', 'सम्पत्ति के काम आगे बढ़ेंगे।'],
    mixed: ['Check papers twice before signing.', 'हस्ताक्षर से पहले काग़ज़ दो बार जाँचें।'],
    careful: ['Postpone property deals and big repairs.', 'सम्पत्ति के सौदे और बड़ी मरम्मत टालें।'],
  },
};

// jo: Mantras & Days per planet
const PLANET_MANTRA_JO: Record<PlanetCode, { mantra: string; dayEn: string; dayHi: string }> = {
  Su: { mantra: 'ॐ सूर्याय नमः', dayEn: 'Sunday', dayHi: 'रविवार' },
  Mo: { mantra: 'ॐ चंद्राय नमः', dayEn: 'Monday', dayHi: 'सोमवार' },
  Ma: { mantra: 'ॐ मंगलाय नमः', dayEn: 'Tuesday', dayHi: 'मंगलवार' },
  Me: { mantra: 'ॐ बुधाय नमः', dayEn: 'Wednesday', dayHi: 'बुधवार' },
  Ju: { mantra: 'ॐ गुरवे नमः', dayEn: 'Thursday', dayHi: 'गुरुवार' },
  Ve: { mantra: 'ॐ शुक्राय नमः', dayEn: 'Friday', dayHi: 'शुक्रवार' },
  Sa: { mantra: 'ॐ शं शनैश्चराय नमः', dayEn: 'Saturday', dayHi: 'शनिवार' },
  Ra: { mantra: 'ॐ राहवे नमः', dayEn: 'Saturday', dayHi: 'शनिवार' },
  Ke: { mantra: 'ॐ केतवे नमः', dayEn: 'Tuesday', dayHi: 'मंगलवार' },
};

// Zr: Short practical remedy actions per planet
const PLANET_REMEDY_ZR: Record<PlanetCode, [string, string]> = {
  Su: ['Offer water to the rising Sun; respect your father and seniors.', 'उगते सूर्य को जल अर्पित करें; पिता और बड़ों का सम्मान करें।'],
  Mo: ['Keep Mondays calm; offer water/milk to Shiva; look after your mother.', 'सोमवार को मन शान्त रखें; शिवलिंग पर जल/दूध चढ़ाएँ; माता की सेवा करें।'],
  Ma: ['Recite Hanuman Chalisa on Tuesdays; donate red lentils; channel anger into exercise.', 'मंगलवार को हनुमान चालीसा पढ़ें; मसूर दाल दान करें; क्रोध को व्यायाम में लगाएँ।'],
  Me: ['Feed green fodder to cows on Wednesdays; keep accounts and promises clean.', 'बुधवार को गाय को हरा चारा खिलाएँ; हिसाब-किताब और वादे साफ़ रखें।'],
  Ju: ['Respect teachers; donate yellow items or turmeric on Thursdays.', 'गुरुओं का सम्मान करें; गुरुवार को पीली वस्तुएँ या हल्दी दान करें।'],
  Ve: ['Keep your surroundings beautiful and clean; respect women; donate white sweets on Fridays.', 'आसपास सुन्दरता और स्वच्छता रखें; स्त्रियों का सम्मान करें; शुक्रवार को सफ़ेद मिठाई दान करें।'],
  Sa: ['Serve workers and the elderly; light a sesame-oil lamp on Saturdays; be punctual.', 'श्रमिकों और बुज़ुर्गों की सेवा करें; शनिवार को तिल के तेल का दीपक जलाएँ; समय के पाबन्द रहें।'],
  Ra: ['Avoid shortcuts and intoxicants; feed stray dogs; worship Durga.', 'शॉर्टकट और नशे से बचें; कुत्तों को भोजन दें; माँ दुर्गा की उपासना करें।'],
  Ke: ['Meditate daily; worship Ganesha; donate blankets to the needy.', 'रोज़ ध्यान करें; गणेश जी की पूजा करें; ज़रूरतमन्दों को कम्बल दान करें।'],
};

// GC: 12 life event window definitions (9 favourable + 3 caution)
const EVENT_CATALOG_GC: Array<{
  k: string;
  h: number[];
  kar: PlanetCode[];
  bad?: boolean;
  en: string;
  hi: string;
  fix: [string, string];
}> = [
  { k: 'job', h: [10, 6, 11], kar: ['Sa', 'Su', 'Me'], en: 'Job change / promotion', hi: 'नौकरी परिवर्तन / पदोन्नति', fix: ['Offer water to the Sun daily and keep your word at work.', 'प्रतिदिन सूर्य को जल दें और कार्यस्थल पर वचन निभाएँ।'] },
  { k: 'business', h: [7, 10, 11], kar: ['Me', 'Ju'], en: 'Business growth / new deal', hi: 'व्यापार वृद्धि / नया सौदा', fix: ['Worship Ganesha on Wednesdays; sign key papers in good muhurta.', 'बुधवार को गणेश पूजन करें; मुख्य काग़ज़ शुभ मुहूर्त में साइन करें।'] },
  { k: 'money', h: [2, 11, 9], kar: ['Ju', 'Ve'], en: 'Financial gains', hi: 'धन लाभ', fix: ['Light a ghee lamp for Lakshmi on Fridays; save a fixed share of income.', 'शुक्रवार को माँ लक्ष्मी के आगे घी का दीपक जलाएँ; आय का निश्चित भाग बचाएँ।'] },
  { k: 'marriage', h: [7, 2, 11], kar: ['Ve', 'Ju'], en: 'Marriage / engagement / relationship milestone', hi: 'विवाह / सगाई / सम्बन्ध में शुभ मोड़', fix: ['Worship Shiva–Parvati on Mondays (ॐ गौरीशंकराय नमः, 108 times).', 'सोमवार को शिव-पार्वती पूजन (ॐ गौरीशंकराय नमः, 108 बार)।'] },
  { k: 'child', h: [5, 9, 11], kar: ['Ju'], en: 'Children / good news in family', hi: 'सन्तान सुख / परिवार में शुभ समाचार', fix: ['Respect teachers; offer turmeric and yellow flowers on Thursdays.', 'गुरुजनों का सम्मान करें; गुरुवार को हल्दी व पीले फूल अर्पित करें।'] },
  { k: 'property', h: [4, 11, 2], kar: ['Ma', 'Ve', 'Sa'], en: 'Property / house purchase', hi: 'सम्पत्ति / घर ख़रीद', fix: ['Do bhoomi pujan before buying land; check papers carefully.', 'भूमि ख़रीदने से पहले भूमि पूजन करें; काग़ज़ ध्यान से देखें।'] },
  { k: 'vehicle', h: [4, 11], kar: ['Ve'], en: 'Vehicle purchase', hi: 'वाहन ख़रीद', fix: ['Buy on a Friday or Thursday in a good nakshatra.', 'शुक्रवार या गुरुवार को शुभ नक्षत्र में ख़रीदें।'] },
  { k: 'education', h: [4, 5, 9], kar: ['Me', 'Ju'], en: 'Education / exam success', hi: 'शिक्षा / परीक्षा में सफलता', fix: ['Worship Saraswati; study facing east in the morning.', 'माँ सरस्वती की आराधना करें; सुबह पूर्व दिशा की ओर बैठकर पढ़ें।'] },
  { k: 'travel', h: [12, 9, 3], kar: ['Ra', 'Mo'], en: 'Long travel / abroad', hi: 'लम्बी यात्रा / विदेश', fix: ['Feed birds before leaving; keep documents in order.', 'यात्रा से पहले पक्षियों को दाना डालें; दस्तावेज़ व्यवस्थित रखें।'] },
  { k: 'health', h: [6, 8, 12], kar: ['Sa', 'Ma', 'Ra'], bad: true, en: 'Health needs care', hi: 'स्वास्थ्य में सावधानी', fix: ['Recite Mahamrityunjaya mantra; keep a strict routine and get check-ups.', 'महामृत्युंजय मन्त्र का जाप करें; दिनचर्या नियमित रखें और जाँच कराते रहें।'] },
  { k: 'expense', h: [12, 8], kar: ['Ra', 'Sa'], bad: true, en: 'High expenses / losses', hi: 'अधिक ख़र्च / हानि', fix: ['Avoid lending and speculation; donate on Saturdays.', 'उधार व सट्टे से बचें; शनिवार को दान करें।'] },
  { k: 'dispute', h: [6, 8], kar: ['Ma', 'Sa'], bad: true, en: 'Disputes / legal matters', hi: 'विवाद / क़ानूनी मामले', fix: ['Recite Hanuman Chalisa on Tuesdays; settle matters through talks.', 'मंगलवार को हनुमान चालीसा पढ़ें; मामले बातचीत से सुलझाएँ।'] },
];

// WC / XC: Caution event downgrade mapping for monthly area ratings
const CAUTION_AREA_MAP_WC: Record<string, string> = {
  health: 'health',
  expense: 'money',
  dispute: 'career',
};
const RATING_DOWNGRADE_XC: Record<'strong' | 'good' | 'mixed' | 'careful', 'strong' | 'good' | 'mixed' | 'careful'> = {
  strong: 'good',
  good: 'mixed',
  mixed: 'careful',
  careful: 'careful',
};

const HOUSE_LABELS_LS: Array<[string, string]> = [
  ['Self', 'स्वयं'], ['Wealth & family', 'धन व परिवार'], ['Courage & siblings', 'पराक्रम व भाई-बहन'],
  ['Home & mother', 'घर व माता'], ['Children & intellect', 'सन्तान व विद्या'], ['Work & health', 'काम व रोग'],
  ['Marriage & partner', 'विवाह व साझेदार'], ['Change & hurdles', 'परिवर्तन व बाधा'], ['Fortune & dharma', 'भाग्य व धर्म'],
  ['Career & status', 'करियर व प्रतिष्ठा'], ['Income & gains', 'आय व लाभ'], ['Expenses & abroad', 'ख़र्च व विदेश'],
];

const HI_ORD = ['1ले', '2रे', '3रे', '4थे', '5वें', '6ठे', '7वें', '8वें', '9वें', '10वें', '11वें', '12वें'];
const EN_ORD = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

const ASPECT_HIT = (fromHouse: number, targetHouse: number, offsets: number[]) =>
  offsets.some((off) => ((fromHouse + off - 1) % 12) + 1 === targetHouse);

function isPlanetRetro(pl: PlanetCode, dt: Date): boolean {
  if (pl === 'Ra' || pl === 'Ke') return true;
  if (pl === 'Su' || pl === 'Mo') return false;
  const l1 = getPlanetSiderealLon(pl, dt);
  const l2 = getPlanetSiderealLon(pl, new Date(dt.getTime() + 12 * 3600000));
  let d = l2 - l1;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d < 0;
}

function getTransitTone(pl: PlanetCode, fromMoon: number): 'good' | 'mixed' | 'careful' {
  if (pl === 'Ju') return [2, 5, 7, 9, 11].includes(fromMoon) ? 'good' : [1, 4, 10].includes(fromMoon) ? 'mixed' : 'careful';
  if (pl === 'Sa') return [3, 6, 11].includes(fromMoon) ? 'good' : [5, 7, 9, 10].includes(fromMoon) ? 'mixed' : 'careful';
  if (pl === 'Ra' || pl === 'Ke') return [3, 6, 11].includes(fromMoon) ? 'good' : [1, 2, 7, 8, 12].includes(fromMoon) ? 'careful' : 'mixed';
  if (pl === 'Ma') return [3, 6, 11].includes(fromMoon) ? 'good' : [1, 4, 7, 8, 12].includes(fromMoon) ? 'careful' : 'mixed';
  if (pl === 'Su') return [3, 6, 10, 11].includes(fromMoon) ? 'good' : [1, 4, 8, 12].includes(fromMoon) ? 'careful' : 'mixed';
  if (pl === 'Ve') return [1, 2, 3, 4, 5, 8, 9, 11, 12].includes(fromMoon) ? 'good' : [6, 7, 10].includes(fromMoon) ? 'careful' : 'mixed';
  // Me
  return [2, 4, 6, 8, 10, 11].includes(fromMoon) ? 'good' : [1, 3, 5, 7, 9, 12].includes(fromMoon) ? 'mixed' : 'careful';
}

const GOCHAR_EFFECT: Record<PlanetCode, Array<[string, string]>> = {
  Ju: [
    ['Inner growth, guidance & calm decisions.', 'आत्मिक विकास, मार्गदर्शन और शांत निर्णय।'],
    ['Wealth gain, savings & family warmth.', 'धन लाभ, बचत वृद्धि और पारिवारिक सुख।'],
    ['Short trips, effort & steady learning.', 'छोटी यात्राएँ, परिश्रम और नया सीखने का योग।'],
    ['Home comfort, caution with property talks.', 'घर-सुख पर ध्यान, संपत्ति मामलों में सावधानी।'],
    ['Luck rises, education, kids & new ideas.', 'भाग्य वृद्धि, शिक्षा, संतान व नए विचार शुभ।'],
    ['Handle work pressure & routine health calmly.', 'काम का दबाव और स्वास्थ्य पर ध्यान दें।'],
    ['Partnerships, marriage & business growth.', 'साझेदारी, विवाह और व्यापार में प्रगति।'],
    ['Sudden shifts; avoid risky investments.', 'अचानक बदलाव; जोखिम भरे निवेश से बचें।'],
    ['Strong luck, travel, mentors & recognition.', 'प्रबल भाग्य, यात्रा, गुरु कृपा और सम्मान।'],
    ['Career focus; steady effort beats haste.', 'करियर पर ध्यान; धैर्य से ही सफलता मिलेगी।'],
    ['Income boost, wishes fulfilled & good network.', 'आय में वृद्धि, इच्छा पूर्ति व मित्र सहयोग।'],
    ['Expenses, foreign links & spiritual rest.', 'खर्च बढ़ेंगे, विदेश/आध्यात्मिक योग बनेंगे।'],
  ],
  Sa: [
    ['Sade Sati peak: stay patient & disciplined.', 'साढ़ेसाती चरम: धैर्य और अनुशासन बनाए रखें।'],
    ['Watch speech, savings & family expenses.', 'वाणी, बचत और पारिवारिक खर्च संभालें।'],
    ['Big gains through grit, courage & allies.', 'मेहनत और साहस से बड़ी सफलता व लाभ।'],
    ['Dhaiya: home/work stress, stay steady.', 'ढैय्या प्रभाव: काम व घर में तनाव से बचें।'],
    ['Delays in plans; focus on solid prep.', 'योजनाओं में देरी; ठोस तैयारी रखें।'],
    ['Beat obstacles, rivals & routine debts.', 'शत्रु व बाधाओं पर विजय, कार्य में मजबूती।'],
    ['Test in partnerships; communicate clearly.', 'साझेदारी की परीक्षा; संवाद स्पष्ट रखें।'],
    ['Dhaiya: drive safely & guard your health.', 'ढैय्या प्रभाव: वाहन व स्वास्थ्य में सावधानी।'],
    ['Slow luck; elders & ethics help you rise.', 'भाग्य धीमा; बड़ों के सहयोग से लाभ।'],
    ['Heavy workload builds long-term status.', 'अधिक मेहनत से दीर्घकालिक पद-प्रतिष्ठा।'],
    ['Strong steady income & career milestones.', 'स्थिर आय वृद्धि और करियर में बड़ी उपलब्धि।'],
    ['Sade Sati start: cut waste & protect sleep.', 'साढ़ेसाती आरंभ: अनावश्यक खर्च व नींद संभालें।'],
  ],
  Ra: [
    ['Restless mind; avoid rushed life choices.', 'मन में बेचैनी; जल्दबाज़ी में बड़े निर्णय न लें।'],
    ['Guarded speech & double-check finances.', 'वाणी पर संयम और धन मामलों में सतर्कता।'],
    ['Bold progress, courage & tech/media gains.', 'साहस से प्रगति और नए अवसर मिलेंगे।'],
    ['Domestic unrest; keep home vibe peaceful.', 'घरेलू अशांति से बचें; शांति बनाए रखें।'],
    ['Overthinking; verify speculative bets.', 'भ्रम व अधिक सोच से बचें; निवेश जाँचें।'],
    ['Strong edge over rivals & sudden relief.', 'प्रतिद्वंद्वियों पर बढ़त और बाधाएँ दूर।'],
    ['Avoid ego clashes in close relationships.', 'रिश्तों व साझेदारी में अहंकार से बचें।'],
    ['Hidden stress; stay transparent in deals.', 'गुप्त तनाव; लेन-देन में पारदर्शिता रखें।'],
    ['Unusual travel or changing beliefs.', 'अप्रत्याशित यात्रा और विचारों में बदलाव।'],
    ['Ambitious career push; avoid shortcuts.', 'करियर में बड़ा लक्ष्य; शॉर्टकट से बचें।'],
    ['Sudden gains & expanding connections.', 'अचानक लाभ और बड़े संपर्कों का फायदा।'],
    ['High spending & disturbed sleep; unplug.', 'अधिक खर्च और अनिद्रा; संयम रखें।'],
  ],
  Ke: [
    ['Detachment & clarity; pause big promises.', 'वैराग्य व स्पष्टता; बड़े वादों में जल्दबाज़ी न करें।'],
    ['Keep family talks gentle & finances clear.', 'परिवार में मधुर संवाद व धन स्पष्ट रखें।'],
    ['Quiet determination brings sharp progress.', 'शांत प्रयासों से तेज़ प्रगति और लाभ।'],
    ['Seek inner calm; mind mother & home peace.', 'मानसिक शांति रखें; घर के माहौल पर ध्यान दें।'],
    ['Creative insight; avoid guesswork in money.', 'रचनात्मक सोच; सट्टे व अनुमान से बचें।'],
    ['Overcome nagging issues & old hurdles.', 'पुरानी बाधाएँ दूर और काम में राहत।'],
    ['Give partners space; clear expectations.', 'रिश्तों में स्पेस और स्पष्ट संवाद रखें।'],
    ['Spiritual pull; care for digestion & rest.', 'आध्यात्मिक झुकाव; पाचन व आराम पर ध्यान।'],
    ['Pilgrimage, study & deeper reflection.', 'तीर्थ/यात्रा, अध्ययन और गहन चिंतन।'],
    ['Work quietly behind the scenes for results.', 'चुपचाप काम करें; परिश्रम का फल मिलेगा।'],
    ['Steady gains through niche skills & elders.', 'विशेष कौशल से लाभ और इच्छा पूर्ति।'],
    ['Spiritual release; trim avoidable costs.', 'आध्यात्मिक लाभ; फालतू खर्च कम करें।'],
  ],
  Ma: [
    ['High energy; channel anger into action.', 'अधिक ऊर्जा; क्रोध को काम में लगाएँ।'],
    ['Avoid harsh words & impulsive spending.', 'कठोर वाणी और जल्दबाज़ी के खर्च से बचें।'],
    ['Peak courage, wins & quick execution.', 'उत्साह, साहस और कार्य में तेज़ सफलता।'],
    ['Home/vehicle friction; stay composed.', 'घर व वाहन संबंधी तनाव; शांत रहें।'],
    ['Watch temper with kids or romantic ties.', 'बच्चों या प्रेम संबंधों में संयम रखें।'],
    ['Victory over hurdles & strong stamina.', 'बाधाओं व विरोधियों पर जीत, ऊर्जा अच्छी।'],
    ['Partner disagreements; cool off first.', 'साझेदारी व दाम्पत्य में बहस से बचें।'],
    ['Drive carefully & avoid risky shortcuts.', 'वाहन सावधानी से चलाएँ, जोखिम न लें।'],
    ['Active travel; verify legal paperwork.', 'यात्रा के योग; दस्तावेज़ जाँचकर चलें।'],
    ['Career drive; avoid office friction.', 'करियर में तेज़ी; ऑफिस विवाद से बचें।'],
    ['Strong money inflow & bold targets met.', 'धन लाभ और बड़े लक्ष्य पूरे होंगे।'],
    ['Fatigue, heat & surprise expenses.', 'थकान और अचानक खर्च की संभावना।'],
  ],
  Su: [
    ['Leadership high; watch ego & body heat.', 'आत्मविश्वास बढ़ेगा; अहंकार व गर्मी से बचें।'],
    ['Mind tone, eyes & family money talks.', 'वाणी, आँखों और धन मामलों में सतर्कता।'],
    ['Respect, authority & successful outreach.', 'मान-सम्मान, साहस और संपर्क से लाभ।'],
    ['Work-home balance & property caution.', 'काम-घर का संतुलन और शांत मन रखें।'],
    ['Creative spark; avoid pride in love/kids.', 'नए विचार; प्रेम व संतान में धैर्य रखें।'],
    ['Win over rivals, bosses pleased & vitality.', 'वरिष्ठों का सहयोग, विरोधियों पर विजय।'],
    ['Respect partner’s view; watch fatigue.', 'साथी की राय का सम्मान करें, थकान न लें।'],
    ['Slow progress; protect sleep & routine.', 'काम की गति धीमी; स्वास्थ्य व नींद संभालें।'],
    ['Dharma, travel & learning open doors.', 'यात्रा, ज्ञान और बड़ों से लाभ।'],
    ['Career spotlight, promotions & authority.', 'करियर में पहचान, उन्नति व नए अवसर।'],
    ['Strong income, support & status jump.', 'आय वृद्धि, सम्मान और मित्रों का साथ।'],
    ['Expenses, travel & low stamina; rest well.', 'खर्च बढ़ेंगे, विश्राम व नियमित दिनचर्या रखें।'],
  ],
  Ve: [
    ['Charm, comfort & pleasant social time.', 'आकर्षण, सुख-सुविधा और सुखद सामाजिक समय।'],
    ['Money flow, sweet speech & family joy.', 'धन लाभ, मधुर वाणी और पारिवारिक खुशी।'],
    ['Pleasant trips, arts & good news.', 'सुखद यात्रा, कला व शुभ समाचार।'],
    ['Home upgrades, warmth & vehicle comfort.', 'घर-सुख, सजावट और वाहन लाभ।'],
    ['Romance, creativity & joyful bonding.', 'प्रेम, रचनात्मकता और संबंधों में मधुरता।'],
    ['Minor work friction; stay polite to all.', 'कार्यक्षेत्र में हल्की उलझन; विनम्र रहें।'],
    ['Give love patience; avoid comparison.', 'रिश्तों में तुलना न करें, धैर्य रखें।'],
    ['Sudden gift/gain & gentle self-care.', 'अचानक लाभ और स्वयं पर ध्यान।'],
    ['Fortune, celebration & auspicious travel.', 'भाग्य वृद्धि, उत्सव और शुभ यात्रा।'],
    ['Workplace politics; keep dealings clean.', 'ऑफिस में सावधानी व स्पष्ट व्यवहार रखें।'],
    ['Gains, luxury, wishes & warm friendships.', 'धन लाभ, सुख-सुविधा व इच्छा पूर्ति।'],
    ['Pleasant spending, rest & harmony.', 'सुखद खर्च, आराम और मानसिक संतोष।'],
  ],
  Me: [
    ['Avoid rushed signing & scattered focus.', 'जल्दबाज़ी में हस्ताक्षर या भ्रम से बचें।'],
    ['Sharp finance sense & persuasive talk.', 'धन की समझ व प्रभावी वाणी से लाभ।'],
    ['Keep emails/travel plans double-checked.', 'यात्रा और संदेश दो बार जाँचें।'],
    ['Good for home deals, study & clarity.', 'अध्ययन, घर के निर्णय व स्पष्ट सोच शुभ।'],
    ['Stay calm in speculation & creative doubts.', 'निवेश व निर्णयों में जल्दबाज़ी न करें।'],
    ['Smart problem-solving & work wins.', 'चतुर योजना से कार्य व तर्क में जीत।'],
    ['Listen carefully to avoid partner mix-ups.', 'गलतफहमी से बचने के लिए धैर्य से सुनें।'],
    ['Research, insight & surprise good news.', 'गहन समझ और अप्रत्याशित शुभ समाचार।'],
    ['Plan long trips carefully; check details.', 'लंबी यात्रा की योजना ध्यान से बनाएँ।'],
    ['Business deals, meetings & career skill.', 'व्यापारिक समझौते और करियर प्रगति।'],
    ['Income gains, smart ideas & networking.', 'आय वृद्धि, नए विचार व संपर्क लाभ।'],
    ['Expenses on tech/docs; protect sleep.', 'कागज़ात/गैजेट खर्च और नींद संभालें।'],
  ],
  Mo: [
    ['Sensitive mind; keep calm.', 'मन संवेदनशील; शांत रहें।'],
    ['Watch expenses & tone.', 'खर्च व वाणी संभालें।'],
    ['Quick travel & progress.', 'छोटी यात्रा व प्रगति।'],
    ['Emotional stress; rest.', 'भावनात्मक तनाव; आराम करें।'],
    ['Steady mood & learning.', 'स्थिर मन व सीखने का समय।'],
    ['Work relief & energy.', 'काम में राहत व ऊर्जा।'],
    ['Good bonding & gains.', 'अच्छा तालमेल व लाभ।'],
    ['Pause big decisions.', 'बड़े निर्णय टालें।'],
    ['Calm luck & travel.', 'शुभ यात्रा व भाग्य।'],
    ['Career focus & wins.', 'करियर में सफलता।'],
    ['Good news & income.', 'शुभ समाचार व लाभ।'],
    ['Watch mood & sleep.', 'नींद व खर्च संभालें।'],
  ],
};

function reduceToSingle(n: number): number {
  let x = Math.abs(n);
  while (x > 9) {
    x = String(x).split('').reduce((a, b) => a + Number(b), 0);
  }
  return x || 1;
}

// Jg: Good dates (Chandrabala + Tara Bala)
function computeGoodDates(natal: KundliChart, year: number, monthIdx: number): number[] {
  const days = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
  const good: number[] = [];
  for (let d = 1; d <= days; d++) {
    const dt = new Date(Date.UTC(year, monthIdx, d, 2, 0));
    const moLon = getPlanetSiderealLon('Mo', dt);
    const moSign = normSign(moLon);
    const chandrabala = (moSign - natal.moonSign + 12) % 12 + 1;
    const tara = ((getNakshatra(moLon).index - natal.nak + 27) % 27) % 9 + 1;
    if ([1, 3, 6, 7, 10, 11].includes(chandrabala) && [2, 4, 6, 8, 9].includes(tara)) {
      good.push(d);
    }
  }
  return good;
}

// R5: Caution dates in a month (Moon in 8th, or Tara 3/5/7 with Moon in 4/12)
function computeCautionDatesR5(natal: KundliChart, year: number, monthIdx: number): number[] {
  const days = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
  const bad: number[] = [];
  for (let d = 1; d <= days; d++) {
    const dt = new Date(Date.UTC(year, monthIdx, d, 6, 0));
    const moLon = getPlanetSiderealLon('Mo', dt);
    const moSign = normSign(moLon);
    const chandrabala = (moSign - natal.moonSign + 12) % 12 + 1;
    const tara = ((getNakshatra(moLon).index - natal.nak + 27) % 27) % 9 + 1;
    if (chandrabala === 8 || ([3, 5, 7].includes(tara) && [4, 12].includes(chandrabala))) {
      bad.push(d);
    }
  }
  return bad;
}

// cC: House significators (lords + occupants)
function houseSignificatorsCC(chart: KundliChart, houses: number[]): Set<PlanetCode> {
  const set = new Set<PlanetCode>();
  for (const h of houses) {
    set.add(chart.houseLord(h));
    for (const pl of PLANET_ORDER) {
      if (chart.planets[pl].house === h) set.add(pl);
    }
  }
  return set;
}

// dt: Dasha lord support score for a target list of houses
function dashaSupportDT(chart: KundliChart, lord: PlanetCode, houses: number[]): number {
  const p = chart.planets[lord];
  if (!p) return 0;
  let score = 0;
  const sig = houseSignificatorsCC(chart, houses);
  if (sig.has(lord)) score += 2;
  if (houses.includes(p.house)) score += 1;

  // Check if planet rules any dusthana (6,8,12) when target houses do not include dusthanas
  const ruledHouses: number[] = [];
  for (let sign = 0; sign < 12; sign++) {
    if (SIGNS[sign].lord === lord) {
      ruledHouses.push((sign - chart.lagnaSign + 12) % 12 + 1);
    }
  }
  if (ruledHouses.some((h) => [6, 8, 12].includes(h)) && !houses.some((h) => [6, 8, 12].includes(h))) {
    score -= 1;
  }
  if (p.dignity === 'exalted' || p.dignity === 'own') score += 1;
  if (p.dignity === 'debilitated') score -= 1;
  if (sig.has(p.nakLord)) score += 1;
  return score;
}

// sx: Monthly area score combining dasha support (MD*0.6 + AD + PD*0.6) + Ju/Sa gochar
function monthlyAreaScoreSX(chart: KundliChart, houses: number[], date: Date): number {
  const dNow = getActiveDasha(chart.dasha, date);
  let r =
    dashaSupportDT(chart, dNow.md.lord, houses) * 0.6 +
    dashaSupportDT(chart, dNow.ad.lord, houses) +
    dashaSupportDT(chart, dNow.pd.lord, houses) * 0.6;

  const juSign = normSign(getPlanetSiderealLon('Ju', date));
  const saSign = normSign(getPlanetSiderealLon('Sa', date));
  const juFromLagna = (juSign - chart.lagnaSign + 12) % 12 + 1;
  const saFromLagna = (saSign - chart.lagnaSign + 12) % 12 + 1;
  if (ASPECT_HIT(juFromLagna, houses[0], [0, 4, 6, 8])) r += 1;
  if (saFromLagna === houses[0]) r -= 0.5;

  const juFromMoon = (juSign - chart.moonSign + 12) % 12 + 1;
  const saFromMoon = (saSign - chart.moonSign + 12) % 12 + 1;
  if (GOCHAR_GOOD.Ju.includes(juFromMoon)) r += 0.5;
  if ([12, 1, 2].includes(saFromMoon)) r -= 0.4;
  else if (GOCHAR_GOOD.Sa.includes(saFromMoon)) r += 0.4;
  return r;
}

// Ai: Dated event-window timing engine (double transit, Jupiter, Saturn, Mars, Rahu + Dasha)
function computeEventWindowsAI(
  natal: KundliChart,
  startDate: Date,
  endDate: Date,
  options?: { stepDays?: number; max?: number; mudda?: MuddaPeriod[]; vc?: KundliChart }
): EventWindow[] {
  const stepDays = options?.stepDays ?? 5;
  const maxPerEvent = options?.max ?? 3;
  const results: EventWindow[] = [];

  for (const ev of EVENT_CATALOG_GC) {
    const samples: Array<{
      d: Date;
      s: number;
      md: PlanetCode;
      ad: PlanetCode;
      pd: PlanetCode;
      reasons: string[];
    }> = [];

    for (let ms = startDate.getTime(); ms < endDate.getTime(); ms += stepDays * 86400000) {
      const w = new Date(ms);
      const dNow = getActiveDasha(natal.dasha, w);
      let sc =
        dashaSupportDT(natal, dNow.ad.lord, ev.h) +
        dashaSupportDT(natal, dNow.pd.lord, ev.h) * 0.8 +
        dashaSupportDT(natal, dNow.md.lord, ev.h) * 0.4;
      if (ev.kar.includes(dNow.ad.lord) || ev.kar.includes(dNow.pd.lord)) sc += 1;

      const juSign = normSign(getPlanetSiderealLon('Ju', w));
      const saSign = normSign(getPlanetSiderealLon('Sa', w));
      const maSign = normSign(getPlanetSiderealLon('Ma', w));
      const raSign = normSign(getPlanetSiderealLon('Ra', w));

      const juL = (juSign - natal.lagnaSign + 12) % 12 + 1;
      const saL = (saSign - natal.lagnaSign + 12) % 12 + 1;
      const juM = (juSign - natal.moonSign + 12) % 12 + 1;
      const saM = (saSign - natal.moonSign + 12) % 12 + 1;

      const reasons: string[] = [];
      if (ev.bad) {
        if ([8, 12, 1].includes(saM)) { sc += 1; reasons.push('saturn'); }
        const maM = (maSign - natal.moonSign + 12) % 12 + 1;
        if ([8, 12].includes(maM)) { sc += 0.6; reasons.push('mars'); }
        const raM = (raSign - natal.moonSign + 12) % 12 + 1;
        if ([1, 8, 12].includes(raM)) { sc += 0.5; reasons.push('rahu'); }
      } else {
        const juHit = ASPECT_HIT(juL, ev.h[0], [0, 4, 6, 8]) || ASPECT_HIT(juM, ev.h[0], [0, 4, 6, 8]);
        const saHit = ASPECT_HIT(saL, ev.h[0], [0, 2, 6, 9]);
        if (juHit && saHit) { sc += 2; reasons.push('double'); }
        else if (juHit) { sc += 1; reasons.push('jupiter'); }
      }

      if (options?.mudda && options.vc) {
        const mud = options.mudda.find((x) => x.start <= w && x.end > w);
        if (mud) sc += dashaSupportDT(options.vc, mud.lord, ev.h) * 0.6;
      }

      samples.push({ d: w, s: sc, md: dNow.md.lord, ad: dNow.ad.lord, pd: dNow.pd.lord, reasons });
    }

    if (!samples.length) continue;
    const mean = samples.reduce((a, b) => a + b.s, 0) / samples.length;
    const std = Math.sqrt(samples.reduce((a, b) => a + (b.s - mean) ** 2, 0) / samples.length) || 1;
    const threshold = Math.max(mean + 0.6 * std, ev.bad ? 2.5 : 2);

    const groups: Array<{ start: Date; end: Date; peak: (typeof samples)[number] }> = [];
    let cur: { start: Date; end: Date; peak: (typeof samples)[number] } | null = null;
    for (const smp of samples) {
      if (smp.s >= threshold) {
        if (cur) {
          cur.end = new Date(smp.d.getTime() + stepDays * 86400000);
          if (smp.s > cur.peak.s) cur.peak = smp;
        } else {
          cur = { start: smp.d, end: new Date(smp.d.getTime() + stepDays * 86400000), peak: smp };
        }
      } else if (cur) {
        groups.push(cur);
        cur = null;
      }
    }
    if (cur) groups.push(cur);

    const topGroups = groups
      .sort((a, b) => b.peak.s - a.peak.s)
      .slice(0, maxPerEvent)
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    for (const grp of topGroups) {
      const pk = grp.peak;
      const z = (pk.s - mean) / std;
      const conf: 'high' | 'medium' = pk.s >= threshold + 2 || z > 1.6 ? 'high' : 'medium';
      const clampedEnd = grp.end.getTime() > endDate.getTime() ? new Date(endDate.getTime() - 86400000) : grp.end;

      const whyEn: string[] = [
        `Dasha ${PLANETS[pk.md].en} › ${PLANETS[pk.ad].en} › ${PLANETS[pk.pd].en}`,
        `${PLANETS[pk.ad].en} linked to house ${ev.h[0]} (${HOUSE_LABELS_LS[ev.h[0] - 1][0].toLowerCase()})`,
      ];
      const whyHi: string[] = [
        `दशा ${PLANETS[pk.md].hi} › ${PLANETS[pk.ad].hi} › ${PLANETS[pk.pd].hi}`,
        `${PLANETS[pk.ad].hi} का सम्बन्ध ${HI_ORD[ev.h[0] - 1]} भाव (${HOUSE_LABELS_LS[ev.h[0] - 1][1]}) से`,
      ];
      if (pk.reasons.includes('double')) {
        whyEn.push('Jupiter & Saturn both influence the house (double transit)');
        whyHi.push('गुरु और शनि दोनों इस भाव को प्रभावित करते हैं (दोहरा गोचर)');
      } else if (pk.reasons.includes('jupiter')) {
        whyEn.push("Jupiter's transit supports the house");
        whyHi.push('गुरु का गोचर इस भाव को बल देता है');
      }
      if (pk.reasons.includes('saturn')) {
        whyEn.push('Saturn transits a sensitive house from the Moon');
        whyHi.push('शनि चन्द्र से संवेदनशील भाव में गोचर करता है');
      }
      if (pk.reasons.includes('mars')) {
        whyEn.push('Mars transits the 8th/12th from the Moon');
        whyHi.push('मंगल चन्द्र से 8वें/12वें भाव में');
      }
      if (pk.reasons.includes('rahu')) {
        whyEn.push('Rahu transits a sensitive house from the Moon');
        whyHi.push('राहु चन्द्र से संवेदनशील भाव में');
      }

      const jo = PLANET_MANTRA_JO[pk.ad];
      results.push({
        k: ev.k,
        bad: !!ev.bad,
        nameEn: ev.en,
        nameHi: ev.hi,
        start: grp.start,
        end: clampedEnd,
        conf,
        whyEn,
        whyHi,
        fixEn: ev.fix[0],
        fixHi: ev.fix[1],
        lord: pk.ad,
        mantra: jo.mantra,
        dayEn: jo.dayEn,
        dayHi: jo.dayHi,
      });
    }
  }

  return results.sort((a, b) => a.start.getTime() - b.start.getTime());
}

// Kg: Problems & Remedies detector (debilitated, combust, 6/8/12 dasha lords, Sade Sati, weak in year chart)
function computeProblemsAndRemediesKG(
  natal: KundliChart,
  vc: KundliChart,
  sadeSatiActive: boolean,
  targetYear: number
): ProblemRemedyItem[] {
  const list: ProblemRemedyItem[] = [];
  const seen = new Set<PlanetCode>();
  const add = (pl: PlanetCode, reasonEn: string, reasonHi: string) => {
    if (seen.has(pl)) return;
    seen.add(pl);
    const jo = PLANET_MANTRA_JO[pl];
    list.push({
      planet: pl,
      reasonEn,
      reasonHi,
      remedyEn: PLANET_REMEDY_ZR[pl][0],
      remedyHi: PLANET_REMEDY_ZR[pl][1],
      mantra: jo.mantra,
      dayEn: jo.dayEn,
      dayHi: jo.dayHi,
    });
  };

  for (const pl of PLANET_ORDER) {
    const p = natal.planets[pl];
    if (p.dignity === 'debilitated') {
      add(pl, 'Debilitated in the birth chart', 'जन्म कुण्डली में नीच');
    } else if (p.combust && pl !== 'Mo') {
      add(pl, 'Combust (too close to the Sun)', 'अस्त (सूर्य के बहुत समीप)');
    }
  }

  const refDate = new Date(Date.UTC(targetYear, 6, 1));
  const activeDasha = getActiveDasha(natal.dasha, refDate);
  for (const d of [activeDasha.md, activeDasha.ad]) {
    const ruled: number[] = [];
    for (let sign = 0; sign < 12; sign++) {
      if (SIGNS[sign].lord === d.lord) ruled.push((sign - natal.lagnaSign + 12) % 12 + 1);
    }
    const pHouse = natal.planets[d.lord].house;
    const dusthanas = ruled.concat(pHouse).filter((h) => [6, 8, 12].includes(h));
    if (dusthanas.length > 0) {
      const uniq = Array.from(new Set(dusthanas)).join('/');
      add(
        d.lord,
        `Running dasha lord linked to house ${uniq}`,
        `चल रही दशा का स्वामी, ${uniq} भाव से सम्बन्ध`
      );
    }
  }

  if (sadeSatiActive) {
    add('Sa', 'Sade Sati is running', 'साढ़ेसाती चल रही है');
  }

  for (const pl of SEVEN_PLANETS) {
    const vp = vc.planets[pl];
    if (vp.dignity === 'debilitated' || ([6, 8, 12].includes(vp.house) && ['Mo', 'Ju', 'Ve'].includes(pl))) {
      const dLabelEn = DIGNITY_LABELS[vp.dignity]?.[0].toLowerCase() ?? vp.dignity;
      const dLabelHi = DIGNITY_LABELS[vp.dignity]?.[1] ?? vp.dignity;
      add(
        pl,
        `Weak in ${targetYear} year chart (house ${vp.house}, ${dLabelEn})`,
        `${targetYear} वर्ष कुण्डली में कमज़ोर (${vp.house}वाँ भाव, ${dLabelHi})`
      );
    }
  }

  if (list.length === 0) {
    const lagnaLord = natal.houseLord(1);
    add(lagnaLord, 'Strengthen the lagna lord for overall protection', 'समग्र रक्षा के लिए लग्नेश को बल दें');
  }
  return list;
}

function findSlowIngresses(natal: KundliChart, year: number, planets: PlanetCode[], stepDays: number): YearTransitEvent[] {
  const events: YearTransitEvent[] = [];
  const startMs = Date.UTC(year, 0, 1);
  const endMs = Date.UTC(year + 1, 0, 1);
  for (const pl of planets) {
    let prev = normSign(getPlanetSiderealLon(pl, new Date(startMs)));
    for (let ms = startMs + stepDays * 86400000; ms < endMs; ms += stepDays * 86400000) {
      const dt = new Date(ms);
      const cur = normSign(getPlanetSiderealLon(pl, dt));
      if (cur !== prev) {
        const fromLagna = (cur - natal.lagnaSign + 12) % 12 + 1;
        const fromMoon = (cur - natal.moonSign + 12) % 12 + 1;
        const goodSet =
          pl === 'Ju' ? [2, 5, 7, 9, 11] :
          pl === 'Sa' || pl === 'Ra' || pl === 'Ma' ? [3, 6, 11] :
          [3, 6, 10, 11];
        events.push({ date: dt, planet: pl, toSign: cur, fromLagna, fromMoon, good: goodSet.includes(fromMoon) });
        prev = cur;
      }
    }
  }
  return events.sort((a, b) => a.date.getTime() - b.date.getTime());
}

function findRetrogrades(year: number): RetrogradePeriod[] {
  const list: RetrogradePeriod[] = [];
  const startMs = Date.UTC(year, 0, 1);
  const endMs = Date.UTC(year + 1, 0, 1);
  const step = 2 * 86400000;

  const isRetroAt = (pl: SevenPlanet, ms: number) => {
    const l1 = getPlanetSiderealLon(pl, new Date(ms));
    const l2 = getPlanetSiderealLon(pl, new Date(ms + 12 * 3600000));
    let d = l2 - l1;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d < 0;
  };

  for (const pl of ['Me', 'Ve', 'Ma', 'Ju', 'Sa'] as SevenPlanet[]) {
    let active = isRetroAt(pl, startMs);
    let rStart = new Date(startMs);
    let carried = active;
    for (let ms = startMs + step; ms < endMs; ms += step) {
      const now = isRetroAt(pl, ms);
      if (now && !active) {
        active = true;
        rStart = new Date(ms);
        carried = false;
      } else if (!now && active) {
        active = false;
        list.push({ planet: pl, start: rStart, end: new Date(ms), sign: normSign(getPlanetSiderealLon(pl, rStart)), carriedOver: carried });
      }
    }
    if (active) {
      list.push({ planet: pl, start: rStart, end: new Date(endMs - 86400000), sign: normSign(getPlanetSiderealLon(pl, rStart)), carriedOver: carried });
    }
  }
  return list.sort((a, b) => a.start.getTime() - b.start.getTime());
}

function findEclipses(natal: KundliChart, year: number): EclipseEvent[] {
  const out: EclipseEvent[] = [];
  const startMs = Date.UTC(year, 0, 1);
  const endMs = Date.UTC(year + 1, 0, 1);
  let prevDiff = norm360(getPlanetSiderealLon('Mo', new Date(startMs)) - getPlanetSiderealLon('Su', new Date(startMs)));

  for (let ms = startMs + 86400000; ms < endMs; ms += 86400000) {
    const dt = new Date(ms);
    const mo = getPlanetSiderealLon('Mo', dt);
    const su = getPlanetSiderealLon('Su', dt);
    const ra = getPlanetSiderealLon('Ra', dt);
    const diff = norm360(mo - su);

    // New moon crossing (solar eclipse if within ~17° of node)
    if (prevDiff > 300 && diff < 60) {
      const nodeDist = Math.min(Math.abs(norm360(su - ra)), 360 - Math.abs(norm360(su - ra)), Math.abs(norm360(su - ra - 180)));
      if (nodeDist <= 17.5) {
        const s = normSign(su);
        const h = (s - natal.moonSign + 12) % 12 + 1;
        out.push({ date: dt, solar: true, sign: s, houseFromMoon: h, good: [3, 6, 10, 11].includes(h) });
      }
    }
    // Full moon crossing (lunar eclipse if within ~12° of node)
    if (prevDiff < 180 && diff >= 180) {
      const nodeDist = Math.min(Math.abs(norm360(mo - ra)), 360 - Math.abs(norm360(mo - ra)), Math.abs(norm360(mo - ra - 180)));
      if (nodeDist <= 12.5) {
        const s = normSign(mo);
        const h = (s - natal.moonSign + 12) % 12 + 1;
        out.push({ date: dt, solar: false, sign: s, houseFromMoon: h, good: [3, 6, 10, 11].includes(h) });
      }
    }
    prevDiff = diff;
  }
  return out;
}

export function computeVarshphal(natal: KundliChart, birthDateStr: string, targetYear: number): VarshphalResult {
  const [by, bm, bd] = birthDateStr.split('-').map(Number);
  const age = Math.max(0, targetYear - by);
  const approxSr = new Date(Date.UTC(targetYear, (bm || 1) - 1, bd || 1, 12, 0));
  const sr = findSolarReturn(natal.planets.Su.lon, approxSr);
  const vc = computeKundli(sr, natal.lat, natal.lon, natal.tzOffset);

  const times = estimateSunTimes(sr, natal.lat, natal.lon, natal.tzOffset);
  const srLocalH = ((sr.getTime() / 3600000 + natal.tzOffset) % 24 + 24) % 24;
  const isDay = srLocalH >= times.sunriseH && srLocalH < times.sunsetH;

  const muntha = (natal.lagnaSign + age) % 12;
  const munthaHouse = (muntha - vc.lagnaSign + 12) % 12 + 1;
  const munthaLord = SIGNS[muntha].lord;

  const rawOffice: Array<{ key: PanchadhikariItem['key']; labelEn: string; labelHi: string; lord: SevenPlanet }> = [
    { key: 'janma', labelEn: 'Janma Lagna Lord', labelHi: 'जन्म लग्नेश', lord: SIGNS[natal.lagnaSign].lord },
    { key: 'varsha', labelEn: 'Varsha Lagna Lord', labelHi: 'वर्ष लग्नेश', lord: SIGNS[vc.lagnaSign].lord },
    { key: 'muntha', labelEn: 'Muntha Lord', labelHi: 'मुन्थेश', lord: munthaLord },
    { key: 'trirashi', labelEn: 'Tri-Rashi Lord', labelHi: 'त्रिराशिपति', lord: TRIRASHI_LORD[vc.lagnaSign][isDay ? 0 : 1] },
    { key: 'dinratri', labelEn: isDay ? 'Day Lord (Sun Sign)' : 'Night Lord (Moon Sign)', labelHi: isDay ? 'दिनपति (सूर्य राशि स्वामी)' : 'रात्रिपति (चन्द्र राशि स्वामी)', lord: isDay ? SIGNS[vc.planets.Su.sign].lord : SIGNS[vc.planets.Mo.sign].lord },
  ];

  const varshaLagLord = SIGNS[vc.lagnaSign].lord;
  const scoredOffice: PanchadhikariItem[] = rawOffice.map((item) => {
    const p = vc.planets[item.lord];
    const aspect = tajikAspect(p.sign, vc.lagnaSign, item.lord, varshaLagLord);
    const score =
      DIGNITY_SCORE[p.dignity] +
      (aspect ? 3 : 0) +
      ([1, 4, 7, 10].includes(p.house) ? 2 : [5, 9, 11].includes(p.house) ? 1 : [6, 8, 12].includes(p.house) ? -1 : 0) -
      (p.combust ? 1 : 0);
    return {
      ...item,
      dignity: p.dignity,
      house: p.house,
      aspect,
      score,
      isYearLord: false,
    };
  });

  const aspecting = scoredOffice.filter((o) => o.aspect !== null);
  const winnerPool = aspecting.length ? aspecting : scoredOffice;
  const bestItem = winnerPool.reduce((a, b) => (b.score > a.score ? b : a));
  const yearLord = bestItem.lord;
  scoredOffice.forEach((o) => {
    if (o.key === bestItem.key) o.isYearLord = true;
  });

  // 7 Core Tajik Sahams
  const vp = vc.planets;
  const g = vc.lagna;
  const sCalc = (a: number, b: number) => norm360((isDay ? a - b : b - a) + g);
  const punyaLon = sCalc(vp.Mo.lon, vp.Su.lon);
  const rawSahams: Array<[string, string, string, number]> = [
    ['punya', 'Punya (Fortune)', 'पुण्य सहम', punyaLon],
    ['vidya', 'Vidya (Education)', 'विद्या सहम', sCalc(vp.Su.lon, vp.Mo.lon)],
    ['yasha', 'Yasha (Fame)', 'यश सहम', norm360((isDay ? vp.Ju.lon - punyaLon : punyaLon - vp.Ju.lon) + g)],
    ['karma', 'Karma (Career)', 'कर्म सहम', sCalc(vp.Ma.lon, vp.Me.lon)],
    ['vivaha', 'Vivaha (Marriage)', 'विवाह सहम', norm360(vp.Ve.lon - vp.Sa.lon + g)],
    ['putra', 'Putra (Children)', 'पुत्र सहम', norm360(vp.Ju.lon - vp.Mo.lon + g)],
    ['roga', 'Roga (Health Risk)', 'रोग सहम', norm360(g - vp.Mo.lon + g)],
  ];
  const sahams: SahamItem[] = rawSahams.map(([k, en, hi, lon]) => {
    const sign = normSign(lon);
    const house = (sign - vc.lagnaSign + 12) % 12 + 1;
    const isGoodHouse = [1, 2, 4, 5, 7, 9, 10, 11].includes(house);
    return { k, en, hi, lon, sign, deg: lon % 30, house, positive: k === 'roga' ? !isGoodHouse : isGoodHouse };
  });

  // Mudda Dasha (annual proportional Vimshottari)
  const muddaSeq: PlanetCode[] = ['Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me', 'Ke'];
  const muddaStartLord = muddaSeq[(natal.nak + 1 + age - 2 + 90) % 9];
  const mStartIdx = VIM_ORDER.indexOf(muddaStartLord);
  const yearMs = 365.2425 * 86400000;
  const mudda: MuddaPeriod[] = [];
  let curMs = sr.getTime();
  for (let i = 0; i < 9; i++) {
    const lord = VIM_ORDER[(mStartIdx + i) % 9];
    const dur = yearMs * (VIM_YEARS[lord] / 120);
    mudda.push({
      lord,
      start: new Date(curMs),
      end: new Date(curMs + dur),
      days: Math.round(dur / 86400000),
      house: vc.planets[lord].house,
      dignity: vc.planets[lord].dignity,
    });
    curMs += dur;
  }

  // 12 Masa Pravesh charts (every +30° Sun longitude)
  const masa: MasaPravesh[] = Array.from({ length: 12 }, (_, k) => {
    const targetLon = norm360(natal.planets.Su.lon + k * 30);
    const when = k === 0 ? sr : findSolarReturn(targetLon, new Date(sr.getTime() + k * 30.437 * 86400000));
    const mcChart = computeKundli(when, natal.lat, natal.lon, natal.tzOffset);
    return {
      monthNo: k + 1,
      when,
      lagna: mcChart.lagnaSign,
      lord: SIGNS[mcChart.lagnaSign].lord,
      houseFromBirth: (mcChart.lagnaSign - natal.lagnaSign + 12) % 12 + 1,
    };
  });

  // Area scores across 12 calendar months using exact OSUG uP + sx formula
  const monthAreaScores: number[][] = AREAS.map((area) =>
    Array.from({ length: 12 }, (_, mIdx) => {
      const midDate = new Date(Date.UTC(targetYear, mIdx, 15));
      return monthlyAreaScoreSX(natal, area.h, midDate);
    })
  );

  const flat = monthAreaScores.flat();
  const mean = flat.reduce((a, b) => a + b, 0) / flat.length;
  const std = Math.sqrt(flat.reduce((a, b) => a + (b - mean) ** 2, 0) / flat.length) || 1;
  const zScore = (v: number) => (v - mean) / std;
  const rateOf = (v: number): 'strong' | 'good' | 'mixed' | 'careful' => {
    const z = zScore(v);
    return z >= 0.75 ? 'strong' : z >= 0 ? 'good' : z >= -0.75 ? 'mixed' : 'careful';
  };

  const areaSummary = AREAS.map((area, idx) => {
    const arr = monthAreaScores[idx];
    const avg = arr.reduce((a, b) => a + b, 0) / 12;
    const ranked = arr.map((val, m) => ({ val, m })).sort((a, b) => b.val - a.val);
    const hl = vc.houseLord(area.h[0]);
    return {
      ...area,
      score: avg,
      pct: Math.round(Math.max(18, Math.min(95, 58 + zScore(avg) * 20))),
      rating: rateOf(avg),
      bestMonths: ranked.slice(0, 3).map((x) => x.m),
      slowMonths: ranked.slice(-2).map((x) => x.m),
      houseLord: hl,
      lordHouse: vc.planets[hl].house,
    };
  });

  const yl = vc.planets[yearLord];
  const overallNumeric =
    ([1, 2, 3, 5, 9, 10, 11].includes(munthaHouse) ? 1 : -0.8) +
    ({ exalted: 1.5, own: 1, friend: 0.5, neutral: 0, enemy: -0.5, debilitated: -1 }[yl.dignity] ?? 0) +
    ([6, 8, 12].includes(yl.house) ? -0.6 : 0.4);
  const overallRating: 'strong' | 'good' | 'mixed' | 'careful' =
    overallNumeric >= 1.5 ? 'strong' : overallNumeric >= 0.5 ? 'good' : overallNumeric >= -0.5 ? 'mixed' : 'careful';

  const yearStartDate = new Date(Date.UTC(targetYear, 0, 1));
  const yearEndDate = new Date(Date.UTC(targetYear + 1, 0, 1));
  const monthlyIngressesAll = findSlowIngresses(natal, targetYear, ['Su', 'Ma', 'Me', 'Ve', 'Ju', 'Sa', 'Ra'], 1);

  // Ai: Event timing windows across the 12 months (Jan–Dec 2027)
  const allEventWindows = computeEventWindowsAI(natal, yearStartDate, yearEndDate, {
    stepDays: 5,
    max: 3,
    mudda,
    vc,
  });
  const favourableEvents = allEventWindows.filter((ev) => !ev.bad);
  const carefulEvents = allEventWindows.filter((ev) => ev.bad);
  let dashaChangesCount = 0;

  const months: MonthlyForecast[] = MONTHS.map(([nameEn, nameHi], mIdx) => {
    const mid = new Date(Date.UTC(targetYear, mIdx, 15));
    const mStart = new Date(Date.UTC(targetYear, mIdx, 1));
    const mEnd = new Date(Date.UTC(targetYear, mIdx + 1, 1));
    const dNow = getActiveDasha(natal.dasha, mid);
    const mudNow = mudda.find((x) => x.start <= mid && x.end > mid) || mudda[0];
    const areaScores = monthAreaScores.map((arr) => arr[mIdx]);
    const avg = areaScores.reduce((a, b) => a + b, 0) / areaScores.length;
    const ranked = areaScores.slice(0, 5).map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
    const sunSign = normSign(getPlanetSiderealLon('Su', mid));
    const sunHouseFromMoon = (sunSign - natal.moonSign + 12) % 12 + 1;

    const mIngressesRaw = monthlyIngressesAll.filter((ev) => ev.date >= mStart && ev.date < mEnd);
    const ingresses = mIngressesRaw.map((ev) => {
      const d5 = INGRESS_D5[ev.planet as Exclude<PlanetCode, 'Mo' | 'Ke'>];
      const ef = d5 ? d5[ev.good ? 0 : 1] : GOCHAR_EFFECT[ev.planet][ev.fromMoon - 1];
      return {
        date: ev.date,
        planet: ev.planet,
        toSign: ev.toSign,
        fromMoon: ev.fromMoon,
        fromLagna: ev.fromLagna,
        good: ev.good,
        effectEn: ef[0],
        effectHi: ef[1],
      };
    });

    // q9: Chronological changes (sign ingresses + Antardasha + Pratyantar + Mudda shifts)
    const changes: MonthlyChangeItem[] = [];
    for (const ev of ingresses) {
      changes.push({
        date: ev.date,
        tone: ev.good ? 'good' : 'warn',
        kind: 'ingress',
        textEn: `${PLANETS[ev.planet].en} enters ${SIGNS[ev.toSign].en} — ${EN_ORD(ev.fromMoon)} from Moon, ${EN_ORD(ev.fromLagna)} house (${HOUSE_LABELS_LS[ev.fromLagna - 1][0].toLowerCase()}). ${ev.good ? 'Good' : 'Needs care'}: ${ev.effectEn}.`,
        textHi: `${PLANETS[ev.planet].hi} ${SIGNS[ev.toSign].hi} राशि में — आपकी चन्द्र राशि से ${HI_ORD[ev.fromMoon - 1]}, लग्न से ${HI_ORD[ev.fromLagna - 1]} भाव (${HOUSE_LABELS_LS[ev.fromLagna - 1][1]})। ${ev.good ? 'शुभ' : 'सावधानी'}: ${ev.effectHi}।`,
      });
    }
    for (const md of natal.dasha) {
      for (const ad of md.children ?? []) {
        if (ad.start >= mStart && ad.start < mEnd) {
          dashaChangesCount += 1;
          changes.push({
            date: ad.start,
            tone: 'info',
            kind: 'ad',
            textEn: `Antardasha of ${PLANETS[ad.lord].en} begins (under ${PLANETS[md.lord].en} Mahadasha) — ${DASHA_BRIEF_JR[ad.lord][0]}`,
            textHi: `${PLANETS[md.lord].hi} महादशा में ${PLANETS[ad.lord].hi} की अन्तर्दशा आरम्भ — ${DASHA_BRIEF_JR[ad.lord][1]}`,
          });
        }
        if (ad.end > mStart && ad.start < mEnd) {
          for (const pd of ad.children ?? []) {
            if (pd.start >= mStart && pd.start < mEnd) {
              dashaChangesCount += 1;
              const pdHouse = natal.planets[pd.lord].house;
              changes.push({
                date: pd.start,
                tone: 'info',
                kind: 'pd',
                textEn: `Pratyantar of ${PLANETS[pd.lord].en} (${PLANETS[md.lord].en}–${PLANETS[ad.lord].en}) — focus shifts to ${HOUSE_LABELS_LS[pdHouse - 1][0].toLowerCase()}.`,
                textHi: `${PLANETS[pd.lord].hi} का प्रत्यन्तर (${PLANETS[md.lord].hi}–${PLANETS[ad.lord].hi}) — ध्यान ${HOUSE_LABELS_LS[pdHouse - 1][1]} पर।`,
              });
            }
          }
        }
      }
    }
    for (const mu of mudda) {
      if (mu.start >= mStart && mu.start < mEnd) {
        changes.push({
          date: mu.start,
          tone: 'info',
          kind: 'mudda',
          textEn: `Mudda dasha of ${PLANETS[mu.lord].en} begins.`,
          textHi: `${PLANETS[mu.lord].hi} की मुद्दा दशा आरम्भ।`,
        });
      }
    }
    changes.sort((a, b) => a.date.getTime() - b.date.getTime());

    // Overlapping event windows for this month
    const overlappingEvents = allEventWindows.filter((ev) => ev.start < mEnd && ev.end > mStart);
    const monthEvents: MonthEventSnippet[] = overlappingEvents.map((ev) => ({
      k: ev.k,
      bad: ev.bad,
      nameEn: ev.nameEn,
      nameHi: ev.nameHi,
      start: ev.start < mStart ? mStart : ev.start,
      end: ev.end > mEnd ? new Date(mEnd.getTime() - 86400000) : ev.end,
      conf: ev.conf,
    }));

    // Caution downgrade set (WC/XC) when a bad event runs >= 10 days this month
    const cautionAreas = new Set<string>();
    for (const ev of overlappingEvents) {
      if (!ev.bad) continue;
      const overlapMs = Math.min(ev.end.getTime(), mEnd.getTime()) - Math.max(ev.start.getTime(), mStart.getTime());
      const mapped = CAUTION_AREA_MAP_WC[ev.k];
      if (mapped && overlapMs >= 10 * 86400000) cautionAreas.add(mapped);
    }

    const juMidSign = normSign(getPlanetSiderealLon('Ju', mid));
    const saMidSign = normSign(getPlanetSiderealLon('Sa', mid));
    const maMidSign = normSign(getPlanetSiderealLon('Ma', mid));
    const juFromL = (juMidSign - natal.lagnaSign + 12) % 12 + 1;
    const saFromL = (saMidSign - natal.lagnaSign + 12) % 12 + 1;
    const maFromL = (maMidSign - natal.lagnaSign + 12) % 12 + 1;

    // q9: All 8 life areas with Q9 verdict, dasha/transit reasons, and caution downgrade
    const monthAreas: MonthlyAreaVerdict[] = AREAS.map((area, aIdx) => {
      let rt = rateOf(areaScores[aIdx]);
      const notesEn: string[] = [];
      const notesHi: string[] = [];
      if (cautionAreas.has(area.k)) {
        rt = RATING_DOWNGRADE_XC[rt];
        notesEn.push('caution period running');
        notesHi.push('सावधानी का योग चल रहा है');
      }
      const adSup = dashaSupportDT(natal, dNow.ad.lord, area.h);
      const pdSup = dashaSupportDT(natal, dNow.pd.lord, area.h);
      if (adSup >= 2 || pdSup >= 2) {
        const strongLord = adSup >= pdSup ? dNow.ad.lord : dNow.pd.lord;
        notesEn.push(`dasha lord ${PLANETS[strongLord].en} supports it`);
        notesHi.push(`दशा स्वामी ${PLANETS[strongLord].hi} सहायक`);
      } else if (adSup < 0 || pdSup < 0) {
        const weakLord = adSup <= pdSup ? dNow.ad.lord : dNow.pd.lord;
        notesEn.push(`dasha lord ${PLANETS[weakLord].en} is weak for it`);
        notesHi.push(`दशा स्वामी ${PLANETS[weakLord].hi} कमज़ोर`);
      }
      if (ASPECT_HIT(juFromL, area.h[0], [0, 4, 6, 8])) {
        notesEn.push("Jupiter's transit blesses it");
        notesHi.push('गुरु का गोचर शुभ दृष्टि देता है');
      }
      if (saFromL === area.h[0]) {
        notesEn.push('Saturn passes over it');
        notesHi.push('शनि इसी भाव से गुज़र रहा है');
      }
      if (maFromL === area.h[0]) {
        notesEn.push('Mars transits here');
        notesHi.push('मंगल इसी भाव में');
      }
      const vq = AREA_VERDICTS_Q9[area.k]?.[rt] ?? ['', ''];
      return {
        k: area.k,
        en: area.en,
        hi: area.hi,
        rating: rt,
        verdictEn: vq[0],
        verdictHi: vq[1],
        notesEn,
        notesHi,
        score: Math.round(Math.max(18, Math.min(95, 58 + zScore(areaScores[aIdx]) * 20))),
      };
    });

    // Good dates filtered by caution dates (R5)
    const badDates = computeCautionDatesR5(natal, targetYear, mIdx);
    const rawGoodDates = computeGoodDates(natal, targetYear, mIdx);
    const goodDates = rawGoodDates.filter((d) => !badDates.includes(d));

    const pdJo = PLANET_MANTRA_JO[dNow.pd.lord];
    const mantraLineEn = `${PLANET_REMEDY_ZR[dNow.pd.lord][0]} Mantra of ${PLANETS[dNow.pd.lord].en}: "${pdJo.mantra}", 108 times on ${pdJo.dayEn}s.`;
    const mantraLineHi = `${PLANET_REMEDY_ZR[dNow.pd.lord][1]} ${PLANETS[dNow.pd.lord].hi} मन्त्र "${pdJo.mantra}" ${pdJo.dayHi} को 108 बार।`;

    // Exact active sidereal planetary positions + Gochar impact for this month
    const activeTransits: MonthlyTransitPlanet[] = TRANSIT_PLANETS.map((pl) => {
      const lon = getPlanetSiderealLon(pl, mid);
      const sign = normSign(lon);
      const deg = lon % 30;
      const fromMoon = (sign - natal.moonSign + 12) % 12 + 1;
      const fromLagna = (sign - natal.lagnaSign + 12) % 12 + 1;
      const retro = isPlanetRetro(pl, mid);
      const ingressEv = mIngressesRaw.find((ev) => ev.planet === pl);
      const startSign = ingressEv ? normSign(getPlanetSiderealLon(pl, mStart)) : null;
      const tone = getTransitTone(pl, fromMoon);
      const ef = GOCHAR_EFFECT[pl][fromMoon - 1];
      return {
        planet: pl,
        sign,
        deg,
        fromMoon,
        fromLagna,
        retro,
        ingressDate: ingressEv ? ingressEv.date : null,
        fromSign: startSign !== null && startSign !== sign ? startSign : null,
        tone,
        effectEn: ef[0],
        effectHi: ef[1],
      };
    });

    const juTr = activeTransits.find((x) => x.planet === 'Ju')!;
    const saTr = activeTransits.find((x) => x.planet === 'Sa')!;
    const suTr = activeTransits.find((x) => x.planet === 'Su')!;
    const goodCount = activeTransits.filter((x) => x.tone === 'good').length;
    const leadShift = mIngressesRaw.find((ev) => ['Ju', 'Sa', 'Ra', 'Ma', 'Su'].includes(ev.planet));

    const summaryEn = `${goodCount >= 5 ? 'Strong' : goodCount >= 3 ? 'Balanced' : 'Careful'} month: Jupiter in ${SIGNS[juTr.sign].en} (${juTr.fromMoon}th) & Saturn in ${SIGNS[saTr.sign].en} (${saTr.fromMoon}th) guide ${AREAS[ranked[0].i].en.toLowerCase()}. ${leadShift ? `${PLANETS[leadShift.planet].en} enters ${SIGNS[leadShift.toSign].en} this month—${GOCHAR_EFFECT[leadShift.planet][leadShift.fromMoon - 1][0]}` : `Sun in ${SIGNS[suTr.sign].en} keeps focus on ${suTr.effectEn.toLowerCase()}`}`;
    const summaryHi = `गुरु ${SIGNS[juTr.sign].hi} (${juTr.fromMoon}वें) और शनि ${SIGNS[saTr.sign].hi} (${saTr.fromMoon}वें भाव) में होने से यह माह ${goodCount >= 5 ? 'प्रबल शुभ' : goodCount >= 3 ? 'संतुलित' : 'सावधानी का'} रहेगा। ${leadShift ? `${PLANETS[leadShift.planet].hi} का ${SIGNS[leadShift.toSign].hi} गोचर विशेष असर डालेगा—${GOCHAR_EFFECT[leadShift.planet][leadShift.fromMoon - 1][1]}` : `सूर्य ${SIGNS[suTr.sign].hi} (${suTr.fromMoon}वें भाव) में: ${suTr.effectHi}`}`;

    // Favourable highlights driven by strong transits + best life area
    const goodTransits = activeTransits.filter((x) => x.tone === 'good');
    const positives: Array<[string, string]> = [];
    for (const tr of goodTransits.slice(0, 3)) {
      positives.push([
        `${PLANETS[tr.planet].en} in ${SIGNS[tr.sign].en} (${tr.fromMoon}th): ${tr.effectEn}`,
        `${PLANETS[tr.planet].hi} ${SIGNS[tr.sign].hi} (${tr.fromMoon}वें भाव): ${tr.effectHi}`,
      ]);
    }
    if (positives.length === 0) {
      positives.push([
        `Best focus stays on ${AREAS[ranked[0].i].en.toLowerCase()} through steady routine.`,
        `नियमित दिनचर्या से ${AREAS[ranked[0].i].hi} में सबसे बेहतर परिणाम मिलेंगे।`,
      ]);
    } else {
      positives.push([
        `Top supported life area: ${AREAS[ranked[0].i].en}.`,
        `सबसे अनुकूल क्षेत्र: ${AREAS[ranked[0].i].hi}।`,
      ]);
    }

    // Challenges driven by careful transits + retrogrades + caution life area
    const carefulTransits = activeTransits.filter((x) => x.tone === 'careful');
    const retroNow = activeTransits.filter((x) => x.retro && x.planet !== 'Ra' && x.planet !== 'Ke');
    const challenges: Array<[string, string]> = [];
    for (const tr of carefulTransits.slice(0, 3)) {
      challenges.push([
        `${PLANETS[tr.planet].en} in ${SIGNS[tr.sign].en} (${tr.fromMoon}th): ${tr.effectEn}`,
        `${PLANETS[tr.planet].hi} ${SIGNS[tr.sign].hi} (${tr.fromMoon}वें भाव): ${tr.effectHi}`,
      ]);
    }
    if (retroNow.length > 0 && challenges.length < 4) {
      const rNamesEn = retroNow.map((r) => PLANETS[r.planet].en).join(', ');
      const rNamesHi = retroNow.map((r) => PLANETS[r.planet].hi).join(', ');
      challenges.push([
        `${rNamesEn} retrograde — double-check commitments, delays & paperwork.`,
        `${rNamesHi} वक्री — वादे, कागज़ात व यात्रा में देरी से सतर्क रहें।`,
      ]);
    }
    if (challenges.length === 0) {
      challenges.push([
        `No heavy transit stress; just pace yourself in ${AREAS[ranked[ranked.length - 1].i].en.toLowerCase()}.`,
        `कोई बड़ा गोचर तनाव नहीं; केवल ${AREAS[ranked[ranked.length - 1].i].hi} में संतुलन रखें।`,
      ]);
    }

    // Targeted remedies for this month (challenging transit planets + Mudda/PD lord)
    const remedySet = new Set<PlanetCode>();
    for (const tr of carefulTransits.slice(0, 2)) remedySet.add(tr.planet);
    remedySet.add(mudNow.lord);
    if (remedySet.size < 2) remedySet.add(dNow.pd.lord);
    const remedyPlanets = Array.from(remedySet).slice(0, 3);

    return {
      monthIdx: mIdx,
      nameEn,
      nameHi,
      rating: rateOf(avg),
      overallScore: Math.round(Math.max(20, Math.min(96, 58 + zScore(avg) * 20))),
      areaScores: areaScores.map((v) => Math.round(Math.max(18, Math.min(95, 58 + zScore(v) * 20)))),
      bestAreaIdx: ranked[0].i,
      cautionAreaIdx: ranked[ranked.length - 1].i,
      md: dNow.md.lord,
      ad: dNow.ad.lord,
      pd: dNow.pd.lord,
      muddaLord: mudNow.lord,
      sunSign,
      sunHouseFromMoon,
      goodDates,
      badDates,
      ingresses,
      changes,
      monthAreas,
      monthEvents,
      activeTransits,
      summaryEn,
      summaryHi,
      positives,
      challenges,
      remedyPlanet: dNow.pd.lord,
      remedyPlanets,
      mantraLineEn,
      mantraLineHi,
    };
  });

  const slowTransits = findSlowIngresses(natal, targetYear, ['Ju', 'Sa', 'Ra'], 4);
  const retrogrades = findRetrogrades(targetYear);
  const eclipses = findEclipses(natal, targetYear);

  const midSat = normSign(getPlanetSiderealLon('Sa', new Date(Date.UTC(targetYear, 6, 1))));
  const midJu = normSign(getPlanetSiderealLon('Ju', new Date(Date.UTC(targetYear, 6, 1))));
  const sDiff = (midSat - natal.moonSign + 12) % 12;
  const sadeSatiInYear = sDiff === 11 || sDiff === 0 || sDiff === 1;
  const dhaiyaInYear = sDiff === 3 || sDiff === 7;
  const juFromMoon = (midJu - natal.moonSign + 12) % 12 + 1;
  const saFromMoon = (midSat - natal.moonSign + 12) % 12 + 1;

  const personalYear = reduceToSingle(reduceToSingle(bd || 1) + reduceToSingle(bm || 1) + reduceToSingle(targetYear));
  const bestMonths = months.filter((m) => m.rating === 'strong' || m.rating === 'good').map((m) => m.monthIdx);
  const carefulMonths = months.filter((m) => m.rating === 'careful').map((m) => m.monthIdx);
  const midAd = getActiveDasha(natal.dasha, new Date(Date.UTC(targetYear, 6, 1))).ad.lord;
  const remedyPlanets = Array.from(new Set<PlanetCode>([yearLord, munthaLord, midAd]));

  // Concise starting prediction summary for 2027
  const careerArea = areaSummary[0];
  const moneyArea = areaSummary[1];
  const familyArea = areaSummary[2];
  const healthArea = areaSummary[4];
  const headlineEn = `In ${targetYear}, ${PLANETS[yearLord].en} leads your year with Muntha in house ${munthaHouse}. Jupiter (${SIGNS[midJu].en}, ${juFromMoon}th from Moon) and Saturn (${SIGNS[midSat].en}, ${saFromMoon}th from Moon) make this a ${overallRating === 'strong' ? 'strongly progressive' : overallRating === 'good' ? 'favourable and steady' : overallRating === 'mixed' ? 'balanced year requiring patience' : 'careful year focused on stability'}.`;
  const headlineHi = `${targetYear} के वर्षेश ${PLANETS[yearLord].hi} और मुन्था ${munthaHouse}वें भाव में हैं। गुरु (${SIGNS[midJu].hi}, चन्द्र से ${juFromMoon}वाँ) व शनि (${SIGNS[midSat].hi}, चन्द्र से ${saFromMoon}वाँ) के गोचर से यह वर्ष ${overallRating === 'strong' ? 'प्रबल उन्नतिदायक' : overallRating === 'good' ? 'अनुकूल व प्रगतिशील' : overallRating === 'mixed' ? 'मिश्रित व संतुलन वाला' : 'धैर्य व सावधानी वाला'} रहेगा।`;

  const yearPrediction: YearPredictionSummary = {
    headlineEn,
    headlineHi,
    cards: [
      {
        key: 'career',
        labelEn: 'Career & Work',
        labelHi: 'करियर व व्यापार',
        tone: careerArea.rating,
        textEn: careerArea.rating === 'strong' || careerArea.rating === 'good'
          ? `Growth and new roles open up; peak period in ${careerArea.bestMonths.slice(0, 2).map((m) => MONTHS[m][0].slice(0, 3)).join(', ')}.`
          : `Steady effort pays off; avoid job haste during ${careerArea.slowMonths.slice(0, 2).map((m) => MONTHS[m][0].slice(0, 3)).join(', ')}.`,
        textHi: careerArea.rating === 'strong' || careerArea.rating === 'good'
          ? `तरक्की व नई ज़िम्मेदारी के योग; ${careerArea.bestMonths.slice(0, 2).map((m) => MONTHS[m][1]).join(', ')} सबसे शुभ।`
          : `धैर्य व निरंतर मेहनत से सफलता; ${careerArea.slowMonths.slice(0, 2).map((m) => MONTHS[m][1]).join(', ')} में बदलाव टालें।`,
      },
      {
        key: 'wealth',
        labelEn: 'Money & Gains',
        labelHi: 'धन व लाभ',
        tone: moneyArea.rating,
        textEn: moneyArea.rating === 'strong' || moneyArea.rating === 'good'
          ? `Income stays supported; focus savings in ${moneyArea.bestMonths.slice(0, 2).map((m) => MONTHS[m][0].slice(0, 3)).join(', ')}.`
          : `Control impulse spends & check deals twice in ${moneyArea.slowMonths.slice(0, 2).map((m) => MONTHS[m][0].slice(0, 3)).join(', ')}.`,
        textHi: moneyArea.rating === 'strong' || moneyArea.rating === 'good'
          ? `आय के अच्छे योग हैं; ${moneyArea.bestMonths.slice(0, 2).map((m) => MONTHS[m][1]).join(', ')} में लाभ व बचत बढ़ेगी।`
          : `बजट बनाकर चलें; ${moneyArea.slowMonths.slice(0, 2).map((m) => MONTHS[m][1]).join(', ')} में उधार व बड़े खर्च टालें।`,
      },
      {
        key: 'family',
        labelEn: 'Family & Love',
        labelHi: 'परिवार व रिश्ते',
        tone: familyArea.rating,
        textEn: familyArea.rating === 'strong' || familyArea.rating === 'good'
          ? `Warmth, support & happy events are favoured—strongest in ${familyArea.bestMonths.slice(0, 2).map((m) => MONTHS[m][0].slice(0, 3)).join(', ')}.`
          : `Keep talks gentle & patient, especially in ${familyArea.slowMonths.slice(0, 2).map((m) => MONTHS[m][0].slice(0, 3)).join(', ')}.`,
        textHi: familyArea.rating === 'strong' || familyArea.rating === 'good'
          ? `घर-परिवार में मधुरता व शुभ प्रसंग के योग (${familyArea.bestMonths.slice(0, 2).map((m) => MONTHS[m][1]).join(', ')})।`
          : `संवाद में धैर्य व नरमी रखें, खासकर ${familyArea.slowMonths.slice(0, 2).map((m) => MONTHS[m][1]).join(', ')} में।`,
      },
      {
        key: 'health',
        labelEn: 'Health & Energy',
        labelHi: 'स्वास्थ्य व ऊर्जा',
        tone: healthArea.rating,
        textEn: sadeSatiInYear || dhaiyaInYear
          ? `Sade Sati / Dhaiya is active—guard sleep, stress & routine checkups.`
          : `Overall stamina stays balanced; keep exercise & sleep consistent.`,
        textHi: sadeSatiInYear || dhaiyaInYear
          ? `साढ़ेसाती/ढैय्या सक्रिय—नींद, तनाव और नियमित जाँच का ध्यान रखें।`
          : `ऊर्जा व सेहत संतुलित रहेगी; नियमित व्यायाम व दिनचर्या बनाए रखें।`,
      },
    ],
  };

  return {
    year: targetYear,
    age,
    sr,
    isDay,
    vc,
    muntha,
    munthaHouse,
    munthaLord,
    office: scoredOffice,
    yearLord,
    sahams,
    mudda,
    muddaStartLord,
    masa,
    areaSummary,
    overallRating,
    months,
    slowTransits,
    retrogrades,
    eclipses,
    sadeSatiInYear,
    dhaiyaInYear,
    personalYear,
    bestMonths,
    carefulMonths,
    luckyColor: LUCKY_COLORS[yearLord],
    luckyDay: LUCKY_DAYS[yearLord],
    remedyPlanets,
    yearPrediction,
    favourableEvents,
    carefulEvents,
    problemsRemedies: computeProblemsAndRemediesKG(natal, vc, sadeSatiInYear, targetYear),
    dashaChangesCount,
  };
}

// ---------- 12-Rashi Rashifal (Daily / Weekly / Monthly / Yearly 2027) ----------

export interface RashiForecast {
  sign: number;
  tone: 'strong' | 'good' | 'mixed' | 'careful';
  overallPct: number;
  career: [string, string];
  money: [string, string];
  love: [string, string];
  health: [string, string];
  summary: [string, string];
  luckyNo: number;
  luckyColor: [string, string];
  remedy: [string, string];
}

export function computeRashiForecasts(period: 'day' | 'week' | 'month' | 'year', refDate: Date): RashiForecast[] {
  const effectiveDate = period === 'year' ? new Date(Date.UTC(2027, 6, 1)) : refDate;
  const ju = normSign(getPlanetSiderealLon('Ju', effectiveDate));
  const sa = normSign(getPlanetSiderealLon('Sa', effectiveDate));
  const su = normSign(getPlanetSiderealLon('Su', effectiveDate));
  const mo = normSign(getPlanetSiderealLon('Mo', effectiveDate));
  const ra = normSign(getPlanetSiderealLon('Ra', effectiveDate));
  const ma = normSign(getPlanetSiderealLon('Ma', effectiveDate));

  return SIGNS.map((signObj, sIdx) => {
    const h = (plSign: number) => (plSign - sIdx + 12) % 12 + 1;
    let pts = 52;
    const jH = h(ju), sH = h(sa), suH = h(su), mH = h(mo), rH = h(ra), maH = h(ma);
    if ([2, 5, 7, 9, 11].includes(jH)) pts += 18;
    else if ([6, 8, 12].includes(jH)) pts -= 10;
    if ([3, 6, 11].includes(sH)) pts += 14;
    else if ([1, 2, 12, 4, 8].includes(sH)) pts -= 12;
    if (period === 'day' || period === 'week') {
      if ([1, 3, 6, 7, 10, 11].includes(mH)) pts += 10;
      else if ([4, 8, 12].includes(mH)) pts -= 9;
    }
    if ([3, 6, 10, 11].includes(suH)) pts += 6;
    if ([3, 6, 11].includes(rH)) pts += 5;
    if ([3, 6, 11].includes(maH)) pts += 4;

    const pct = Math.max(28, Math.min(94, pts));
    const tone: RashiForecast['tone'] =
      pct >= 74 ? 'strong' : pct >= 58 ? 'good' : pct >= 44 ? 'mixed' : 'careful';

    const lord = signObj.lord;
    const career: [string, string] = [2, 5, 7, 9, 10, 11].includes(jH)
      ? [`Jupiter supports expansion from your ${jH}th house; step forward for recognition and new projects.`, `गुरु ${jH}वें भाव से प्रगति में सहायक हैं; नई ज़िम्मेदारी और सम्मान के योग बन रहे हैं।`]
      : [`Steady work and clear documentation matter while Saturn transits your ${sH}th house.`, `शनि के ${sH}वें भाव में होने से धैर्य और सुव्यवस्थित कार्य से ही स्थायी सफलता मिलेगी।`];

    const money: [string, string] = [2, 5, 9, 11].includes(jH) || [3, 6, 11].includes(sH)
      ? ['Income opportunities widen; plan savings alongside growth investments.', 'आय के नए स्रोत खुल सकते हैं; निवेश में विवेक और बचत का संतुलन रखें।']
      : ['Keep budgets tight, postpone speculative lending, and prioritize essentials.', 'अनावश्यक खर्चों और उधार से बचें; बजट बनाकर आगे बढ़ना लाभदायक रहेगा।'];

    const love: [string, string] = [1, 5, 7, 11].includes(jH) || [1, 3, 7, 11].includes(mH)
      ? ['Warmth and harmony grow in family and close partnerships; express appreciation openly.', 'परिवार और दाम्पत्य जीवन में मधुरता व सामंजस्य रहेगा; शुभ संवाद का लाभ लें।']
      : ['Listen patiently before reacting; quiet understanding eases minor misunderstandings.', 'रिश्तों में धैर्य और मधुर वाणी रखें; छोटी बातों को तूल देने से बचें।'];

    const health: [string, string] = [6, 8, 12].includes(sH) || [4, 8, 12].includes(mH)
      ? ['Prioritize sleep, hydration, and regular light exercise to maintain stamina.', 'नींद, संतुलित आहार और नियमित दिनचर्या पर ध्यान दें; मानसिक तनाव कम रखें।']
      : ['Vitality remains balanced—great window to lock in consistent fitness habits.', 'ऊर्जा और उत्साह अच्छा रहेगा; नई स्वस्थ आदतें अपनाने के लिए अनुकूल समय है।'];

    const pLabel = period === 'day' ? ['Today', 'आज'] : period === 'week' ? ['This week', 'इस सप्ताह'] : period === 'month' ? ['This month', 'इस माह'] : ['In 2027', 'वर्ष 2027 में'];
    const summary: [string, string] = [
      `${pLabel[0]}, Jupiter in ${SIGNS[ju].en} (${jH}th) and Saturn in ${SIGNS[sa].en} (${sH}th) set a ${tone} rhythm for ${signObj.en}.`,
      `${pLabel[1]}, गुरु ${SIGNS[ju].hi} (${jH}वें) और शनि ${SIGNS[sa].hi} (${sH}वें भाव) में रहकर ${signObj.hi} राशि के लिए ${tone === 'strong' ? 'प्रबल' : tone === 'good' ? 'अनुकूल' : tone === 'mixed' ? 'मिश्रित' : 'सावधानी का'} समय बना रहे हैं।`,
    ];

    return {
      sign: sIdx,
      tone,
      overallPct: pct,
      career,
      money,
      love,
      health,
      summary,
      luckyNo: ((sIdx + ju + (period === 'day' ? refDate.getDate() : 7)) % 9) + 1,
      luckyColor: LUCKY_COLORS[lord],
      remedy: [
        `Honour your sign lord ${PLANETS[lord].en}: keep steady routines and offer calm charity on ${LUCKY_DAYS[lord][0]}.`,
        `राशि स्वामी ${PLANETS[lord].hi} को मजबूत करें: ${LUCKY_DAYS[lord][1]} को संयम रखें और सेवा/दान करें।`,
      ],
    };
  });
}

// ---------- Ashtakoota 36-Guna Kundli Milan ----------

const VARNA_BY_SIGN = [1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0]; // 0=Brahmin(4),1=Kshatriya(3),2=Vaishya(2),3=Shudra(1)
const VASHYA_GROUP = [0, 0, 2, 3, 1, 2, 2, 4, 0, 3, 2, 3]; // simplified classical
const YONI_ANIMALS = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
const GANA_BY_NAK = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]; // 0=Deva,1=Manushya,2=Rakshasa
const NADI_BY_NAK = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];

export interface KootaItem {
  key: string;
  en: string;
  hi: string;
  meaningEn: string;
  meaningHi: string;
  score: number;
  max: number;
}

export function computeKundliMilan(boy: KundliChart, girl: KundliChart) {
  const bS = boy.moonSign, gS = girl.moonSign;
  const bN = boy.nak, gN = girl.nak;

  // 1. Varna (1)
  const bVarnaRank = [4, 3, 2, 1][VARNA_BY_SIGN[bS]];
  const gVarnaRank = [4, 3, 2, 1][VARNA_BY_SIGN[gS]];
  const varna = bVarnaRank >= gVarnaRank ? 1 : 0;

  // 2. Vashya (2)
  const vashya = bS === gS ? 2 : VASHYA_GROUP[bS] === VASHYA_GROUP[gS] ? 2 : [0, 1, 2].includes(Math.abs(VASHYA_GROUP[bS] - VASHYA_GROUP[gS])) ? 1 : 0.5;

  // 3. Tara (3)
  const t1 = ((bN - gN + 27) % 27) % 9 + 1;
  const t2 = ((gN - bN + 27) % 27) % 9 + 1;
  const goodT = (x: number) => ![3, 5, 7].includes(x);
  const tara = goodT(t1) && goodT(t2) ? 3 : goodT(t1) || goodT(t2) ? 1.5 : 0;

  // 4. Yoni (4)
  const bY = YONI_ANIMALS[bN], gY = YONI_ANIMALS[gN];
  const yoniEnemies = [[7, 9], [1, 13], [0, 8], [4, 10], [3, 12], [6, 5], [11, 2]];
  const isYoniEnemy = yoniEnemies.some(([a, b]) => (bY === a && gY === b) || (bY === b && gY === a));
  const yoni = bY === gY ? 4 : isYoniEnemy ? 0 : 2;

  // 5. Graha Maitri (5)
  const bl = SIGNS[bS].lord, gl = SIGNS[gS].lord;
  const r1 = bl === gl ? 1 : NATURAL_FRIENDS[bl].friends.includes(gl) ? 1 : NATURAL_FRIENDS[bl].enemies.includes(gl) ? -1 : 0;
  const r2 = bl === gl ? 1 : NATURAL_FRIENDS[gl].friends.includes(bl) ? 1 : NATURAL_FRIENDS[gl].enemies.includes(bl) ? -1 : 0;
  const maitri = bl === gl ? 5 : r1 === 1 && r2 === 1 ? 5 : r1 + r2 === 1 ? 4 : r1 + r2 === 0 ? 3 : r1 + r2 === -1 ? 1 : 0.5;

  // 6. Gana (6)
  const bG = GANA_BY_NAK[bN], gG = GANA_BY_NAK[gN];
  const gana = bG === gG ? 6 : (bG === 0 && gG === 1) || (bG === 1 && gG === 0) ? 5 : bG === 2 && gG === 0 ? 1 : 0;

  // 7. Bhakoot (7)
  const distBG = (gS - bS + 12) % 12 + 1;
  const badBhakoot = [2, 12, 5, 9, 6, 8].includes(distBG);
  const bhakoot = badBhakoot ? 0 : 7;

  // 8. Nadi (8)
  const nadi = NADI_BY_NAK[bN] === NADI_BY_NAK[gN] ? 0 : 8;

  const kootas: KootaItem[] = [
    { key: 'varna', en: 'Varna', hi: 'वर्ण', meaningEn: 'Work temperament & ego balance', meaningHi: 'कार्य स्वभाव व अहंकार संतुलन', score: varna, max: 1 },
    { key: 'vashya', en: 'Vashya', hi: 'वश्य', meaningEn: 'Mutual attraction & influence', meaningHi: 'परस्पर आकर्षण व सामंजस्य', score: vashya, max: 2 },
    { key: 'tara', en: 'Tara', hi: 'तारा', meaningEn: 'Fortune, health & well-being', meaningHi: 'भाग्य, स्वास्थ्य व शुभता', score: tara, max: 3 },
    { key: 'yoni', en: 'Yoni', hi: 'योनि', meaningEn: 'Intimacy & physical harmony', meaningHi: 'शारीरिक व भावनात्मक तालमेल', score: yoni, max: 4 },
    { key: 'maitri', en: 'Graha Maitri', hi: 'ग्रह मैत्री', meaningEn: 'Mental friendship & worldview', meaningHi: 'मानसिक मित्रता व विचार मेल', score: maitri, max: 5 },
    { key: 'gana', en: 'Gana', hi: 'गण', meaningEn: 'Nature & daily compatibility', meaningHi: 'स्वभाव व दिनचर्या अनुकूलता', score: gana, max: 6 },
    { key: 'bhakoot', en: 'Bhakoot', hi: 'भकूट', meaningEn: 'Emotional flow & family prosperity', meaningHi: 'भावात्मक सुख व परिवार समृद्धि', score: bhakoot, max: 7 },
    { key: 'nadi', en: 'Nadi', hi: 'नाड़ी', meaningEn: 'Health, vitality & progeny', meaningHi: 'स्वास्थ्य, ऊर्जा व सन्तान सुख', score: nadi, max: 8 },
  ];

  const total = kootas.reduce((a, b) => a + b.score, 0);
  const manglikBoy = [1, 2, 4, 7, 8, 12].includes(boy.planets.Ma.house);
  const manglikGirl = [1, 2, 4, 7, 8, 12].includes(girl.planets.Ma.house);

  return {
    total,
    kootas,
    manglikBoy,
    manglikGirl,
    manglikMatch: manglikBoy === manglikGirl,
    nadiDosha: nadi === 0,
    bhakootDosha: bhakoot === 0,
  };
}

// ---------- Numerology & Lo Shu Grid ----------

export function computeNumerology(dateStr: string, targetYear: number) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const mulank = reduceToSingle(d || 1);
  const bhagyank = reduceToSingle((d || 1) + (m || 1) + (y || 2000));
  const personalYear = reduceToSingle(reduceToSingle(d || 1) + reduceToSingle(m || 1) + reduceToSingle(targetYear));

  // Classic Lo Shu digits from DDMMYYYY
  const digitsStr = `${String(d).padStart(2, '0')}${String(m).padStart(2, '0')}${String(y)}`;
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const ch of digitsStr) {
    const n = Number(ch);
    if (n >= 1 && n <= 9) counts[n] += 1;
  }
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] === 0);
  const rulingPlanet: Record<number, PlanetCode> = {
    1: 'Su', 2: 'Mo', 3: 'Ju', 4: 'Ra', 5: 'Me', 6: 'Ve', 7: 'Ke', 8: 'Sa', 9: 'Ma',
  };
  return { mulank, bhagyank, personalYear, counts, missing, rulingPlanet };
}

export function formatShortDate(date: Date, tzOffset: number, lang: 'hi' | 'en'): string {
  const local = new Date(date.getTime() + tzOffset * 3600000);
  const d = local.getUTCDate();
  const m = MONTHS[local.getUTCMonth()][lang === 'hi' ? 1 : 0].slice(0, lang === 'hi' ? 8 : 3);
  const y = local.getUTCFullYear();
  return `${d} ${m} ${y}`;
}

export function formatDateTime(date: Date, tzOffset: number, lang: 'hi' | 'en'): string {
  const local = new Date(date.getTime() + tzOffset * 3600000);
  const d = local.getUTCDate();
  const m = MONTHS[local.getUTCMonth()][lang === 'hi' ? 1 : 0].slice(0, lang === 'hi' ? 8 : 3);
  const y = local.getUTCFullYear();
  const hh = String(local.getUTCHours()).padStart(2, '0');
  const mm = String(local.getUTCMinutes()).padStart(2, '0');
  return `${d} ${m} ${y}, ${hh}:${mm}`;
}

export const PLANET_DISPLAY = (code: PlanetCode, lang: 'hi' | 'en') => PLANETS[code][lang];
export const SIGN_DISPLAY = (sign: number, lang: 'hi' | 'en') => SIGNS[sign][lang];
export const NAK_DISPLAY = (idx: number, lang: 'hi' | 'en') => NAKSHATRAS[idx][lang];
export const DIGNITY_DISPLAY = (d: string, lang: 'hi' | 'en') => DIGNITY_LABELS[d]?.[lang === 'hi' ? 1 : 0] ?? d;
export const getOrder = () => PLANET_ORDER;
export const getSeven = () => SEVEN_PLANETS;
