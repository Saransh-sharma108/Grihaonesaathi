// Dynamic Property Data Translator & Factual Preservation Layer
// Preserves factual owner names, phones, emails, addresses, cities, localities, property IDs, and numerical prices verbatim.

const CATEGORY_MAP = {
  APARTMENT: {
    en: 'Apartment',
    hi: 'अपार्टमेंट',
    pa: 'ਅਪਾਰਟਮੈਂਟ',
    haryanvi: 'फ्लैट / अपार्टमेंट',
  },
  INDEPENDENT_HOUSE: {
    en: 'Independent House',
    hi: 'स्वतंत्र मकान',
    pa: 'ਸੁਤੰਤਰ ਘਰ / ਕੋਠੀ',
    haryanvi: 'खुल्ला मकान / कोठी',
  },
  FLAT: {
    en: 'Builder Floor / Flat',
    hi: 'बिल्डर फ्लोर / फ्लैट',
    pa: 'ਬਿਲਡਰ ਫਲੋਰ / ਫਲੈਟ',
    haryanvi: 'बिल्डर फ्लोर / फ्लैट',
  },
  VILLA: {
    en: 'Villa',
    hi: 'विला',
    pa: 'ਵਿਲਾ',
    haryanvi: 'बड़ी कोठी / विला',
  },
  PG: {
    en: 'PG Accommodation',
    hi: 'पीजी (पेइंग गेस्ट)',
    pa: 'ਪੀਜੀ ਰਿਹਾਇਸ਼',
    haryanvi: 'पीजी कमरा',
  },
  ROOM: {
    en: 'Private Room',
    hi: 'निजी कमरा',
    pa: 'ਨਿੱਜੀ ਕਮਰਾ',
    haryanvi: 'अलग कमरा',
  },
  SHARED: {
    en: 'Shared Living',
    hi: 'साझा आवास',
    pa: 'ਸਾਂਝੀ ਰਿਹਾਇਸ਼',
    haryanvi: 'सांझा कमरा',
  },
  SHARED_ACCOMMODATION: {
    en: 'Shared Accommodation',
    hi: 'साझा आवास',
    pa: 'ਸਾਂਝੀ ਰਿਹਾਇਸ਼',
    haryanvi: 'सांझा कमरा',
  },
  STUDIO: {
    en: 'Studio Flat',
    hi: 'स्टूडियो फ्लैट',
    pa: 'ਸਟੂਡੀਓ ਫਲੈਟ',
    haryanvi: 'स्टूडियो कमरा',
  },
  HOSTEL: {
    en: 'Hostel',
    hi: 'हॉस्टल',
    pa: 'ਹੋਸਟਲ',
    haryanvi: 'हॉस्टल',
  },
  COMMERCIAL: {
    en: 'Commercial Space',
    hi: 'व्यावसायिक स्थान',
    pa: 'ਵਪਾਰਕ ਜਗ੍ਹਾ',
    haryanvi: 'दुकान / दफ्तर',
  },
};

const FURNISHING_MAP = {
  FULLY_FURNISHED: {
    en: 'Fully Furnished',
    hi: 'पूरी तरह सुसज्जित',
    pa: 'ਪੂਰੀ ਤਰ੍ਹਾਂ ਸਜਾਇਆ ਹੋਇਆ',
    haryanvi: 'पूरा सामान लाग्या होया',
  },
  SEMI_FURNISHED: {
    en: 'Semi Furnished',
    hi: 'आंशिक सुसज्जित',
    pa: 'ਅੱਧ-ਸਜਾਇਆ ਹੋਇਆ',
    haryanvi: 'आधा सामान लाग्या होया',
  },
  UNFURNISHED: {
    en: 'Unfurnished',
    hi: 'बिना सजावट',
    pa: 'ਬਿਨਾਂ ਫਰਨੀਚਰ',
    haryanvi: 'बिना सामान के',
  },
};

