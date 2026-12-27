export interface StateRecord {
  code: string;
  name: string;
  region: string;
  isUT: boolean;
  defaultLanguage: string;
  cities: string[];
}

export interface HeadquartersRecord {
  id: string;
  name: string;
  code: string;
  zone: string;
  city: string;
  stateCode: string;
  branchCountNote: string;
  email: string;
}

export interface ProductRecord {
  id: string;
  name: string;
  hindiName: string;
  category:
    | "Indian Meals"
    | "South Indian"
    | "North Indian"
    | "Fast Food"
    | "Beverages"
    | "Ice Cream & Desserts"
    | "Hotel Essentials";
  originStateCode: string | null;
  originStateName: string;
  description: string;
  regularPrice: number;
  unit: string;
  isFamousRegional: boolean;
  image?: string;
  aliases: string[];
}

export interface FestivalPreset {
  id: string;
  name: string;
  region: string;
  discountPercent: number;
  bannerMessage: string;
  bannerBg: string;
  accentColor: string;
  dateNote: string;
}

export const HERO_IMAGE = "/src/assets/images/hero_indian_feast_1798354049422.jpg";
export const CATERING_IMAGE = "/src/assets/images/dish_catering_banquet_1798354050284.jpg";

export const INDIAN_LANGUAGES: string[] = [
  "English",
  "Hindi",
  "Bengali",
  "Marathi",
  "Gujarati",
  "Punjabi",
  "Tamil",
  "Telugu",
  "Kannada",
  "Malayalam",
  "Odia",
  "Assamese",
  "Urdu",
  "Sanskrit",
  "Kashmiri",
  "Konkani",
  "Manipuri",
  "Nepali",
  "Bodo",
  "Dogri",
  "Maithili",
  "Santali",
];

