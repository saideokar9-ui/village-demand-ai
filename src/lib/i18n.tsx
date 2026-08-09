import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  kn as knExtra,
  ml as mlExtra,
  bho as bhoExtra,
  hry as hryExtra,
  NEW_KEYS_EN,
} from "@/lib/i18n-langs";
import { tx } from "@/lib/dyn-i18n";

export type Lang = "en" | "mr" | "ta" | "te" | "kn" | "ml" | "bho" | "hry";

export const LANGUAGES: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "mr", label: "Marathi", native: "मराठी" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ml", label: "Malayalam", native: "മലയാളം" },
  { code: "bho", label: "Bhojpuri", native: "भोजपुरी" },
  { code: "hry", label: "Haryanvi", native: "हरियाणवी" },
];

type Dict = Record<string, string>;

const en: Dict = {
  "app.name": "RuralAI",
  "app.tagline": "AI demand intelligence for village enterprises",

  "nav.home": "Home",
  "nav.farming": "Farming",
  "nav.dairy": "Dairy",
  "nav.fishery": "Fishery",
  "nav.enterprise": "Enterprise",
  "nav.language": "Language",
  "nav.menu": "Menu",

  "home.badge": "Built for every village enterprise",
  "home.title": "Know how much the market will buy",
  "home.subtitle":
    "Farmers, dairies, fisheries and rural businesses — pick your work below and get an AI demand forecast, production plan and price signal in one click.",
  "home.chooseWork": "Choose your work",
  "home.explore": "Open",
  "home.why": "Why village enterprises use it",
  "home.why1.t": "Forecast in one click",
  "home.why1.b": "Type your product name and the demand model runs instantly for that item alone.",
  "home.why2.t": "Stop stock loss",
  "home.why2.b": "See shortage and overstock risk weeks before it hits your cash.",
  "home.why3.t": "Sell at the right time",
  "home.why3.b": "Peak month, price signal and market trends for your own category.",
  "home.why4.t": "Talk in your language",
  "home.why4.b": "English, Marathi, Tamil and Telugu — switch anytime from the top corner.",

  "search.placeholder": "Type a product name, e.g. {example}",
  "search.aria": "Product name",
  "search.button": "Predict",
  "search.popular": "Popular",
  "search.running": "Running the demand model for “{q}”…",
  "search.noMatch": "No match for “{q}”",
  "search.tryThese": "Try one of these instead:",

  "sector.farming.name": "Farming",
  "sector.farming.tagline": "Grains, pulses, millets and oilseeds",
  "sector.farming.about":
    "For farmers and farmer groups. Search any crop to see week-by-week demand, mandi price against MSP, how much to sow, and a full land-wise sowing, cost and profit plan.",
  "sector.dairy.name": "Dairy",
  "sector.dairy.tagline": "Milk, curd, paneer and ghee",
  "sector.dairy.about":
    "For dairy owners and milk collection centres. Forecast daily-to-weekly offtake, plan chilling and processing capacity, and time value-added products like paneer and ghee for festive demand.",
  "sector.fishery.name": "Fishery",
  "sector.fishery.tagline": "Pond fish, prawn and dried fish",
  "sector.fishery.about":
    "For fish farmers, pond cooperatives and traders. Plan stocking and harvest cycles, avoid glut-day price crashes and see which months pull the strongest buying.",
  "sector.enterprise.name": "Enterprise",
  "sector.enterprise.tagline": "Handicraft, food units and self-help groups",
  "sector.enterprise.about":
    "For rural entrepreneurs, self-help groups and micro units. Forecast orders for jaggery, papad, honey, handloom and craft products, and plan raw material and labour before the festive rush.",
  "sector.learnMore": "What you get here",

  "res.category": "Category",
  "res.peak": "Peak demand in {month}",
  "res.report": "Download report",
  "res.nextWeek": "Next week demand",
  "res.revenue": "6-week revenue",
  "res.produce": "Produce / procure",
  "res.stock": "stock {n}",
  "res.confidence": "Model confidence",
  "res.cover": "{n} weeks of cover",
  "res.chartTitle": "Demand forecast — {name}",
  "res.chartSub": "12 weeks of recorded demand with a 6-week AI projection and confidence range.",
  "res.priceSignal": "Price signal:",
  "res.actionPlan": "Your action plan",
  "res.trends": "Market trends for {category}",
  "risk.shortage": "Shortage risk",
  "risk.overstock": "Overstock risk",
  "risk.balanced": "Balanced stock",
  "signal.peak": "Peak season — hold stock, prices firm",
  "signal.off": "Off season — sell steadily, avoid stockpiling",
  "signal.stable": "Stable season — sell in planned lots",

  "act.shortage": "Stock covers only {w} weeks — start arranging {n} {unit} now.",
  "act.overstock": "You are holding {w} weeks of cover — slow purchases and push sales this month.",
  "act.balanced": "Cover of {w} weeks is healthy — keep the current cycle.",
  "act.plan": "Plan {n} {unit} for next week and {total} for the next 6 weeks.",
  "act.peak": "Demand peaks in {month} — line up buyers and storage before then.",
  "act.mspAbove": "Market rate ₹{price} is above MSP ₹{msp} — good time to sell.",
  "act.mspBelow": "Market rate ₹{price} is below MSP ₹{msp} — prefer procurement centres.",

  "land.title": "Your farm land plan",
  "land.sub": "Enter how much land you will sow with {name} — we build the full sowing, cost and profit plan.",
  "land.size": "Land size",
  "land.unit.acre": "Acre",
  "land.unit.hectare": "Hectare",
  "land.unit.bigha": "Bigha",
  "land.unit.guntha": "Guntha",
  "land.seed": "Seed needed",
  "land.cost": "Input cost",
  "land.harvest": "Expected harvest",
  "land.profit": "Net profit",
  "land.perAcre": "{v} per acre",
  "land.breakEven": "Break-even ₹{v}/{unit}",
  "land.coverage": "{n}% of forecast demand",
  "land.harvestBy": "Harvest around {m}",
  "land.water": "Water need",
  "land.steps": "Step-by-step plan",
  "land.enter": "Enter your land size to see the plan.",
  "land.step.sow": "Sow {acres} acres in the {window} window using about {seed} kg of certified seed.",
  "land.step.budget": "Budget {cost} for seed, fertiliser, labour and irrigation ({water}).",
  "land.step.expect": "Expect {y} {unit} at harvest around {m} (range {low}–{high}).",
  "land.step.coverHigh": "This land produces {p}% of forecast 6-week demand — book extra buyers or storage, or keep about {a} acres and rotate the rest.",
  "land.step.coverLow": "This covers only {p}% of forecast demand — {a} acres would meet it fully; add area or buy from nearby producers.",
  "land.step.coverOk": "Area is well matched — {p}% of forecast demand comes from your own field.",
  "land.step.profit": "At ₹{price}/{unit} you clear about {net} ({per} per acre). Break-even price is ₹{be}.",
  "land.step.loss": "At ₹{price}/{unit} this land runs a loss — you need at least ₹{be}/{unit}. Cut input cost or switch part of the land.",
  "land.step.msp": "Register at the procurement centre — MSP ₹{msp} is above the market rate ₹{price}.",

  "ai.title": "AI planning advisor",
  "ai.sub": "Ask anything about this product — advice is generated from its live forecast.",
  "ai.placeholder": "e.g. Should I hold my stock or sell it this month?",
  "ai.cta": "Get AI advice",
  "ai.thinking": "Analysing demand…",
  "ai.empty": "Search a product first — then I can advise on production, stock and selling.",
  "ai.open": "Open AI advisor",
  "ai.close": "Close AI advisor",

  "foot.createdBy": "Created by",
  "foot.org": "Kopargaon Enterprise Solutions",
  "foot.accel": "Rural Growth Accelerator",
  "foot.rights": "© {y} RuralAI · AI demand intelligence for village enterprises",

  "month.0": "January",
  "month.1": "February",
  "month.2": "March",
  "month.3": "April",
  "month.4": "May",
  "month.5": "June",
  "month.6": "July",
  "month.7": "August",
  "month.8": "September",
  "month.9": "October",
  "month.10": "November",
  "month.11": "December",
};

