export interface City {
  name: string;
  hi: string;
  state: string;
  country: string;
  lat: number;
  lon: number;
  tzOffset: number; // hours east of UTC
}

export interface CountryOption {
  code: string;
  en: string;
  hi: string;
  tzOffset: number;
}

export const COUNTRIES: CountryOption[] = [
  { code: 'IN', en: 'India', hi: 'भारत (India)', tzOffset: 5.5 },
  { code: 'NP', en: 'Nepal', hi: 'नेपाल (Nepal)', tzOffset: 5.75 },
  { code: 'BD', en: 'Bangladesh', hi: 'बांग्लादेश (Bangladesh)', tzOffset: 6 },
  { code: 'LK', en: 'Sri Lanka', hi: 'श्रीलंका (Sri Lanka)', tzOffset: 5.5 },
  { code: 'PK', en: 'Pakistan', hi: 'पाकिस्तान (Pakistan)', tzOffset: 5 },
  { code: 'AE', en: 'UAE', hi: 'यूएई (UAE)', tzOffset: 4 },
  { code: 'GB', en: 'United Kingdom', hi: 'यूनाइटेड किंगडम (UK)', tzOffset: 0 },
  { code: 'US', en: 'United States', hi: 'अमेरिका (USA)', tzOffset: -5 },
  { code: 'CA', en: 'Canada', hi: 'कनाडा (Canada)', tzOffset: -5 },
  { code: 'AU', en: 'Australia', hi: 'ऑस्ट्रेलिया (Australia)', tzOffset: 10 },
  { code: 'SG', en: 'Singapore', hi: 'सिंगापुर (Singapore)', tzOffset: 8 },
  { code: 'DE', en: 'Germany', hi: 'जर्मनी (Germany)', tzOffset: 1 },
  { code: 'NZ', en: 'New Zealand', hi: 'न्यूज़ीलैंड (NZ)', tzOffset: 12 },
  { code: 'MY', en: 'Malaysia', hi: 'मलेशिया (Malaysia)', tzOffset: 8 },
  { code: 'SA', en: 'Saudi Arabia', hi: 'सऊदी अरब (Saudi)', tzOffset: 3 },
  { code: 'ALL', en: 'All Countries', hi: 'सभी देश (Worldwide)', tzOffset: 5.5 },
];