const AVAILABILITY_MAP = {
  OWNER_CONFIRMED: {
    en: 'Available Now (Owner Confirmed)',
    hi: 'अभी उपलब्ध (मालिक पुष्ट)',
    pa: 'ਹੁਣ ਉਪਲਬਧ (ਮਾਲਕ ਵੱਲੋਂ ਪੁਸ਼ਟੀ)',
    haryanvi: 'इब्बे खाली सै (मालिक नै पक्का बताया)',
  },
  PARTNER_SUPPLIED: {
    en: 'Available (Partner Supplied)',
    hi: 'उपलब्ध (पार्टनर द्वारा)',
    pa: 'ਉਪਲਬਧ (ਪਾਰਟਨਰ ਵੱਲੋਂ)',
    haryanvi: 'खाली सै (पार्टनर जरिये)',
  },
  RECENTLY_SYNCHRONIZED: {
    en: 'Recently Synchronized',
    hi: 'हाल ही में अपडेट',
    pa: 'ਹਾਲ ਹੀ ਵਿੱਚ ਅੱਪਡੇਟ',
    haryanvi: 'ताजा अपडेट होया',
  },
  AVAILABILITY_UNCONFIRMED: {
    en: 'Availability Unconfirmed',
    hi: 'उपलब्धता अपुष्ट',
    pa: 'ਉਪਲਬਧਤਾ ਅਪੁਸ਼ਟ',
    haryanvi: 'खाली होने की पुष्टि बाकी',
  },
  EXPIRED: {
    en: 'Expired / Rented Out',
    hi: 'समाप्त / किराये पर गया',
    pa: 'ਮਿਆਦ ਪੁੱਗੀ / ਕਿਰਾਏ ਤੇ ਗਿਆ',
    haryanvi: 'उठ लिया / खाली कोन्या',
  },
};

const VERIFICATION_MAP = {
  FULLY_VERIFIED: {
    en: 'Fully Verified',
    hi: 'पूर्णतः सत्यापित',
    pa: 'ਪੂਰੀ ਤਰ੍ਹਾਂ ਤਸਦੀਕਸ਼ੁਦਾ',
    haryanvi: 'सारा कुछ पक्का जांच्या',
  },
  OWNER_VERIFIED: {
    en: 'Owner Verified',
    hi: 'मालिक सत्यापित',
    pa: 'ਮਾਲਕ ਤਸਦੀਕਸ਼ੁਦਾ',
    haryanvi: 'मालिक जांच्या होया',
  },
  PROPERTY_VERIFIED: {
    en: 'Property Verified',
    hi: 'संपत्ति सत्यापित',
    pa: 'ਜਾਇਦਾਦ ਤਸਦੀਕਸ਼ੁਦਾ',
    haryanvi: 'मकान जांच्या होया',
  },
  AVAILABILITY_CONFIRMED: {
    en: 'Availability Confirmed',
    hi: 'उपलब्धता पुष्ट',
    pa: 'ਉਪਲਬਧਤਾ ਪੁਸ਼ਟੀਸ਼ੁਦਾ',
    haryanvi: 'खालीपन पक्का',
  },
  SOURCE_CONFIRMED: {
    en: 'Source Confirmed',
    hi: 'स्रोत पुष्ट',
    pa: 'ਸਰੋਤ ਪੁਸ਼ਟੀਸ਼ੁਦਾ',
    haryanvi: 'स्रोत पक्का',
  },
  UNVERIFIED: {
    en: 'Unverified',
    hi: 'असत्यापित',
    pa: 'ਅਣ-ਤਸਦੀਕਸ਼ੁਦਾ',
    haryanvi: 'बिना जांच्या',
  },
};