const mr: Dict = {
  "chart.actual": "प्रत्यक्ष",
  "chart.forecast": "एआय अंदाज",
  "chart.range": "विश्वास पट्टा",
  "app.tagline": "गाव उद्योगांसाठी एआय मागणी अंदाज",

  "nav.home": "मुख्यपृष्ठ",
  "nav.farming": "शेती",
  "nav.dairy": "दुग्ध",
  "nav.fishery": "मत्स्य",
  "nav.enterprise": "उद्योग",
  "nav.language": "भाषा",
  "nav.menu": "मेनू",

  "home.badge": "प्रत्येक गाव उद्योगासाठी",
  "home.title": "बाजार किती खरेदी करेल ते आधीच जाणा",
  "home.subtitle":
    "शेतकरी, दुग्ध व्यवसाय, मत्स्यपालन आणि ग्रामीण उद्योग — खालून तुमचे काम निवडा आणि एका क्लिकवर एआय मागणी अंदाज, उत्पादन नियोजन व भाव संकेत मिळवा.",
  "home.chooseWork": "तुमचे काम निवडा",
  "home.explore": "उघडा",
  "home.why": "गाव उद्योग हे का वापरतात",
  "home.why1.t": "एका क्लिकवर अंदाज",
  "home.why1.b": "तुमच्या मालाचे नाव टाका आणि त्याच वस्तूसाठी मागणीचे मॉडेल लगेच चालते.",
  "home.why2.t": "साठ्याचे नुकसान थांबवा",
  "home.why2.b": "तुटवडा किंवा जास्त साठा होण्याचा धोका आठवडे आधी दिसतो.",
  "home.why3.t": "योग्य वेळी विका",
  "home.why3.b": "तुमच्या गटासाठी सर्वाधिक मागणीचा महिना, भाव संकेत आणि बाजार कल.",
  "home.why4.t": "तुमच्या भाषेत",
  "home.why4.b": "इंग्रजी, मराठी, तमिळ आणि तेलुगू — वरच्या कोपऱ्यातून कधीही बदला.",

  "search.placeholder": "मालाचे नाव टाका, उदा. {example}",
  "search.aria": "मालाचे नाव",
  "search.button": "अंदाज पहा",
  "search.popular": "लोकप्रिय",
  "search.running": "“{q}” साठी मागणीचे मॉडेल चालू आहे…",
  "search.noMatch": "“{q}” साठी काही सापडले नाही",
  "search.tryThese": "यापैकी एक बघा:",

  "sector.farming.name": "शेती",
  "sector.farming.tagline": "धान्य, कडधान्य, भरडधान्य व तेलबिया",
  "sector.farming.about":
    "शेतकरी व शेतकरी गटांसाठी. कोणतेही पीक शोधा आणि आठवडावार मागणी, हमीभावाच्या तुलनेत बाजारभाव, किती पेरावे आणि जमिनीनुसार पेरणी, खर्च व नफ्याचे पूर्ण नियोजन पहा.",
  "sector.dairy.name": "दुग्ध व्यवसाय",
  "sector.dairy.tagline": "दूध, दही, पनीर व तूप",
  "sector.dairy.about":
    "दूध संकलन केंद्रे व डेअरी मालकांसाठी. आठवडी विक्रीचा अंदाज घ्या, शीतकरण व प्रक्रिया क्षमता ठरवा आणि सण काळासाठी पनीर, तूप यांचे नियोजन करा.",
  "sector.fishery.name": "मत्स्यपालन",
  "sector.fishery.tagline": "तळ्यातील मासे, कोळंबी व सुकट",
  "sector.fishery.about":
    "मत्स्यशेतकरी, तलाव सहकारी संस्था व व्यापाऱ्यांसाठी. बीज सोडणे व काढणीचे चक्र ठरवा, भाव कोसळणे टाळा आणि सर्वाधिक खरेदीचे महिने पहा.",
  "sector.enterprise.name": "ग्रामीण उद्योग",
  "sector.enterprise.tagline": "हस्तकला, अन्न प्रक्रिया व बचत गट",
  "sector.enterprise.about":
    "ग्रामीण उद्योजक, बचत गट व लघु उद्योगांसाठी. गूळ, पापड, मध, हातमाग व हस्तकलेच्या ऑर्डरचा अंदाज घ्या आणि सणाआधी कच्चा माल व मजुरीचे नियोजन करा.",
  "sector.learnMore": "इथे तुम्हाला काय मिळेल",

  "res.category": "प्रकार",
  "res.peak": "{month} मध्ये सर्वाधिक मागणी",
  "res.report": "अहवाल उतरवा",
  "res.nextWeek": "पुढील आठवड्याची मागणी",
  "res.revenue": "६ आठवड्यांचे उत्पन्न",
  "res.produce": "उत्पादन / खरेदी",
  "res.stock": "साठा {n}",
  "res.confidence": "मॉडेल विश्वास",
  "res.cover": "{n} आठवडे पुरेल",
  "res.chartTitle": "मागणी अंदाज — {name}",
  "res.chartSub": "१२ आठवड्यांची नोंद व ६ आठवड्यांचा एआय अंदाज विश्वास पट्ट्यासह.",
  "res.priceSignal": "भाव संकेत:",
  "res.actionPlan": "तुमचा कृती आराखडा",
  "res.trends": "{category} साठी बाजार कल",
  "risk.shortage": "तुटवड्याचा धोका",
  "risk.overstock": "जास्त साठ्याचा धोका",
  "risk.balanced": "साठा संतुलित",
  "signal.peak": "हंगाम जोरात — साठा राखा, भाव मजबूत",
  "signal.off": "मंद हंगाम — टप्प्याटप्प्याने विका, साठवू नका",
  "signal.stable": "स्थिर हंगाम — ठरवलेल्या लॉटमध्ये विका",

  "act.shortage": "साठा फक्त {w} आठवडे पुरेल — आत्ताच {n} {unit} जुळवायला सुरुवात करा.",
  "act.overstock": "तुमच्याकडे {w} आठवड्यांचा साठा आहे — खरेदी कमी करा आणि या महिन्यात विक्री वाढवा.",
  "act.balanced": "{w} आठवड्यांचा साठा योग्य आहे — सध्याचे चक्र सुरू ठेवा.",
  "act.plan": "पुढील आठवड्यासाठी {n} {unit} आणि पुढील ६ आठवड्यांसाठी {total} नियोजन करा.",
  "act.peak": "{month} मध्ये मागणी उच्चांकावर — आधीच खरेदीदार व साठवण तयार ठेवा.",
  "act.mspAbove": "बाजारभाव ₹{price} हा हमीभाव ₹{msp} पेक्षा जास्त — विकण्यास चांगली वेळ.",
  "act.mspBelow": "बाजारभाव ₹{price} हा हमीभाव ₹{msp} पेक्षा कमी — खरेदी केंद्राला प्राधान्य द्या.",

  "land.title": "तुमच्या जमिनीचे नियोजन",
  "land.sub": "{name} साठी किती जमीन पेरणार ते टाका — आम्ही पेरणी, खर्च व नफ्याचे पूर्ण नियोजन देतो.",
  "land.size": "जमिनीचे क्षेत्र",
  "land.unit.acre": "एकर",
  "land.unit.hectare": "हेक्टर",
  "land.unit.bigha": "बिघा",
  "land.unit.guntha": "गुंठा",
  "land.seed": "लागणारे बियाणे",
  "land.cost": "लागवड खर्च",
  "land.harvest": "अपेक्षित उत्पादन",
  "land.profit": "निव्वळ नफा",
  "land.perAcre": "प्रति एकर {v}",
  "land.breakEven": "ना नफा ना तोटा ₹{v}/{unit}",
  "land.coverage": "अंदाजित मागणीच्या {n}%",
  "land.harvestBy": "काढणी सुमारे {m}",
  "land.water": "पाण्याची गरज",
  "land.steps": "टप्प्याटप्प्याने नियोजन",
  "land.enter": "नियोजन पाहण्यासाठी जमिनीचे क्षेत्र टाका.",
  "land.step.sow": "{window} या काळात {acres} एकर पेरा, अंदाजे {seed} किलो प्रमाणित बियाणे लागेल.",
  "land.step.budget": "बियाणे, खत, मजुरी व पाण्यासाठी ({water}) {cost} खर्च धरा.",
  "land.step.expect": "{m} च्या सुमारास {y} {unit} उत्पादन अपेक्षित ({low}–{high}).",
  "land.step.coverHigh": "ही जमीन ६ आठवड्यांच्या मागणीच्या {p}% देते — अधिक खरेदीदार वा साठवण ठरवा, किंवा सुमारे {a} एकर ठेवून बाकी फेरपालट करा.",
  "land.step.coverLow": "हे मागणीच्या फक्त {p}% भरते — {a} एकर पूर्ण मागणी भागवेल; क्षेत्र वाढवा किंवा शेजारून खरेदी करा.",
  "land.step.coverOk": "क्षेत्र योग्य जुळले आहे — मागणीच्या {p}% तुमच्याच शेतातून येते.",
  "land.step.profit": "₹{price}/{unit} दराने सुमारे {net} ({per} प्रति एकर) मिळतील. ना नफा ना तोटा भाव ₹{be}.",
  "land.step.loss": "₹{price}/{unit} दराने तोटा होतो — किमान ₹{be}/{unit} हवा. खर्च कमी करा किंवा काही क्षेत्र बदला.",
  "land.step.msp": "खरेदी केंद्रावर नोंदणी करा — हमीभाव ₹{msp} हा बाजारभाव ₹{price} पेक्षा जास्त आहे.",

  "ai.title": "एआय नियोजन सल्लागार",
  "ai.sub": "या मालाबद्दल काहीही विचारा — सल्ला थेट अंदाजावरून तयार होतो.",
  "ai.placeholder": "उदा. साठा ठेवू की या महिन्यात विकू?",
  "ai.cta": "एआय सल्ला मिळवा",
  "ai.thinking": "मागणी तपासत आहे…",
  "ai.empty": "आधी एखादा माल शोधा — मग उत्पादन, साठा व विक्रीबाबत सल्ला देतो.",
  "ai.open": "एआय सल्लागार उघडा",
  "ai.close": "एआय सल्लागार बंद करा",

  "foot.createdBy": "निर्मिती",
  "foot.accel": "ग्रामीण विकास केंद्र",
  "foot.rights": "© {y} RuralAI · गाव उद्योगांसाठी एआय मागणी अंदाज",

  "month.0": "जानेवारी",
  "month.1": "फेब्रुवारी",
  "month.2": "मार्च",
  "month.3": "एप्रिल",
  "month.4": "मे",
  "month.5": "जून",
  "month.6": "जुलै",
  "month.7": "ऑगस्ट",
  "month.8": "सप्टेंबर",
  "month.9": "ऑक्टोबर",
  "month.10": "नोव्हेंबर",
  "month.11": "डिसेंबर",
};