export const STATES_AND_UTS: StateRecord[] = [
  { code: "AP", name: "Andhra Pradesh", region: "South India", isUT: false, defaultLanguage: "Telugu", cities: ["Visakhapatnam", "Vijayawada", "Tirupati"] },
  { code: "AR", name: "Arunachal Pradesh", region: "Northeast India", isUT: false, defaultLanguage: "English", cities: ["Itanagar", "Tawang"] },
  { code: "AS", name: "Assam", region: "Northeast India", isUT: false, defaultLanguage: "Assamese", cities: ["Guwahati", "Dibrugarh", "Silchar"] },
  { code: "BR", name: "Bihar", region: "East India", isUT: false, defaultLanguage: "Hindi", cities: ["Patna", "Gaya", "Muzaffarpur"] },
  { code: "CG", name: "Chhattisgarh", region: "Central India", isUT: false, defaultLanguage: "Hindi", cities: ["Raipur", "Bilaspur"] },
  { code: "GA", name: "Goa", region: "West India", isUT: false, defaultLanguage: "Konkani", cities: ["Panaji", "Margao", "Vasco"] },
  { code: "GJ", name: "Gujarat", region: "West India", isUT: false, defaultLanguage: "Gujarati", cities: ["Ahmedabad", "Surat", "Vadodara"] },
  { code: "HR", name: "Haryana", region: "North India", isUT: false, defaultLanguage: "Hindi", cities: ["Gurugram", "Faridabad", "Karnal"] },
  { code: "HP", name: "Himachal Pradesh", region: "North India", isUT: false, defaultLanguage: "Hindi", cities: ["Shimla", "Manali", "Dharamshala"] },
  { code: "JH", name: "Jharkhand", region: "East India", isUT: false, defaultLanguage: "Hindi", cities: ["Ranchi", "Jamshedpur"] },
  { code: "KA", name: "Karnataka", region: "South India", isUT: false, defaultLanguage: "Kannada", cities: ["Bengaluru", "Mysuru", "Mangaluru"] },
  { code: "KL", name: "Kerala", region: "South India", isUT: false, defaultLanguage: "Malayalam", cities: ["Kochi", "Thiruvananthapuram", "Kozhikode"] },
  { code: "MP", name: "Madhya Pradesh", region: "Central India", isUT: false, defaultLanguage: "Hindi", cities: ["Indore", "Bhopal", "Ujjain", "Gwalior"] },
  { code: "MH", name: "Maharashtra", region: "West India", isUT: false, defaultLanguage: "Marathi", cities: ["Mumbai", "Pune", "Nagpur"] },
  { code: "MN", name: "Manipur", region: "Northeast India", isUT: false, defaultLanguage: "Manipuri", cities: ["Imphal"] },
  { code: "ML", name: "Meghalaya", region: "Northeast India", isUT: false, defaultLanguage: "English", cities: ["Shillong"] },
  { code: "MZ", name: "Mizoram", region: "Northeast India", isUT: false, defaultLanguage: "English", cities: ["Aizawl"] },
  { code: "NL", name: "Nagaland", region: "Northeast India", isUT: false, defaultLanguage: "English", cities: ["Kohima", "Dimapur"] },
  { code: "OD", name: "Odisha", region: "East India", isUT: false, defaultLanguage: "Odia", cities: ["Bhubaneswar", "Cuttack", "Puri"] },
  { code: "PB", name: "Punjab", region: "North India", isUT: false, defaultLanguage: "Punjabi", cities: ["Amritsar", "Ludhiana", "Jalandhar"] },
  { code: "RJ", name: "Rajasthan", region: "North India", isUT: false, defaultLanguage: "Hindi", cities: ["Jaipur", "Udaipur", "Jodhpur"] },
  { code: "SK", name: "Sikkim", region: "Northeast India", isUT: false, defaultLanguage: "Nepali", cities: ["Gangtok"] },
  { code: "TN", name: "Tamil Nadu", region: "South India", isUT: false, defaultLanguage: "Tamil", cities: ["Chennai", "Coimbatore", "Madurai"] },
  { code: "TS", name: "Telangana", region: "South India", isUT: false, defaultLanguage: "Telugu", cities: ["Hyderabad", "Warangal"] },
  { code: "TR", name: "Tripura", region: "Northeast India", isUT: false, defaultLanguage: "Bengali", cities: ["Agartala"] },
  { code: "UP", name: "Uttar Pradesh", region: "North India", isUT: false, defaultLanguage: "Hindi", cities: ["Lucknow", "Varanasi", "Noida", "Agra"] },
  { code: "UK", name: "Uttarakhand", region: "North India", isUT: false, defaultLanguage: "Hindi", cities: ["Dehradun", "Rishikesh", "Haridwar"] },
  { code: "WB", name: "West Bengal", region: "East India", isUT: false, defaultLanguage: "Bengali", cities: ["Kolkata", "Siliguri", "Darjeeling"] },
  { code: "AN", name: "Andaman and Nicobar Islands", region: "Union Territory", isUT: true, defaultLanguage: "Hindi", cities: ["Sri Vijaya Puram"] },
  { code: "CH", name: "Chandigarh", region: "Union Territory", isUT: true, defaultLanguage: "Punjabi", cities: ["Chandigarh"] },
  { code: "DN", name: "Dadra and Nagar Haveli and Daman and Diu", region: "Union Territory", isUT: true, defaultLanguage: "Gujarati", cities: ["Daman", "Silvassa"] },
  { code: "DL", name: "Delhi (NCT)", region: "North India", isUT: true, defaultLanguage: "Hindi", cities: ["New Delhi", "Dwarka", "Rohini"] },
  { code: "JK", name: "Jammu and Kashmir", region: "North India", isUT: true, defaultLanguage: "Urdu", cities: ["Srinagar", "Jammu"] },
  { code: "LA", name: "Ladakh", region: "North India", isUT: true, defaultLanguage: "Hindi", cities: ["Leh"] },
  { code: "LD", name: "Lakshadweep", region: "Union Territory", isUT: true, defaultLanguage: "Malayalam", cities: ["Kavaratti"] },
  { code: "PY", name: "Puducherry", region: "South India", isUT: true, defaultLanguage: "Tamil", cities: ["Puducherry"] },
];