const PARKING_MAP = {
  NONE: { en: 'None specified', hi: 'निर्दिष्ट नहीं', pa: 'ਨਿਰਧਾਰਤ ਨਹੀਂ', haryanvi: 'तय कोन्या' },
  BIKE: { en: 'Two-Wheeler Parking', hi: 'दोपहिया पार्किंग', pa: 'ਦੋ-ਪਹੀਆ ਪਾਰਕਿੰਗ', haryanvi: 'बाइक-स्कूटर खड़ी करण की जगह' },
  CAR_OPEN: { en: 'Open Car Parking', hi: 'खुली कार पार्किंग', pa: 'ਖੁੱਲ੍ਹੀ ਕਾਰ ਪਾਰਕਿੰਗ', haryanvi: 'खुल्ली कार पार्किंग' },
  CAR_COVERED: { en: 'Covered Car Parking', hi: 'ढकी कार पार्किंग', pa: 'ਢੱਕੀ ਹੋਈ ਕਾਰ ਪਾਰਕਿੰਗ', haryanvi: 'छत वाली कार पार्किंग' },
  BOTH: { en: 'Car & Bike Parking', hi: 'कार और बाइक पार्किंग', pa: 'ਕਾਰ ਅਤੇ ਬਾਈਕ ਪਾਰਕਿੰਗ', haryanvi: 'कार अर बाइक दोनों की पार्किंग' },
};

const POSTER_MAP = {
  OWNER: { en: 'Owner', hi: 'मालिक', pa: 'ਮਾਲਕ', haryanvi: 'मकान मालिक' },
  AUTHORIZED_BROKER: { en: 'Authorized Broker', hi: 'अधिकृत ब्रोकर', pa: 'ਅਧਿਕਾਰਤ ਬ੍ਰੋਕਰ', haryanvi: 'मंजूरशुदा ब्रोकर' },
  HOUSING_BOARD: { en: 'Housing Board', hi: 'आवास बोर्ड', pa: 'ਹਾਊਸਿੰਗ ਬੋਰਡ', haryanvi: 'सरकारी आवास बोर्ड' },
  PARTNER_SYNDICATE: { en: 'Partner Feed', hi: 'पार्टनर फ़ीड', pa: 'ਪਾਰਟਨਰ ਫੀਡ', haryanvi: 'पार्टनर स्रोत' },
  PROPERTY_MANAGEMENT: { en: 'Property Management', hi: 'संपत्ति प्रबंधन कंपनी', pa: 'ਪ੍ਰਾਪਰਟੀ ਪ੍ਰਬੰਧਨ', haryanvi: 'मकान संभाल कंपनी' },
  DEVELOPER: { en: 'Builder / Developer', hi: 'बिल्डर / डेवलपर', pa: 'ਬਿਲਡਰ / ਡਿਵੈਲਪਰ', haryanvi: 'बिल्डर / डेवलपर' },
};

const STATE_MAP = {
  'delhi (nct)': { en: 'Delhi (NCT)', hi: 'दिल्ली (NCT)', pa: 'ਦਿੱਲੀ (NCT)', haryanvi: 'दिल्ली (NCT)' },
  delhi: { en: 'Delhi (NCT)', hi: 'दिल्ली (NCT)', pa: 'ਦਿੱਲੀ (NCT)', haryanvi: 'दिल्ली (NCT)' },
  haryana: { en: 'Haryana', hi: 'हरियाणा', pa: 'ਹਰਿਆਣਾ', haryanvi: 'हरियाणा' },
  punjab: { en: 'Punjab', hi: 'पंजाब', pa: 'ਪੰਜਾਬ', haryanvi: 'पंजाब' },
  'himachal pradesh': { en: 'Himachal Pradesh', hi: 'हिमाचल प्रदेश', pa: 'ਹਿਮਾਚਲ ਪ੍ਰਦੇਸ਼', haryanvi: 'हिमाचल प्रदेश' },
  'jammu & kashmir': { en: 'Jammu & Kashmir', hi: 'जम्मू और कश्मीर', pa: 'ਜੰਮੂ ਅਤੇ ਕਸ਼ਮੀਰ', haryanvi: 'जम्मू अर कश्मीर' },
  'jammu and kashmir': { en: 'Jammu & Kashmir', hi: 'जम्मू और कश्मीर', pa: 'ਜੰਮੂ ਅਤੇ ਕਸ਼ਮੀਰ', haryanvi: 'जम्मू अर कश्मीर' },
};

