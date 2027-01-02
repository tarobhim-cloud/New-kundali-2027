import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Compass,
  Flame,
  Heart,
  Home,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  Users,
} from 'lucide-react';
import { type Lang } from '../lib/astroData';
import { CONTACT_PHONE, CONTACT_PHONE_INTL } from './PolicyPages';

const HERO_BG_SRC = '/src/assets/images/hero_cosmic_bg_1798901164711.jpg';
const CARD_CHART_SRC = '/src/assets/images/card_varshphal_chart_1798901166008.jpg';
const CARD_TRANSIT_SRC = '/src/assets/images/card_monthly_transit_1798901165821.jpg';
const ABOUT_GANESHA_SRC = '/src/assets/images/about_ganesha_art_1798901166338.jpg';

interface LandingShowcaseProps {
  lang: Lang;
  isAuthenticated: boolean;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onOpenContact: () => void;
  onScrollToForm: () => void;
  formSlot: ReactNode;
}

interface ZodiacInfo {
  id: string;
  en: string;
  hi: string;
  symbol: string;
  datesEn: string;
  datesHi: string;
  themeEn: string;
  themeHi: string;
  focusEn: string;
  focusHi: string;
  cautionEn: string;
  cautionHi: string;
  remedyEn: string;
  remedyHi: string;
}