const ta: Dict = {
  "chart.actual": "உண்மையானது",
  "chart.forecast": "AI கணிப்பு",
  "chart.range": "நம்பிக்கை வரம்பு",
  "app.tagline": "கிராம நிறுவனங்களுக்கான AI தேவை முன்னறிவிப்பு",

  "nav.home": "முகப்பு",
  "nav.farming": "விவசாயம்",
  "nav.dairy": "பால்",
  "nav.fishery": "மீன்வளம்",
  "nav.enterprise": "தொழில்",
  "nav.language": "மொழி",
  "nav.menu": "பட்டி",

  "home.badge": "ஒவ்வொரு கிராம தொழிலுக்கும்",
  "home.title": "சந்தை எவ்வளவு வாங்கும் என்பதை முன்கூட்டியே அறியுங்கள்",
  "home.subtitle":
    "விவசாயிகள், பால் பண்ணைகள், மீன்வளம் மற்றும் கிராமத் தொழில்கள் — உங்கள் பணியைத் தேர்வு செய்து ஒரே கிளிக்கில் AI தேவை முன்னறிவிப்பு, உற்பத்தித் திட்டம், விலை சமிக்ஞை பெறுங்கள்.",
  "home.chooseWork": "உங்கள் பணியைத் தேர்வு செய்யுங்கள்",
  "home.explore": "திற",
  "home.why": "கிராம தொழில்கள் ஏன் பயன்படுத்துகின்றன",
  "home.why1.t": "ஒரே கிளிக்கில் முன்னறிவிப்பு",
  "home.why1.b": "உங்கள் பொருளின் பெயரைத் தட்டச்சு செய்யுங்கள் — அந்தப் பொருளுக்கே மாதிரி உடனே இயங்கும்.",
  "home.why2.t": "இருப்பு நஷ்டத்தை தடுங்கள்",
  "home.why2.b": "பற்றாக்குறை அல்லது அதிக இருப்பு அபாயம் வாரங்களுக்கு முன்பே தெரியும்.",
  "home.why3.t": "சரியான நேரத்தில் விற்கவும்",
  "home.why3.b": "உச்ச மாதம், விலை சமிக்ஞை மற்றும் உங்கள் பிரிவின் சந்தைப் போக்குகள்.",
  "home.why4.t": "உங்கள் மொழியில்",
  "home.why4.b": "ஆங்கிலம், மராத்தி, தமிழ், தெலுங்கு — மேல் மூலையில் எப்போதும் மாற்றலாம்.",

  "search.placeholder": "பொருளின் பெயரை உள்ளிடவும், எ.கா. {example}",
  "search.aria": "பொருளின் பெயர்",
  "search.button": "முன்னறிவிப்பு",
  "search.popular": "பிரபலம்",
  "search.running": "“{q}” க்கான தேவை மாதிரி இயங்குகிறது…",
  "search.noMatch": "“{q}” கிடைக்கவில்லை",
  "search.tryThese": "இவற்றில் ஒன்றை முயற்சிக்கவும்:",

  "sector.farming.name": "விவசாயம்",
  "sector.farming.tagline": "தானியம், பருப்பு, சிறுதானியம், எண்ணெய் வித்து",
  "sector.farming.about":
    "விவசாயிகள் மற்றும் விவசாயக் குழுக்களுக்கு. எந்த பயிரையும் தேடி வாராந்திர தேவை, MSP-க்கு எதிரான சந்தை விலை, எவ்வளவு விதைக்க வேண்டும், நிலம் அடிப்படையிலான செலவு–லாப திட்டம் பெறுங்கள்.",
  "sector.dairy.name": "பால் தொழில்",
  "sector.dairy.tagline": "பால், தயிர், பன்னீர், நெய்",
  "sector.dairy.about":
    "பால் பண்ணை உரிமையாளர்கள் மற்றும் சேகரிப்பு மையங்களுக்கு. விற்பனையை முன்கூட்டியே கணித்து, குளிரூட்டல் மற்றும் பதப்படுத்தும் திறனைத் திட்டமிட்டு, பண்டிகைக்கு பன்னீர், நெய் தயார் செய்யுங்கள்.",
  "sector.fishery.name": "மீன்வளம்",
  "sector.fishery.tagline": "குளம் மீன், இறால், கருவாடு",
  "sector.fishery.about":
    "மீன் வளர்ப்போர், குள கூட்டுறவுகள் மற்றும் வியாபாரிகளுக்கு. குஞ்சு விடுதல் மற்றும் அறுவடைச் சுழற்சியைத் திட்டமிட்டு விலை வீழ்ச்சியைத் தவிர்க்கவும்.",
  "sector.enterprise.name": "கிராம தொழில்",
  "sector.enterprise.tagline": "கைவினை, உணவு அலகுகள், சுய உதவிக் குழுக்கள்",
  "sector.enterprise.about":
    "கிராமத் தொழில்முனைவோர் மற்றும் சுய உதவிக் குழுக்களுக்கு. வெல்லம், அப்பளம், தேன், கைத்தறி, கைவினைப் பொருட்களுக்கான ஆர்டர்களை முன்கூட்டியே கணித்து மூலப்பொருள் திட்டமிடுங்கள்.",
  "sector.learnMore": "இங்கே நீங்கள் பெறுவது",

  "res.category": "வகை",
  "res.peak": "{month} இல் உச்ச தேவை",
  "res.report": "அறிக்கை பதிவிறக்கம்",
  "res.nextWeek": "அடுத்த வார தேவை",
  "res.revenue": "6 வார வருவாய்",
  "res.produce": "உற்பத்தி / கொள்முதல்",
  "res.stock": "இருப்பு {n}",
  "res.confidence": "மாதிரி நம்பகத்தன்மை",
  "res.cover": "{n} வாரங்களுக்கு போதும்",
  "res.chartTitle": "தேவை முன்னறிவிப்பு — {name}",
  "res.chartSub": "12 வார பதிவு மற்றும் 6 வார AI கணிப்பு நம்பிக்கை வரம்புடன்.",
  "res.priceSignal": "விலை சமிக்ஞை:",
  "res.actionPlan": "உங்கள் செயல் திட்டம்",
  "res.trends": "{category} சந்தைப் போக்குகள்",
  "risk.shortage": "பற்றாக்குறை அபாயம்",
  "risk.overstock": "அதிக இருப்பு அபாயம்",
  "risk.balanced": "இருப்பு சமநிலை",
  "signal.peak": "உச்ச பருவம் — இருப்பை வைத்திருங்கள், விலை உறுதி",
  "signal.off": "மந்த பருவம் — சீராக விற்கவும், சேமிக்க வேண்டாம்",
  "signal.stable": "நிலையான பருவம் — திட்டமிட்ட அளவில் விற்கவும்",

  "act.shortage": "இருப்பு {w} வாரங்களுக்கே போதும் — இப்போதே {n} {unit} ஏற்பாடு செய்யுங்கள்.",
  "act.overstock": "{w} வாரங்களுக்கான இருப்பு உள்ளது — கொள்முதலைக் குறைத்து விற்பனையை அதிகரிக்கவும்.",
  "act.balanced": "{w} வாரங்கள் இருப்பு நல்லது — தற்போதைய சுழற்சியைத் தொடருங்கள்.",
  "act.plan": "அடுத்த வாரத்திற்கு {n} {unit}, அடுத்த 6 வாரங்களுக்கு {total} திட்டமிடுங்கள்.",
  "act.peak": "{month} இல் தேவை உச்சம் — வாங்குபவர்களையும் சேமிப்பையும் முன்கூட்டியே தயார் செய்யுங்கள்.",
  "act.mspAbove": "சந்தை விலை ₹{price} MSP ₹{msp} ஐ விட அதிகம் — விற்க நல்ல நேரம்.",
  "act.mspBelow": "சந்தை விலை ₹{price} MSP ₹{msp} ஐ விடக் குறைவு — கொள்முதல் மையம் சிறந்தது.",

  "land.title": "உங்கள் நில திட்டம்",
  "land.sub": "{name} விதைக்கும் நிலப்பரப்பை உள்ளிடுங்கள் — முழு விதைப்பு, செலவு, லாப திட்டம் தருகிறோம்.",
  "land.size": "நிலப்பரப்பு",
  "land.unit.acre": "ஏக்கர்",
  "land.unit.hectare": "ஹெக்டேர்",
  "land.unit.bigha": "பிகா",
  "land.unit.guntha": "குந்தா",
  "land.seed": "தேவையான விதை",
  "land.cost": "இடுபொருள் செலவு",
  "land.harvest": "எதிர்பார்க்கும் விளைச்சல்",
  "land.profit": "நிகர லாபம்",
  "land.perAcre": "ஏக்கருக்கு {v}",
  "land.breakEven": "சமநிலை விலை ₹{v}/{unit}",
  "land.coverage": "தேவையில் {n}%",
  "land.harvestBy": "அறுவடை சுமார் {m}",
  "land.water": "நீர் தேவை",
  "land.steps": "படிப்படியான திட்டம்",
  "land.enter": "திட்டத்தைக் காண நிலப்பரப்பை உள்ளிடவும்.",
  "land.step.sow": "{window} காலத்தில் {acres} ஏக்கர் விதைக்கவும், சுமார் {seed} கிலோ சான்று விதை தேவை.",
  "land.step.budget": "விதை, உரம், கூலி, நீர்ப்பாசனத்திற்கு ({water}) {cost} ஒதுக்குங்கள்.",
  "land.step.expect": "{m} இல் {y} {unit} விளைச்சல் எதிர்பார்க்கலாம் ({low}–{high}).",
  "land.step.coverHigh": "இந்த நிலம் 6 வார தேவையில் {p}% தருகிறது — கூடுதல் வாங்குபவர்/சேமிப்பு ஏற்பாடு செய்யுங்கள் அல்லது சுமார் {a} ஏக்கர் வைத்து மீதியை மாற்றுங்கள்.",
  "land.step.coverLow": "இது தேவையில் {p}% மட்டுமே — {a} ஏக்கர் முழுமையாக ஈடுசெய்யும்; பரப்பை அதிகரிக்கவும்.",
  "land.step.coverOk": "பரப்பு சரியாகப் பொருந்துகிறது — தேவையில் {p}% உங்கள் நிலத்திலிருந்தே.",
  "land.step.profit": "₹{price}/{unit} விலையில் சுமார் {net} ({per} ஏக்கருக்கு) கிடைக்கும். சமநிலை விலை ₹{be}.",
  "land.step.loss": "₹{price}/{unit} விலையில் நஷ்டம் — குறைந்தது ₹{be}/{unit} தேவை. செலவைக் குறைக்கவும்.",
  "land.step.msp": "கொள்முதல் மையத்தில் பதிவு செய்யுங்கள் — MSP ₹{msp} சந்தை விலை ₹{price} ஐ விட அதிகம்.",

  "ai.title": "AI திட்டமிடல் ஆலோசகர்",
  "ai.sub": "இந்தப் பொருள் குறித்து எதையும் கேளுங்கள் — ஆலோசனை நேரடி முன்னறிவிப்பிலிருந்து.",
  "ai.placeholder": "எ.கா. இருப்பை வைக்கவா அல்லது இந்த மாதம் விற்கவா?",
  "ai.cta": "AI ஆலோசனை பெறு",
  "ai.thinking": "தேவையை ஆய்கிறது…",
  "ai.empty": "முதலில் ஒரு பொருளைத் தேடுங்கள் — பிறகு ஆலோசனை தருகிறேன்.",
  "ai.open": "AI ஆலோசகரைத் திற",
  "ai.close": "AI ஆலோசகரை மூடு",

  "foot.createdBy": "உருவாக்கியவர்",
  "foot.accel": "கிராம வளர்ச்சி மையம்",
  "foot.rights": "© {y} RuralAI · கிராம நிறுவனங்களுக்கான AI தேவை முன்னறிவிப்பு",

  "month.0": "ஜனவரி",
  "month.1": "பிப்ரவரி",
  "month.2": "மார்ச்",
  "month.3": "ஏப்ரல்",
  "month.4": "மே",
  "month.5": "ஜூன்",
  "month.6": "ஜூலை",
  "month.7": "ஆகஸ்ட்",
  "month.8": "செப்டம்பர்",
  "month.9": "அக்டோபர்",
  "month.10": "நவம்பர்",
  "month.11": "டிசம்பர்",
};