const AMENITY_MAP = {
  'power backup': { hi: 'पावर बैकअप', pa: 'ਪਾਵਰ ਬੈਕਅੱਪ', haryanvi: 'बिजली बैकअप (इन्वर्टर/जेनरेटर)' },
  '24x7 security': { hi: '24x7 सुरक्षा', pa: '24x7 ਸੁਰੱਖਿਆ', haryanvi: 'दिन-रात चौकीदारी' },
  'covered car parking': { hi: 'ढकी कार पार्किंग', pa: 'ਢੱਕੀ ਕਾਰ ਪਾਰਕਿੰਗ', haryanvi: 'छत वाली कार पार्किंग' },
  'gated security': { hi: 'गेटबंद सुरक्षा', pa: 'ਗੇਟਬੰਦ ਸੁਰੱਖਿਆ', haryanvi: 'फाटकबंद सुरक्षा' },
  'gated complex': { hi: 'गेटबंद परिसर', pa: 'ਗੇਟਬੰਦ ਕੰਪਲੈਕਸ', haryanvi: 'गेटबंद कॉलोनी' },
  'children park': { hi: 'बच्चों का पार्क', pa: 'ਬੱਚਿਆਂ ਦਾ ਪਾਰਕ', haryanvi: 'बालकां का पार्क' },
  'community center': { hi: 'सामुदायिक केंद्र', pa: 'ਕਮਿਊਨਿਟੀ ਸੈਂਟਰ', haryanvi: 'कम्युनिटी सेंटर' },
  'covered parking': { hi: 'ढकी पार्किंग', pa: 'ਢੱਕੀ ਪਾਰਕਿੰਗ', haryanvi: 'छत वाली पार्किंग' },
  'png gas': { hi: 'PNG पाइप गैस', pa: 'PNG ਪਾਈਪ ਗੈਸ', haryanvi: 'पाइप वाली रसोई गैस' },
  'modular kitchen': { hi: 'मॉड्यूलर रसोई', pa: 'ਮਾਡਿਊਲਰ ਰਸੋਈ', haryanvi: 'बढ़िया मॉड्यूलर रसोई' },
  'solar inverter': { hi: 'सोलर इन्वर्टर', pa: 'ਸੋਲਰ ਇਨਵਰਟਰ', haryanvi: 'सौर ऊर्जा इन्वर्टर' },
  'hamam heating': { hi: 'हमाम हीटिंग', pa: 'ਹਮਾਮ ਹੀਟਿੰਗ', haryanvi: 'गर्म हमाम व्यवस्था' },
  'wood carved ceiling': { hi: 'लकड़ी की नक्काशीदार छत', pa: 'ਲੱਕੜ ਦੀ ਨੱਕਾਸ਼ੀ ਵਾਲੀ ਛੱਤ', haryanvi: 'लक्कड़ की नक्काशी छत' },
  wifi: { hi: 'वाई-फाई (Wi-Fi)', pa: 'ਵਾਈ-ਫਾਈ (Wi-Fi)', haryanvi: 'वाई-फाई इंटरनेट' },
  ac: { hi: 'एयर कंडीशनिंग (AC)', pa: 'ਏਅਰ ਕੰਡੀਸ਼ਨਰ (AC)', haryanvi: 'एसी (AC)' },
  lift: { hi: 'लिफ्ट सुविधा', pa: 'ਲਿਫਟ ਸਹੂਲਤ', haryanvi: 'लिफ्ट' },
  gym: { hi: 'जिम', pa: 'ਜਿੰਮ', haryanvi: 'जिम / व्यायामशाला' },
  cctv: { hi: 'CCTV निगरानी', pa: 'CCTV ਨਿਗਰਾਨੀ', haryanvi: 'CCTV कैमरे' },
  balcony: { hi: 'बालकनी', pa: 'ਬਾਲਕੋਨੀ', haryanvi: 'बालकनी / छज्जा' },
  park: { hi: 'पार्क / बगीचा', pa: 'ਪਾਰਕ / ਬਗੀਚਾ', haryanvi: 'पार्क' },
  'water purifier': { hi: 'आरओ वॉटर प्यूरीफायर', pa: 'RO ਵਾਟਰ ਪਿਊਰੀਫਾਇਰ', haryanvi: 'पीण के साफ़ पाणी का RO' },
};