export const PROPOSED_HEADQUARTERS: HeadquartersRecord[] = [
  { id: "hq-del", name: "North India HQ", code: "BB-HQ-DEL", zone: "North Zone", city: "New Delhi", stateCode: "DL", branchCountNote: "Configurable proposal", email: "north-hq@example.invalid" },
  { id: "hq-idr", name: "Central India HQ", code: "BB-HQ-IDR", zone: "Central Zone", city: "Indore", stateCode: "MP", branchCountNote: "Configurable proposal", email: "central-hq@example.invalid" },
  { id: "hq-bom", name: "West India HQ", code: "BB-HQ-BOM", zone: "West Zone", city: "Mumbai", stateCode: "MH", branchCountNote: "Configurable proposal", email: "west-hq@example.invalid" },
  { id: "hq-blr", name: "South India HQ", code: "BB-HQ-BLR", zone: "South Zone", city: "Bengaluru", stateCode: "KA", branchCountNote: "Configurable proposal", email: "south-hq@example.invalid" },
  { id: "hq-ccu", name: "East India HQ", code: "BB-HQ-CCU", zone: "East Zone", city: "Kolkata", stateCode: "WB", branchCountNote: "Configurable proposal", email: "east-hq@example.invalid" },
  { id: "hq-gau", name: "Northeast India HQ", code: "BB-HQ-GAU", zone: "Northeast Zone", city: "Guwahati", stateCode: "AS", branchCountNote: "Configurable proposal", email: "ne-hq@example.invalid" },
];

export const SERVICE_TYPES: string[] = [
  "Restaurant Dining",
  "Hotel Room Service",
  "Dhaba & Highway Stop",
  "Cafe & Beverages",
  "Wedding & Event Catering",
  "Takeaway & Parcel",
];

