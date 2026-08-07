import {
  Wheat,
  Milk,
  Fish,
  Bird,
  Sprout,
  Flower2,
  Leaf,
  Store,
  Beef,
  Rabbit,
  Hexagon,
  Vegan,
  Brain,
  LineChart,
  CloudSun,
  PartyPopper,
  IndianRupee,
  PackageX,
  MessagesSquare,
  Boxes,
  Sparkles,
  Languages,
  BadgeCheck,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export const BRAND = {
  name: "RuralAI",
  tagline: "AI Demand Intelligence for Rural Businesses",
  creator: "Sai Deokar",
} as const;

export type Category = { emoji: string; name: string; blurb: string; icon: LucideIcon };

export const CATEGORIES: Category[] = [
  { emoji: "🌾", name: "Agriculture", blurb: "Grains, pulses, vegetables and fruits", icon: Wheat },
  { emoji: "🥛", name: "Dairy", blurb: "Milk, curd, paneer, ghee and butter", icon: Milk },
  { emoji: "🐟", name: "Fishery", blurb: "Pond fish, prawn and dried fish", icon: Fish },
  { emoji: "🐔", name: "Poultry", blurb: "Broiler, layer, eggs and duck", icon: Bird },
  { emoji: "🍯", name: "Beekeeping", blurb: "Honey, wax and pollination services", icon: Hexagon },
  { emoji: "🌸", name: "Floriculture", blurb: "Marigold, rose, jasmine and lotus", icon: Flower2 },
  { emoji: "🍄", name: "Mushroom Farming", blurb: "Oyster, button and milky mushroom", icon: Vegan },
  { emoji: "🐐", name: "Goat Farming", blurb: "Meat, milk and breeding stock", icon: Rabbit },
  { emoji: "🐄", name: "Cattle Farming", blurb: "Milch cattle, feed and breeding", icon: Beef },
  { emoji: "🐑", name: "Sheep Farming", blurb: "Wool, meat and flock planning", icon: Sprout },
  { emoji: "🌿", name: "Herbal Farming", blurb: "Ashwagandha, tulsi and lemongrass", icon: Leaf },
  { emoji: "🧺", name: "Village Businesses", blurb: "Shops, food units, handicrafts, SHGs", icon: Store },
];

export type Feature = { title: string; body: string; icon: LucideIcon };

export const FEATURES: Feature[] = [
  { title: "AI Demand Prediction", body: "Week-by-week demand for every product you sell, modelled on history and seasonality.", icon: Brain },
  { title: "Live Market Prices", body: "Mandi price signals against MSP so you know when to hold and when to sell.", icon: LineChart },
  { title: "Weather Intelligence", body: "Rain, heat and humidity signals mapped to your sowing and harvest windows.", icon: CloudSun },
  { title: "Festival Demand Forecasting", body: "Diwali, Eid, Pongal and wedding season spikes planned weeks in advance.", icon: PartyPopper },
  { title: "Profit Estimation", body: "Input cost, break-even price and expected profit before you commit a rupee.", icon: IndianRupee },
  { title: "Spoilage Prediction", body: "Perishable risk alerts for milk, fish, vegetables and flowers.", icon: PackageX },
  { title: "AI Business Advisor", body: "Ask anything in plain language and get a practical answer for this week.", icon: MessagesSquare },
  { title: "Inventory Management", body: "Shortage and overstock warnings before they eat your cash.", icon: Boxes },
  { title: "Personalized Recommendations", body: "Every insight is tuned to your land, animals, products and district.", icon: Sparkles },
  { title: "Regional Language Support", body: "English, हिन्दी, मराठी, தமிழ் and తెలుగు across the whole product.", icon: Languages },
  { title: "Government Scheme Matching", body: "Schemes and subsidies matched to your occupation and holding size.", icon: BadgeCheck },
  { title: "Market Trend Analysis", body: "Category-level trends so you spot the shift before the village does.", icon: TrendingUp },
];

export const HOW_IT_WORKS = [
  { step: "01", title: "Create Account", body: "Sign up free with your email and phone in under a minute." },
  { step: "02", title: "Complete Business Profile", body: "Tell us your occupation, land, animals, products and goals." },
  { step: "03", title: "AI Learns Your Business", body: "Your history, district and seasonality build a private model." },
  { step: "04", title: "Receive Daily Predictions", body: "Demand, prices, weather and risk alerts every morning." },
  { step: "05", title: "Increase Profit", body: "Produce the right quantity, sell at the right time, waste less." },
];

export const STATS = [
  { value: 100, suffix: "+", label: "Products supported" },
  { value: 20, suffix: "+", label: "Business categories" },
  { value: 95, suffix: "%", label: "Forecast accuracy" },
  { value: 50, suffix: "+", label: "District markets" },
];

export const TESTIMONIALS = [
  {
    quote:
      "I used to dump unsold tomatoes every second week. RuralAI told me to hold 30% back for the festival week — I earned ₹18,000 more that month.",
    name: "Ramesh Patil",
    role: "Vegetable grower, Kopargaon",
  },
  {
    quote:
      "Our collection centre now knows the milk offtake before the tanker arrives. Chilling cost dropped and spoilage is almost gone.",
    name: "Sunita Gaikwad",
    role: "Dairy cooperative, Ahmednagar",
  },
  {
    quote:
      "The advisor answers in Marathi. My father, who never used an app, checks the fish price signal himself every morning.",
    name: "Arjun Kolekar",
    role: "Pond fishery owner, Ratnagiri",
  },
];

export const FAQS = [
  {
    q: "Is RuralAI free to use?",
    a: "Yes. Creating an account, completing your business profile and receiving daily demand predictions is free. Paid plans for cooperatives and FPOs are coming soon.",
  },
  {
    q: "Do I need internet all day?",
    a: "No. Predictions are generated on our servers and load in a single tap. A short connection once a day is enough to refresh your plan.",
  },
  {
    q: "Which languages are supported?",
    a: "English, Hindi, Marathi, Tamil and Telugu — the entire interface, action plans and the AI advisor switch instantly from the language button in the navbar.",
  },
  {
    q: "How accurate are the forecasts?",
    a: "The model blends your product history, monthly seasonality, category trend and price signals. Backtests on our catalogue land within a 95% confidence band for six-week horizons.",
  },
  {
    q: "Is my business data private?",
    a: "Your profile and business data are stored encrypted and protected by row-level security. Only your signed-in account can read them — never other users.",
  },
  {
    q: "Can a cooperative or FPO use one account?",
    a: "Yes. Choose “Cooperative” as your business size during onboarding and add your worker count — the plans then scale to group volumes.",
  },
];