const PHRASE_REPLACEMENTS = {
  hi: [
    [/\bfully furnished\b/gi, 'पूरी तरह सुसज्जित'],
    [/\bsemi furnished\b/gi, 'आंशिक सुसज्जित'],
    [/\bunfurnished\b/gi, 'बिना सजावट'],
    [/\bindependent house\b/gi, 'स्वतंत्र मकान'],
    [/\bbuilder floor\b/gi, 'बिल्डर फ्लोर'],
    [/\bapartment\b/gi, 'अपार्टमेंट'],
    [/\bpenthouse\b/gi, 'पेंटहाउस'],
    [/\bvilla\b/gi, 'विला'],
    [/\bprivate terrace\b/gi, 'निजी छत (टेरेस)'],
    [/\bgreen open views\b/gi, 'खुला हरा-भरा दृश्य'],
    [/\bwide internal roads\b/gi, 'चौड़ी आंतरिक सड़कें'],
    [/\bround-the-clock water supply\b/gi, '24 घंटे पानी की आपूर्ति'],
    [/\bquick commute\b/gi, 'आसान आवागमन'],
    [/\bgated complex\b/gi, 'गेटबंद आवासीय परिसर'],
    [/\bmetro connectivity\b/gi, 'मेट्रो कनेक्टिविटी'],
    [/\bnatural light\b/gi, 'प्राकृतिक रोशनी'],
    [/\bmodular kitchen\b/gi, 'मॉड्यूलर रसोई'],
    [/\bbalconies\b/gi, 'बालकनियाँ'],
    [/\bbalcony\b/gi, 'बालकनी'],
    [/\bbedroom\b/gi, 'बेडरूम'],
  ],
  pa: [
    [/\bfully furnished\b/gi, 'ਪੂਰੀ ਤਰ੍ਹਾਂ ਸਜਾਇਆ ਹੋਇਆ'],
    [/\bsemi furnished\b/gi, 'ਅੱਧ-ਸਜਾਇਆ'],
    [/\bunfurnished\b/gi, 'ਬਿਨਾਂ ਫਰਨੀਚਰ'],
    [/\bindependent house\b/gi, 'ਸੁਤੰਤਰ ਘਰ'],
    [/\bbuilder floor\b/gi, 'ਬਿਲਡਰ ਫਲੋਰ'],
    [/\bapartment\b/gi, 'ਅਪਾਰਟਮੈਂਟ'],
    [/\bpenthouse\b/gi, 'ਪੈਂਟਹਾਊਸ'],
    [/\bvilla\b/gi, 'ਵਿਲਾ'],
    [/\bprivate terrace\b/gi, 'ਨਿੱਜੀ ਛੱਤ (ਟੈਰੇਸ)'],
    [/\bgreen open views\b/gi, 'ਖੁੱਲ੍ਹਾ ਹਰਿਆਵਲ ਦ੍ਰਿਸ਼'],
    [/\bwide internal roads\b/gi, 'ਚੌੜੀਆਂ ਅੰਦਰੂਨੀ ਸੜਕਾਂ'],
    [/\bround-the-clock water supply\b/gi, '24 ਘੰਟੇ ਪਾਣੀ ਦੀ ਸਪਲਾਈ'],
    [/\bquick commute\b/gi, 'ਸੌਖੀ ਆਵਾਜਾਈ'],
    [/\bgated complex\b/gi, 'ਗੇਟਬੰਦ ਰਿਹਾਇਸ਼ੀ ਕੰਪਲੈਕਸ'],
    [/\bmetro connectivity\b/gi, 'ਮੈਟਰੋ ਕਨੈਕਟੀਵਿਟੀ'],
    [/\bnatural light\b/gi, 'ਕੁਦਰਤੀ ਰੌਸ਼ਨੀ'],
    [/\bmodular kitchen\b/gi, 'ਮਾਡਿਊਲਰ ਰਸੋਈ'],
    [/\bbalconies\b/gi, 'ਬਾਲਕੋਨੀਆਂ'],
    [/\bbalcony\b/gi, 'ਬਾਲਕੋਨੀ'],
    [/\bbedroom\b/gi, 'ਬੈੱਡਰੂਮ'],
  ],
  haryanvi: [
    [/\bfully furnished\b/gi, 'पूरा सामान लाग्या होया'],
    [/\bsemi furnished\b/gi, 'आधा सामान लाग्या होया'],
    [/\bunfurnished\b/gi, 'बिना सामान के'],
    [/\bindependent house\b/gi, 'खुल्ला स्वतंत्र मकान'],
    [/\bbuilder floor\b/gi, 'बिल्डर फ्लोर'],
    [/\bapartment\b/gi, 'फ्लैट'],
    [/\bpenthouse\b/gi, 'पेंटहाउस'],
    [/\bvilla\b/gi, 'बड़ी कोठी'],
    [/\bprivate terrace\b/gi, 'अलग खुल्ली छत'],
    [/\bgreen open views\b/gi, 'खुल्ला हरियाली नजारा'],
    [/\bwide internal roads\b/gi, 'चौड़ी भीतरी सड़क'],
    [/\bround-the-clock water supply\b/gi, 'दिन-रात साफ़ पाणी की सप्लाई'],
    [/\bquick commute\b/gi, 'आणे-जाणे की बढ़िया सवारी'],
    [/\bgated complex\b/gi, 'फाटकबंद बढ़िया कॉलोनी'],
    [/\bmetro connectivity\b/gi, 'मेट्रो की सीधी पहुंच'],
    [/\bnatural light\b/gi, 'असली धूप अर हवा'],
    [/\bmodular kitchen\b/gi, 'बढ़िया मॉड्यूलर रसोई'],
    [/\bbalconies\b/gi, 'बालकनी'],
    [/\bbalcony\b/gi, 'छज्जा'],
    [/\bbedroom\b/gi, 'कमरा'],
  ],
};