const ZODIAC_2027: ZodiacInfo[] = [
  {
    id: 'aries',
    en: 'Aries',
    hi: 'मेष',
    symbol: '♈',
    datesEn: '21 Mar – 19 Apr',
    datesHi: 'अ - ल - इ',
    themeEn: 'Decisive career repositioning and steady skill growth.',
    themeHi: 'करियर में निर्णायक बदलाव और कार्यक्षमता में निरंतर उन्नति।',
    focusEn: 'Leadership roles, independent ventures, and disciplined budgeting.',
    focusHi: 'नेतृत्व के अवसर, नए कार्य की शुरुआत और अनुशासित बचत।',
    cautionEn: 'Avoid impulsive agreements during mid-year planetary retrogrades.',
    cautionHi: 'वर्ष के मध्य में जल्दबाज़ी में कोई बड़ा अनुबंध करने से बचें।',
    remedyEn: 'Offer water to the rising Sun on Sundays and keep Tuesday routines calm.',
    remedyHi: 'रविवार को सूर्य को अर्घ्य दें और मंगलवार को संयम बनाए रखें।',
  },
  {
    id: 'taurus',
    en: 'Taurus',
    hi: 'वृषभ',
    symbol: '♉',
    datesEn: '20 Apr – 20 May',
    datesHi: 'ब - व - उ',
    themeEn: 'Financial consolidation and strengthening family foundations.',
    themeHi: 'आर्थिक स्थिरता और पारिवारिक संबंधों में मज़बूती।',
    focusEn: 'Long-term savings, home comfort, and steady career recognition.',
    focusHi: 'दीर्घकालिक निवेश, सुख-सुविधाओं में वृद्धि और कार्यस्थल पर सम्मान।',
    cautionEn: 'Do not postpone routine health checkups or sleep hygiene.',
    cautionHi: 'नियमित स्वास्थ्य जाँच और विश्राम को नज़रअंदाज़ न करें।',
  remedyEn: 'Donate white sweets or milk on Fridays and keep living spaces clutter-free.',
    remedyHi: 'शुक्रवार को सफ़ेद वस्तु का दान करें और घर को स्वच्छ रखें।',
  },
  {
    id: 'gemini',
    en: 'Gemini',
    hi: 'मिथुन',
    symbol: '♊',
    datesEn: '21 May – 20 Jun',
    datesHi: 'क - छ - घ',
    themeEn: 'Communication breakthroughs, learning, and purposeful travel.',
    themeHi: 'संवाद कौशल से लाभ, नई शिक्षा और उपयोगी यात्राएँ।',
    focusEn: 'Networking, digital work, writing, and collaborative partnerships.',
    focusHi: 'संपर्क विस्तार, डिजिटल कार्य, लेखन और साझेदारी।',
    cautionEn: 'Double-check contracts and keep schedules realistic.',
    cautionHi: 'दस्तावेज़ों की दो बार जाँच करें और अनावश्यक भागदौड़ से बचें।',
    remedyEn: 'Feed green fodder to cows on Wednesdays and recite simple Ganesh prayers.',
    remedyHi: 'बुधवार को हरा चारा खिलाएँ और श्री गणेश का ध्यान करें।',
  },
  {
    id: 'cancer',
    en: 'Cancer',
    hi: 'कर्क',
    symbol: '♋',
    datesEn: '21 Jun – 22 Jul',
    datesHi: 'ड - ह',
    themeEn: 'Emotional clarity paired with gradual financial progress.',
    themeHi: 'मानसिक स्पष्टता के साथ क्रमिक आर्थिक प्रगति।',
    focusEn: 'Family harmony, property planning, and trusted advisory roles.',
    focusHi: 'पारिवारिक सुख, संपत्ति योजना और विश्वसनीय सहयोग।',
    cautionEn: 'Stay grounded rather than reacting emotionally to minor delays.',
    cautionHi: 'छोटी देरी पर भावुक प्रतिक्रिया देने से बचें।',
    remedyEn: 'Offer raw milk mixed with water on Mondays and practice evening meditation.',
    remedyHi: 'सोमवार को शिवजी को जल अर्पित करें और संध्या ध्यान करें।',
  },
  {
    id: 'leo',
    en: 'Leo',
    hi: 'सिंह',
    symbol: '♌',
    datesEn: '23 Jul – 22 Aug',
    datesHi: 'म - ट',
    themeEn: 'Visibility, authority, and responsible leadership.',
    themeHi: 'सामाजिक प्रतिष्ठा, अधिकार और ज़िम्मेदारी भरा नेतृत्व।',
    focusEn: 'Promotions, public recognition, creative expression, and mentoring.',
    focusHi: 'पदोन्नति, मान-सम्मान और रचनात्मक कार्यों में सफलता।',
    cautionEn: 'Balance self-confidence with active listening in close relationships.',
    cautionHi: 'संबंधों में आत्मविश्वास के साथ धैर्य और विनम्रता बनाए रखें।',
    remedyEn: 'Chant Aditya Hridaya or offer Suryanamaskar each morning.',
    remedyHi: 'प्रातः सूर्य नमस्कार या आदित्य हृदय स्तोत्र का पाठ करें।',
  },
  {
    id: 'virgo',
    en: 'Virgo',
    hi: 'कन्या',
    symbol: '♍',
    datesEn: '23 Aug – 22 Sep',
    datesHi: 'प - ठ - ण',
    themeEn: 'Refining daily systems, analytical success, and well-being.',
    themeHi: 'दैनिक कार्यप्रणाली में सुधार, विश्लेषण से सफलता और उत्तम स्वास्थ्य।',
    focusEn: 'Process upgrades, debt reduction, examinations, and service work.',
    focusHi: 'कार्य दक्षता, ऋण मुक्ति, प्रतियोगी परीक्षा और सेवा कार्य।',
    cautionEn: 'Avoid overthinking small imperfections before finalizing decisions.',
    cautionHi: 'छोटी कमियों पर अत्यधिक विचार कर निर्णय न टालें।',
    remedyEn: 'Keep Tulsi care regular and donate green pulses on Wednesdays.',
    remedyHi: 'तुलसी की सेवा करें और बुधवार को हरी मूंग का दान करें।',
  },
  {
    id: 'libra',
    en: 'Libra',
    hi: 'तुला',
    symbol: '♎',
    datesEn: '23 Sep – 22 Oct',
    datesHi: 'र - त',
    themeEn: 'Balanced partnerships, design sense, and diplomatic progress.',
    themeHi: 'संतुलित साझेदारी, सौंदर्य दृष्टि और कूटनीतिक सफलता।',
    focusEn: 'Marriage harmony, client negotiations, and artistic endeavors.',
    focusHi: 'दांपत्य सुख, व्यापारिक समझौते और कलात्मक कार्य।',
    cautionEn: 'Set firm boundaries around discretionary spending.',
    cautionHi: 'अनावश्यक खर्चों पर स्पष्ट सीमा निर्धारित करें।',
    remedyEn: 'Respect elders and light a pure ghee diya on Friday evenings.',
    remedyHi: 'बड़ों का सम्मान करें और शुक्रवार सायं घी का दीपक जलाएँ।',
  },
  {
    id: 'scorpio',
    en: 'Scorpio',
    hi: 'वृश्चिक',
    symbol: '♏',
    datesEn: '23 Oct – 21 Nov',
    datesHi: 'न - य',
    themeEn: 'Focused transformation, research depth, and resilience.',
    themeHi: 'गहन परिवर्तन, शोध कार्य में प्रगति और दृढ़ संकल्प।',
    focusEn: 'Technical mastery, strategic investments, and inner discipline.',
    focusHi: 'तकनीकी दक्षता, रणनीतिक निवेश और आत्म-अनुशासन।',
    cautionEn: 'Keep confidential plans private until milestones are complete.',
    cautionHi: 'कार्य पूरा होने से पहले अपनी महत्वपूर्ण योजनाएँ साझा न करें।',
    remedyEn: 'Recite Hanuman Chalisa on Tuesdays and stay hydrated daily.',
    remedyHi: 'मंगलवार को हनुमान चालीसा का पाठ करें और संयमित दिनचर्या रखें।',
  },
  {
    id: 'sagittarius',
    en: 'Sagittarius',
    hi: 'धनु',
    symbol: '♐',
    datesEn: '22 Nov – 21 Dec',
    datesHi: 'भ - ध - फ',
    themeEn: 'Higher knowledge, optimism, and expanding horizons.',
    themeHi: 'उच्च ज्ञान, सकारात्मक दृष्टिकोण और नए अवसरों का विस्तार।',
    focusEn: 'Teaching, advisory projects, overseas connections, and pilgrimage.',
    focusHi: 'शिक्षण, परामर्श, विदेश संपर्क और धार्मिक यात्राएँ।',
    cautionEn: 'Verify financial projections before committing to large expansions.',
    cautionHi: 'बड़े विस्तार से पहले आर्थिक पक्ष की स्पष्ट समीक्षा करें।',
    remedyEn: 'Offer yellow flowers or turmeric tilak on Thursdays.',
    remedyHi: 'गुरुवार को पीले पुष्प अर्पित करें और हल्दी का तिलक लगाएँ।',
  },
  {
    id: 'capricorn',
    en: 'Capricorn',
    hi: 'मकर',
    symbol: '♑',
    datesEn: '22 Dec – 19 Jan',
    datesHi: 'ख - ज',
    themeEn: 'Patient execution delivering durable career milestones.',
    themeHi: 'धैर्यपूर्ण परिश्रम से करियर में स्थायी सफलता।',
    focusEn: 'Operations, real estate, long-range career planning, and stability.',
    focusHi: 'प्रबंधन, भूमि-भवन योजना और दीर्घकालिक करियर स्थिरता।',
    cautionEn: 'Avoid carrying work stress into family evenings.',
    cautionHi: 'कार्यस्थल का तनाव परिवार के समय पर न आने दें।',
    remedyEn: 'Light a sesame oil lamp on Saturdays and serve those in need.',
    remedyHi: 'शनिवार सायं तिल के तेल का दीपक जलाएँ और सेवा कार्य करें।',
  },
  {
    id: 'aquarius',
    en: 'Aquarius',
    hi: 'कुंभ',
    symbol: '♒',
    datesEn: '20 Jan – 18 Feb',
    datesHi: 'ग - स - श',
    themeEn: 'Fresh perspectives, community networks, and practical innovation.',
    themeHi: 'नवीन विचार, जनसंपर्क विस्तार और व्यावहारिक नवाचार।',
    focusEn: 'Technology projects, group initiatives, and independent income.',
    focusHi: 'तकनीकी कार्य, सामूहिक प्रयास और स्वतंत्र आय स्रोत।',
    cautionEn: 'Maintain consistency after starting exciting new projects.',
    cautionHi: 'नए कार्य शुरू करने के बाद निरंतरता बनाए रखें।',
    remedyEn: 'Donate dark grains or blankets on Saturdays with humility.',
    remedyHi: 'शनिवार को काले उड़द या वस्त्र का विनम्रता पूर्वक दान करें।',
  },
  {
    id: 'pisces',
    en: 'Pisces',
    hi: 'मीन',
    symbol: '♓',
    datesEn: '19 Feb – 20 Mar',
    datesHi: 'द - च - थ',
    themeEn: 'Intuitive wisdom, spiritual balance, and compassionate growth.',
    themeHi: 'अंतर्ज्ञान, आध्यात्मिक संतुलन और रचनात्मक विकास।',
    focusEn: 'Healing professions, arts, writing, and quiet strategic reflection.',
    focusHi: 'चिकित्सा, कला, लेखन और शांत चिंतन से प्रगति।',
    cautionEn: 'Keep clear documentation for shared finances and commitments.',
    cautionHi: 'साझा आर्थिक लेन-देन का स्पष्ट लिखित रिकॉर्ड रखें।',
    remedyEn: 'Spend quiet time in gratitude on Thursdays and wear clean light tones.',
    remedyHi: 'गुरुवार को शांत प्रार्थना करें और सात्विक आहार अपनाएँ।',
  },
];