export const PRODUCTS: ProductRecord[] = [
  {
    id: "p-poha",
    name: "Indori Poha & Jalebi",
    hindiName: "इंदौरी पोहा जलेबी",
    category: "Indian Meals",
    originStateCode: "MP",
    originStateName: "Madhya Pradesh",
    description: "Steamed flattened rice garnished with crisp sev, pomegranate, lime, and saffron jalebi.",
    regularPrice: 120,
    unit: "Plate",
    isFamousRegional: true,
    image: "/src/assets/images/dish_indori_poha_1798354051298.jpg",
    aliases: ["poha", "indori poha", "jalebi", "पोहा", "जलेबी"],
  },
  {
    id: "p-dosa",
    name: "Masala Dosa",
    hindiName: "मसाला डोसा",
    category: "South Indian",
    originStateCode: "TN",
    originStateName: "Tamil Nadu",
    description: "Crisp golden crepe rolled on a banana leaf with spiced potato masala, chutneys, and sambar.",
    regularPrice: 110,
    unit: "Plate",
    isFamousRegional: true,
    image: "/src/assets/images/dish_masala_dosa_1798354049025.jpg",
    aliases: ["masala dosa", "dosa", "dosas", "मसाला डोसा", "डोसा"],
  },
  {
    id: "p-dalbaati",
    name: "Dal Baati Churma",
    hindiName: "दाल बाटी चूरमा",
    category: "North Indian",
    originStateCode: "RJ",
    originStateName: "Rajasthan",
    description: "Baked whole-wheat baatis glistening in ghee paired with spiced lentil dal and almond churma.",
    regularPrice: 240,
    unit: "Plate",
    isFamousRegional: true,
    image: "/src/assets/images/dish_dal_baati_1798354051133.jpg",
    aliases: ["dal baati", "dal baati churma", "baati", "दाल बाटी"],
  },
  {
    id: "p-thali",
    name: "Special Royal Veg Thali",
    hindiName: "स्पेशल वेज थाली",
    category: "Indian Meals",
    originStateCode: "UP",
    originStateName: "Uttar Pradesh",
    description: "Paneer butter masala, slow-cooked dal makhani, jeera rice, butter roti, raita, and gulab jamun.",
    regularPrice: 290,
    unit: "Plate",
    isFamousRegional: false,
    image: "/src/assets/images/dish_paneer_thali_1798354052112.jpg",
    aliases: ["thali", "veg thali", "special thali", "paneer", "थाली"],
  },
  {
    id: "p-dhokla",
    name: "Khaman Dhokla",
    hindiName: "खमण ढोकला",
    category: "Indian Meals",
    originStateCode: "GJ",
    originStateName: "Gujarat",
    description: "Soft steamed gram flour squares tempered with mustard seeds, green chili, and coriander.",
    regularPrice: 95,
    unit: "Plate",
    isFamousRegional: true,
    aliases: ["dhokla", "khaman", "ढोकला", "खमण"],
  },
  {
    id: "p-vadapav",
    name: "Mumbai Vada Pav",
    hindiName: "वड़ा पाव",
    category: "Fast Food",
    originStateCode: "MH",
    originStateName: "Maharashtra",
    description: "Spiced potato fritter inside soft ladi pav with dry garlic chutney and fried green chili.",
    regularPrice: 60,
    unit: "Plate",
    isFamousRegional: true,
    aliases: ["vada pav", "vadapav", "वड़ा पाव"],
  },
  {
    id: "p-litti",
    name: "Litti Chokha",
    hindiName: "लिट्टी चोखा",
    category: "North Indian",
    originStateCode: "BR",
    originStateName: "Bihar",
    description: "Roasted wheat dough spheres stuffed with sattu and served with smoky roasted brinjal chokha.",
    regularPrice: 130,
    unit: "Plate",
    isFamousRegional: true,
    aliases: ["litti chokha", "litti", "लिट्टी चोखा", "लिट्टी"],
  },
  {
    id: "p-rasgulla",
    name: "Rasgulla & Mishti Doi",
    hindiName: "रसगुल्ला मिष्टी दोई",
    category: "Ice Cream & Desserts",
    originStateCode: "WB",
    originStateName: "West Bengal",
    description: "Delicate chhena spheres in cardamom syrup paired with caramelized earthen-pot yogurt.",
    regularPrice: 140,
    unit: "Plate",
    isFamousRegional: true,
    aliases: ["rasgulla", "mishti doi", "dessert", "रसगुल्ला"],
  },
  {
    id: "p-chai",
    name: "Assam Masala Chai",
    hindiName: "मसाला चाय",
    category: "Beverages",
    originStateCode: "AS",
    originStateName: "Assam",
    description: "Strong CTC Assam tea brewed with crushed green cardamom, ginger, and creamy milk.",
    regularPrice: 35,
    unit: "Glass",
    isFamousRegional: true,
    aliases: ["chai", "tea", "teas", "masala chai", "चाय"],
  },
  {
    id: "p-water",
    name: "Mineral Water Bottle",
    hindiName: "पानी की बोतल",
    category: "Hotel Essentials",
    originStateCode: null,
    originStateName: "All India",
    description: "Sealed 1L packaged drinking water bottle for restaurants, events, and hotel room service.",
    regularPrice: 20,
    unit: "Bottle",
    isFamousRegional: false,
    aliases: ["water", "water bottle", "mineral water", "पानी की बोतल", "पानी", "बोतल"],
  },
];