export function normalizeLang(lang) {
  if (!lang) return 'en';
  const base = String(lang).toLowerCase().split('-')[0];
  if (['en', 'hi', 'pa', 'haryanvi'].includes(base)) return base;
  return 'en';
}

export function getLocaleTag(lang) {
  const code = normalizeLang(lang);
  if (code === 'pa') return 'pa-IN';
  if (code === 'hi' || code === 'haryanvi') return 'hi-IN';
  return 'en-IN';
}

export function formatLocalizedDate(dateInput, lang, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  if (!dateInput) return '';
  try {
    return new Date(dateInput).toLocaleDateString(getLocaleTag(lang), options);
  } catch {
    return String(dateInput);
  }
}

export function translateCategory(category, lang) {
  const l = normalizeLang(lang);
  const key = String(category || 'APARTMENT').toUpperCase();
  return CATEGORY_MAP[key]?.[l] || CATEGORY_MAP[key]?.en || String(category || 'Residence').replace(/_/g, ' ');
}

export function translateFurnishing(furnishing, lang) {
  const l = normalizeLang(lang);
  const key = String(furnishing || 'UNFURNISHED').toUpperCase();
  return FURNISHING_MAP[key]?.[l] || FURNISHING_MAP[key]?.en || String(furnishing).replace(/_/g, ' ');
}

export function translateAvailability(status, lang) {
  const l = normalizeLang(lang);
  const key = String(status || 'RECENTLY_SYNCHRONIZED').toUpperCase();
  return AVAILABILITY_MAP[key]?.[l] || AVAILABILITY_MAP[key]?.en || String(status).replace(/_/g, ' ');
}

export function translateVerificationStatus(status, lang) {
  const l = normalizeLang(lang);
  const key = String(status || 'UNVERIFIED').toUpperCase();
  return VERIFICATION_MAP[key]?.[l] || VERIFICATION_MAP[key]?.en || String(status).replace(/_/g, ' ');
}

