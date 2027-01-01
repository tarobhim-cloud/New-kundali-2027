export type Lang = 'hi' | 'en';
export type PlanetCode = 'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa' | 'Ra' | 'Ke';
export type SevenPlanet = 'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa';

export const PLANET_ORDER: PlanetCode[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
export const SEVEN_PLANETS: SevenPlanet[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
export const VIM_ORDER: PlanetCode[] = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];

export const VIM_YEARS: Record<PlanetCode, number> = {
  Ke: 7,
  Ve: 20,
  Su: 6,
  Mo: 10,
  Ma: 7,
  Ra: 18,
  Ju: 16,
  Sa: 19,
  Me: 17,
};

export const PLANETS: Record<PlanetCode, { en: string; hi: string; shortEn: string; shortHi: string; color: string }> = {
  Su: { en: 'Sun', hi: 'सूर्य', shortEn: 'Su', shortHi: 'सू', color: '#D97706' },
  Mo: { en: 'Moon', hi: 'चन्द्र', shortEn: 'Mo', shortHi: 'च', color: '#475569' },
  Ma: { en: 'Mars', hi: 'मंगल', shortEn: 'Ma', shortHi: 'मं', color: '#DC2626' },
  Me: { en: 'Mercury', hi: 'बुध', shortEn: 'Me', shortHi: 'बु', color: '#15803D' },
  Ju: { en: 'Jupiter', hi: 'गुरु', shortEn: 'Ju', shortHi: 'गु', color: '#B45309' },
  Ve: { en: 'Venus', hi: 'शुक्र', shortEn: 'Ve', shortHi: 'शु', color: '#9D174D' },
  Sa: { en: 'Saturn', hi: 'शनि', shortEn: 'Sa', shortHi: 'श', color: '#1E3A8A' },
  Ra: { en: 'Rahu', hi: 'राहु', shortEn: 'Ra', shortHi: 'रा', color: '#4C1D95' },
  Ke: { en: 'Ketu', hi: 'केतु', shortEn: 'Ke', shortHi: 'के', color: '#6D28D9' },
};

export const SIGNS: Array<{
  en: string;
  hi: string;
  sym: string;
  lord: SevenPlanet;
  element: [string, string];
  nature: [string, string];
  shortEn: string;
  shortHi: string;
}> = [
  { en: 'Aries', hi: 'मेष', sym: '♈', lord: 'Ma', element: ['Fire', 'अग्नि'], nature: ['Movable', 'चर'], shortEn: 'Ari', shortHi: 'मेष' },
  { en: 'Taurus', hi: 'वृषभ', sym: '♉', lord: 'Ve', element: ['Earth', 'पृथ्वी'], nature: ['Fixed', 'स्थिर'], shortEn: 'Tau', shortHi: 'वृष' },
  { en: 'Gemini', hi: 'मिथुन', sym: '♊', lord: 'Me', element: ['Air', 'वायु'], nature: ['Dual', 'द्विस्वभाव'], shortEn: 'Gem', shortHi: 'मिथु' },
  { en: 'Cancer', hi: 'कर्क', sym: '♋', lord: 'Mo', element: ['Water', 'जल'], nature: ['Movable', 'चर'], shortEn: 'Can', shortHi: 'कर्क' },
  { en: 'Leo', hi: 'सिंह', sym: '♌', lord: 'Su', element: ['Fire', 'अग्नि'], nature: ['Fixed', 'स्थिर'], shortEn: 'Leo', shortHi: 'सिंह' },
  { en: 'Virgo', hi: 'कन्या', sym: '♍', lord: 'Me', element: ['Earth', 'पृथ्वी'], nature: ['Dual', 'द्विस्वभाव'], shortEn: 'Vir', shortHi: 'कन्य' },
  { en: 'Libra', hi: 'तुला', sym: '♎', lord: 'Ve', element: ['Air', 'वायु'], nature: ['Movable', 'चर'], shortEn: 'Lib', shortHi: 'तुला' },
  { en: 'Scorpio', hi: 'वृश्चिक', sym: '♏', lord: 'Ma', element: ['Water', 'जल'], nature: ['Fixed', 'स्थिर'], shortEn: 'Sco', shortHi: 'वृश्चि' },
  { en: 'Sagittarius', hi: 'धनु', sym: '♐', lord: 'Ju', element: ['Fire', 'अग्नि'], nature: ['Dual', 'द्विस्वभाव'], shortEn: 'Sag', shortHi: 'धनु' },
  { en: 'Capricorn', hi: 'मकर', sym: '♑', lord: 'Sa', element: ['Earth', 'पृथ्वी'], nature: ['Movable', 'चर'], shortEn: 'Cap', shortHi: 'मकर' },
  { en: 'Aquarius', hi: 'कुम्भ', sym: '♒', lord: 'Sa', element: ['Air', 'वायु'], nature: ['Fixed', 'स्थिर'], shortEn: 'Aqu', shortHi: 'कुम्भ' },
  { en: 'Pisces', hi: 'मीन', sym: '♓', lord: 'Ju', element: ['Water', 'जल'], nature: ['Dual', 'द्विस्वभाव'], shortEn: 'Pis', shortHi: 'मीन' },
];

export const NAKSHATRAS: Array<{
  en: string;
  hi: string;
  lord: PlanetCode;
  gana: [string, string];
  yoni: [string, string];
  nadi: [string, string];
  syllables: string[];
}> = [
  { en: 'Ashwini', hi: 'अश्विनी', lord: 'Ke', gana: ['Deva', 'देव'], yoni: ['Horse', 'अश्व'], nadi: ['Adi', 'आदि'], syllables: ['Chu', 'Che', 'Cho', 'La'] },
  { en: 'Bharani', hi: 'भरणी', lord: 'Ve', gana: ['Manushya', 'मनुष्य'], yoni: ['Elephant', 'गज'], nadi: ['Madhya', 'मध्य'], syllables: ['Li', 'Lu', 'Le', 'Lo'] },
  { en: 'Krittika', hi: 'कृत्तिका', lord: 'Su', gana: ['Rakshasa', 'राक्षस'], yoni: ['Sheep', 'मेष'], nadi: ['Antya', 'अन्त्य'], syllables: ['A', 'I', 'U', 'E'] },
  { en: 'Rohini', hi: 'रोहिणी', lord: 'Mo', gana: ['Manushya', 'मनुष्य'], yoni: ['Serpent', 'सर्प'], nadi: ['Antya', 'अन्त्य'], syllables: ['O', 'Va', 'Vi', 'Vu'] },
  { en: 'Mrigashira', hi: 'मृगशिरा', lord: 'Ma', gana: ['Deva', 'देव'], yoni: ['Serpent', 'सर्प'], nadi: ['Madhya', 'मध्य'], syllables: ['Ve', 'Vo', 'Ka', 'Ki'] },
  { en: 'Ardra', hi: 'आर्द्रा', lord: 'Ra', gana: ['Manushya', 'मनुष्य'], yoni: ['Dog', 'श्वान'], nadi: ['Adi', 'आदि'], syllables: ['Ku', 'Gha', 'Ng', 'Chha'] },
  { en: 'Punarvasu', hi: 'पुनर्वसु', lord: 'Ju', gana: ['Deva', 'देव'], yoni: ['Cat', 'मार्जार'], nadi: ['Adi', 'आदि'], syllables: ['Ke', 'Ko', 'Ha', 'Hi'] },
  { en: 'Pushya', hi: 'पुष्य', lord: 'Sa', gana: ['Deva', 'देव'], yoni: ['Sheep', 'मेष'], nadi: ['Madhya', 'मध्य'], syllables: ['Hu', 'He', 'Ho', 'Da'] },
  { en: 'Ashlesha', hi: 'आश्लेषा', lord: 'Me', gana: ['Rakshasa', 'राक्षस'], yoni: ['Cat', 'मार्जार'], nadi: ['Antya', 'अन्त्य'], syllables: ['Di', 'Du', 'De', 'Do'] },
  { en: 'Magha', hi: 'मघा', lord: 'Ke', gana: ['Rakshasa', 'राक्षस'], yoni: ['Rat', 'मूषक'], nadi: ['Antya', 'अन्त्य'], syllables: ['Ma', 'Mi', 'Mu', 'Me'] },
  { en: 'Purva Phalguni', hi: 'पूर्वा फाल्गुनी', lord: 'Ve', gana: ['Manushya', 'मनुष्य'], yoni: ['Rat', 'मूषक'], nadi: ['Madhya', 'मध्य'], syllables: ['Mo', 'Ta', 'Ti', 'Tu'] },
  { en: 'Uttara Phalguni', hi: 'उत्तरा फाल्गुनी', lord: 'Su', gana: ['Manushya', 'मनुष्य'], yoni: ['Cow', 'गौ'], nadi: ['Adi', 'आदि'], syllables: ['Te', 'To', 'Pa', 'Pi'] },
  { en: 'Hasta', hi: 'हस्त', lord: 'Mo', gana: ['Deva', 'देव'], yoni: ['Buffalo', 'महिष'], nadi: ['Adi', 'आदि'], syllables: ['Pu', 'Sha', 'Na', 'Tha'] },
  { en: 'Chitra', hi: 'चित्रा', lord: 'Ma', gana: ['Rakshasa', 'राक्षस'], yoni: ['Tiger', 'व्याघ्र'], nadi: ['Madhya', 'मध्य'], syllables: ['Pe', 'Po', 'Ra', 'Ri'] },
  { en: 'Swati', hi: 'स्वाति', lord: 'Ra', gana: ['Deva', 'देव'], yoni: ['Buffalo', 'महिष'], nadi: ['Antya', 'अन्त्य'], syllables: ['Ru', 'Re', 'Ro', 'Ta'] },
  { en: 'Vishakha', hi: 'विशाखा', lord: 'Ju', gana: ['Rakshasa', 'राक्षस'], yoni: ['Tiger', 'व्याघ्र'], nadi: ['Antya', 'अन्त्य'], syllables: ['Ti', 'Tu', 'Te', 'To'] },
  { en: 'Anuradha', hi: 'अनुराधा', lord: 'Sa', gana: ['Deva', 'देव'], yoni: ['Deer', 'मृग'], nadi: ['Madhya', 'मध्य'], syllables: ['Na', 'Ni', 'Nu', 'Ne'] },
  { en: 'Jyeshtha', hi: 'ज्येष्ठा', lord: 'Me', gana: ['Rakshasa', 'राक्षस'], yoni: ['Deer', 'मृग'], nadi: ['Adi', 'आदि'], syllables: ['No', 'Ya', 'Yi', 'Yu'] },
  { en: 'Mula', hi: 'मूल', lord: 'Ke', gana: ['Rakshasa', 'राक्षस'], yoni: ['Dog', 'श्वान'], nadi: ['Adi', 'आदि'], syllables: ['Ye', 'Yo', 'Bha', 'Bhi'] },
  { en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', lord: 'Ve', gana: ['Manushya', 'मनुष्य'], yoni: ['Monkey', 'वानर'], nadi: ['Madhya', 'मध्य'], syllables: ['Bhu', 'Dha', 'Pha', 'Dha'] },
  { en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', lord: 'Su', gana: ['Manushya', 'मनुष्य'], yoni: ['Mongoose', 'नकुल'], nadi: ['Antya', 'अन्त्य'], syllables: ['Bhe', 'Bho', 'Ja', 'Ji'] },
  { en: 'Shravana', hi: 'श्रवण', lord: 'Mo', gana: ['Deva', 'देव'], yoni: ['Monkey', 'वानर'], nadi: ['Antya', 'अन्त्य'], syllables: ['Ju', 'Je', 'Jo', 'Gha'] },
  { en: 'Dhanishta', hi: 'धनिष्ठा', lord: 'Ma', gana: ['Rakshasa', 'राक्षस'], yoni: ['Lion', 'सिंह'], nadi: ['Madhya', 'मध्य'], syllables: ['Ga', 'Gi', 'Gu', 'Ge'] },
  { en: 'Shatabhisha', hi: 'शतभिषा', lord: 'Ra', gana: ['Rakshasa', 'राक्षस'], yoni: ['Horse', 'अश्व'], nadi: ['Adi', 'आदि'], syllables: ['Go', 'Sa', 'Si', 'Su'] },
  { en: 'Purva Bhadrapada', hi: 'पूर्व भाद्रपद', lord: 'Ju', gana: ['Manushya', 'मनुष्य'], yoni: ['Lion', 'सिंह'], nadi: ['Adi', 'आदि'], syllables: ['Se', 'So', 'Da', 'Di'] },
  { en: 'Uttara Bhadrapada', hi: 'उत्तर भाद्रपद', lord: 'Sa', gana: ['Manushya', 'मनुष्य'], yoni: ['Cow', 'गौ'], nadi: ['Madhya', 'मध्य'], syllables: ['Du', 'Tha', 'Jha', 'Na'] },
  { en: 'Revati', hi: 'रेवती', lord: 'Me', gana: ['Deva', 'देव'], yoni: ['Elephant', 'गज'], nadi: ['Antya', 'अन्त्य'], syllables: ['De', 'Do', 'Cha', 'Chi'] },
];

export const MONTHS: Array<[string, string]> = [
  ['January', 'जनवरी'],
  ['February', 'फ़रवरी'],
  ['March', 'मार्च'],
  ['April', 'अप्रैल'],
  ['May', 'मई'],
  ['June', 'जून'],
  ['July', 'जुलाई'],
  ['August', 'अगस्त'],
  ['September', 'सितम्बर'],
  ['October', 'अक्टूबर'],
  ['November', 'नवम्बर'],
  ['December', 'दिसम्बर'],
];

export const HOUSE_MEANINGS: Array<[string, string]> = [
  ['Self, vitality, personality', 'स्वयं, व्यक्तित्व, स्वास्थ्य'],
  ['Wealth, family, speech', 'धन, परिवार, वाणी'],
  ['Courage, siblings, effort', 'पराक्रम, भाई-बहन, प्रयास'],
  ['Home, mother, property, peace', 'गृह, माता, भूमि, सुख'],
  ['Intellect, children, romance', 'विद्या, सन्तान, प्रेम'],
  ['Work, health, debts, rivals', 'रोग, ऋण, शत्रु, सेवा'],
  ['Marriage, partnership, trade', 'विवाह, साझेदारी, व्यापार'],
  ['Transformation, longevity, research', 'परिवर्तन, आयु, गूढ़ ज्ञान'],
  ['Fortune, dharma, mentors, travel', 'भाग्य, धर्म, गुरु, लंबी यात्रा'],
  ['Career, authority, status', 'करियर, पद-प्रतिष्ठा, कर्म'],
  ['Gains, network, fulfillment', 'आय, लाभ, इच्छापूर्ति'],
  ['Expenses, foreign lands, liberation', 'व्यय, विदेश, मोक्ष'],
];

export const DIGNITY_LABELS: Record<string, [string, string]> = {
  exalted: ['Exalted', 'उच्च'],
  own: ['Own Sign', 'स्वराशि'],
  friend: ['Friendly', 'मित्र राशि'],
  neutral: ['Neutral', 'सम राशि'],
  enemy: ['Enemy', 'शत्रु राशि'],
  debilitated: ['Debilitated', 'नीच'],
};

export const AVASTHA_LABELS: Record<string, [string, string]> = {
  bal: ['Bala (Infant)', 'बाल'],
  kumar: ['Kumara (Youth)', 'कुमार'],
  yuva: ['Yuva (Adult)', 'युवा'],
  vriddha: ['Vriddha (Mature)', 'वृद्ध'],
  mrita: ['Mrita (Resting)', 'मृत'],
};

export const VARGA_LIST: Array<{ div: number; code: string; en: string; hi: string; descEn: string; descHi: string }> = [
  { div: 1, code: 'D1', en: 'Rashi (Lagna)', hi: 'लग्न कुण्डली', descEn: 'Overall life, body, destiny', descHi: 'समग्र जीवन, व्यक्तित्व व भाग्य' },
  { div: 2, code: 'D2', en: 'Hora', hi: 'होरा कुण्डली', descEn: 'Wealth & financial strength', descHi: 'धन व आर्थिक समृद्धि' },
  { div: 3, code: 'D3', en: 'Drekkana', hi: 'द्रेष्काण', descEn: 'Siblings, courage & initiative', descHi: 'पराक्रम व भाई-बहन' },
  { div: 4, code: 'D4', en: 'Chaturthamsha', hi: 'चतुर्थांश', descEn: 'Fortune, property & home', descHi: 'भाग्य, सम्पत्ति व निवास' },
  { div: 7, code: 'D7', en: 'Saptamsha', hi: 'सप्तांश', descEn: 'Children & creative legacy', descHi: 'सन्तान व रचनात्मकता' },
  { div: 9, code: 'D9', en: 'Navamsha', hi: 'नवांश कुण्डली', descEn: 'Marriage, dharma & inner strength', descHi: 'विवाह, धर्म व ग्रह बल' },
  { div: 10, code: 'D10', en: 'Dashamsha', hi: 'दशमांश', descEn: 'Career, status & profession', descHi: 'करियर, पद व कर्मक्षेत्र' },
  { div: 12, code: 'D12', en: 'Dwadashamsha', hi: 'द्वादशांश', descEn: 'Parents & ancestral roots', descHi: 'माता-पिता व पैतृक सुख' },
  { div: 16, code: 'D16', en: 'Shodashamsha', hi: 'षोडशांश', descEn: 'Vehicles, comforts & luxuries', descHi: 'वाहन, सुख-सुविधाएँ' },
  { div: 20, code: 'D20', en: 'Vimshamsha', hi: 'विंशांश', descEn: 'Spirituality & devotion', descHi: 'आध्यात्मिकता व उपासना' },
  { div: 24, code: 'D24', en: 'Chaturvimshamsha', hi: 'चतुर्विंशांश', descEn: 'Education & higher learning', descHi: 'शिक्षा व उच्च विद्या' },
  { div: 27, code: 'D27', en: 'Saptavimshamsha', hi: 'सप्तविंशांश', descEn: 'Vitality & inner stamina', descHi: 'शारीरिक व मानसिक बल' },
  { div: 30, code: 'D30', en: 'Trimshamsha', hi: 'त्रिंशांश', descEn: 'Challenges, risks & resilience', descHi: 'अरिष्ट, चुनौतियाँ व बचाव' },
  { div: 40, code: 'D40', en: 'Khavedamsha', hi: 'खवेदांश', descEn: 'Maternal lineage & auspiciousness', descHi: 'शुभ-अशुभ व मातृ पक्ष' },
  { div: 45, code: 'D45', en: 'Akshavedamsha', hi: 'अक्षवेदांश', descEn: 'Character & paternal lineage', descHi: 'चरित्र व पितृ पक्ष' },
  { div: 60, code: 'D60', en: 'Shashtiamsha', hi: 'षष्ट्यंश', descEn: 'Past karma & subtle destiny', descHi: 'पूर्वजन्म कर्म व सूक्ष्म फल' },
];

export const REMEDIES: Record<PlanetCode, [string, string]> = {
  Su: ['Offer water (Arghya) to the rising Sun on Sundays; donate wheat or jaggery.', 'रविवार को उगते सूर्य को जल अर्पित करें; गेहूँ या गुड़ का दान करें।'],
  Mo: ['Stay hydrated, respect motherly figures; offer milk/water to Shiva on Mondays.', 'सोमवार को शिवलिंग पर जल या दूध अर्पित करें; माता का सम्मान करें।'],
  Ma: ['Recite Hanuman Chalisa on Tuesdays; channel energy into disciplined exercise.', 'मंगलवार को हनुमान चालीसा का पाठ करें; नियमित व्यायाम करें।'],
  Me: ['Donate green gram or feed cows on Wednesdays; keep promises and clear speech.', 'बुधवार को हरी मूँग का दान करें या गाय को हरा चारा खिलाएँ।'],
  Ju: ['Respect teachers and elders; donate yellow lentils or turmeric on Thursdays.', 'गुरुवार को बड़ों व गुरु का आशीर्वाद लें; चने की दाल या हल्दी दान करें।'],
  Ve: ['Keep surroundings clean and fragrant; offer white sweets on Fridays.', 'शुक्रवार को स्वच्छता व सुगंध बनाए रखें; सफ़ेद मिठाई या चावल का दान करें।'],
  Sa: ['Light a sesame oil lamp under a Peepal tree on Saturdays; serve elders humbly.', 'शनिवार को तिल के तेल का दीपक जलाएँ; बुजुर्गों और ज़रूरतमंदों की सहायता करें।'],
  Ra: ['Keep a calm routine, avoid impulsive shortcuts; donate food to the needy.', 'नियमित दिनचर्या रखें, जल्दबाज़ी व भ्रम से बचें; अन्नदान करें।'],
  Ke: ['Spend quiet time in meditation; feed street dogs and practice detachment.', 'ध्यान और मौन का अभ्यास करें; आवारा श्वानों को भोजन कराएँ।'],
};

export const LUCKY_COLORS: Record<PlanetCode, [string, string]> = {
  Su: ['Saffron & Gold', 'केसरिया और सुनहरा'],
  Mo: ['Pearl White & Silver', 'मोती सफ़ेद और चाँदी'],
  Ma: ['Coral Red & Terracotta', 'मूँगा लाल'],
  Me: ['Emerald Green', 'पन्ना हरा'],
  Ju: ['Turmeric Yellow & Amber', 'पीला और हल्दी रंग'],
  Ve: ['Ivory, Rose & Sky Blue', 'सफ़ेद, गुलाबी व आसमानी'],
  Sa: ['Royal Navy & Charcoal', 'गहरा नीला और स्लेटी'],
  Ra: ['Smoky Blue & Grey', 'धूसर नीला'],
  Ke: ['Ochre & Sandalwood', 'गेरुआ और चन्दन'],
};

export const LUCKY_DAYS: Record<PlanetCode, [string, string]> = {
  Su: ['Sunday', 'रविवार'],
  Mo: ['Monday', 'सोमवार'],
  Ma: ['Tuesday', 'मंगलवार'],
  Me: ['Wednesday', 'बुधवार'],
  Ju: ['Thursday', 'गुरुवार'],
  Ve: ['Friday', 'शुक्रवार'],
  Sa: ['Saturday', 'शनिवार'],
  Ra: ['Saturday / Wednesday', 'शनिवार / बुधवार'],
  Ke: ['Tuesday / Thursday', 'मंगलवार / गुरुवार'],
};

export const YEAR_LORD_BRIEF: Record<PlanetCode, [string, string]> = {
  Su: ['Authority, recognition, and leadership define the year. Keep ego measured while stepping into visible roles.', 'इस वर्ष मान-सम्मान, नेतृत्व और अधिकार में वृद्धि के योग हैं। अहंकार से बचते हुए आगे बढ़ें।'],
  Mo: ['Emotional balance, home comforts, and creative partnerships shape the year. Trust calm intuition.', 'भावनात्मक संतुलन, गृह सुख और रचनात्मक कार्यों का वर्ष है। मन को स्थिर रखें।'],
  Ma: ['High drive, property matters, and bold action dominate. Avoid haste in speech or contracts.', 'उत्साह, साहस, भूमि-भवन व सक्रिय निर्णय का वर्ष है। क्रोध और जल्दबाज़ी से बचें।'],
  Me: ['Communication, learning, commerce, and networking bring tangible growth. Review fine print twice.', 'संवाद, व्यापार, शिक्षा और नए सम्पर्कों से लाभ का वर्ष है। दस्तावेज़ ध्यान से पढ़ें।'],
  Ju: ['Wisdom, expansion, auspicious ceremonies, and guidance elevate your path throughout the year.', 'ज्ञान, विस्तार, शुभ कार्य, सम्मान और भाग्यवृद्धि का उत्तम वर्ष है।'],
  Ve: ['Harmony, comforts, financial ease, relationships, and refined choices flourish this year.', 'सुख-समृद्धि, कला, प्रेम, दाम्पत्य और आर्थिक सुविधा के लिए शुभ वर्ष है।'],
  Sa: ['Discipline, steady architecture, and long-term commitments pay lasting dividends. Patience wins.', 'अनुशासन, परिश्रम और दीर्घकालिक निर्णयों का वर्ष है। धैर्य से स्थायी सफलता मिलेगी।'],
  Ra: ['Unconventional breakthroughs, foreign links, and ambition accelerate—stay grounded in ethics.', 'नए अवसर, विदेश सम्पर्क और अचानक बदलाव का वर्ष है। व्यावहारिक रहें।'],
  Ke: ['Inner clarity, research, spiritual depth, and pruning unnecessary clutter bring quiet power.', 'आत्ममंथन, शोध, आध्यात्मिक उन्नति और अनावश्यक बोझ से मुक्ति का वर्ष है।'],
};

export const MUNTHA_MEANINGS: Array<[string, string]> = [
  ['Muntha in the 1st house brings vitality, confidence, and fresh personal beginnings.', 'मुन्था प्रथम भाव में है: आत्मविश्वास, स्वास्थ्य सुधार और नई शुरुआत के शुभ योग।'],
  ['Muntha in the 2nd house highlights savings, family conversations, and income stabilization.', 'मुन्था द्वितीय भाव में है: धन संचय, पारिवारिक सहयोग और वाणी से लाभ।'],
  ['Muntha in the 3rd house supports courage, short journeys, media, and decisive initiative.', 'मुन्था तृतीय भाव में है: पराक्रम, साहस, छोटी यात्रा और नए प्रयासों में सफलता।'],
  ['Muntha in the 4th house can bring domestic shifts or property focus—nurture peace at home.', 'मुन्था चतुर्थ भाव में है: घर-वाहन और मानसिक शांति पर विशेष ध्यान देने की आवश्यकता।'],
  ['Muntha in the 5th house favours study, intellect, children, creativity, and joyful plans.', 'मुन्था पंचम भाव में है: शिक्षा, सन्तान, बुद्धि और रचनात्मक कार्यों में शुभ फल।'],
  ['Muntha in the 6th house calls for steady health routines, debt control, and quiet perseverance.', 'मुन्था षष्ठ भाव में है: स्वास्थ्य, दिनचर्या और विवादों से बचाव आवश्यक; प्रतिस्पर्धा में संयम रखें।'],
  ['Muntha in the 7th house turns focus toward marriage, business alliances, and balancing give-and-take.', 'मुन्था सप्तम भाव में है: दाम्पत्य और साझेदारी में संवाद व संतुलन बनाए रखें।'],
  ['Muntha in the 8th house advises conservative risks, preventive health care, and calm adaptability.', 'मुन्था अष्टम भाव में है: बड़े आर्थिक जोखिम टालें और स्वास्थ्य के प्रति सतर्क रहें।'],
  ['Muntha in the 9th house awakens fortune, long travel, mentors, and higher purpose.', 'मुन्था नवम भाव में है: भाग्यवृद्धि, तीर्थ/लंबी यात्रा, गुरु कृपा और शुभ अवसर।'],
  ['Muntha in the 10th house shines on career elevation, responsibility, and public reputation.', 'मुन्था दशम भाव में है: करियर में उन्नति, मान-सम्मान और कार्यक्षेत्र में नई ज़िम्मेदारी।'],
  ['Muntha in the 11th house is classically auspicious for gains, fulfilled goals, and supportive friends.', 'मुन्था एकादश भाव में है: आय में वृद्धि, मित्रों का सहयोग और मनोकामना पूर्ण होने का योग।'],
  ['Muntha in the 12th house lifts expenses or foreign engagement—budget carefully and value rest.', 'मुन्था द्वादश भाव में है: व्यय नियंत्रण रखें; विदेश या आध्यात्मिक यात्रा के योग बन सकते हैं।'],
];

export const LAGNA_READINGS: Array<[string, string]> = [
  ['Direct, pioneering, and decisive, you learn fastest by stepping into action and leading from the front.', 'आप साहसी, स्पष्टवादी और पहल करने वाले स्वभाव के हैं। नेतृत्व और स्वतंत्र निर्णयों से तेजी से प्रगति करते हैं।'],
  ['Grounded, patient, and value-driven, you build lasting security through consistency and refined taste.', 'आप धैर्यवान, व्यावहारिक और स्थिर स्वभाव के हैं। निरंतर प्रयास और समझदारी से स्थायी समृद्धि बनाते हैं।'],
  ['Curious, articulate, and adaptable, your strength lies in connecting ideas, people, and opportunities.', 'आप जिज्ञासु, वाकपटु और बहुमुखी प्रतिभा के धनी हैं। संवाद और नए विचारों से अवसर सृजित करते हैं।'],
  ['Intuitive, protective, and deeply feeling, you thrive when home, trust, and purpose stay aligned.', 'आप संवेदनशील, देखभाल करने वाले और अंतर्ज्ञानी हैं। परिवार और विश्वास से आपको सबसे बड़ी शक्ति मिलती है।'],
  ['Warm-hearted, dignified, and expressive, you naturally command presence when you commit to a clear vision.', 'आप आत्मविश्वासी, उदार और प्रभावशाली व्यक्तित्व के हैं। स्पष्ट लक्ष्य रखने पर स्वाभाविक नेतृत्व उभरता है।'],
  ['Observant, methodical, and helpful, you turn complex problems into orderly, reliable results.', 'आप विश्लेषणात्मक, सुव्यवस्थित और सेवाभावी हैं। जटिल कामों को बारीकी से सफलतापूर्वक पूरा करते हैं।'],
  ['Diplomatic, graceful, and fairness-minded, you seek harmony and shine in partnership and design.', 'आप संतुलित, सौम्य और न्यायप्रिय स्वभाव के हैं। साझेदारी, सौंदर्य और संवाद में विशेष निपुण होते हैं।'],
  ['Intense, resilient, and perceptive, you see beneath the surface and emerge stronger from major shifts.', 'आप गहन, दृढ़निश्चयी और प्रभावशाली हैं। परिस्थितियों की तह तक जाकर चुनौतियों को अवसर में बदलते हैं।'],
  ['Optimistic, philosophical, and candid, you grow through learning, travel, and guiding principles.', 'आप आशावादी, ज्ञानप्रिय और आदर्शवादी हैं। उच्च शिक्षा, यात्रा और नैतिक मूल्यों से आगे बढ़ते हैं।'],
  ['Disciplined, pragmatic, and enduring, you climb steadily and earn respect through real results.', 'आप अनुशासित, कर्मठ और दूरदर्शी हैं। धैर्य और ठोस मेहनत से समय के साथ ऊँची प्रतिष्ठा पाते हैं।'],
  ['Independent, inventive, and humanitarian, you value originality and look ahead to collective progress.', 'आप स्वतंत्र विचारक, दूरदर्शी और सामाजिक चेतना वाले हैं। नए प्रयोगों और मित्र समूह से आगे बढ़ते हैं।'],
  ['Compassionate, imaginative, and intuitive, you bridge practical life with deep empathy and creativity.', 'आप दयालु, कल्पनाशील और आध्यात्मिक रुझान वाले हैं। संवेदनशीलता और रचनात्मकता आपकी पहचान है।'],
];

export const MOON_READINGS: Array<[string, string]> = [
  ['Emotionally swift and spirited—physical movement keeps your mind bright and balanced.', 'मन उत्साही और सक्रिय रहता है; नियमित शारीरिक गतिविधि से मानसिक संतुलन उत्तम रहता है।'],
  ['Emotionally calm and comfort-loving—steady routines bring inner peace.', 'मन शांत, स्थिर और सुखप्रिय है; नियमित दिनचर्या से गहरा संतोष मिलता है।'],
  ['Emotionally curious and conversational—writing, reading, or sharing refreshes you.', 'मन चंचल व संवादप्रिय है; पठन-पाठन और चर्चा से नई ऊर्जा मिलती है।'],
  ['Emotionally nurturing and reflective—close bonds and peaceful spaces restore your energy.', 'मन अत्यंत संवेदनशील व स्नेहमय है; पारिवारिक अपनापन आपकी शक्ति है।'],
  ['Emotionally proud and generous—honest appreciation fuels your warmth and loyalty.', 'मन उदार और स्वाभिमानी है; सच्चे सम्मान से आपकी कार्यक्षमता निखरती है।'],
  ['Emotionally analytical and neat—clarity and small daily wins soothe worry.', 'मन सूक्ष्म और व्यावहारिक है; छोटी-छोटी योजनाओं की सफलता से शांति मिलती है।'],
  ['Emotionally cooperative and aesthetic—beauty, music, and mutual fairness calm you.', 'मन सौंदर्यप्रिय व संतुलित है; मधुर सम्बन्धों से मानसिक सुख मिलता है।'],
  ['Emotionally deep and private—trust takes time, yet your loyalty is unwavering.', 'मन गंभीर और गहरा है; एक बार विश्वास होने पर आपका समर्पण अडिग रहता है।'],
  ['Emotionally hopeful and freedom-seeking—broad horizons keep your spirit vibrant.', 'मन आशावादी और ज्ञानोन्मुख है; नए अनुभवों व यात्रा से प्रसन्नता बढ़ती है।'],
  ['Emotionally composed and duty-bound—quiet purpose protects your calm.', 'मन संयमित और कर्तव्यनिष्ठ है; स्पष्ट लक्ष्य आपको स्थिर रखता है।'],
  ['Emotionally objective and friendly—thoughtful space helps you stay centered.', 'मन निष्पक्ष और मित्रवत है; थोड़ी व्यक्तिगत शांति से विचारों में स्पष्टता आती है।'],
  ['Emotionally tender and inspired—meditation, art, and compassion keep you grounded.', 'मन करुणामय व कलात्मक है; ध्यान और सृजन से अद्भुत शांति मिलती है।'],
];

export const AREAS: Array<{ k: string; h: number[]; en: string; hi: string }> = [
  { k: 'career', h: [10, 6, 11], en: 'Career & Work', hi: 'करियर और कार्य' },
  { k: 'money', h: [2, 11, 9], en: 'Money & Gains', hi: 'धन और लाभ' },
  { k: 'family', h: [4, 2], en: 'Home & Family', hi: 'घर और परिवार' },
  { k: 'love', h: [7, 5], en: 'Marriage & Love', hi: 'विवाह और सम्बन्ध' },
  { k: 'health', h: [1, 6], en: 'Health & Energy', hi: 'स्वास्थ्य और ऊर्जा' },
  { k: 'study', h: [4, 5, 9], en: 'Education & Children', hi: 'शिक्षा और सन्तान' },
  { k: 'travel', h: [12, 9, 3], en: 'Travel & Abroad', hi: 'यात्रा और विदेश' },
  { k: 'property', h: [4, 11], en: 'Property & Vehicles', hi: 'सम्पत्ति और वाहन' },
];

export const YOGA_DESCRIPTIONS: Record<string, [string, string, string, string]> = {
  gajakesari: ['Gajakesari Yoga', 'गजकेसरी योग', 'Jupiter in a kendra from Moon brings wisdom, reputation, and lasting support.', 'चन्द्र से केन्द्र में गुरु — ज्ञान, सम्मान और स्थायी सफलता का शुभ योग।'],
  budhaditya: ['Budhaditya Yoga', 'बुधादित्य योग', 'Sun and Mercury together sharpen intelligence, speech, and career acumen.', 'सूर्य-बुध की युति — तीक्ष्ण बुद्धि, संवाद कौशल और कार्यक्षमता में वृद्धि।'],
  chandraMangal: ['Chandra-Mangal Yoga', 'चन्द्र-मंगल योग', 'Moon and Mars conjunct or opposite energize wealth creation and courage.', 'चन्द्र-मंगल संयोग — धन अर्जन, साहस और सक्रिय निर्णय क्षमता।'],
  guruMangal: ['Guru-Mangal Yoga', 'गुरु-मंगल योग', 'Jupiter and Mars blend ethics with action—strong for leadership and property.', 'गुरु-मंगल संयोग — धर्म, नेतृत्व और भूमि-सम्पत्ति से लाभ।'],
  ruchaka: ['Ruchaka Mahapurusha', 'रुचक महापुरुष योग', 'Mars strong in a kendra confers courage, command, and resilience.', 'केन्द्र में स्व/उच्च मंगल — पराक्रम, नेतृत्व और उच्च ऊर्जा।'],
  bhadra: ['Bhadra Mahapurusha', 'भद्र महापुरुष योग', 'Mercury strong in a kendra gives eloquence, commerce mastery, and wit.', 'केन्द्र में स्व/उच्च बुध — व्यापारिक सूझबूझ और प्रखर वाणी।'],
  hamsa: ['Hamsa Mahapurusha', 'हंस महापुरुष योग', 'Jupiter strong in a kendra blesses wisdom, grace, and respected counsel.', 'केन्द्र में स्व/उच्च गुरु — धर्म, विद्या और उच्च प्रतिष्ठा।'],
  malavya: ['Malavya Mahapurusha', 'मालव्य महापुरुष योग', 'Venus strong in a kendra enhances comfort, refinement, and harmony.', 'केन्द्र में स्व/उच्च शुक्र — सुख-समृद्धि, कला और आकर्षण।'],
  shasha: ['Shasha Mahapurusha', 'शश महापुरुष योग', 'Saturn strong in a kendra builds enduring authority and disciplined mastery.', 'केन्द्र में स्व/उच्च शनि — दीर्घकालिक अधिकार, धैर्य और प्रशासनिक क्षमता।'],
  rajYoga: ['Kendra-Trikona Raj Yoga', 'केन्द्र-त्रिकोण राजयोग', 'Lords of angular and trinal houses link up for status and rise.', 'केन्द्र व त्रिकोण स्वामियों का सम्बन्ध — पद, प्रतिष्ठा और प्रगति।'],
  dhanaYoga: ['Dhana Yoga', 'धन योग', 'Link between wealth houses (2, 11) and trines favours steady accumulation.', 'धन व लाभ भाव स्वामियों का संयोग — आर्थिक समृद्धि के योग।'],
};

export const TITHIS: Array<[string, string]> = [
  ['Pratipada', 'प्रतिपदा'], ['Dwitiya', 'द्वितीया'], ['Tritiya', 'तृतीया'], ['Chaturthi', 'चतुर्थी'],
  ['Panchami', 'पञ्चमी'], ['Shashthi', 'षष्ठी'], ['Saptami', 'सप्तमी'], ['Ashtami', 'अष्टमी'],
  ['Navami', 'नवमी'], ['Dashami', 'दशमी'], ['Ekadashi', 'एकादशी'], ['Dwadashi', 'द्वादशी'],
  ['Trayodashi', 'त्रयोदशी'], ['Chaturdashi', 'चतुर्दशी'], ['Purnima', 'पूर्णिमा'], ['Amavasya', 'अमावस्या'],
];

export const PAN_YOGAS: Array<[string, string]> = [
  ['Vishkumbha', 'विष्कुम्भ'], ['Priti', 'प्रीति'], ['Ayushman', 'आयुष्मान'], ['Saubhagya', 'सौभाग्य'],
  ['Shobhana', 'शोभन'], ['Atiganda', 'अतिगण्ड'], ['Sukarma', 'सुकर्मा'], ['Dhriti', 'धृति'],
  ['Shula', 'शूल'], ['Ganda', 'गण्ड'], ['Vriddhi', 'वृद्धि'], ['Dhruva', 'ध्रुव'],
  ['Vyaghata', 'व्याघात'], ['Harshana', 'हर्षण'], ['Vajra', 'वज्र'], ['Siddhi', 'सिद्धि'],
  ['Vyatipata', 'व्यतीपात'], ['Variyan', 'वरीयान'], ['Parigha', 'परिघ'], ['Shiva', 'शिव'],
  ['Siddha', 'सिद्ध'], ['Sadhya', 'साध्य'], ['Shubha', 'शुभ'], ['Shukla', 'शुक्ल'],
  ['Brahma', 'ब्रह्म'], ['Indra', 'इन्द्र'], ['Vaidhriti', 'वैधृति'],
];

export const KARANAS: Array<[string, string]> = [
  ['Bava', 'बव'], ['Balava', 'बालव'], ['Kaulava', 'कौलव'], ['Taitila', 'तैतिल'],
  ['Garaja', 'गरज'], ['Vanija', 'वणिज'], ['Vishti (Bhadra)', 'विष्टि (भद्रा)'],
  ['Shakuni', 'शकुनि'], ['Chatushpada', 'चतुष्पद'], ['Naga', 'नाग'], ['Kimstughna', 'किंस्तुघ्न'],
];

export const VARAS: Array<[string, string, SevenPlanet]> = [
  ['Sunday', 'रविवार', 'Su'],
  ['Monday', 'सोमवार', 'Mo'],
  ['Tuesday', 'मंगलवार', 'Ma'],
  ['Wednesday', 'बुधवार', 'Me'],
  ['Thursday', 'गुरुवार', 'Ju'],
  ['Friday', 'शुक्रवार', 'Ve'],
  ['Saturday', 'शनिवार', 'Sa'],
];

export const NAVATARA: Array<[string, string, boolean]> = [
  ['Janma', 'जन्म', false],
  ['Sampat', 'सम्पत', true],
  ['Vipat', 'विपत', false],
  ['Kshema', 'क्षेम', true],
  ['Pratyari', 'प्रत्यरि', false],
  ['Sadhana', 'साधक', true],
  ['Naidhana', 'वध', false],
  ['Mitra', 'मित्र', true],
  ['Param Mitra', 'अति मित्र', true],
];

export const YOGINI_ORDER: Array<{ nameEn: string; nameHi: string; lord: PlanetCode; years: number }> = [
  { nameEn: 'Mangala', nameHi: 'मंगला', lord: 'Mo', years: 1 },
  { nameEn: 'Pingala', nameHi: 'पिंगला', lord: 'Su', years: 2 },
  { nameEn: 'Dhanya', nameHi: 'धान्या', lord: 'Ju', years: 3 },
  { nameEn: 'Bhramari', nameHi: 'भ्रामरी', lord: 'Ma', years: 4 },
  { nameEn: 'Bhadrika', nameHi: 'भद्रिका', lord: 'Me', years: 5 },
  { nameEn: 'Ulka', nameHi: 'उल्का', lord: 'Sa', years: 6 },
  { nameEn: 'Siddha', nameHi: 'सिद्धा', lord: 'Ve', years: 7 },
  { nameEn: 'Sankata', nameHi: 'संकटा', lord: 'Ra', years: 8 },
];

export const NATURAL_FRIENDS: Record<SevenPlanet, { friends: SevenPlanet[]; neutral: SevenPlanet[]; enemies: SevenPlanet[] }> = {
  Su: { friends: ['Mo', 'Ma', 'Ju'], neutral: ['Me'], enemies: ['Ve', 'Sa'] },
  Mo: { friends: ['Su', 'Me'], neutral: ['Ma', 'Ju', 'Ve', 'Sa'], enemies: [] },
  Ma: { friends: ['Su', 'Mo', 'Ju'], neutral: ['Ve', 'Sa'], enemies: ['Me'] },
  Me: { friends: ['Su', 'Ve'], neutral: ['Ma', 'Ju', 'Sa'], enemies: ['Mo'] },
  Ju: { friends: ['Su', 'Mo', 'Ma'], neutral: ['Sa'], enemies: ['Me', 'Ve'] },
  Ve: { friends: ['Me', 'Sa'], neutral: ['Ma', 'Ju'], enemies: ['Su', 'Mo'] },
  Sa: { friends: ['Me', 'Ve'], neutral: ['Ju'], enemies: ['Su', 'Mo', 'Ma'] },
};

export const EXALT_SIGN: Record<PlanetCode, number> = {
  Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6, Ra: 1, Ke: 7,
};
export const DEBIL_SIGN: Record<PlanetCode, number> = {
  Su: 6, Mo: 7, Ma: 3, Me: 11, Ju: 9, Ve: 5, Sa: 0, Ra: 7, Ke: 1,
};
export const OWN_SIGNS: Record<PlanetCode, number[]> = {
  Su: [4], Mo: [3], Ma: [0, 7], Me: [2, 5], Ju: [8, 11], Ve: [1, 6], Sa: [9, 10], Ra: [10], Ke: [7],
};
