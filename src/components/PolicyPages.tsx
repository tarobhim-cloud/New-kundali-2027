import { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Phone,
  Mail,
  Clock,
  Copy,
  Check,
} from 'lucide-react';
import { type Lang } from '../lib/astroData';

export type PolicyPageId = 'privacy' | 'terms' | 'disclaimer' | 'contact';

export const CONTACT_PHONE = '9839011533';
export const CONTACT_PHONE_INTL = '+91 9839011533';
export const CONTACT_EMAIL = 'tarobhim@gmail.com';

interface PolicyPagesProps {
  page: PolicyPageId;
  lang: Lang;
  onSelectPage: (page: PolicyPageId) => void;
  onBack: () => void;
}

const NAV_ITEMS: Array<{ id: PolicyPageId; en: string; hi: string }> = [
  { id: 'privacy', en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
  { id: 'terms', en: 'Terms & Conditions', hi: 'नियम एवं शर्तें' },
  { id: 'disclaimer', en: 'Astrology Disclaimer', hi: 'ज्योतिष डिस्क्लेमर' },
  { id: 'contact', en: 'Contact Us', hi: 'संपर्क करें' },
];

export function PolicyPages({ page, lang, onSelectPage, onBack }: PolicyPagesProps) {
  const [copied, setCopied] = useState<'phone' | 'email' | null>(null);
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  const handleCopy = async (kind: 'phone' | 'email', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      setTimeout(() => setCopied((cur) => (cur === kind ? null : cur)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const sectionTitle =
    page === 'privacy'
      ? t('Privacy Policy', 'गोपनीयता नीति')
      : page === 'terms'
      ? t('Terms & Conditions', 'नियम एवं शर्तें')
      : page === 'disclaimer'
      ? t('Astrology Disclaimer', 'ज्योतिष डिस्क्लेमर')
      : t('Contact Us', 'संपर्क करें');

  const Icon =
    page === 'privacy'
      ? ShieldCheck
      : page === 'terms'
      ? FileText
      : page === 'disclaimer'
      ? AlertTriangle
      : Phone;

  return (
    <div className="subtle-rise mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('Back', 'वापस जाएँ')}
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = item.id === page;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPage(item.id)}
                className={`rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--gold)] bg-[var(--brand)] text-white'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--gold)] hover:text-[var(--ink)]'
                }`}
              >
                {lang === 'hi' ? item.hi : item.en}
              </button>
            );
          })}
        </div>
      </div>

      <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-9 shadow-2xl backdrop-blur-md space-y-6">
        <div className="flex items-start gap-3.5 border-b border-[var(--line)] pb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--gold)]/40 bg-[var(--gold-soft)]">
            <Icon className="h-5 w-5 text-[var(--gold-ink)]" />
          </div>
          <div>
            <h1 className="m-0 font-display text-[26px] sm:text-[30px] font-bold tracking-tight text-[var(--ink)]">
              {sectionTitle}
            </h1>
            <p className="m-0 mt-1 text-[12.5px] text-[var(--muted)]">
              {t('Last updated: January 2027 · Complete Varshphal', 'अंतिम अद्यतन: जनवरी 2027 · सम्पूर्ण वर्ष फल')}
            </p>
          </div>
        </div>

        {page === 'privacy' && (
          <div className="space-y-5 text-[14px] leading-relaxed text-[var(--ink)]/90">
            <p className="m-0">
              {t(
                'We respect your privacy and are committed to protecting the personal and birth details you share while using Complete Varshphal (2027).',
                'हम आपकी गोपनीयता का पूरा सम्मान करते हैं। सम्पूर्ण वर्ष फल (2027) सेवा का उपयोग करते समय आपके द्वारा दी गई व्यक्तिगत और जन्म संबंधी जानकारी की सुरक्षा हमारी प्राथमिकता है।'
              )}
            </p>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('1. Information We Collect', '1. हम कौन-सी जानकारी एकत्र करते हैं')}
              </h2>
              <ul className="m-0 space-y-1 pl-5 text-[var(--muted)]">
                <li>{t('Account information: Full name, mobile number, and email address during registration.', 'खाता जानकारी: साइन अप के दौरान पूरा नाम, मोबाइल नंबर और ईमेल पता।')}</li>
                <li>{t('Birth & astrology details: Name, gender, date of birth, time of birth, and birth city entered to generate Varshphal reports.', 'जन्म विवरण: वर्ष फल रिपोर्ट तैयार करने के लिए दर्ज नाम, लिंग, जन्म तिथि, जन्म समय और जन्म स्थान।')}</li>
                <li>{t('Basic display preferences: Language (Hindi/English), theme (Dark/Light), and chart style stored locally in your browser.', 'बुनियादी प्राथमिकताएँ: भाषा (हिंदी/अंग्रेज़ी), थीम (डार्क/लाइट) और कुंडली शैली आपके ब्राउज़र में सहेजी जाती है।')}</li>
              </ul>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('2. How We Use Your Information', '2. जानकारी का उपयोग')}
              </h2>
              <ul className="m-0 space-y-1 pl-5 text-[var(--muted)]">
                <li>{t('To authenticate your account and provide secure access to the Varshphal form and saved records.', 'आपके खाते को सत्यापित करने और फॉर्म व सहेजे गए रिकॉर्ड तक सुरक्षित पहुँच देने के लिए।')}</li>
                <li>{t('To calculate accurate sidereal Varshphal, monthly transits, dasha periods, and remedies.', 'सटीक वर्ष फल, मासिक गोचर, दशा और उपाय की गणना करने के लिए।')}</li>
                <li>{t('To respond to customer support, account, or data-deletion requests.', 'ग्राहक सहायता, खाते से जुड़े सवालों या डेटा हटाने के अनुरोधों का समाधान करने के लिए।')}</li>
              </ul>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('3. Data Protection & Sharing', '3. डेटा सुरक्षा और साझाकरण')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'We do not sell, rent, or trade your personal or client birth details to third parties. Access to saved records is strictly limited to your authenticated account through row-level access controls and encrypted HTTPS connections.',
                  'हम आपकी या आपके क्लाइंट की व्यक्तिगत और जन्म जानकारी किसी तीसरे पक्ष को बेचते, किराए पर देते या साझा नहीं करते। आपके सहेजे गए रिकॉर्ड सुरक्षित HTTPS कनेक्शन और यूज़र-आधारित सुरक्षा नियमों के तहत केवल आपके अपने खाते को ही दिखाई देते हैं।'
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('4. Your Rights & Data Deletion', '4. आपके अधिकार एवं डेटा हटाना')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  `You may delete any saved client record from your account at any time. To request correction or permanent deletion of your account and profile data, contact us at ${CONTACT_EMAIL} or call ${CONTACT_PHONE_INTL}.`,
                  `आप किसी भी सहेजे गए क्लाइंट रिकॉर्ड को अपने खाते से कभी भी हटा सकते हैं। अपने खाते या व्यक्तिगत डेटा में सुधार अथवा उसे स्थायी रूप से हटाने के लिए ${CONTACT_EMAIL} पर ईमेल करें या ${CONTACT_PHONE_INTL} पर संपर्क करें।`
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('5. Policy Updates', '5. नीति में बदलाव')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'We may update this Privacy Policy periodically as our services evolve. Any updates will be reflected on this page with the revised date.',
                  'सेवाओं में सुधार के अनुसार हम इस गोपनीयता नीति को समय-समय पर अपडेट कर सकते हैं। सभी बदलाव इस पृष्ठ पर नई तारीख के साथ प्रकाशित किए जाएँगे।'
                )}
              </p>
            </section>
          </div>
        )}

        {page === 'terms' && (
          <div className="space-y-5 text-[14px] leading-relaxed text-[var(--ink)]/90">
            <p className="m-0">
              {t(
                'By accessing or using Complete Varshphal (2027), you agree to follow these Terms & Conditions. If you do not agree with any part of these terms, please refrain from using the service.',
                'सम्पूर्ण वर्ष फल (2027) वेबसाइट का उपयोग करके आप इन नियमों एवं शर्तों से सहमत होते हैं। यदि आप किसी भी शर्त से सहमत नहीं हैं, तो कृपया सेवा का उपयोग न करें।'
              )}
            </p>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('1. Account Registration & Security', '1. खाता पंजीकरण एवं सुरक्षा')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'You agree to provide accurate registration information (name, mobile number, and email) and to keep your login password confidential. You are responsible for all activity carried out under your account.',
                  'आप पंजीकरण के समय सही नाम, मोबाइल नंबर और ईमेल दर्ज करने तथा अपना पासवर्ड गोपनीय रखने के लिए सहमत हैं। आपके खाते से की जाने वाली सभी गतिविधियों की ज़िम्मेदारी आपकी होगी।'
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('2. View-Only Report Usage', '2. केवल देखने हेतु रिपोर्ट उपयोग')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'Generated Varshphal reports are strictly for on-screen viewing. Printing, downloading, scraping, automated copying, or unauthorized commercial redistribution of reports, content, or calculations is prohibited without prior written permission.',
                  'जनरेट की गई वर्ष फल रिपोर्ट केवल स्क्रीन पर देखने के लिए है। बिना पूर्व लिखित अनुमति के रिपोर्ट का प्रिंट, डाउनलोड, कॉपी, डेटा स्क्रैपिंग या व्यावसायिक पुनर्वितरण प्रतिबंधित है।'
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('3. Accuracy of Birth Details', '3. जन्म विवरण की शुद्धता')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'Astrological calculations depend directly on the birth date, birth time, and place of birth entered by the user. We are not liable for variations arising from incorrect or approximate inputs.',
                  'ज्योतिषीय गणनाएँ सीधे आपके द्वारा दर्ज की गई जन्म तिथि, जन्म समय और जन्म स्थान पर निर्भर करती हैं। गलत या अनुमानित विवरण के कारण आने वाले किसी भी अंतर के लिए हम उत्तरदायी नहीं होंगे।'
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('4. Acceptable Use & Intellectual Property', '4. स्वीकार्य उपयोग एवं बौद्धिक सम्पदा')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'All text, calculations, interface designs, and visual elements on this website are protected intellectual property. You agree not to misuse the platform, attempt unauthorized access, or disrupt service availability.',
                  'इस वेबसाइट की सभी सामग्री, गणनाएँ, डिज़ाइन और दृश्य तत्व सुरक्षित बौद्धिक सम्पदा हैं। आप प्लेटफ़ॉर्म के दुरुपयोग, अनधिकृत पहुँच या सेवा बाधित करने का कोई प्रयास न करने के लिए सहमत हैं।'
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('5. Limitation of Liability & Governing Law', '5. दायित्व की सीमा एवं लागू क़ानून')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  `The service is provided on an "as is" basis for informational guidance. We are not responsible for any direct or indirect loss arising from decisions taken based on reports. These terms are governed by the laws of India. Questions may be sent to ${CONTACT_EMAIL}.`,
                  `यह सेवा सूचनात्मक मार्गदर्शन हेतु "जैसी है" आधार पर प्रदान की जाती है। रिपोर्ट के आधार पर लिए गए किसी भी व्यक्तिगत या आर्थिक निर्णय से होने वाले प्रत्यक्ष या अप्रत्यक्ष नुकसान के लिए हम ज़िम्मेदार नहीं होंगे। ये नियम भारत के क़ानूनों के अधीन हैं। किसी भी प्रश्न हेतु ${CONTACT_EMAIL} पर संपर्क करें।`
                )}
              </p>
            </section>
          </div>
        )}

        {page === 'disclaimer' && (
          <div className="space-y-5 text-[14px] leading-relaxed text-[var(--ink)]/90">
            <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn)]/10 p-4 text-[13.5px] font-medium text-[var(--ink)]">
              {t(
                'Important: All Varshphal readings, transits, dasha predictions, event timings, and traditional remedies provided on this website are strictly for informational, cultural, and spiritual guidance purposes only.',
                'महत्वपूर्ण सूचना: इस वेबसाइट पर दिखाए जाने वाले सभी वर्ष फल, गोचर, दशा फलादेश, शुभ-अशुभ समय और पारम्परिक उपाय केवल सूचनात्मक, सांस्कृतिक एवं आध्यात्मिक मार्गदर्शन के लिए हैं।'
              )}
            </div>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('1. Not Professional Advice', '1. पेशेवर सलाह का विकल्प नहीं')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'Astrological guidance must never be treated as a substitute for qualified medical diagnosis or treatment, legal counsel, financial/investment advice, mental health care, or emergency services. Always consult licensed professionals for critical life decisions.',
                  'ज्योतिषीय मार्गदर्शन को कभी भी चिकित्सकीय (मेडिकल) इलाज, क़ानूनी सलाह, वित्तीय या निवेश सलाह, मानसिक स्वास्थ्य सेवा अथवा आपातकालीन सहायता का विकल्प न मानें। किसी भी महत्वपूर्ण निर्णय से पहले योग्य विशेषज्ञ से परामर्श अवश्य लें।'
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('2. No Guaranteed Outcomes', '2. किसी परिणाम की गारंटी नहीं')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'Vedic and Tajik Varshphal interpretations reflect traditional planetary principles. Because individual effort, free will, and real-world circumstances always play a decisive role, no specific outcome or prediction is guaranteed.',
                  'वैदिक और ताजिक वर्ष फल पारम्परिक ग्रह सिद्धांतों पर आधारित होते हैं। प्रत्येक व्यक्ति के कर्म, विवेक और परिस्थितियाँ महत्वपूर्ण भूमिका निभाती हैं, इसलिए किसी विशेष परिणाम या भविष्यवाणी की गारंटी नहीं दी जाती।'
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('3. Traditional Remedies & Mantras', '3. पारम्परिक उपाय एवं मन्त्र')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'Suggested charity, prayers, and mantra recitations are voluntary cultural practices meant for positivity and discipline. Please wear any gemstone or undertake major rituals only after personal consultation with a trusted scholar or astrologer.',
                  'बताए गए दान, पूजा और मन्त्र जाप सकारात्मकता और अनुशासन के लिए स्वैच्छिक पारम्परिक अभ्यास हैं। कोई भी रत्न धारण करने या बड़ा अनुष्ठान करने से पूर्व योग्य विद्वान या ज्योतिषी से व्यक्तिगत परामर्श अवश्य लें।'
                )}
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                {t('4. Personal Discretion', '4. स्वयं का विवेक')}
              </h2>
              <p className="m-0 text-[var(--muted)]">
                {t(
                  'Any action taken based on the content of this website is strictly at your own discretion and responsibility. Please avoid superstition and use astrological insights calmly and constructively.',
                  'इस वेबसाइट की सामग्री के आधार पर लिया गया कोई भी कदम पूरी तरह आपके अपने विवेक और उत्तरदायित्व पर निर्भर होगा। कृपया अंधविश्वास से बचें और ज्योतिषीय जानकारी का सकारात्मक व संतुलित उपयोग करें।'
                )}
              </p>
            </section>
          </div>
        )}

        {page === 'contact' && (
          <div className="space-y-6 text-[14px] leading-relaxed text-[var(--ink)]/90">
            <p className="m-0 text-[var(--muted)]">
              {t(
                'Have a question about your 2027 Varshphal report, login account, consultation, or data privacy? Reach out to us directly using the details below.',
                '2027 वर्ष फल रिपोर्ट, लॉग इन खाते, ज्योतिष परामर्श या डेटा गोपनीयता से जुड़े किसी भी प्रश्न के लिए नीचे दिए गए माध्यमों से सीधे संपर्क करें।'
              )}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--gold)]/35 bg-[var(--panel)] p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[var(--gold-ink)]">
                  <Phone className="h-5 w-5" />
                  <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                    {t('Mobile / Call', 'मोबाइल / कॉल')}
                  </h2>
                </div>
                <a
                  href={`tel:+91${CONTACT_PHONE}`}
                  className="block font-mono-num text-[20px] font-bold text-[var(--ink)] hover:text-[var(--gold-ink)] transition-colors"
                >
                  {CONTACT_PHONE_INTL}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', CONTACT_PHONE)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--bg)]/60 px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition-colors cursor-pointer"
                >
                  {copied === 'phone' ? <Check className="h-3.5 w-3.5 text-[var(--good)]" /> : <Copy className="h-3.5 w-3.5 text-[var(--muted)]" />}
                  {copied === 'phone' ? t('Copied', 'कॉपी हो गया') : t('Copy Number', 'नंबर कॉपी करें')}
                </button>
              </div>

              <div className="rounded-xl border border-[var(--gold)]/35 bg-[var(--panel)] p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[var(--gold-ink)]">
                  <Mail className="h-5 w-5" />
                  <h2 className="m-0 font-display text-[17px] font-bold text-[var(--ink)]">
                    {t('Email Support', 'ईमेल सहायता')}
                  </h2>
                </div>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="block break-all text-[17px] font-bold text-[var(--ink)] hover:text-[var(--gold-ink)] transition-colors"
                >
                  {CONTACT_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('email', CONTACT_EMAIL)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--bg)]/60 px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition-colors cursor-pointer"
                >
                  {copied === 'email' ? <Check className="h-3.5 w-3.5 text-[var(--good)]" /> : <Copy className="h-3.5 w-3.5 text-[var(--muted)]" />}
                  {copied === 'email' ? t('Copied', 'कॉपी हो गया') : t('Copy Email', 'ईमेल कॉपी करें')}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 p-4 text-[13px] text-[var(--muted)]">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold)]" />
              <div>
                <strong className="text-[var(--ink)]">
                  {t('Support Hours: ', 'सहायता समय: ')}
                </strong>
                {t(
                  'Monday to Saturday, 10:00 AM – 7:00 PM IST. We aim to respond to all emails within 24–48 hours.',
                  'सोमवार से शनिवार, सुबह 10:00 बजे से शाम 7:00 बजे (IST) तक। सभी ईमेल का उत्तर 24–48 घंटों में देने का प्रयास किया जाता है।'
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 text-[13px] leading-relaxed text-[var(--muted)]">
              <strong className="text-[var(--ink)]">
                {t('When contacting us for account or report help:', 'सहायता के लिए संपर्क करते समय:')}
              </strong>{' '}
              {t(
                'Please share your registered email address and a brief summary of your question. Never share your account password.',
                'कृपया अपना पंजीकृत ईमेल पता और अपने प्रश्न का संक्षिप्त विवरण बताएँ। सुरक्षा के लिए अपना पासवर्ड कभी किसी के साथ साझा न करें।'
              )}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