export function translateParking(parking, lang) {
  const l = normalizeLang(lang);
  const key = String(parking || 'NONE').toUpperCase();
  return PARKING_MAP[key]?.[l] || PARKING_MAP[key]?.en || String(parking).replace(/_/g, ' ');
}

export function translatePosterCategory(poster, lang) {
  const l = normalizeLang(lang);
  const key = String(poster || 'OWNER').toUpperCase();
  return POSTER_MAP[key]?.[l] || POSTER_MAP[key]?.en || String(poster).replace(/_/g, ' ');
}

export function translateStateName(stateName, lang) {
  const l = normalizeLang(lang);
  const key = String(stateName || '').trim().toLowerCase();
  return STATE_MAP[key]?.[l] || stateName || '';
}

export function translateAmenity(amenity, lang) {
  const l = normalizeLang(lang);
  if (l === 'en') return amenity;
  const key = String(amenity || '').trim().toLowerCase();
  return AMENITY_MAP[key]?.[l] || amenity;
}

/**
 * Generates localized structured title line (e.g. "2 बेडरूम अपार्टमेंट" / "2 ਬੈੱਡਰੂਮ ਅਪਾਰਟਮੈਂਟ" / "2 कमरां का फ्लैट")
 * while strictly keeping city & locality names untouched.
 */
export function buildLocalizedPropertyHeadline(property, lang) {
  const l = normalizeLang(lang);
  const bhk = property?.bedrooms || 1;
  const cat = translateCategory(property?.category, l);
  const locality = property?.location?.locality || '';
  const city = property?.location?.city || '';
  const place = locality && city ? `${locality}, ${city}` : locality || city;

  if (l === 'en') {
    return property?.title || `${bhk} Bedroom ${cat}`;
  }
  if (l === 'hi') {
    return `${bhk} बेडरूम ${cat}${place ? ` — ${place}` : ''}`;
  }
  if (l === 'pa') {
    return `${bhk} ਬੈੱਡਰੂਮ ${cat}${place ? ` — ${place}` : ''}`;
  }
  return `${bhk} कमरां का ${cat}${place ? ` — ${place}` : ''}`;
}

/**
 * Builds an honest structured + phrase-translated summary for non-English languages
 * while preserving the original description text verbatim alongside it.
 */
export function translatePropertyDescription(description, property, lang) {
  const l = normalizeLang(lang);
  const original = description || '';
  if (l === 'en' || !original) {
    return { isTranslated: false, translatedText: original, originalText: original };
  }

  let adapted = original;
  const rules = PHRASE_REPLACEMENTS[l] || [];
  for (const [regex, replacement] of rules) {
    adapted = adapted.replace(regex, replacement);
  }

  const bhk = property?.bedrooms || 1;
  const cat = translateCategory(property?.category, l);
  const furn = translateFurnishing(property?.furnishing, l);
  const avail = translateAvailability(property?.availabilityStatus, l);
  const locality = property?.location?.locality || '';
  const city = property?.location?.city || '';
  const stateLabel = translateStateName(property?.location?.state, l);

  let headerSummary = '';
  if (l === 'hi') {
    headerSummary = `${bhk} बेडरूम ${cat} (${furn}) — स्थान: ${locality}, ${city}, ${stateLabel}। स्थिति: ${avail}।`;
  } else if (l === 'pa') {
    headerSummary = `${bhk} ਬੈੱਡਰੂਮ ${cat} (${furn}) — ਟਿਕਾਣਾ: ${locality}, ${city}, ${stateLabel}। ਸਥਿਤੀ: ${avail}।`;
  } else {
    headerSummary = `${bhk} कमरां का ${cat} (${furn}) — जगह: ${locality}, ${city}, ${stateLabel}। हाल: ${avail}।`;
  }

  return {
    isTranslated: true,
    translatedText: `${headerSummary}\n${adapted}`,
    originalText: original,
  };
}
