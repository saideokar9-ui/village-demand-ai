export const OCCUPATIONS = [
  "Farmer",
  "Dairy Farmer",
  "Fishery Owner",
  "Poultry Farmer",
  "Goat Farmer",
  "Cattle Farmer",
  "Bee Keeper",
  "Vegetable Grower",
  "Fruit Grower",
  "Flower Grower",
  "Mushroom Farmer",
  "Village Shop Owner",
  "Food Processing",
  "Handicrafts",
  "Other",
] as const;

export const BUSINESS_TYPES = [
  "Production",
  "Trading",
  "Processing",
  "Retail shop",
  "Services",
  "Mixed",
];

export const BUSINESS_SIZES = ["Individual", "Family", "Cooperative", "Company"];

export const REVENUE_RANGES = [
  "Below ₹1 lakh",
  "₹1–3 lakh",
  "₹3–5 lakh",
  "₹5–10 lakh",
  "₹10–25 lakh",
  "Above ₹25 lakh",
];

export const INCOME_RANGES = [
  "Below ₹10,000",
  "₹10,000–25,000",
  "₹25,000–50,000",
  "₹50,000–1,00,000",
  "Above ₹1,00,000",
];

export const EDUCATION_LEVELS = [
  "No formal schooling",
  "Primary",
  "Secondary",
  "Higher secondary",
  "Diploma",
  "Graduate",
  "Post graduate",
];

export const GENDERS = ["Female", "Male", "Other", "Prefer not to say"];

/** Dynamic asset questions, keyed by the occupation group they belong to. */
export type AssetField =
  | { key: string; label: string; type: "text" | "number" }
  | { key: string; label: string; type: "select"; options: string[] }
  | { key: string; label: string; type: "toggle" };

export type AssetGroup = {
  id: string;
  title: string;
  /** occupations that unlock this group */
  match: string[];
  fields: AssetField[];
};

export const ASSET_GROUPS: AssetGroup[] = [
  {
    id: "agriculture",
    title: "Agriculture assets",
    match: ["Farmer", "Vegetable Grower", "Fruit Grower", "Flower Grower", "Mushroom Farmer"],
    fields: [
      { key: "land_total", label: "Total land (acres)", type: "number" },
      { key: "land_tenure", label: "Owned or leased", type: "select", options: ["Owned", "Leased", "Both"] },
      { key: "soil_type", label: "Soil type", type: "select", options: ["Black", "Red", "Alluvial", "Sandy", "Loamy", "Laterite"] },
      { key: "irrigation", label: "Irrigation", type: "select", options: ["Rainfed", "Canal", "Borewell", "Drip", "Sprinkler"] },
      { key: "machinery", label: "Machinery owned", type: "text" },
      { key: "storage", label: "On-farm storage", type: "toggle" },
      { key: "warehouse", label: "Warehouse access", type: "toggle" },
      { key: "cold_storage", label: "Cold storage access", type: "toggle" },
    ],
  },
  {
    id: "dairy",
    title: "Dairy & cattle assets",
    match: ["Dairy Farmer", "Cattle Farmer", "Goat Farmer"],
    fields: [
      { key: "cows", label: "Number of cows", type: "number" },
      { key: "buffaloes", label: "Number of buffaloes", type: "number" },
      { key: "goats", label: "Number of goats", type: "number" },
      { key: "milk_per_day", label: "Milk production (litres/day)", type: "number" },
      { key: "breed", label: "Main breed", type: "text" },
      { key: "feed_type", label: "Feed type", type: "select", options: ["Green fodder", "Dry fodder", "Concentrate", "Mixed"] },
      { key: "cooling", label: "Cooling / chilling equipment", type: "toggle" },
    ],
  },
  {
    id: "poultry",
    title: "Poultry assets",
    match: ["Poultry Farmer"],
    fields: [
      { key: "birds", label: "Number of birds", type: "number" },
      { key: "bird_breed", label: "Breed", type: "text" },
      { key: "eggs_per_day", label: "Egg production (per day)", type: "number" },
      { key: "poultry_feed", label: "Feed type", type: "select", options: ["Starter", "Grower", "Layer mash", "Home mix"] },
      { key: "vaccination", label: "Vaccination schedule followed", type: "toggle" },
    ],
  },
  {
    id: "fishery",
    title: "Fishery assets",
    match: ["Fishery Owner"],
    fields: [
      { key: "pond_area", label: "Pond area (acres)", type: "number" },
      { key: "species", label: "Fish species", type: "text" },
      { key: "fish_feed", label: "Feed type", type: "select", options: ["Floating pellet", "Sinking pellet", "Home mix", "Natural"] },
      { key: "capacity", label: "Production capacity (kg/cycle)", type: "number" },
      { key: "water_source", label: "Water source", type: "select", options: ["Borewell", "Canal", "River", "Rainwater", "Tank"] },
      { key: "water_quality", label: "Water quality tested regularly", type: "toggle" },
    ],
  },
  {
    id: "apiary",
    title: "Beekeeping assets",
    match: ["Bee Keeper"],
    fields: [
      { key: "hives", label: "Number of hives", type: "number" },
      { key: "honey_per_cycle", label: "Honey per cycle (kg)", type: "number" },
      { key: "migratory", label: "Migratory beekeeping", type: "toggle" },
    ],
  },
  {
    id: "enterprise",
    title: "Enterprise assets",
    match: ["Village Shop Owner", "Food Processing", "Handicrafts", "Other"],
    fields: [
      { key: "workspace", label: "Workspace / shop area (sq ft)", type: "number" },
      { key: "equipment", label: "Main equipment", type: "text" },
      { key: "storage_space", label: "Storage space available", type: "toggle" },
      { key: "online_selling", label: "Sells online", type: "toggle" },
    ],
  },
];