export const FESTIVAL_PRESETS: FestivalPreset[] = [
  {
    id: "normal",
    name: "Normal Day",
    region: "All India",
    discountPercent: 0,
    bannerMessage: "Regular menu pricing active · 10% home-region discount applies to eligible state specialties.",
    bannerBg: "#143628",
    accentColor: "#e8a848",
    dateNote: "Standard calendar day",
  },
  {
    id: "diwali",
    name: "Diwali",
    region: "All India",
    discountPercent: 15,
    bannerMessage: "Festive celebration savings of 15% on eligible meals, sweets, and thalis.",
    bannerBg: "#2e1f14",
    accentColor: "#f3b34c",
    dateNote: "Configurable lunar date",
  },
  {
    id: "holi",
    name: "Holi",
    region: "North & Central India",
    discountPercent: 12,
    bannerMessage: "Seasonal Holi menu savings of 12% on snacks, sweets, and beverages.",
    bannerBg: "#2a1e2e",
    accentColor: "#f4a36c",
    dateNote: "Configurable lunar date",
  },
  {
    id: "pongal",
    name: "Pongal",
    region: "South India",
    discountPercent: 12,
    bannerMessage: "Harvest celebration savings of 12% on South Indian platters and dining.",
    bannerBg: "#1c3322",
    accentColor: "#e7c162",
    dateNote: "Configurable annual date",
  },
  {
    id: "puja",
    name: "Durga Puja",
    region: "East India",
    discountPercent: 15,
    bannerMessage: "Pandal feast & sweet box celebration savings of 15% across eligible menus.",
    bannerBg: "#3a1919",
    accentColor: "#f0b95b",
    dateNote: "Configurable lunar date",
  },
  {
    id: "newyear",
    name: "New Year",
    region: "All India",
    discountPercent: 10,
    bannerMessage: "New Year celebration savings of 10% on group dining and catering orders.",
    bannerBg: "#162432",
    accentColor: "#e8b95c",
    dateNote: "Configurable annual date",
  },
];

export const CATERING_PACKAGES = [
  { id: "classic", name: "Classic Regional Vegetarian", perPlate: 450, desc: "2 starters, 3 main dishes, dal, rice, assorted breads, dessert." },
  { id: "royal", name: "Royal Wedding Banquet", perPlate: 780, desc: "Live chaat counter, 4 starters, 5 mains, biryani, 3 desserts, welcome drinks." },
  { id: "corporate", name: "Corporate Event Buffet", perPlate: 520, desc: "High-tea snacks, balanced lunch spread, beverages, and packaged water." },
];

