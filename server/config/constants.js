const LANGUAGE_ROOMS = [
  { slug: 'hindi',     name: 'Hindi',     nativeName: 'हिन्दी',    type: 'language', icon: '🔵', description: 'हिन्दी में बात करें' },
  { slug: 'tamil',     name: 'Tamil',     nativeName: 'தமிழ்',    type: 'language', icon: '🟠', description: 'தமிழில் பேசுங்கள்' },
  { slug: 'telugu',    name: 'Telugu',    nativeName: 'తెలుగు',   type: 'language', icon: '🟢', description: 'తెలుగులో మాట్లాడండి' },
  { slug: 'kannada',   name: 'Kannada',   nativeName: 'ಕನ್ನಡ',   type: 'language', icon: '🔴', description: 'ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ' },
  { slug: 'bengali',   name: 'Bengali',   nativeName: 'বাংলা',   type: 'language', icon: '🟡', description: 'বাংলায় কথা বলুন' },
  { slug: 'marathi',   name: 'Marathi',   nativeName: 'मराठी',    type: 'language', icon: '🟣', description: 'मराठीत बोला' },
  { slug: 'punjabi',   name: 'Punjabi',   nativeName: 'ਪੰਜਾਬੀ',  type: 'language', icon: '🟤', description: 'ਪੰਜਾਬੀ ਵਿੱਚ ਗੱਲ ਕਰੋ' },
  { slug: 'gujarati',  name: 'Gujarati',  nativeName: 'ગુજરાતી', type: 'language', icon: '⚪', description: 'ગુજરાતીમાં વાત કરો' },
  { slug: 'malayalam', name: 'Malayalam', nativeName: 'മലയാളം',  type: 'language', icon: '🔶', description: 'മലയാളത്തിൽ സംസാരിക്കൂ' },
  { slug: 'english',   name: 'English',   nativeName: 'English',  type: 'language', icon: '🔷', description: 'Talk in English' },
];

const TOPIC_ROOMS = [
  { slug: 'politics',  name: 'Politics',  nativeName: 'राजनीति',  type: 'topic', icon: '🏛️', description: 'Indian politics and governance' },
  { slug: 'cricket',   name: 'Cricket',   nativeName: 'क्रिकेट', type: 'topic', icon: '🏏', description: 'Cricket news, matches and debates' },
  { slug: 'bollywood', name: 'Cinema',    nativeName: 'बॉलीवुड', type: 'topic', icon: '🎬', description: 'Bollywood, regional cinema and OTT' },
  { slug: 'tech',      name: 'Tech',      nativeName: 'टेक',      type: 'topic', icon: '💻', description: 'Indian tech industry and startups' },
  { slug: 'food',      name: 'Food',      nativeName: 'खाना',     type: 'topic', icon: '🍛', description: 'Indian food, recipes and restaurants' },
  { slug: 'travel',    name: 'Travel',    nativeName: 'यात्रा',   type: 'topic', icon: '✈️', description: 'Travel destinations across India' },
  { slug: 'business',  name: 'Business',  nativeName: 'व्यापार', type: 'topic', icon: '💼', description: 'Business, economy and finance' },
  { slug: 'sports',    name: 'Sports',    nativeName: 'खेल',      type: 'topic', icon: '⚽', description: 'All sports except cricket' },
];

const ALL_ROOMS = [...LANGUAGE_ROOMS, ...TOPIC_ROOMS];

const LANGUAGES = LANGUAGE_ROOMS.map(r => r.slug);
const TOPICS = TOPIC_ROOMS.map(r => r.slug);

module.exports = { LANGUAGE_ROOMS, TOPIC_ROOMS, ALL_ROOMS, LANGUAGES, TOPICS };