type ServiceFilter = 'all' | 'free' | 'paid';

interface ServiceItem {
  id: string;
  tier: 'free' | 'paid';
  icon: typeof Briefcase;
  en: string;
  hi: string;
  descEn: string;
  descHi: string;
  action: 'form' | 'zodiac' | 'contact';
}

const SERVICES: ServiceItem[] = [
  {
    id: 'career',
    tier: 'free',
    icon: Briefcase,
    en: 'Career & Business',
    hi: 'करियर एवं व्यवसाय',
    descEn: 'Understand 2027 planetary windows for job growth, promotions, and enterprise decisions.',
    descHi: '2027 में नौकरी, पदोन्नति और व्यापारिक निर्णयों के शुभ ग्रह योग जानें।',
    action: 'form',
  },
  {
    id: 'marriage',
    tier: 'paid',
    icon: Heart,
    en: 'Marriage & Harmony',
    hi: 'विवाह एवं संबंध',
    descEn: 'Evaluate relationship stability, mutual understanding, and favorable family timings.',
    descHi: 'दांपत्य सुख, पारस्परिक समझ और शुभ पारिवारिक समय का मार्गदर्शन।',
    action: 'contact',
  },
  {
    id: 'transits',
    tier: 'free',
    icon: Calendar,
    en: 'Monthly Transits 2027',
    hi: 'मासिक गोचर 2027',
    descEn: 'Month-by-month planetary movements across all 12 months with challenges and remedies.',
    descHi: 'जनवरी से दिसंबर 2027 तक प्रत्येक माह का गोचर प्रभाव, चुनौती और उपाय।',
    action: 'form',
  },
  {
    id: 'finance',
    tier: 'free',
    icon: TrendingUp,
    en: 'Wealth & Stability',
    hi: 'धन एवं आर्थिक स्थिति',
    descEn: 'Spot supportive quarters for savings, debt planning, and cautious spending.',
    descHi: 'बचत, निवेश सावधानी और आर्थिक संतुलन के लिए अनुकूल अवधियों की पहचान।',
    action: 'form',
  },
  {
    id: 'manglik',
    tier: 'paid',
    icon: Flame,
    en: 'Manglik & Dosha Check',
    hi: 'मांगलिक एवं दोष विचार',
    descEn: 'Classical Vedic assessment of planetary afflictions with calm, practical remedies.',
    descHi: 'ग्रह दोषों का शास्त्रीय मूल्यांकन और सरल, व्यावहारिक शांति उपाय।',
    action: 'contact',
  },
  {
    id: 'matching',
    tier: 'paid',
    icon: Users,
    en: 'Kundli Consultation',
    hi: 'व्यक्तिगत परामर्श',
    descEn: 'Direct one-on-one astrology discussion tailored to your exact birth chart.',
    descHi: 'आपकी जन्म कुंडली के अनुसार सीधा व्यक्तिगत ज्योतिष मार्गदर्शन।',
    action: 'contact',
  },
  {
    id: 'remedies',
    tier: 'free',
    icon: ShieldCheck,
    en: 'Vedic Remedies',
    hi: 'वैदिक उपाय',
    descEn: 'Simple, safe lifestyle, mantra, and charity practices aligned with your Varshphal.',
    descHi: 'वर्षफल के अनुसार सरल, सुरक्षित दिनचर्या, मंत्र और दान के उपाय।',
    action: 'zodiac',
  },
  {
    id: 'name-num',
    tier: 'paid',
    icon: Compass,
    en: 'Name & Direction Guide',
    hi: 'नाम एवं दिशा विचार',
    descEn: 'Numerology harmony and auspicious direction guidance for fresh beginnings.',
    descHi: 'शुभ शुरुआत के लिए अंक तालमेल और दिशा संबंधी मार्गदर्शन।',
    action: 'contact',
  },
];