export const UI_TRANSLATIONS: Record<string, {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaPrimary: string;
  flavoursHeading: string;
}> = {
  English: {
    heroKicker: "All-India Smart Hospitality Platform",
    heroTitle: "One India. Every Taste. Every Celebration.",
    heroSubtitle: "Connecting hotels, restaurants, dhabas, cafes, catering organizers, and guests across all 28 Indian states and 8 union territories.",
    ctaPrimary: "Select Your Region",
    flavoursHeading: "Discover India's Famous Flavours",
  },
  Hindi: {
    heroKicker: "अखिल भारतीय स्मार्ट आतिथ्य मंच",
    heroTitle: "एक भारत। हर स्वाद। हर उत्सव।",
    heroSubtitle: "सभी 28 राज्यों और 8 केंद्र शासित प्रदेशों के होटलों, रेस्तरां, ढाबों, कैफे और कैटरिंग सेवाओं को एक डिजिटल मंच पर जोड़ता है।",
    ctaPrimary: "अपना क्षेत्र चुनें",
    flavoursHeading: "भारत के प्रसिद्ध स्वादों की खोज करें",
  },
  Bengali: {
    heroKicker: "সর্বভারতীয় স্মার্ট আতিথেয়তা প্ল্যাটফর্ম",
    heroTitle: "এক ভারত। প্রতিটি স্বাদ। প্রতিটি উৎসব।",
    heroSubtitle: "ভারতের ২৮টি রাজ্য ও ৮টি কেন্দ্রশাসিত অঞ্চলের হোটেল, রেস্তোরাঁ, ধাবা ও ক্যাটারিং সেবাকে একত্রিত করছে।",
    ctaPrimary: "আপনার অঞ্চল নির্বাচন করুন",
    flavoursHeading: "ভারতের বিখ্যাত স্বাদ অন্বেষণ করুন",
  },
  Marathi: {
    heroKicker: "अखिल भारतीय स्मार्ट आदरातिथ्य मंच",
    heroTitle: "एक भारत. प्रत्येक चव. प्रत्येक उत्सव.",
    heroSubtitle: "सर्व २८ राज्ये आणि ८ केंद्रशासित प्रदेशांमधील हॉटेल्स, रेस्टॉरंट्स, ढाबे आणि केटरिंग सेवा एकत्र जोडणारा मंच.",
    ctaPrimary: "तुमचा विभाग निवडा",
    flavoursHeading: "भारतातील प्रसिद्ध पदार्थांचा शोध घ्या",
  },
  Gujarati: {
    heroKicker: "અખિલ ભારતીય સ્માર્ટ હોસ્પિટાલિટી પ્લેટફોર્મ",
    heroTitle: "એક ભારત. દરેક સ્વાદ. દરેક ઉજવણી.",
    heroSubtitle: "ભારતના ૨૮ રાજ્યો અને ૮ કેન્દ્રશાસિત પ્રદેશોના હોટેલ, રેસ્ટોરન્ટ અને કેટરિંગ વ્યવસાયોને જોડતું પ્લેટફોર્મ.",
    ctaPrimary: "તમારો વિસ્તાર પસંદ કરો",
    flavoursHeading: "ભારતના પ્રખ્યાત સ્વાદ શોધો",
  },
  Tamil: {
    heroKicker: "அகில இந்திய விருந்தோம்பல் தளம்",
    heroTitle: "ஒரே இந்தியா. ஒவ்வொரு சுவையும். ஒவ்வொரு கொண்டாட்டமும்.",
    heroSubtitle: "இந்தியாவின் 28 மாநிலங்கள் மற்றும் 8 யூனியன் பிரதேசங்களில் உள்ள உணவகங்கள் மற்றும் கேட்டரிங் சேவைகளை இணைக்கிறது.",
    ctaPrimary: "உங்கள் பகுதியைத் தேர்ந்தெடுக்கவும்",
    flavoursHeading: "இந்தியாவின் புகழ்பெற்ற சுவைகளைக் கண்டறியுங்கள்",
  },
  Telugu: {
    heroKicker: "అఖిల భారత ఆతిథ్య వేదిక",
    heroTitle: "ఒకే భారతం. ప్రతి రుచి. ప్రతి వేడుక.",
    heroSubtitle: "28 రాష్ట్రాలు మరియు 8 కేంద్రపాలిత ప్రాంతాలలో హోటళ్లు, రెస్టారెంట్లు మరియు క్యాటరింగ్ సేవలను కలుపుతోంది.",
    ctaPrimary: "మీ ప్రాంతాన్ని ఎంచుకోండి",
    flavoursHeading: "భారతదేశ ప్రసిద్ధ రుచులను అన్వేషించండి",
  },
};

export const REGIONAL_DISCOUNT_PERCENT = 10;

export function calculateProductPricing(
  product: ProductRecord,
  selectedStateCode: string,
  festivalDiscountPct: number
) {
  const isHomeRegion =
    Boolean(selectedStateCode) &&
    product.isFamousRegional &&
    product.originStateCode === selectedStateCode;

  const regionalPct = isHomeRegion ? REGIONAL_DISCOUNT_PERCENT : 0;
  // Transparent Phase 1 policy: apply the single highest discount, never double-discount.
  const effectivePct = Math.max(regionalPct, festivalDiscountPct);
  const appliedSource: "none" | "regional" | "festival" =
    effectivePct === 0
      ? "none"
      : regionalPct >= festivalDiscountPct
        ? "regional"
        : "festival";

  const discountAmount = Math.round(((product.regularPrice * effectivePct) / 100) * 100) / 100;
  const finalPrice = Math.round((product.regularPrice - discountAmount) * 100) / 100;

  return {
    isHomeRegion,
    regionalPct,
    festivalPct: festivalDiscountPct,
    effectivePct,
    appliedSource,
    discountAmount,
    finalPrice,
  };
}