export const PRODUCT_GROUPS: { group: string; items: string[] }[] = [
  {
    group: "Vegetables",
    items: ["Tomato", "Potato", "Onion", "Garlic", "Carrot", "Cabbage", "Cauliflower", "Spinach", "Beans", "Brinjal", "Chili", "Okra", "Pumpkin", "Bottle Gourd", "Peas"],
  },
  {
    group: "Field crops",
    items: ["Rice", "Wheat", "Corn", "Sugarcane", "Cotton", "Mustard", "Millets", "Bajra", "Jowar", "Ragi", "Soybean", "Chana", "Tur Dal", "Moong"],
  },
  {
    group: "Fruits",
    items: ["Banana", "Apple", "Mango", "Orange", "Papaya", "Guava", "Watermelon", "Pomegranate", "Grapes", "Pineapple"],
  },
  { group: "Flowers", items: ["Marigold", "Rose", "Jasmine", "Lotus", "Sunflower"] },
  { group: "Dairy", items: ["Milk", "Curd", "Butter", "Paneer", "Cheese", "Ghee", "Butter Milk", "Cream"] },
  { group: "Fishery", items: ["Rohu", "Catla", "Tilapia", "Prawns", "Shrimp", "Dried Fish"] },
  { group: "Poultry", items: ["Chicken", "Eggs", "Duck", "Turkey"] },
  { group: "Livestock", items: ["Goat Milk", "Goat Meat", "Wool", "Mutton"] },
  { group: "Village enterprise", items: ["Honey", "Jaggery", "Papad", "Handloom", "Bamboo Craft", "Terracotta", "Mushroom", "Herbal Produce"] },
];

export const GOALS = [
  "Increase Profit",
  "Reduce Waste",
  "Improve Yield",
  "Get Better Prices",
  "Predict Demand",
  "Expand Business",
  "Find Buyers",
  "Government Schemes",
  "AI Business Advisor",
  "Export Products",
  "Improve Inventory",
];

export const NOTIFICATION_CHANNELS = ["SMS", "WhatsApp", "Email", "Push Notifications"];
export const NOTIFICATION_TOPICS = [
  "Daily Forecast",
  "Price Alerts",
  "Weather Alerts",
  "Demand Alerts",
  "Festival Alerts",
];

export const PERMISSIONS = [
  { key: "location", label: "Location access", body: "Used to match your district mandi prices and weather." },
  { key: "weather", label: "Weather access", body: "Lets us pull rainfall and heat signals for your area." },
  { key: "notifications", label: "Notifications", body: "Daily forecast and price alerts on your chosen channels." },
  { key: "privacy", label: "Privacy agreement", body: "I agree to the RuralAI privacy policy." },
  { key: "terms", label: "Terms of service", body: "I accept the RuralAI terms of service." },
];

export const INDIAN_STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra",
  "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];