function SafeMedia({
  src,
  alt,
  className,
  fallback,
}: {
  src: string;
  alt: string;
  className?: string;
  fallback: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <>{fallback}</>;
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function MandalaFallback({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#081d2b] via-[#0e2d3f] to-[#06131c] ${className}`}
    >
      <svg
        viewBox="0 0 240 180"
        className="h-full w-full max-h-[190px] opacity-90"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="saffronGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5821f" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#081d2b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="90" r="78" fill="url(#saffronGlow)" />
        <circle cx="120" cy="90" r="64" fill="none" stroke="#f5a623" strokeWidth="1.2" opacity="0.55" />
        <circle cx="120" cy="90" r="46" fill="none" stroke="#f5821f" strokeWidth="1.2" opacity="0.7" />
        <circle cx="120" cy="90" r="26" fill="none" stroke="#ffd28a" strokeWidth="1" opacity="0.75" />
        <polygon
          points="120,28 174,122 66,122"
          fill="none"
          stroke="#f5a623"
          strokeWidth="1.3"
          opacity="0.85"
        />
        <polygon
          points="120,152 174,58 66,58"
          fill="none"
          stroke="#f5821f"
          strokeWidth="1.3"
          opacity="0.85"
        />
        <circle cx="120" cy="90" r="5" fill="#ffd28a" />
      </svg>
    </div>
  );
}

export function LandingShowcase({
  lang,
  isAuthenticated,
  onOpenLogin,
  onOpenSignup,
  onOpenContact,
  onScrollToForm,
  formSlot,
}: LandingShowcaseProps) {
  const [selectedZodiacId, setSelectedZodiacId] = useState<string>('aries');
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>('all');

  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const selectedZodiac = ZODIAC_2027.find((z) => z.id === selectedZodiacId) ?? ZODIAC_2027[0];
  const visibleServices = SERVICES.filter((s) =>
    serviceFilter === 'all' ? true : s.tier === serviceFilter
  );

  const heroRailItems = [
    {
      id: 'rail-varshphal',
      icon: Star,
      label: t('Varshphal 2027', 'वर्षफल एवं ज्योतिष'),
      onClick: onScrollToForm,
    },
    {
      id: 'rail-transits',
      icon: Home,
      label: t('Monthly Transits', 'मासिक ग्रह गोचर'),
      onClick: () => document.getElementById('zodiac-section')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'rail-remedies',
      icon: Compass,
      label: t('Vedic Remedies', 'वैदिक उपाय एवं योग'),
      onClick: () => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'rail-services',
      icon: Sun,
      label: t('Key Services', 'प्रमुख सेवाएँ'),
      onClick: () => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'rail-contact',
      icon: Phone,
      label: t('Consultation', 'परामर्श एवं संपर्क'),
      onClick: onOpenContact,
    },
  ];

  const handleServiceClick = (action: ServiceItem['action']) => {
    if (action === 'contact') {
      onOpenContact();
      return;
    }
    if (action === 'zodiac') {
      document.getElementById('zodiac-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onScrollToForm();
  };

  return (
    <div className="w-full">
      {/* 1. Cosmic Hero Banner */}
      <section
        id="home-section"
        className="relative w-full overflow-hidden bg-[#06141f] text-white"
      >
        <div className="absolute inset-0">
          <SafeMedia
            src={HERO_BG_SRC}
            alt={t('Starry cosmic night sky backdrop', 'तारों भरा ब्रह्मांडीय आकाश')}
            className="h-full w-full object-cover object-center opacity-85"
            fallback={
              <div className="h-full w-full bg-gradient-to-br from-[#051018] via-[#0a2433] to-[#061520]" />
            }
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#05121b]/95 via-[#071c29]/75 to-[#06141f]/55"
            aria-hidden="true"
          />
          <div
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05121b] to-transparent"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 mx-auto grid max-w-[1200px] items-center gap-10 px-4 pt-16 pb-36 sm:px-6 md:grid-cols-12 md:pt-20 md:pb-44">
          {/* Left Hero Proposition */}
          <div className="md:col-span-7">
            <h1 className="m-0 font-display text-[36px] sm:text-[50px] font-bold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
              {t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}
              <span className="block text-[#f5821f]">
                {t('2027 Astrological Guide', '2027 मासिक एवं वार्षिक फल')}
              </span>
            </h1>

            <p className="m-0 mt-5 max-w-[540px] text-[15px] sm:text-[16px] leading-relaxed text-[#cbd8e3]">
              {t(
                'Discover your personalized 2027 Tajik Varshphal with month-by-month planetary transits, key challenges, favorable windows, and practical Vedic remedies.',
                'ताजिक वर्षफल 2027 के माध्यम से जनवरी से दिसंबर तक प्रत्येक माह का ग्रह गोचर प्रभाव, शुभ अवसर, चुनौतियाँ और सरल वैदिक उपाय एक ही स्थान पर जानें।'
              )}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={onScrollToForm}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f5821f] px-7 py-3 text-[14px] font-bold text-white shadow-lg transition-colors hover:bg-[#ff9436] cursor-pointer whitespace-nowrap"
                >
                  {t('Open 2027 Report Form', 'वर्षफल 2027 फॉर्म खोलें')}
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-[14px] font-bold text-[#071926] shadow-lg transition-colors hover:bg-[#f1f5f9] cursor-pointer whitespace-nowrap"
                >
                  {t('Login', 'लॉग इन करें')}
                </button>
              )}

              <button
                type="button"
                onClick={isAuthenticated ? onOpenContact : onOpenSignup}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f5821f] px-7 py-3 text-[14px] font-bold text-white shadow-lg transition-colors hover:bg-[#ff9436] cursor-pointer whitespace-nowrap"
              >
                {isAuthenticated
                  ? t('Book Consultation', 'परामर्श एवं संपर्क')
                  : t('Create Account', 'नया खाता बनाएँ')}
              </button>
            </div>
          </div>

          {/* Right Vertical Interactive Service Rail */}
          <div className="md:col-span-5 md:flex md:justify-end">
            <div className="w-full max-w-[320px] space-y-3">
              {heroRailItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="group flex w-full items-center gap-3.5 rounded-full bg-[#092030]/80 p-1.5 pr-5 text-left border border-[#24465d]/70 backdrop-blur-sm transition-colors hover:border-[#f5821f] hover:bg-[#0d2c40]/90 cursor-pointer"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f5821f] text-white shadow-md transition-transform group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="truncate text-[13.5px] font-semibold tracking-wide text-[#f0f6fa]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three Overlapping Feature Cards */}
      <section className="relative z-20 -mt-24 px-4 sm:px-6">
        <div className="mx-auto grid max-w-[1040px] gap-6 md:grid-cols-3">
          {/* Card 1 */}
          <article className="group overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] shadow-xl transition-transform hover:-translate-y-0.5">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#081d2b]">
              <SafeMedia
                src={CARD_CHART_SRC}
                alt={t('Vedic astrology astrolabe and cards', 'वैदिक ज्योतिष और वर्षफल उपकरण')}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                fallback={<MandalaFallback className="h-full w-full" />}
              />
            </div>
            <div className="p-5">
              <h3 className="m-0 font-display text-[16px] font-bold text-[#f5821f]">
                {t('Varshphal 2027 Reading', 'वार्षिक फलकथन 2027')}
              </h3>
              <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">
                {t(
                  'Complete Tajik birth chart, Muntha placement, and yearly lord insights for 2027.',
                  '2027 के लिए ताजिक लग्न कुंडली, मुंथा फल और वर्षेश का सटीक विश्लेषण।'
                )}
              </p>
              <button
                type="button"
                onClick={onScrollToForm}
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ink)] hover:text-[#f5821f] transition-colors cursor-pointer"
              >
                {t('Explore Report', 'रिपोर्ट देखें')}
                <ArrowRight className="h-3.5 w-3.5 text-[#f5821f]" />
              </button>
            </div>
          </article>

          {/* Card 2 */}
          <article className="group overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] shadow-xl transition-transform hover:-translate-y-0.5">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#081d2b]">
              <SafeMedia
                src={CARD_TRANSIT_SRC}
                alt={t('Golden zodiac armillary sphere', 'ग्रह गोचर और राशि चक्र')}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                fallback={<MandalaFallback className="h-full w-full" />}
              />
            </div>
            <div className="p-5">
              <h3 className="m-0 font-display text-[16px] font-bold text-[#f5821f]">
                {t('Monthly Transits', 'मासिक ग्रह गोचर')}
              </h3>
              <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">
                {t(
                  'Click any month in 2027 to view active transits, favorable trends, and cautions.',
                  '2027 के किसी भी माह पर क्लिक करके गोचर प्रभाव, अवसर और सावधानियाँ देखें।'
                )}
              </p>
              <button
                type="button"
                onClick={() => document.getElementById('zodiac-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ink)] hover:text-[#f5821f] transition-colors cursor-pointer"
              >
                {t('View Zodiac Signs', 'राशियाँ देखें')}
                <ArrowRight className="h-3.5 w-3.5 text-[#f5821f]" />
              </button>
            </div>
          </article>

          {/* Card 3 (Clean Inline SVG Sacred Mandala) */}
          <article className="group overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] shadow-xl transition-transform hover:-translate-y-0.5">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <MandalaFallback className="h-full w-full transition-transform duration-300 group-hover:scale-105" />
            </div>
            <div className="p-5">
              <h3 className="m-0 font-display text-[16px] font-bold text-[#f5821f]">
                {t('Remedies & Guidance', 'सरल उपाय एवं मार्गदर्शन')}
              </h3>
              <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">
                {t(
                  'Practical Vedic remedies, auspicious planning tips, and direct personal support.',
                  'सरल वैदिक उपाय, शुभ कार्य योजना और सीधा व्यक्तिगत मार्गदर्शन।'
                )}
              </p>
              <button
                type="button"
                onClick={() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ink)] hover:text-[#f5821f] transition-colors cursor-pointer"
              >
                {t('View Services', 'सेवाएँ देखें')}
                <ArrowRight className="h-3.5 w-3.5 text-[#f5821f]" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 3. About Section */}
      <section className="mx-auto max-w-[1140px] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-12 text-center">
          <h2 className="m-0 font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[var(--ink)]">
            {t('About', 'परिचय —')}{' '}
            <span className="text-[#f5821f]">{t('Complete Varshphal', 'सम्पूर्ण वर्ष फल')}</span>
          </h2>
          <div className="mx-auto mt-3 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px w-10 bg-[var(--line)]" />
            <span className="h-2 w-2 rounded-sm bg-[#f5821f]" />
            <span className="h-px w-10 bg-[var(--line)]" />
          </div>
          <p className="mx-auto mt-4 max-w-[640px] text-[14.5px] leading-relaxed text-[var(--muted)]">
            {t(
              'Traditional Tajik Varshphal calculations paired with a clear, modern monthly transit breakdown built specifically for the year 2027.',
              'वर्ष 2027 के लिए पारंपरिक ताजिक वर्षफल गणना और सरल मासिक ग्रह गोचर विश्लेषण का एक विश्वसनीय व व्यवस्थित मंच।'
            )}
          </p>
        </div>

        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-lg aspect-[4/3]">
              <SafeMedia
                src={ABOUT_GANESHA_SRC}
                alt={t('Traditional sacred artwork of Lord Ganesha', 'भगवान श्री गणेश का मंगलमय चित्र')}
                className="h-full w-full object-cover"
                fallback={
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#081d2b] to-[#123145]">
                    <Sparkles className="h-12 w-12 text-[#f5821f]" />
                  </div>
                }
              />
            </div>
          </div>

          <div className="md:col-span-7">
            <h3 className="m-0 font-display text-[22px] sm:text-[26px] font-bold text-[var(--ink)]">
              {t('Clear Astrological Guidance for 2027', 'वर्ष 2027 के लिए स्पष्ट एवं सटीक मार्गदर्शन')}
            </h3>
            <p className="m-0 mt-4 text-[14.5px] leading-relaxed text-[var(--muted)]">
              {t(
                'Enter birth date, time, and any of 7,231+ Indian cities to compute your personalized 2027 Tajik Varshphal chart. Review all 12 months interactively—seeing which planet is transiting, what opportunities appear, which challenges need care, and which simple remedies help.',
                'अपनी जन्म तिथि, समय और भारत के 7,231+ शहरों में से कोई भी जन्म स्थान चुनकर वर्ष 2027 की व्यक्तिगत ताजिक वर्षफल रिपोर्ट प्राप्त करें। सभी 12 महीनों पर क्लिक करके जानें कि कौन-सा ग्रह गोचर में है, क्या अनुकूल रहेगा, किन बातों में सावधानी रखें और कौन-से सरल उपाय लाभकारी होंगे।'
              )}
            </p>
            <p className="m-0 mt-3 text-[14.5px] leading-relaxed text-[var(--muted)]">
              {t(
                'All reports are bilingual (Hindi & English), private to your registered account, and formatted cleanly for easy on-screen reading across desktop and mobile.',
                'सभी रिपोर्ट हिंदी एवं अंग्रेजी दोनों भाषाओं में उपलब्ध हैं, आपके खाते में सुरक्षित रहती हैं और मोबाइल व कंप्यूटर पर सहजता से पढ़ी जा सकती हैं।'
              )}
            </p>

            <div className="mt-6">
              <p className="m-0 mb-2 text-[12.5px] font-semibold text-[var(--ink)]">
                {t('Direct Consultation Helpline', 'सीधे परामर्श हेतु संपर्क करें')}
              </p>
              <a
                href={`tel:+91${CONTACT_PHONE}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#f5821f] px-6 py-2.5 font-mono-num text-[15px] font-bold text-white shadow-md transition-colors hover:bg-[#ff9436]"
              >
                <Phone className="h-4 w-4" />
                {CONTACT_PHONE_INTL}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Choose Your Zodiac Sign (Cosmic Dark Band) */}
      <section
        id="zodiac-section"
        className="relative w-full overflow-hidden bg-[#06141f] py-16 text-white sm:py-20"
      >
        <div className="absolute inset-0 opacity-35">
          <SafeMedia
            src={HERO_BG_SRC}
            alt=""
            className="h-full w-full object-cover"
            fallback={<div className="h-full w-full bg-[#06141f]" />}
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#06141f]/90 via-[#081f2e]/85 to-[#06141f]/95"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="m-0 font-display text-[26px] sm:text-[32px] font-bold tracking-tight text-white">
              {t('Choose Your Zodiac Sign', 'अपनी राशि चुनें')}
            </h2>
            <p className="mx-auto mt-2.5 max-w-[560px] text-[14px] text-[#b4c7d6]">
              {t(
                'Select your sign below for an instant 2027 transit outlook and practical remedy.',
                'अपनी राशि पर क्लिक करके वर्ष 2027 का त्वरित गोचर संकेत और सरल उपाय देखें।'
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12">
            {ZODIAC_2027.map((sign) => {
              const active = sign.id === selectedZodiac.id;
              return (
                <button
                  key={sign.id}
                  type="button"
                  onClick={() => setSelectedZodiacId(sign.id)}
                  className={`flex flex-col items-center justify-center rounded-lg border px-2 py-3.5 text-center transition-colors cursor-pointer ${
                    active
                      ? 'border-[#f5821f] bg-[#f5821f]/20 text-white'
                      : 'border-[#25455a] bg-[#0a2130]/75 text-[#d7e3ec] hover:border-[#f5821f]/70 hover:bg-[#0e2a3d]'
                  }`}
                >
                  <span
                    className={`font-sans text-[24px] leading-none ${
                      active ? 'text-[#ff9c42]' : 'text-[#e8f0f6]'
                    }`}
                    aria-hidden="true"
                  >
                    {sign.symbol}
                  </span>
                  <span className="mt-2 text-[12px] font-bold leading-tight">
                    {lang === 'hi' ? sign.hi : sign.en}
                  </span>
                  <span className="mt-1 text-[10.5px] leading-tight text-[#9cb2c2]">
                    {lang === 'hi' ? sign.datesHi : sign.datesEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Instant 2027 Insight Panel */}
          <div className="mt-8 rounded-2xl border border-[#24465d] bg-[#091e2c]/90 p-6 backdrop-blur-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1c394c] pb-4">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f5821f] text-[24px] text-white shadow-md">
                  {selectedZodiac.symbol}
                </span>
                <div>
                  <h3 className="m-0 font-display text-[20px] font-bold text-white">
                    {lang === 'hi'
                      ? `${selectedZodiac.hi} राशि — वर्षफल संकेत 2027`
                      : `${selectedZodiac.en} — 2027 Outlook`}
                  </h3>
                  <p className="m-0 mt-0.5 text-[12.5px] text-[#9cb2c2]">
                    {lang === 'hi' ? selectedZodiac.datesHi : selectedZodiac.datesEn}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onScrollToForm}
                className="inline-flex items-center gap-2 rounded-full bg-[#f5821f] px-5 py-2 text-[13px] font-bold text-white transition-colors hover:bg-[#ff9436] cursor-pointer whitespace-nowrap"
              >
                {t('Full Personalized 2027 Report', 'विस्तृत वर्षफल 2027 देखें')}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="m-0 text-[12px] font-semibold text-[#ff9c42]">
                  {t('Main Theme', 'मुख्य प्रभाव')}
                </p>
                <p className="m-0 mt-1.5 text-[13.5px] leading-relaxed text-[#dbe6ee]">
                  {lang === 'hi' ? selectedZodiac.themeHi : selectedZodiac.themeEn}
                </p>
              </div>
              <div>
                <p className="m-0 text-[12px] font-semibold text-[#ff9c42]">
                  {t('Favorable Focus', 'अनुकूल क्षेत्र')}
                </p>
                <p className="m-0 mt-1.5 text-[13.5px] leading-relaxed text-[#dbe6ee]">
                  {lang === 'hi' ? selectedZodiac.focusHi : selectedZodiac.focusEn}
                </p>
              </div>
              <div>
                <p className="m-0 text-[12px] font-semibold text-[#ff9c42]">
                  {t('Watch Out', 'सावधानी')}
                </p>
                <p className="m-0 mt-1.5 text-[13.5px] leading-relaxed text-[#dbe6ee]">
                  {lang === 'hi' ? selectedZodiac.cautionHi : selectedZodiac.cautionEn}
                </p>
              </div>
              <div>
                <p className="m-0 text-[12px] font-semibold text-[#ff9c42]">
                  {t('Simple Remedy', 'सरल उपाय')}
                </p>
                <p className="m-0 mt-1.5 text-[13.5px] leading-relaxed text-[#dbe6ee]">
                  {lang === 'hi' ? selectedZodiac.remedyHi : selectedZodiac.remedyEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Our Services Grid with Interactive Filter Tabs */}
      <section id="services-section" className="mx-auto max-w-[1140px] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="m-0 font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[var(--ink)]">
            {t('Our Services', 'हमारी प्रमुख सेवाएँ')}
          </h2>
          <div className="mx-auto mt-3 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px w-10 bg-[var(--line)]" />
            <span className="h-2 w-2 rounded-sm bg-[#f5821f]" />
            <span className="h-px w-10 bg-[var(--line)]" />
          </div>
          <p className="mx-auto mt-4 max-w-[600px] text-[14.5px] text-[var(--muted)]">
            {t(
              'Explore instant online 2027 astrology reports and direct consultation options.',
              'ऑनलाइन वर्षफल 2027 रिपोर्ट और व्यक्तिगत ज्योतिष परामर्श सेवाओं का लाभ उठाएँ।'
            )}
          </p>

          {/* Interactive Filter Controls */}
          <div className="mt-7 inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surface-solid)] p-1 shadow-sm">
            {(['all', 'free', 'paid'] as ServiceFilter[]).map((key) => {
              const active = serviceFilter === key;
              const label =
                key === 'all'
                  ? t('All', 'सभी')
                  : key === 'free'
                  ? t('Included', 'ऑनलाइन')
                  : t('Consultation', 'परामर्श');
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setServiceFilter(key)}
                  className={`rounded-full px-6 py-2 text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#f5821f] text-white shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleServices.map((svc) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => handleServiceClick(svc.action)}
                className="group flex flex-col items-center rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] p-6 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#f5821f]/60 hover:shadow-lg cursor-pointer"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[#f5821f] transition-colors group-hover:bg-[#f5821f] group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="m-0 mt-4 font-display text-[15.5px] font-bold text-[var(--ink)]">
                  {lang === 'hi' ? svc.hi : svc.en}
                </h3>
                <p className="m-0 mt-2 text-[13px] leading-relaxed text-[var(--muted)]">
                  {lang === 'hi' ? svc.descHi : svc.descEn}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#f5821f]">
                  {svc.action === 'contact'
                    ? t('Contact Now', 'संपर्क करें')
                    : t('Open Now', 'देखें')}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Full-Width Cosmic Mid-Banner */}
      <section className="relative w-full overflow-hidden bg-[#06141f] py-16 text-center text-white sm:py-20">
        <div className="absolute inset-0 opacity-45">
          <SafeMedia
            src={CARD_TRANSIT_SRC}
            alt=""
            className="h-full w-full object-cover"
            fallback={<div className="h-full w-full bg-[#06141f]" />}
          />
        </div>
        <div className="absolute inset-0 bg-[#05121b]/82" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[760px] px-4 sm:px-6">
          <h2 className="m-0 font-display text-[26px] sm:text-[34px] font-bold leading-tight text-white [text-wrap:balance]">
            {t(
              'Use 2027 Planetary Transits to Plan Every Month with Clarity',
              '2027 के ग्रह गोचर से अपने हर महीने को सही दिशा दें'
            )}
          </h2>
          <p className="mx-auto mt-3 max-w-[560px] text-[14.5px] leading-relaxed text-[#c6d6e2]">
            {t(
              'Generate your personalized Tajik Varshphal 2027 report with accurate Indian city coordinates and monthly guidance.',
              'सटीक जन्म समय और स्थान के आधार पर अपनी व्यक्तिगत ताजिक वर्षफल 2027 रिपोर्ट कुछ ही सेकंड में देखें।'
            )}
          </p>
          <button
            type="button"
            onClick={onScrollToForm}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#f5821f] px-8 py-3 text-[14px] font-bold text-white shadow-lg transition-colors hover:bg-[#ff9436] cursor-pointer"
          >
            {isAuthenticated
              ? t('Generate My 2027 Report', 'अपनी 2027 रिपोर्ट बनाएँ')
              : t('Login to Open Report', 'रिपोर्ट देखने के लिए लॉग इन करें')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 7. Protected Varshphal Form / Login Gate Anchor */}
      <section id="varshphal-form" className="mx-auto max-w-[1140px] px-4 py-16 sm:px-6 sm:py-20">
        {formSlot}
      </section>
    </div>
  );
}