const te: Dict = {
  "chart.actual": "వాస్తవం",
  "chart.forecast": "AI అంచనా",
  "chart.range": "విశ్వాస పరిధి",
  "app.tagline": "గ్రామ సంస్థల కోసం AI డిమాండ్ అంచనా",

  "nav.home": "హోమ్",
  "nav.farming": "వ్యవసాయం",
  "nav.dairy": "పాడి",
  "nav.fishery": "మత్స్య",
  "nav.enterprise": "పరిశ్రమ",
  "nav.language": "భాష",
  "nav.menu": "మెనూ",

  "home.badge": "ప్రతి గ్రామ సంస్థ కోసం",
  "home.title": "మార్కెట్ ఎంత కొంటుందో ముందే తెలుసుకోండి",
  "home.subtitle":
    "రైతులు, పాడి పరిశ్రమ, మత్స్య రంగం మరియు గ్రామీణ వ్యాపారాలు — మీ పనిని ఎంచుకుని ఒక్క క్లిక్‌లో AI డిమాండ్ అంచనా, ఉత్పత్తి ప్రణాళిక, ధర సంకేతం పొందండి.",
  "home.chooseWork": "మీ పనిని ఎంచుకోండి",
  "home.explore": "తెరవండి",
  "home.why": "గ్రామ సంస్థలు ఎందుకు వాడతాయి",
  "home.why1.t": "ఒక్క క్లిక్‌లో అంచనా",
  "home.why1.b": "మీ ఉత్పత్తి పేరు టైప్ చేయండి — ఆ వస్తువుకే మోడల్ వెంటనే నడుస్తుంది.",
  "home.why2.t": "నిల్వ నష్టం ఆపండి",
  "home.why2.b": "కొరత లేదా అధిక నిల్వ ప్రమాదం వారాల ముందే కనిపిస్తుంది.",
  "home.why3.t": "సరైన సమయంలో అమ్మండి",
  "home.why3.b": "గరిష్ఠ డిమాండ్ నెల, ధర సంకేతం, మీ విభాగపు మార్కెట్ ధోరణులు.",
  "home.why4.t": "మీ భాషలో",
  "home.why4.b": "ఇంగ్లీష్, మరాఠీ, తమిళం, తెలుగు — పై మూలలో ఎప్పుడైనా మార్చండి.",

  "search.placeholder": "ఉత్పత్తి పేరు టైప్ చేయండి, ఉదా. {example}",
  "search.aria": "ఉత్పత్తి పేరు",
  "search.button": "అంచనా",
  "search.popular": "ప్రసిద్ధం",
  "search.running": "“{q}” కోసం డిమాండ్ మోడల్ నడుస్తోంది…",
  "search.noMatch": "“{q}” దొరకలేదు",
  "search.tryThese": "వీటిలో ఒకటి ప్రయత్నించండి:",

  "sector.farming.name": "వ్యవసాయం",
  "sector.farming.tagline": "ధాన్యాలు, పప్పులు, చిరుధాన్యాలు, నూనెగింజలు",
  "sector.farming.about":
    "రైతులు మరియు రైతు సంఘాల కోసం. ఏ పంటనైనా వెతికి వారంవారీ డిమాండ్, MSPతో పోలిస్తే మార్కెట్ ధర, ఎంత విత్తాలి, భూమి ఆధారంగా ఖర్చు–లాభ ప్రణాళిక చూడండి.",
  "sector.dairy.name": "పాడి పరిశ్రమ",
  "sector.dairy.tagline": "పాలు, పెరుగు, పనీర్, నెయ్యి",
  "sector.dairy.about":
    "పాల సేకరణ కేంద్రాలు మరియు డెయిరీ యజమానుల కోసం. అమ్మకాలను ముందే అంచనా వేసి, శీతలీకరణ, ప్రాసెసింగ్ సామర్థ్యం ప్లాన్ చేసి, పండుగలకు పనీర్, నెయ్యి సిద్ధం చేయండి.",
  "sector.fishery.name": "మత్స్య రంగం",
  "sector.fishery.tagline": "చెరువు చేపలు, రొయ్యలు, ఎండు చేపలు",
  "sector.fishery.about":
    "చేపల రైతులు, చెరువు సంఘాలు, వ్యాపారుల కోసం. పిల్లల విడుదల, పట్టుబడి చక్రాలను ప్లాన్ చేసి ధరల పతనాన్ని నివారించండి.",
  "sector.enterprise.name": "గ్రామీణ పరిశ్రమ",
  "sector.enterprise.tagline": "హస్తకళ, ఆహార యూనిట్లు, స్వయం సహాయక సంఘాలు",
  "sector.enterprise.about":
    "గ్రామీణ పారిశ్రామికవేత్తలు, స్వయం సహాయక సంఘాల కోసం. బెల్లం, అప్పడాలు, తేనె, చేనేత, హస్తకళ ఆర్డర్లను అంచనా వేసి ముడిసరుకు ప్లాన్ చేయండి.",
  "sector.learnMore": "ఇక్కడ మీకు ఏమి లభిస్తుంది",

  "res.category": "వర్గం",
  "res.peak": "{month}లో గరిష్ఠ డిమాండ్",
  "res.report": "నివేదిక డౌన్‌లోడ్",
  "res.nextWeek": "వచ్చే వారం డిమాండ్",
  "res.revenue": "6 వారాల ఆదాయం",
  "res.produce": "ఉత్పత్తి / కొనుగోలు",
  "res.stock": "నిల్వ {n}",
  "res.confidence": "మోడల్ విశ్వసనీయత",
  "res.cover": "{n} వారాలకు సరిపోతుంది",
  "res.chartTitle": "డిమాండ్ అంచనా — {name}",
  "res.chartSub": "12 వారాల రికార్డు మరియు 6 వారాల AI అంచనా విశ్వాస పరిధితో.",
  "res.priceSignal": "ధర సంకేతం:",
  "res.actionPlan": "మీ కార్యాచరణ ప్రణాళిక",
  "res.trends": "{category} మార్కెట్ ధోరణులు",
  "risk.shortage": "కొరత ప్రమాదం",
  "risk.overstock": "అధిక నిల్వ ప్రమాదం",
  "risk.balanced": "నిల్వ సమతుల్యం",
  "signal.peak": "గరిష్ఠ సీజన్ — నిల్వ ఉంచండి, ధరలు గట్టిగా ఉన్నాయి",
  "signal.off": "మందకొడి సీజన్ — క్రమంగా అమ్మండి, నిల్వ చేయవద్దు",
  "signal.stable": "స్థిర సీజన్ — ప్రణాళిక ప్రకారం లాట్లుగా అమ్మండి",

  "act.shortage": "నిల్వ {w} వారాలకే సరిపోతుంది — ఇప్పుడే {n} {unit} ఏర్పాటు చేసుకోండి.",
  "act.overstock": "{w} వారాల నిల్వ ఉంది — కొనుగోళ్లు తగ్గించి ఈ నెల అమ్మకాలు పెంచండి.",
  "act.balanced": "{w} వారాల నిల్వ ఆరోగ్యకరం — ప్రస్తుత చక్రాన్ని కొనసాగించండి.",
  "act.plan": "వచ్చే వారానికి {n} {unit}, రాబోయే 6 వారాలకు {total} ప్రణాళిక చేయండి.",
  "act.peak": "{month}లో డిమాండ్ గరిష్ఠం — కొనుగోలుదారులు, నిల్వ ముందుగానే సిద్ధం చేయండి.",
  "act.mspAbove": "మార్కెట్ ధర ₹{price} MSP ₹{msp} కంటే ఎక్కువ — అమ్మడానికి మంచి సమయం.",
  "act.mspBelow": "మార్కెట్ ధర ₹{price} MSP ₹{msp} కంటే తక్కువ — కొనుగోలు కేంద్రాలే మేలు.",

  "land.title": "మీ భూమి ప్రణాళిక",
  "land.sub": "{name} విత్తే భూమి విస్తీర్ణం ఇవ్వండి — పూర్తి విత్తనం, ఖర్చు, లాభ ప్రణాళిక ఇస్తాం.",
  "land.size": "భూమి విస్తీర్ణం",
  "land.unit.acre": "ఎకరం",
  "land.unit.hectare": "హెక్టారు",
  "land.unit.bigha": "బిఘా",
  "land.unit.guntha": "గుంట",
  "land.seed": "కావాల్సిన విత్తనం",
  "land.cost": "పెట్టుబడి ఖర్చు",
  "land.harvest": "ఆశించిన దిగుబడి",
  "land.profit": "నికర లాభం",
  "land.perAcre": "ఎకరానికి {v}",
  "land.breakEven": "బ్రేక్-ఈవెన్ ₹{v}/{unit}",
  "land.coverage": "డిమాండ్‌లో {n}%",
  "land.harvestBy": "కోత సుమారు {m}",
  "land.water": "నీటి అవసరం",
  "land.steps": "దశలవారీ ప్రణాళిక",
  "land.enter": "ప్రణాళిక చూడటానికి భూమి విస్తీర్ణం ఇవ్వండి.",
  "land.step.sow": "{window} కాలంలో {acres} ఎకరాలు విత్తండి, సుమారు {seed} కిలోల ధృవీకృత విత్తనం అవసరం.",
  "land.step.budget": "విత్తనం, ఎరువులు, కూలీ, నీటిపారుదల ({water}) కోసం {cost} కేటాయించండి.",
  "land.step.expect": "{m} నాటికి {y} {unit} దిగుబడి ఆశించవచ్చు ({low}–{high}).",
  "land.step.coverHigh": "ఈ భూమి 6 వారాల డిమాండ్‌లో {p}% ఇస్తుంది — అదనపు కొనుగోలుదారులు/నిల్వ ఏర్పాటు చేయండి లేదా సుమారు {a} ఎకరాలు ఉంచి మిగతా భూమిలో మార్పిడి చేయండి.",
  "land.step.coverLow": "ఇది డిమాండ్‌లో {p}% మాత్రమే — {a} ఎకరాలు పూర్తిగా తీరుస్తాయి; విస్తీర్ణం పెంచండి.",
  "land.step.coverOk": "విస్తీర్ణం సరిగ్గా సరిపోయింది — డిమాండ్‌లో {p}% మీ పొలం నుంచే.",
  "land.step.profit": "₹{price}/{unit} ధరకు సుమారు {net} ({per} ఎకరానికి) మిగులుతుంది. బ్రేక్-ఈవెన్ ధర ₹{be}.",
  "land.step.loss": "₹{price}/{unit} ధరకు నష్టం — కనీసం ₹{be}/{unit} కావాలి. ఖర్చు తగ్గించండి.",
  "land.step.msp": "కొనుగోలు కేంద్రంలో నమోదు చేసుకోండి — MSP ₹{msp} మార్కెట్ ధర ₹{price} కంటే ఎక్కువ.",

  "ai.title": "AI ప్రణాళిక సలహాదారు",
  "ai.sub": "ఈ ఉత్పత్తి గురించి ఏదైనా అడగండి — సలహా ప్రత్యక్ష అంచనా నుంచే.",
  "ai.placeholder": "ఉదా. నిల్వ ఉంచాలా లేక ఈ నెల అమ్మాలా?",
  "ai.cta": "AI సలహా పొందండి",
  "ai.thinking": "డిమాండ్ విశ్లేషిస్తోంది…",
  "ai.empty": "ముందు ఒక ఉత్పత్తిని వెతకండి — తర్వాత సలహా ఇస్తాను.",
  "ai.open": "AI సలహాదారు తెరవండి",
  "ai.close": "AI సలహాదారు మూసివేయండి",

  "foot.createdBy": "రూపకర్త",
  "foot.accel": "గ్రామీణ వృద్ధి కేంద్రం",
  "foot.rights": "© {y} RuralAI · గ్రామ సంస్థల కోసం AI డిమాండ్ అంచనా",

  "month.0": "జనవరి",
  "month.1": "ఫిబ్రవరి",
  "month.2": "మార్చి",
  "month.3": "ఏప్రిల్",
  "month.4": "మే",
  "month.5": "జూన్",
  "month.6": "జూలై",
  "month.7": "ఆగస్టు",
  "month.8": "సెప్టెంబర్",
  "month.9": "అక్టోబర్",
  "month.10": "నవంబర్",
  "month.11": "డిసెంబర్",
};