// Comprehensive Indian cities & district headquarters + major global cities (instant offline search)
export const CITIES: City[] = [
  // Uttar Pradesh (All 75 Districts + Key Towns)
  { name: 'Lucknow', hi: 'लखनऊ', state: 'Uttar Pradesh', country: 'India', lat: 26.8467, lon: 80.9462, tzOffset: 5.5 },
  { name: 'Kanpur', hi: 'कानपुर', state: 'Uttar Pradesh', country: 'India', lat: 26.4499, lon: 80.3319, tzOffset: 5.5 },
  { name: 'Kanpur Nagar', hi: 'कानपुर नगर', state: 'Uttar Pradesh', country: 'India', lat: 26.4499, lon: 80.3319, tzOffset: 5.5 },
  { name: 'Kanpur Dehat', hi: 'कानपुर देहात', state: 'Uttar Pradesh', country: 'India', lat: 26.4050, lon: 79.9510, tzOffset: 5.5 },
  { name: 'Varanasi', hi: 'वाराणसी', state: 'Uttar Pradesh', country: 'India', lat: 25.3176, lon: 82.9739, tzOffset: 5.5 },
  { name: 'Ayodhya', hi: 'अयोध्या', state: 'Uttar Pradesh', country: 'India', lat: 26.7922, lon: 82.1998, tzOffset: 5.5 },
  { name: 'Faizabad', hi: 'फ़ैज़ाबाद', state: 'Uttar Pradesh', country: 'India', lat: 26.7732, lon: 82.1442, tzOffset: 5.5 },
  { name: 'Prayagraj', hi: 'प्रयागराज', state: 'Uttar Pradesh', country: 'India', lat: 25.4358, lon: 81.8463, tzOffset: 5.5 },
  { name: 'Allahabad', hi: 'इलाहाबाद', state: 'Uttar Pradesh', country: 'India', lat: 25.4358, lon: 81.8463, tzOffset: 5.5 },
  { name: 'Agra', hi: 'आगरा', state: 'Uttar Pradesh', country: 'India', lat: 27.1767, lon: 78.0081, tzOffset: 5.5 },
  { name: 'Noida', hi: 'नोएडा', state: 'Uttar Pradesh', country: 'India', lat: 28.5355, lon: 77.3910, tzOffset: 5.5 },
  { name: 'Greater Noida', hi: 'ग्रेटर नोएडा', state: 'Uttar Pradesh', country: 'India', lat: 28.4744, lon: 77.5040, tzOffset: 5.5 },
  { name: 'Gautam Buddha Nagar', hi: 'गौतम बुद्ध नगर', state: 'Uttar Pradesh', country: 'India', lat: 28.5355, lon: 77.3910, tzOffset: 5.5 },
  { name: 'Ghaziabad', hi: 'ग़ाज़ियाबाद', state: 'Uttar Pradesh', country: 'India', lat: 28.6692, lon: 77.4538, tzOffset: 5.5 },
  { name: 'Meerut', hi: 'मेरठ', state: 'Uttar Pradesh', country: 'India', lat: 28.9845, lon: 77.7064, tzOffset: 5.5 },
  { name: 'Mathura', hi: 'मथुरा', state: 'Uttar Pradesh', country: 'India', lat: 27.4924, lon: 77.6737, tzOffset: 5.5 },
  { name: 'Aligarh', hi: 'अलीगढ़', state: 'Uttar Pradesh', country: 'India', lat: 27.8974, lon: 78.0880, tzOffset: 5.5 },
  { name: 'Bareilly', hi: 'बरेली', state: 'Uttar Pradesh', country: 'India', lat: 28.3670, lon: 79.4304, tzOffset: 5.5 },
  { name: 'Moradabad', hi: 'मुरादाबाद', state: 'Uttar Pradesh', country: 'India', lat: 28.8386, lon: 78.7733, tzOffset: 5.5 },
  { name: 'Saharanpur', hi: 'सहारनपुर', state: 'Uttar Pradesh', country: 'India', lat: 29.9680, lon: 77.5552, tzOffset: 5.5 },
  { name: 'Gorakhpur', hi: 'गोरखपुर', state: 'Uttar Pradesh', country: 'India', lat: 26.7606, lon: 83.3732, tzOffset: 5.5 },
  { name: 'Jhansi', hi: 'झाँसी', state: 'Uttar Pradesh', country: 'India', lat: 25.4484, lon: 78.5685, tzOffset: 5.5 },
  { name: 'Firozabad', hi: 'फिरोजाबाद', state: 'Uttar Pradesh', country: 'India', lat: 27.1591, lon: 78.3957, tzOffset: 5.5 },
  { name: 'Muzaffarnagar', hi: 'मुज़फ़्फ़रनगर', state: 'Uttar Pradesh', country: 'India', lat: 29.4727, lon: 77.7085, tzOffset: 5.5 },
  { name: 'Shahjahanpur', hi: 'शाहजहाँपुर', state: 'Uttar Pradesh', country: 'India', lat: 27.8794, lon: 79.9120, tzOffset: 5.5 },
  { name: 'Rampur', hi: 'रामपुर', state: 'Uttar Pradesh', country: 'India', lat: 28.8056, lon: 79.0261, tzOffset: 5.5 },
  { name: 'Unnao', hi: 'उन्नाव', state: 'Uttar Pradesh', country: 'India', lat: 26.5393, lon: 80.4878, tzOffset: 5.5 },
  { name: 'Raebareli', hi: 'रायबरेली', state: 'Uttar Pradesh', country: 'India', lat: 26.2345, lon: 81.2409, tzOffset: 5.5 },
  { name: 'Sultanpur', hi: 'सुल्तानपुर', state: 'Uttar Pradesh', country: 'India', lat: 26.2648, lon: 82.0727, tzOffset: 5.5 },
  { name: 'Amethi', hi: 'अमेठी', state: 'Uttar Pradesh', country: 'India', lat: 26.1542, lon: 81.8142, tzOffset: 5.5 },
  { name: 'Sitapur', hi: 'सीतापुर', state: 'Uttar Pradesh', country: 'India', lat: 27.5619, lon: 80.6827, tzOffset: 5.5 },
  { name: 'Hardoi', hi: 'हरदोई', state: 'Uttar Pradesh', country: 'India', lat: 27.3944, lon: 80.1288, tzOffset: 5.5 },
  { name: 'Lakhimpur Kheri', hi: 'लखीमपुर खीरी', state: 'Uttar Pradesh', country: 'India', lat: 27.9462, lon: 80.7787, tzOffset: 5.5 },
  { name: 'Lakhimpur', hi: 'लखीमपुर', state: 'Uttar Pradesh', country: 'India', lat: 27.9482, lon: 80.7793, tzOffset: 5.5 },
  { name: 'Kheri', hi: 'खीरी', state: 'Uttar Pradesh', country: 'India', lat: 27.9035, lon: 80.7975, tzOffset: 5.5 },
  { name: 'Gola Gokarannath', hi: 'गोला गोकर्णनाथ', state: 'Uttar Pradesh', country: 'India', lat: 28.0819, lon: 80.4694, tzOffset: 5.5 },
  { name: 'Palia Kalan', hi: 'पलिया कलां', state: 'Uttar Pradesh', country: 'India', lat: 28.4317, lon: 80.5800, tzOffset: 5.5 },
  { name: 'Mohammadi', hi: 'मोहम्मदी', state: 'Uttar Pradesh', country: 'India', lat: 27.9532, lon: 80.2229, tzOffset: 5.5 },
  { name: 'Nighasan', hi: 'निघासन', state: 'Uttar Pradesh', country: 'India', lat: 28.2349, lon: 80.8698, tzOffset: 5.5 },
  { name: 'Dhaurahra', hi: 'धौरहरा', state: 'Uttar Pradesh', country: 'India', lat: 28.0067, lon: 81.1066, tzOffset: 5.5 },
  { name: 'Barabanki', hi: 'बाराबंकी', state: 'Uttar Pradesh', country: 'India', lat: 26.9269, lon: 81.1834, tzOffset: 5.5 },
  { name: 'Gonda', hi: 'गोंडा', state: 'Uttar Pradesh', country: 'India', lat: 27.1339, lon: 81.9619, tzOffset: 5.5 },
  { name: 'Bahraich', hi: 'बहराइच', state: 'Uttar Pradesh', country: 'India', lat: 27.5705, lon: 81.5977, tzOffset: 5.5 },
  { name: 'Shravasti', hi: 'श्रावस्ती', state: 'Uttar Pradesh', country: 'India', lat: 27.5030, lon: 81.9165, tzOffset: 5.5 },
  { name: 'Bhinga', hi: 'भिनगा', state: 'Uttar Pradesh', country: 'India', lat: 27.7039, lon: 81.9389, tzOffset: 5.5 },
  { name: 'Balrampur', hi: 'बलरामपुर', state: 'Uttar Pradesh', country: 'India', lat: 27.4293, lon: 82.1806, tzOffset: 5.5 },
  { name: 'Siddharthnagar', hi: 'सिद्धार्थनगर', state: 'Uttar Pradesh', country: 'India', lat: 27.2740, lon: 83.0956, tzOffset: 5.5 },
  { name: 'Naugarh', hi: 'नौगढ़', state: 'Uttar Pradesh', country: 'India', lat: 27.2740, lon: 83.0956, tzOffset: 5.5 },
  { name: 'Basti', hi: 'बस्ती', state: 'Uttar Pradesh', country: 'India', lat: 26.8140, lon: 82.7630, tzOffset: 5.5 },
  { name: 'Sant Kabir Nagar', hi: 'संत कबीर नगर', state: 'Uttar Pradesh', country: 'India', lat: 26.7745, lon: 83.0736, tzOffset: 5.5 },
  { name: 'Khalilabad', hi: 'खलीलाबाद', state: 'Uttar Pradesh', country: 'India', lat: 26.7720, lon: 83.0739, tzOffset: 5.5 },
  { name: 'Maharajganj', hi: 'महाराजगंज', state: 'Uttar Pradesh', country: 'India', lat: 27.1436, lon: 83.5623, tzOffset: 5.5 },
  { name: 'Deoria', hi: 'देवरिया', state: 'Uttar Pradesh', country: 'India', lat: 26.5024, lon: 83.7791, tzOffset: 5.5 },
  { name: 'Kushinagar', hi: 'कुशीनगर', state: 'Uttar Pradesh', country: 'India', lat: 26.7405, lon: 83.8886, tzOffset: 5.5 },
  { name: 'Padrauna', hi: 'पडरौना', state: 'Uttar Pradesh', country: 'India', lat: 26.9006, lon: 83.9866, tzOffset: 5.5 },
  { name: 'Ambedkar Nagar', hi: 'अम्बेडकर नगर', state: 'Uttar Pradesh', country: 'India', lat: 26.4071, lon: 82.6512, tzOffset: 5.5 },
  { name: 'Akbarpur (Ambedkar Nagar)', hi: 'अकबरपुर (अम्बेडकर नगर)', state: 'Uttar Pradesh', country: 'India', lat: 26.4307, lon: 82.5361, tzOffset: 5.5 },
  { name: 'Azamgarh', hi: 'आज़मगढ़', state: 'Uttar Pradesh', country: 'India', lat: 26.0739, lon: 83.1859, tzOffset: 5.5 },
  { name: 'Mau', hi: 'मऊ', state: 'Uttar Pradesh', country: 'India', lat: 25.9417, lon: 83.5611, tzOffset: 5.5 },
  { name: 'Ballia', hi: 'बलिया', state: 'Uttar Pradesh', country: 'India', lat: 25.7580, lon: 84.1489, tzOffset: 5.5 },
  { name: 'Jaunpur', hi: 'जौनपुर', state: 'Uttar Pradesh', country: 'India', lat: 25.7464, lon: 82.6837, tzOffset: 5.5 },
  { name: 'Ghazipur', hi: 'ग़ाज़ीपुर', state: 'Uttar Pradesh', country: 'India', lat: 25.5878, lon: 83.5783, tzOffset: 5.5 },
  { name: 'Chandauli', hi: 'चन्दौली', state: 'Uttar Pradesh', country: 'India', lat: 25.2584, lon: 83.2712, tzOffset: 5.5 },
  { name: 'Mughalsarai', hi: 'मुगलसराय', state: 'Uttar Pradesh', country: 'India', lat: 25.2815, lon: 83.1198, tzOffset: 5.5 },
  { name: 'Bhadohi', hi: 'भदोही', state: 'Uttar Pradesh', country: 'India', lat: 25.3948, lon: 82.5702, tzOffset: 5.5 },
  { name: 'Mirzapur', hi: 'मिर्ज़ापुर', state: 'Uttar Pradesh', country: 'India', lat: 25.1337, lon: 82.5644, tzOffset: 5.5 },
  { name: 'Sonbhadra', hi: 'सोनभद्र', state: 'Uttar Pradesh', country: 'India', lat: 24.6850, lon: 83.0684, tzOffset: 5.5 },
  { name: 'Robertsganj', hi: 'रॉबर्ट्सगंज', state: 'Uttar Pradesh', country: 'India', lat: 24.6850, lon: 83.0684, tzOffset: 5.5 },
  { name: 'Pratapgarh', hi: 'प्रतापगढ़', state: 'Uttar Pradesh', country: 'India', lat: 25.9102, lon: 81.9963, tzOffset: 5.5 },
  { name: 'Kaushambi', hi: 'कौशाम्बी', state: 'Uttar Pradesh', country: 'India', lat: 25.5318, lon: 81.3752, tzOffset: 5.5 },
  { name: 'Manjhanpur', hi: 'मंझनपुर', state: 'Uttar Pradesh', country: 'India', lat: 25.5290, lon: 81.3768, tzOffset: 5.5 },
  { name: 'Fatehpur', hi: 'फ़तेहपुर', state: 'Uttar Pradesh', country: 'India', lat: 25.9304, lon: 80.8139, tzOffset: 5.5 },
  { name: 'Banda', hi: 'बाँदा', state: 'Uttar Pradesh', country: 'India', lat: 25.4776, lon: 80.3340, tzOffset: 5.5 },
  { name: 'Chitrakoot', hi: 'चित्रकूट', state: 'Uttar Pradesh', country: 'India', lat: 25.2073, lon: 80.9163, tzOffset: 5.5 },
  { name: 'Hamirpur', hi: 'हमीरपुर', state: 'Uttar Pradesh', country: 'India', lat: 25.9569, lon: 80.1502, tzOffset: 5.5 },
  { name: 'Mahoba', hi: 'महोबा', state: 'Uttar Pradesh', country: 'India', lat: 25.2943, lon: 79.8726, tzOffset: 5.5 },
  { name: 'Lalitpur', hi: 'ललितपुर', state: 'Uttar Pradesh', country: 'India', lat: 24.6914, lon: 78.4138, tzOffset: 5.5 },
  { name: 'Jalaun', hi: 'जालौन', state: 'Uttar Pradesh', country: 'India', lat: 26.1436, lon: 79.3357, tzOffset: 5.5 },
  { name: 'Orai', hi: 'उरई', state: 'Uttar Pradesh', country: 'India', lat: 25.9898, lon: 79.4500, tzOffset: 5.5 },
  { name: 'Auraiya', hi: 'औरैया', state: 'Uttar Pradesh', country: 'India', lat: 26.4650, lon: 79.5094, tzOffset: 5.5 },
  { name: 'Etawah', hi: 'इटावा', state: 'Uttar Pradesh', country: 'India', lat: 26.7855, lon: 79.0154, tzOffset: 5.5 },
  { name: 'Mainpuri', hi: 'मैनपुरी', state: 'Uttar Pradesh', country: 'India', lat: 27.2286, lon: 79.0268, tzOffset: 5.5 },
  { name: 'Farrukhabad', hi: 'फ़र्रुख़ाबाद', state: 'Uttar Pradesh', country: 'India', lat: 27.3826, lon: 79.5840, tzOffset: 5.5 },
  { name: 'Kannauj', hi: 'कन्नौज', state: 'Uttar Pradesh', country: 'India', lat: 27.0514, lon: 79.9137, tzOffset: 5.5 },
  { name: 'Etah', hi: 'एटा', state: 'Uttar Pradesh', country: 'India', lat: 27.5594, lon: 78.6625, tzOffset: 5.5 },
  { name: 'Kasganj', hi: 'कासगंज', state: 'Uttar Pradesh', country: 'India', lat: 27.8070, lon: 78.6470, tzOffset: 5.5 },
  { name: 'Hathras', hi: 'हाथरस', state: 'Uttar Pradesh', country: 'India', lat: 27.5985, lon: 78.0514, tzOffset: 5.5 },
  { name: 'Bulandshahr', hi: 'बुलन्दशहर', state: 'Uttar Pradesh', country: 'India', lat: 28.4070, lon: 77.8498, tzOffset: 5.5 },
  { name: 'Hapur', hi: 'हापुड़', state: 'Uttar Pradesh', country: 'India', lat: 28.7306, lon: 77.7759, tzOffset: 5.5 },
  { name: 'Baghpat', hi: 'बागपत', state: 'Uttar Pradesh', country: 'India', lat: 28.9442, lon: 77.2189, tzOffset: 5.5 },
  { name: 'Shamli', hi: 'शामली', state: 'Uttar Pradesh', country: 'India', lat: 29.4494, lon: 77.3133, tzOffset: 5.5 },
  { name: 'Amroha', hi: 'अमरोहा', state: 'Uttar Pradesh', country: 'India', lat: 28.9034, lon: 78.4673, tzOffset: 5.5 },
  { name: 'Sambhal', hi: 'सम्भल', state: 'Uttar Pradesh', country: 'India', lat: 28.5844, lon: 78.5718, tzOffset: 5.5 },
  { name: 'Bijnor', hi: 'बिजनौर', state: 'Uttar Pradesh', country: 'India', lat: 29.3724, lon: 78.1358, tzOffset: 5.5 },
  { name: 'Pilibhit', hi: 'पीलीभीत', state: 'Uttar Pradesh', country: 'India', lat: 28.6312, lon: 79.8044, tzOffset: 5.5 },
  { name: 'Budaun', hi: 'बदायूँ', state: 'Uttar Pradesh', country: 'India', lat: 28.0362, lon: 79.1263, tzOffset: 5.5 },
  { name: 'Vrindavan', hi: 'वृन्दावन', state: 'Uttar Pradesh', country: 'India', lat: 27.5650, lon: 77.6593, tzOffset: 5.5 },

  // Delhi NCR & Haryana
  { name: 'New Delhi', hi: 'नई दिल्ली', state: 'Delhi', country: 'India', lat: 28.6139, lon: 77.2090, tzOffset: 5.5 },
  { name: 'Delhi', hi: 'दिल्ली', state: 'Delhi', country: 'India', lat: 28.7041, lon: 77.1025, tzOffset: 5.5 },
  { name: 'Gurugram', hi: 'गुरुग्राम', state: 'Haryana', country: 'India', lat: 28.4595, lon: 77.0266, tzOffset: 5.5 },
  { name: 'Faridabad', hi: 'फ़रीदाबाद', state: 'Haryana', country: 'India', lat: 28.4089, lon: 77.3178, tzOffset: 5.5 },
  { name: 'Panipat', hi: 'पानीपत', state: 'Haryana', country: 'India', lat: 29.3909, lon: 76.9635, tzOffset: 5.5 },
  { name: 'Sonipat', hi: 'सोनीपत', state: 'Haryana', country: 'India', lat: 28.9931, lon: 77.0151, tzOffset: 5.5 },
  { name: 'Karnal', hi: 'करनाल', state: 'Haryana', country: 'India', lat: 29.6857, lon: 76.9905, tzOffset: 5.5 },
  { name: 'Ambala', hi: 'अम्बाला', state: 'Haryana', country: 'India', lat: 30.3782, lon: 76.7767, tzOffset: 5.5 },
  { name: 'Hisar', hi: 'हिसार', state: 'Haryana', country: 'India', lat: 29.1492, lon: 75.7217, tzOffset: 5.5 },
  { name: 'Rohtak', hi: 'रोहतक', state: 'Haryana', country: 'India', lat: 28.8955, lon: 76.6066, tzOffset: 5.5 },
  { name: 'Kurukshetra', hi: 'कुरुक्षेत्र', state: 'Haryana', country: 'India', lat: 29.9695, lon: 76.8783, tzOffset: 5.5 },
  { name: 'Rewari', hi: 'रेवाड़ी', state: 'Haryana', country: 'India', lat: 28.1920, lon: 76.6191, tzOffset: 5.5 },
  { name: 'Panchkula', hi: 'पंचकूला', state: 'Haryana', country: 'India', lat: 30.6942, lon: 76.8606, tzOffset: 5.5 },
  { name: 'Bhiwani', hi: 'भिवानी', state: 'Haryana', country: 'India', lat: 28.7975, lon: 76.1322, tzOffset: 5.5 },
  { name: 'Sirsa', hi: 'सिरसा', state: 'Haryana', country: 'India', lat: 29.5321, lon: 75.0318, tzOffset: 5.5 },
  { name: 'Yamunanagar', hi: 'यमुनानगर', state: 'Haryana', country: 'India', lat: 30.1290, lon: 77.2674, tzOffset: 5.5 },

  // Rajasthan
  { name: 'Jaipur', hi: 'जयपुर', state: 'Rajasthan', country: 'India', lat: 26.9124, lon: 75.7873, tzOffset: 5.5 },
  { name: 'Jodhpur', hi: 'जोधपुर', state: 'Rajasthan', country: 'India', lat: 26.2389, lon: 73.0243, tzOffset: 5.5 },
  { name: 'Udaipur', hi: 'उदयपुर', state: 'Rajasthan', country: 'India', lat: 24.5854, lon: 73.7125, tzOffset: 5.5 },
  { name: 'Kota', hi: 'कोटा', state: 'Rajasthan', country: 'India', lat: 25.2138, lon: 75.8648, tzOffset: 5.5 },
  { name: 'Ajmer', hi: 'अजमेर', state: 'Rajasthan', country: 'India', lat: 26.4499, lon: 74.6399, tzOffset: 5.5 },
  { name: 'Bikaner', hi: 'बीकानेर', state: 'Rajasthan', country: 'India', lat: 28.0229, lon: 73.3119, tzOffset: 5.5 },
  { name: 'Alwar', hi: 'अलवर', state: 'Rajasthan', country: 'India', lat: 27.5530, lon: 76.6346, tzOffset: 5.5 },
  { name: 'Bharatpur', hi: 'भरतपुर', state: 'Rajasthan', country: 'India', lat: 27.2152, lon: 77.5030, tzOffset: 5.5 },
  { name: 'Bhilwara', hi: 'भीलवाड़ा', state: 'Rajasthan', country: 'India', lat: 25.3407, lon: 74.6313, tzOffset: 5.5 },
  { name: 'Sikar', hi: 'सीकर', state: 'Rajasthan', country: 'India', lat: 27.6094, lon: 75.1399, tzOffset: 5.5 },
  { name: 'Pali', hi: 'पाली', state: 'Rajasthan', country: 'India', lat: 25.7711, lon: 73.3234, tzOffset: 5.5 },
  { name: 'Sri Ganganagar', hi: 'श्रीगंगानगर', state: 'Rajasthan', country: 'India', lat: 29.9038, lon: 73.8772, tzOffset: 5.5 },
  { name: 'Jaisalmer', hi: 'जैसलमेर', state: 'Rajasthan', country: 'India', lat: 26.9157, lon: 70.9083, tzOffset: 5.5 },
  { name: 'Chittorgarh', hi: 'चित्तौड़गढ़', state: 'Rajasthan', country: 'India', lat: 24.8887, lon: 74.6269, tzOffset: 5.5 },
  { name: 'Jhunjhunu', hi: 'झुंझुनूं', state: 'Rajasthan', country: 'India', lat: 28.1289, lon: 75.3995, tzOffset: 5.5 },
  { name: 'Barmer', hi: 'बाड़मेर', state: 'Rajasthan', country: 'India', lat: 25.7521, lon: 71.3967, tzOffset: 5.5 },

  // Maharashtra & Goa
  { name: 'Mumbai', hi: 'मुंबई', state: 'Maharashtra', country: 'India', lat: 19.0760, lon: 72.8777, tzOffset: 5.5 },
  { name: 'Pune', hi: 'पुणे', state: 'Maharashtra', country: 'India', lat: 18.5204, lon: 73.8567, tzOffset: 5.5 },
  { name: 'Nagpur', hi: 'नागपुर', state: 'Maharashtra', country: 'India', lat: 21.1458, lon: 79.0882, tzOffset: 5.5 },
  { name: 'Thane', hi: 'ठाणे', state: 'Maharashtra', country: 'India', lat: 19.2183, lon: 72.9781, tzOffset: 5.5 },
  { name: 'Nashik', hi: 'नासिक', state: 'Maharashtra', country: 'India', lat: 19.9975, lon: 73.7898, tzOffset: 5.5 },
  { name: 'Chhatrapati Sambhajinagar (Aurangabad)', hi: 'औरंगाबाद', state: 'Maharashtra', country: 'India', lat: 19.8762, lon: 75.3433, tzOffset: 5.5 },
  { name: 'Solapur', hi: 'सोलापुर', state: 'Maharashtra', country: 'India', lat: 17.6599, lon: 75.9064, tzOffset: 5.5 },
  { name: 'Kolhapur', hi: 'कोल्हापुर', state: 'Maharashtra', country: 'India', lat: 16.7050, lon: 74.2433, tzOffset: 5.5 },
  { name: 'Amravati', hi: 'अमरावती', state: 'Maharashtra', country: 'India', lat: 20.9320, lon: 77.7523, tzOffset: 5.5 },
  { name: 'Nanded', hi: 'नांदेड़', state: 'Maharashtra', country: 'India', lat: 19.1383, lon: 77.3210, tzOffset: 5.5 },
  { name: 'Jalgaon', hi: 'जलगाँव', state: 'Maharashtra', country: 'India', lat: 21.0077, lon: 75.5626, tzOffset: 5.5 },
  { name: 'Akola', hi: 'अकोला', state: 'Maharashtra', country: 'India', lat: 20.7002, lon: 77.0082, tzOffset: 5.5 },
  { name: 'Latur', hi: 'लातूर', state: 'Maharashtra', country: 'India', lat: 18.4088, lon: 76.5604, tzOffset: 5.5 },
  { name: 'Sangli', hi: 'सांगली', state: 'Maharashtra', country: 'India', lat: 16.8524, lon: 74.5815, tzOffset: 5.5 },
  { name: 'Satara', hi: 'सतारा', state: 'Maharashtra', country: 'India', lat: 17.6805, lon: 74.0183, tzOffset: 5.5 },
  { name: 'Navi Mumbai', hi: 'नवी मुंबई', state: 'Maharashtra', country: 'India', lat: 19.0330, lon: 73.0297, tzOffset: 5.5 },
  { name: 'Ahmednagar', hi: 'अहमदनगर', state: 'Maharashtra', country: 'India', lat: 19.0948, lon: 74.7480, tzOffset: 5.5 },
  { name: 'Chandrapur', hi: 'चंद्रपुर', state: 'Maharashtra', country: 'India', lat: 19.9615, lon: 79.2961, tzOffset: 5.5 },
  { name: 'Dhule', hi: 'धुले', state: 'Maharashtra', country: 'India', lat: 20.9042, lon: 74.7749, tzOffset: 5.5 },
  { name: 'Panaji', hi: 'पणजी (गोवा)', state: 'Goa', country: 'India', lat: 15.4909, lon: 73.8278, tzOffset: 5.5 },
  { name: 'Margao', hi: 'मडगाँव (गोवा)', state: 'Goa', country: 'India', lat: 15.2832, lon: 73.9862, tzOffset: 5.5 },

  // Gujarat
  { name: 'Ahmedabad', hi: 'अहमदाबाद', state: 'Gujarat', country: 'India', lat: 23.0225, lon: 72.5714, tzOffset: 5.5 },
  { name: 'Surat', hi: 'सूरत', state: 'Gujarat', country: 'India', lat: 21.1702, lon: 72.8311, tzOffset: 5.5 },
  { name: 'Vadodara', hi: 'वडोदरा', state: 'Gujarat', country: 'India', lat: 22.3072, lon: 73.1812, tzOffset: 5.5 },
  { name: 'Rajkot', hi: 'राजकोट', state: 'Gujarat', country: 'India', lat: 22.3039, lon: 70.8022, tzOffset: 5.5 },
  { name: 'Gandhinagar', hi: 'गाँधीनगर', state: 'Gujarat', country: 'India', lat: 23.2156, lon: 72.6369, tzOffset: 5.5 },
  { name: 'Bhavnagar', hi: 'भावनगर', state: 'Gujarat', country: 'India', lat: 21.7645, lon: 72.1519, tzOffset: 5.5 },
  { name: 'Jamnagar', hi: 'जामनगर', state: 'Gujarat', country: 'India', lat: 22.4707, lon: 70.0577, tzOffset: 5.5 },
  { name: 'Junagadh', hi: 'जूनागढ़', state: 'Gujarat', country: 'India', lat: 21.5222, lon: 70.4579, tzOffset: 5.5 },
  { name: 'Anand', hi: 'आनंद', state: 'Gujarat', country: 'India', lat: 22.5645, lon: 72.9289, tzOffset: 5.5 },
  { name: 'Mehsana', hi: 'मेहसाणा', state: 'Gujarat', country: 'India', lat: 23.5880, lon: 72.3693, tzOffset: 5.5 },
  { name: 'Bhuj', hi: 'भुज', state: 'Gujarat', country: 'India', lat: 23.2420, lon: 69.6669, tzOffset: 5.5 },
  { name: 'Vapi', hi: 'वापी', state: 'Gujarat', country: 'India', lat: 20.3893, lon: 72.9106, tzOffset: 5.5 },
  { name: 'Navsari', hi: 'नवसारी', state: 'Gujarat', country: 'India', lat: 20.9467, lon: 72.9520, tzOffset: 5.5 },
  { name: 'Dwarka', hi: 'द्वारका', state: 'Gujarat', country: 'India', lat: 22.2442, lon: 68.9685, tzOffset: 5.5 },

  // Madhya Pradesh & Chhattisgarh
  { name: 'Bhopal', hi: 'भोपाल', state: 'Madhya Pradesh', country: 'India', lat: 23.2599, lon: 77.4126, tzOffset: 5.5 },
  { name: 'Indore', hi: 'इंदौर', state: 'Madhya Pradesh', country: 'India', lat: 22.7196, lon: 75.8577, tzOffset: 5.5 },
  { name: 'Ujjain', hi: 'उज्जैन', state: 'Madhya Pradesh', country: 'India', lat: 23.1765, lon: 75.7885, tzOffset: 5.5 },
  { name: 'Gwalior', hi: 'ग्वालियर', state: 'Madhya Pradesh', country: 'India', lat: 26.2183, lon: 78.1828, tzOffset: 5.5 },
  { name: 'Jabalpur', hi: 'जबलपुर', state: 'Madhya Pradesh', country: 'India', lat: 23.1815, lon: 79.9864, tzOffset: 5.5 },
  { name: 'Rewa', hi: 'रीवा', state: 'Madhya Pradesh', country: 'India', lat: 24.5362, lon: 81.3037, tzOffset: 5.5 },
  { name: 'Satna', hi: 'सतना', state: 'Madhya Pradesh', country: 'India', lat: 24.6005, lon: 80.8322, tzOffset: 5.5 },
  { name: 'Sagar', hi: 'सागर', state: 'Madhya Pradesh', country: 'India', lat: 23.8388, lon: 78.7378, tzOffset: 5.5 },
  { name: 'Ratlam', hi: 'रतलाम', state: 'Madhya Pradesh', country: 'India', lat: 23.3315, lon: 75.0367, tzOffset: 5.5 },
  { name: 'Dewas', hi: 'देवास', state: 'Madhya Pradesh', country: 'India', lat: 22.9676, lon: 76.0534, tzOffset: 5.5 },
  { name: 'Katni', hi: 'कटनी', state: 'Madhya Pradesh', country: 'India', lat: 23.8343, lon: 80.3894, tzOffset: 5.5 },
  { name: 'Singrauli', hi: 'सिंगरौली', state: 'Madhya Pradesh', country: 'India', lat: 24.1997, lon: 82.6754, tzOffset: 5.5 },
  { name: 'Chhindwara', hi: 'छिंदवाड़ा', state: 'Madhya Pradesh', country: 'India', lat: 22.0574, lon: 78.9382, tzOffset: 5.5 },
  { name: 'Burhanpur', hi: 'बुरहानपुर', state: 'Madhya Pradesh', country: 'India', lat: 21.3099, lon: 76.2286, tzOffset: 5.5 },
  { name: 'Raipur', hi: 'रायपुर', state: 'Chhattisgarh', country: 'India', lat: 21.2514, lon: 81.6296, tzOffset: 5.5 },
  { name: 'Bilaspur', hi: 'बिलासपुर', state: 'Chhattisgarh', country: 'India', lat: 22.0797, lon: 82.1409, tzOffset: 5.5 },
  { name: 'Bhilai', hi: 'भिलाई', state: 'Chhattisgarh', country: 'India', lat: 21.1938, lon: 81.3509, tzOffset: 5.5 },
  { name: 'Durg', hi: 'दुर्ग', state: 'Chhattisgarh', country: 'India', lat: 21.1904, lon: 81.2849, tzOffset: 5.5 },
  { name: 'Korba', hi: 'कोरबा', state: 'Chhattisgarh', country: 'India', lat: 22.3595, lon: 82.7501, tzOffset: 5.5 },
  { name: 'Jagdalpur', hi: 'जगदलपुर', state: 'Chhattisgarh', country: 'India', lat: 19.0782, lon: 82.0217, tzOffset: 5.5 },

  // Bihar & Jharkhand
  { name: 'Patna', hi: 'पटना', state: 'Bihar', country: 'India', lat: 25.5941, lon: 85.1376, tzOffset: 5.5 },
  { name: 'Gaya', hi: 'गया', state: 'Bihar', country: 'India', lat: 24.7914, lon: 85.0002, tzOffset: 5.5 },
  { name: 'Muzaffarpur', hi: 'मुज़फ़्फ़रपुर', state: 'Bihar', country: 'India', lat: 26.1209, lon: 85.3647, tzOffset: 5.5 },
  { name: 'Bhagalpur', hi: 'भागलपुर', state: 'Bihar', country: 'India', lat: 25.2425, lon: 86.9842, tzOffset: 5.5 },
  { name: 'Darbhanga', hi: 'दरभंगा', state: 'Bihar', country: 'India', lat: 26.1542, lon: 85.8918, tzOffset: 5.5 },
  { name: 'Purnia', hi: 'पूर्णिया', state: 'Bihar', country: 'India', lat: 25.7771, lon: 87.4753, tzOffset: 5.5 },
  { name: 'Arrah', hi: 'आरा', state: 'Bihar', country: 'India', lat: 25.5541, lon: 84.6665, tzOffset: 5.5 },
  { name: 'Begusarai', hi: 'बेगूसराय', state: 'Bihar', country: 'India', lat: 25.4182, lon: 86.1272, tzOffset: 5.5 },
  { name: 'Katihar', hi: 'कटिहार', state: 'Bihar', country: 'India', lat: 25.5541, lon: 87.5678, tzOffset: 5.5 },
  { name: 'Chapra', hi: 'छपरा', state: 'Bihar', country: 'India', lat: 25.7796, lon: 84.7499, tzOffset: 5.5 },
  { name: 'Siwan', hi: 'सीवान', state: 'Bihar', country: 'India', lat: 26.2243, lon: 84.3600, tzOffset: 5.5 },
  { name: 'Motihari', hi: 'मोतिहारी', state: 'Bihar', country: 'India', lat: 26.6499, lon: 84.9167, tzOffset: 5.5 },
  { name: 'Munger', hi: 'मुंगेर', state: 'Bihar', country: 'India', lat: 25.3708, lon: 86.4734, tzOffset: 5.5 },
  { name: 'Saharsa', hi: 'सहरसा', state: 'Bihar', country: 'India', lat: 25.8805, lon: 86.6019, tzOffset: 5.5 },
  { name: 'Sasaram', hi: 'सासाराम', state: 'Bihar', country: 'India', lat: 24.9504, lon: 84.0315, tzOffset: 5.5 },
  { name: 'Ranchi', hi: 'राँची', state: 'Jharkhand', country: 'India', lat: 23.3441, lon: 85.3096, tzOffset: 5.5 },
  { name: 'Jamshedpur', hi: 'जमशेदपुर', state: 'Jharkhand', country: 'India', lat: 22.8046, lon: 86.2029, tzOffset: 5.5 },
  { name: 'Dhanbad', hi: 'धनबाद', state: 'Jharkhand', country: 'India', lat: 23.7957, lon: 86.4304, tzOffset: 5.5 },
  { name: 'Bokaro', hi: 'बोकारो', state: 'Jharkhand', country: 'India', lat: 23.6693, lon: 86.1511, tzOffset: 5.5 },
  { name: 'Deoghar', hi: 'देवघर', state: 'Jharkhand', country: 'India', lat: 24.4852, lon: 86.6948, tzOffset: 5.5 },
  { name: 'Hazaribagh', hi: 'हज़ारीबाग़', state: 'Jharkhand', country: 'India', lat: 23.9925, lon: 85.3637, tzOffset: 5.5 },

  // Punjab, Chandigarh, Uttarakhand, HP, J&K
  { name: 'Chandigarh', hi: 'चंडीगढ़', state: 'Chandigarh', country: 'India', lat: 30.7333, lon: 76.7794, tzOffset: 5.5 },
  { name: 'Ludhiana', hi: 'लुधियाना', state: 'Punjab', country: 'India', lat: 30.9010, lon: 75.8573, tzOffset: 5.5 },
  { name: 'Amritsar', hi: 'अमृतसर', state: 'Punjab', country: 'India', lat: 31.6340, lon: 74.8723, tzOffset: 5.5 },
  { name: 'Jalandhar', hi: 'जालंधर', state: 'Punjab', country: 'India', lat: 31.3260, lon: 75.5762, tzOffset: 5.5 },
  { name: 'Patiala', hi: 'पटियाला', state: 'Punjab', country: 'India', lat: 30.3398, lon: 76.3869, tzOffset: 5.5 },
  { name: 'Bathinda', hi: 'बठिंडा', state: 'Punjab', country: 'India', lat: 30.2110, lon: 74.9455, tzOffset: 5.5 },
  { name: 'Mohali', hi: 'मोहाली', state: 'Punjab', country: 'India', lat: 30.7046, lon: 76.7179, tzOffset: 5.5 },
  { name: 'Pathankot', hi: 'पठानकोट', state: 'Punjab', country: 'India', lat: 32.2643, lon: 75.6421, tzOffset: 5.5 },
  { name: 'Hoshiarpur', hi: 'होशियारपुर', state: 'Punjab', country: 'India', lat: 31.5143, lon: 75.9115, tzOffset: 5.5 },
  { name: 'Dehradun', hi: 'देहरादून', state: 'Uttarakhand', country: 'India', lat: 30.3165, lon: 78.0322, tzOffset: 5.5 },
  { name: 'Haridwar', hi: 'हरिद्वार', state: 'Uttarakhand', country: 'India', lat: 29.9457, lon: 78.1642, tzOffset: 5.5 },
  { name: 'Rishikesh', hi: 'ऋषिकेश', state: 'Uttarakhand', country: 'India', lat: 30.0869, lon: 78.2676, tzOffset: 5.5 },
  { name: 'Haldwani', hi: 'हल्द्वानी', state: 'Uttarakhand', country: 'India', lat: 29.2183, lon: 79.5130, tzOffset: 5.5 },
  { name: 'Roorkee', hi: 'रुड़की', state: 'Uttarakhand', country: 'India', lat: 29.8543, lon: 77.8880, tzOffset: 5.5 },
  { name: 'Nainital', hi: 'नैनीताल', state: 'Uttarakhand', country: 'India', lat: 29.3919, lon: 79.4542, tzOffset: 5.5 },
  { name: 'Rudrapur', hi: 'रुद्रपुर', state: 'Uttarakhand', country: 'India', lat: 28.9845, lon: 79.4141, tzOffset: 5.5 },
  { name: 'Shimla', hi: 'शिमला', state: 'Himachal Pradesh', country: 'India', lat: 31.1048, lon: 77.1734, tzOffset: 5.5 },
  { name: 'Dharamshala', hi: 'धर्मशाला', state: 'Himachal Pradesh', country: 'India', lat: 32.2190, lon: 76.3234, tzOffset: 5.5 },
  { name: 'Mandi', hi: 'मंडी', state: 'Himachal Pradesh', country: 'India', lat: 31.7087, lon: 76.9320, tzOffset: 5.5 },
  { name: 'Solan', hi: 'सोलन', state: 'Himachal Pradesh', country: 'India', lat: 30.9045, lon: 77.0967, tzOffset: 5.5 },
  { name: 'Jammu', hi: 'जम्मू', state: 'Jammu & Kashmir', country: 'India', lat: 32.7266, lon: 74.8570, tzOffset: 5.5 },
  { name: 'Srinagar', hi: 'श्रीनगर', state: 'Jammu & Kashmir', country: 'India', lat: 34.0837, lon: 74.7973, tzOffset: 5.5 },
  { name: 'Leh', hi: 'लेह', state: 'Ladakh', country: 'India', lat: 34.1526, lon: 77.5771, tzOffset: 5.5 },

  // West Bengal, Odisha & Northeast
  { name: 'Kolkata', hi: 'कोलकाता', state: 'West Bengal', country: 'India', lat: 22.5726, lon: 88.3639, tzOffset: 5.5 },
  { name: 'Howrah', hi: 'हावड़ा', state: 'West Bengal', country: 'India', lat: 22.5958, lon: 88.2636, tzOffset: 5.5 },
  { name: 'Siliguri', hi: 'सिलीगुड़ी', state: 'West Bengal', country: 'India', lat: 26.7271, lon: 88.3953, tzOffset: 5.5 },
  { name: 'Durgapur', hi: 'दुर्गापुर', state: 'West Bengal', country: 'India', lat: 23.5204, lon: 87.3119, tzOffset: 5.5 },
  { name: 'Asansol', hi: 'आसनसोल', state: 'West Bengal', country: 'India', lat: 23.6739, lon: 86.9524, tzOffset: 5.5 },
  { name: 'Darjeeling', hi: 'दार्जिलिंग', state: 'West Bengal', country: 'India', lat: 27.0410, lon: 88.2663, tzOffset: 5.5 },
  { name: 'Kharagpur', hi: 'खड़गपुर', state: 'West Bengal', country: 'India', lat: 22.3460, lon: 87.2320, tzOffset: 5.5 },
  { name: 'Bhubaneswar', hi: 'भुवनेश्वर', state: 'Odisha', country: 'India', lat: 20.2961, lon: 85.8245, tzOffset: 5.5 },
  { name: 'Cuttack', hi: 'कटक', state: 'Odisha', country: 'India', lat: 20.4625, lon: 85.8830, tzOffset: 5.5 },
  { name: 'Puri', hi: 'पुरी', state: 'Odisha', country: 'India', lat: 19.8135, lon: 85.8312, tzOffset: 5.5 },
  { name: 'Rourkela', hi: 'राउरकेला', state: 'Odisha', country: 'India', lat: 22.2604, lon: 84.8536, tzOffset: 5.5 },
  { name: 'Sambalpur', hi: 'संबलपुर', state: 'Odisha', country: 'India', lat: 21.4669, lon: 83.9812, tzOffset: 5.5 },
  { name: 'Berhampur', hi: 'बरहमपुर', state: 'Odisha', country: 'India', lat: 19.3150, lon: 84.7941, tzOffset: 5.5 },
  { name: 'Guwahati', hi: 'गुवाहाटी', state: 'Assam', country: 'India', lat: 26.1445, lon: 91.7362, tzOffset: 5.5 },
  { name: 'Silchar', hi: 'सिलचर', state: 'Assam', country: 'India', lat: 24.8333, lon: 92.7789, tzOffset: 5.5 },
  { name: 'Dibrugarh', hi: 'डिब्रूगढ़', state: 'Assam', country: 'India', lat: 27.4728, lon: 94.9120, tzOffset: 5.5 },
  { name: 'Jorhat', hi: 'जोरहाट', state: 'Assam', country: 'India', lat: 26.7509, lon: 94.2037, tzOffset: 5.5 },
  { name: 'Shillong', hi: 'शिलांग', state: 'Meghalaya', country: 'India', lat: 25.5788, lon: 91.8933, tzOffset: 5.5 },
  { name: 'Gangtok', hi: 'गंगटोक', state: 'Sikkim', country: 'India', lat: 27.3389, lon: 88.6065, tzOffset: 5.5 },
  { name: 'Agartala', hi: 'अगरतला', state: 'Tripura', country: 'India', lat: 23.8315, lon: 91.2868, tzOffset: 5.5 },
  { name: 'Imphal', hi: 'इम्फाल', state: 'Manipur', country: 'India', lat: 24.8170, lon: 93.9368, tzOffset: 5.5 },
  { name: 'Aizawl', hi: 'आइजोल', state: 'Mizoram', country: 'India', lat: 23.7271, lon: 92.7176, tzOffset: 5.5 },
  { name: 'Kohima', hi: 'कोहिमा', state: 'Nagaland', country: 'India', lat: 25.6751, lon: 94.1086, tzOffset: 5.5 },
  { name: 'Itanagar', hi: 'ईटानगर', state: 'Arunachal Pradesh', country: 'India', lat: 27.0844, lon: 93.6053, tzOffset: 5.5 },

  // South India
  { name: 'Bengaluru', hi: 'बेंगलुरु', state: 'Karnataka', country: 'India', lat: 12.9716, lon: 77.5946, tzOffset: 5.5 },
  { name: 'Mysuru', hi: 'मैसूरु', state: 'Karnataka', country: 'India', lat: 12.2958, lon: 76.6394, tzOffset: 5.5 },
  { name: 'Mangaluru', hi: 'मंगलुरु', state: 'Karnataka', country: 'India', lat: 12.9141, lon: 74.8560, tzOffset: 5.5 },
  { name: 'Hubballi', hi: 'हुबली', state: 'Karnataka', country: 'India', lat: 15.3647, lon: 75.1240, tzOffset: 5.5 },
  { name: 'Belagavi', hi: 'बेलगावी', state: 'Karnataka', country: 'India', lat: 15.8497, lon: 74.4977, tzOffset: 5.5 },
  { name: 'Hyderabad', hi: 'हैदराबाद', state: 'Telangana', country: 'India', lat: 17.3850, lon: 78.4867, tzOffset: 5.5 },
  { name: 'Warangal', hi: 'वारंगल', state: 'Telangana', country: 'India', lat: 17.9689, lon: 79.5941, tzOffset: 5.5 },
  { name: 'Nizamabad', hi: 'निज़ामाबाद', state: 'Telangana', country: 'India', lat: 18.6725, lon: 78.0941, tzOffset: 5.5 },
  { name: 'Visakhapatnam', hi: 'विशाखापत्तनम', state: 'Andhra Pradesh', country: 'India', lat: 17.6868, lon: 83.2185, tzOffset: 5.5 },
  { name: 'Vijayawada', hi: 'विजयवाड़ा', state: 'Andhra Pradesh', country: 'India', lat: 16.5062, lon: 80.6480, tzOffset: 5.5 },
  { name: 'Guntur', hi: 'गुंटूर', state: 'Andhra Pradesh', country: 'India', lat: 16.3067, lon: 80.4365, tzOffset: 5.5 },
  { name: 'Tirupati', hi: 'तिरुपति', state: 'Andhra Pradesh', country: 'India', lat: 13.6288, lon: 79.4192, tzOffset: 5.5 },
  { name: 'Kurnool', hi: 'कुरनूल', state: 'Andhra Pradesh', country: 'India', lat: 15.8281, lon: 78.0373, tzOffset: 5.5 },
  { name: 'Nellore', hi: 'नेल्लोर', state: 'Andhra Pradesh', country: 'India', lat: 14.4426, lon: 79.9865, tzOffset: 5.5 },
  { name: 'Rajahmundry', hi: 'राजमुंदरी', state: 'Andhra Pradesh', country: 'India', lat: 17.0005, lon: 81.8040, tzOffset: 5.5 },
  { name: 'Chennai', hi: 'चेन्नई', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lon: 80.2707, tzOffset: 5.5 },
  { name: 'Coimbatore', hi: 'कोयम्बटूर', state: 'Tamil Nadu', country: 'India', lat: 11.0168, lon: 76.9558, tzOffset: 5.5 },
  { name: 'Madurai', hi: 'मदुरै', state: 'Tamil Nadu', country: 'India', lat: 9.9252, lon: 78.1198, tzOffset: 5.5 },
  { name: 'Tiruchirappalli', hi: 'तिरुचिरापल्ली', state: 'Tamil Nadu', country: 'India', lat: 10.7905, lon: 78.7047, tzOffset: 5.5 },
  { name: 'Salem', hi: 'सेलम', state: 'Tamil Nadu', country: 'India', lat: 11.6643, lon: 78.1460, tzOffset: 5.5 },
  { name: 'Vellore', hi: 'वेल्लोर', state: 'Tamil Nadu', country: 'India', lat: 12.9165, lon: 79.1325, tzOffset: 5.5 },
  { name: 'Puducherry', hi: 'पुदुचेरी', state: 'Puducherry', country: 'India', lat: 11.9416, lon: 79.8083, tzOffset: 5.5 },
  { name: 'Kochi', hi: 'कोच्चि', state: 'Kerala', country: 'India', lat: 9.9312, lon: 76.2673, tzOffset: 5.5 },
  { name: 'Thiruvananthapuram', hi: 'तिरुवनंतपुरम', state: 'Kerala', country: 'India', lat: 8.5241, lon: 76.9366, tzOffset: 5.5 },
  { name: 'Kozhikode', hi: 'कोझिकोड', state: 'Kerala', country: 'India', lat: 11.2588, lon: 75.7804, tzOffset: 5.5 },
  { name: 'Thrissur', hi: 'त्रिशूर', state: 'Kerala', country: 'India', lat: 10.5276, lon: 76.2144, tzOffset: 5.5 },
  { name: 'Kollam', hi: 'कोल्लम', state: 'Kerala', country: 'India', lat: 8.8932, lon: 76.6141, tzOffset: 5.5 },
  { name: 'Palakkad', hi: 'पलक्कड़', state: 'Kerala', country: 'India', lat: 10.7867, lon: 76.6548, tzOffset: 5.5 },
  { name: 'Port Blair', hi: 'पोर्ट ब्लेयर', state: 'Andaman & Nicobar', country: 'India', lat: 11.6234, lon: 92.7265, tzOffset: 5.5 },

  // Major Global Cities
  { name: 'Kathmandu', hi: 'काठमांडू', state: 'Bagmati', country: 'Nepal', lat: 27.7172, lon: 85.3240, tzOffset: 5.75 },
  { name: 'Pokhara', hi: 'पोखरा', state: 'Gandaki', country: 'Nepal', lat: 28.2096, lon: 83.9856, tzOffset: 5.75 },
  { name: 'Dhaka', hi: 'ढाका', state: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lon: 90.4125, tzOffset: 6 },
  { name: 'Colombo', hi: 'कोलंबो', state: 'Western', country: 'Sri Lanka', lat: 6.9271, lon: 79.8612, tzOffset: 5.5 },
  { name: 'Karachi', hi: 'कराची', state: 'Sindh', country: 'Pakistan', lat: 24.8607, lon: 67.0011, tzOffset: 5 },
  { name: 'Lahore', hi: 'लाहौर', state: 'Punjab', country: 'Pakistan', lat: 31.5204, lon: 74.3587, tzOffset: 5 },
  { name: 'Dubai', hi: 'दुबई', state: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, tzOffset: 4 },
  { name: 'Abu Dhabi', hi: 'अबू धाबी', state: 'Abu Dhabi', country: 'UAE', lat: 24.4539, lon: 54.3773, tzOffset: 4 },
  { name: 'London', hi: 'लंदन', state: 'England', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, tzOffset: 0 },
  { name: 'Manchester', hi: 'मैनचेस्टर', state: 'England', country: 'United Kingdom', lat: 53.4808, lon: -2.2426, tzOffset: 0 },
  { name: 'New York', hi: 'न्यूयॉर्क', state: 'New York', country: 'United States', lat: 40.7128, lon: -74.0060, tzOffset: -5 },
  { name: 'San Francisco', hi: 'सैन फ्रांसिस्को', state: 'California', country: 'United States', lat: 37.7749, lon: -122.4194, tzOffset: -8 },
  { name: 'Chicago', hi: 'शिकागो', state: 'Illinois', country: 'United States', lat: 41.8781, lon: -87.6298, tzOffset: -6 },
  { name: 'Houston', hi: 'ह्यूस्टन', state: 'Texas', country: 'United States', lat: 29.7604, lon: -95.3698, tzOffset: -6 },
  { name: 'Toronto', hi: 'टोरंटो', state: 'Ontario', country: 'Canada', lat: 43.6532, lon: -79.3832, tzOffset: -5 },
  { name: 'Vancouver', hi: 'वैंकूवर', state: 'British Columbia', country: 'Canada', lat: 49.2827, lon: -123.1207, tzOffset: -8 },
  { name: 'Sydney', hi: 'सिडनी', state: 'NSW', country: 'Australia', lat: -33.8688, lon: 151.2093, tzOffset: 10 },
  { name: 'Melbourne', hi: 'मेलबर्न', state: 'Victoria', country: 'Australia', lat: -37.8136, lon: 144.9631, tzOffset: 10 },
  { name: 'Singapore', hi: 'सिंगापुर', state: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, tzOffset: 8 },
  { name: 'Kuala Lumpur', hi: 'कुआलालंपुर', state: 'KL', country: 'Malaysia', lat: 3.1390, lon: 101.6869, tzOffset: 8 },
  { name: 'Berlin', hi: 'बर्लिन', state: 'Berlin', country: 'Germany', lat: 52.5200, lon: 13.4050, tzOffset: 1 },
  { name: 'Auckland', hi: 'ऑकलैंड', state: 'Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633, tzOffset: 12 },
  { name: 'Riyadh', hi: 'रियाद', state: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lon: 46.6753, tzOffset: 3 },
];

// Live geocoding lookup via OpenStreetMap Nominatim so EVERY city, town, tehsil, and village in India is searchable
export async function searchPlacesLive(
  query: string,
  countryCode: string,
  signal?: AbortSignal
): Promise<City[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const params = new URLSearchParams({
    q,
    format: 'json',
    addressdetails: '1',
    limit: '10',
  });
  if (countryCode && countryCode !== 'ALL') {
    params.set('countrycodes', countryCode.toLowerCase());
  }

  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
    signal,
    headers: {
      'Accept-Language': 'en,hi',
    },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as Array<{
    display_name: string;
    name?: string;
    lat: string;
    lon: string;
    address?: {
      city?: string;
      town?: string;
      village?: string;
      county?: string;
      state_district?: string;
      state?: string;
      country?: string;
      country_code?: string;
    };
  }>;

  return data.map((item) => {
    const addr = item.address || {};
    const cityName =
      item.name ||
      addr.city ||
      addr.town ||
      addr.village ||
      addr.county ||
      addr.state_district ||
      item.display_name.split(',')[0].trim();
    const state = addr.state || addr.state_district || '';
    const country = addr.country || 'India';
    const cc = (addr.country_code || 'in').toUpperCase();
    const matchedCountry = COUNTRIES.find((c) => c.code === cc);
    const lat = Number(item.lat);
    const lon = Number(item.lon);
    // Use standard IST (5.5) for India, country default otherwise, or rough lon/15 fallback
    const tzOffset = matchedCountry ? matchedCountry.tzOffset : Math.round((lon / 15) * 2) / 2;

    return {
      name: cityName,
      hi: cityName,
      state,
      country,
      lat,
      lon,
      tzOffset,
    };
  });
}