const base: Dict = { ...en, ...NEW_KEYS_EN };

const DICTS: Record<Lang, Dict> = {
  en: base,
  mr: { ...base, ...mr },
  ta: { ...base, ...ta },
  te: { ...base, ...te },
  kn: { ...base, ...knExtra },
  ml: { ...base, ...mlExtra },
  bho: { ...base, ...bhoExtra },
  hry: { ...base, ...hryExtra },
};

export type Translate = (key: string, params?: Record<string, string | number>) => string;
/** Localises any free text coming from the database or the forecast engine. */
export type TranslateContent = (text: string | undefined | null) => string;
/** Rewrites digits inside a value into the script of the active language. */
export type LocalizeNumber = (value: string | number | undefined | null) => string;

/** Native digit sets. Latin digits stay for languages that use them in daily life. */
const DIGITS: Partial<Record<Lang, string>> = {
  mr: "०१२३४५६७८९",
  bho: "०१२३४५६७८९",
  hry: "०१२३४५६७८९",
  ta: "௦௧௨௩௪௫௬௭௮௯",
  te: "౦౧౨౩౪౫౬౭౮౯",
  kn: "೦೧೨೩೪೫೬೭೮೯",
  ml: "൦൧൨൩൪൫൬൭൮൯",
};

export function localizeDigits(input: string, lang: Lang): string {
  const set = DIGITS[lang];
  if (!set) return input;
  return input.replace(/[0-9]/g, (d) => set[Number(d)]!);
}

const I18nContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translate;
  tc: TranslateContent;
  n: LocalizeNumber;
}>({
  lang: "en",
  setLang: () => {},
  t: (k) => en[k] ?? k,
  tc: (s) => s ?? "",
  n: (v) => (v === undefined || v === null ? "" : String(v)),
});

const STORAGE_KEY = "ruralai.lang";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Lang | null;
    if (saved && saved in DICTS) setLangState(saved);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = l;
  }, []);

  const t = useCallback<Translate>(
    (key, params) => {
      const raw = DICTS[lang][key] ?? en[key] ?? key;
      const filled = params
        ? raw.replace(/\{(\w+)\}/g, (_m, k: string) =>
            params[k] === undefined ? `{${k}}` : String(params[k]),
          )
        : raw;
      return localizeDigits(filled, lang);
    },
    [lang],
  );

  const tc = useCallback<TranslateContent>(
    (text) => (text ? localizeDigits(tx(text, lang), lang) : ""),
    [lang],
  );

  const n = useCallback<LocalizeNumber>(
    (value) => (value === undefined || value === null ? "" : localizeDigits(String(value), lang)),
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t, tc, n }), [lang, setLang, t, tc, n]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

