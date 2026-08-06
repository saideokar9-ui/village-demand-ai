ALTER TABLE public.grains ADD COLUMN IF NOT EXISTS sector text NOT NULL DEFAULT 'farming';
CREATE INDEX IF NOT EXISTS grains_sector_idx ON public.grains (sector);

UPDATE public.grains SET sector = 'farming' WHERE sector IS NULL OR sector = '';

INSERT INTO public.grains (slug, name, local_name, category, unit, price_per_unit, msp, stock, capacity_per_week, region, history, seasonality, sector) VALUES
('cow-milk','Cow Milk','Gaay ka Doodh','Dairy','litres',38,null,1800,4200,'Kopargaon dairy belt',ARRAY[3100,3180,3240,3220,3350,3410,3480,3520,3610,3680,3740,3820],ARRAY[1.05,1.02,0.98,0.95,0.92,0.94,1.0,1.06,1.12,1.18,1.15,1.1],'dairy'),
('buffalo-milk','Buffalo Milk','Mhais ka Doodh','Dairy','litres',52,null,900,2200,'Godavari basin',ARRAY[1600,1650,1620,1700,1740,1710,1780,1820,1860,1900,1950,1990],ARRAY[1.08,1.04,0.97,0.9,0.88,0.92,1.0,1.08,1.14,1.2,1.16,1.12],'dairy'),
('paneer','Paneer','Paneer','Dairy','kg',320,null,140,420,'District town markets',ARRAY[260,275,268,290,310,305,330,352,368,395,420,438],ARRAY[1.12,1.05,1.0,0.95,0.9,0.92,1.0,1.1,1.22,1.3,1.24,1.18],'dairy'),
('curd','Curd','Dahi','Dairy','kg',80,null,260,900,'Local retail cluster',ARRAY[640,660,690,720,780,830,860,845,820,790,760,730],ARRAY[0.9,0.95,1.08,1.2,1.3,1.28,1.15,1.05,0.98,0.95,0.9,0.88],'dairy'),
('ghee','Ghee','Tup','Dairy','kg',720,null,80,180,'Regional wholesalers',ARRAY[120,126,124,132,138,141,150,158,172,195,210,205],ARRAY[1.1,1.02,0.96,0.92,0.9,0.95,1.02,1.12,1.28,1.4,1.3,1.18],'dairy'),
('rohu','Rohu Fish','Rohu','Freshwater fish','kg',210,null,320,900,'Inland pond cluster',ARRAY[700,730,720,760,790,780,820,860,890,930,980,1010],ARRAY[1.12,1.08,1.0,0.94,0.85,0.8,0.9,1.02,1.12,1.2,1.22,1.16],'fishery'),
('catla','Catla Fish','Catla','Freshwater fish','kg',195,null,280,820,'Reservoir fisheries',ARRAY[620,640,660,650,690,710,730,760,800,830,870,905],ARRAY[1.1,1.06,1.0,0.95,0.86,0.82,0.9,1.0,1.1,1.18,1.2,1.15],'fishery'),
('tilapia','Tilapia','Tilapia','Freshwater fish','kg',165,null,240,700,'Pond aquaculture',ARRAY[520,545,560,575,600,590,625,660,690,715,745,780],ARRAY[1.05,1.03,1.0,0.98,0.92,0.9,0.95,1.02,1.08,1.14,1.16,1.1],'fishery'),
('prawn','Prawn','Kolambi','Shellfish','kg',480,null,110,320,'Coastal and brackish farms',ARRAY[210,225,218,240,258,250,272,290,315,340,365,382],ARRAY[1.15,1.1,1.02,0.95,0.85,0.78,0.88,1.0,1.14,1.28,1.3,1.22],'fishery'),
('dried-fish','Dried Fish','Sukat','Processed fish','kg',260,null,150,380,'Coastal drying yards',ARRAY[280,295,305,290,275,260,250,268,300,330,360,375],ARRAY[1.2,1.18,1.1,1.0,0.9,0.75,0.7,0.85,1.05,1.2,1.28,1.25],'fishery'),
('jaggery','Jaggery','Gul','Food processing','kg',58,null,900,2400,'Sugarcane belt',ARRAY[1750,1800,1780,1720,1680,1660,1740,1850,1980,2150,2320,2410],ARRAY[1.22,1.15,1.05,0.95,0.85,0.82,0.9,1.02,1.15,1.3,1.35,1.28],'enterprise'),
('honey','Honey','Madh','Natural produce','kg',420,null,120,300,'Forest fringe villages',ARRAY[190,200,215,230,245,238,250,262,278,300,325,340],ARRAY[1.0,1.05,1.15,1.22,1.18,1.05,0.95,0.92,0.98,1.1,1.2,1.12],'enterprise'),
('papad','Papad & Masala','Papad','Home food unit','kg',180,null,220,640,'Self-help group units',ARRAY[430,450,465,480,510,495,520,560,600,660,720,745],ARRAY[1.05,1.02,1.06,1.12,1.18,1.1,0.98,1.0,1.12,1.3,1.34,1.2],'enterprise'),
('handloom','Handloom Cloth','Haath Maag Kapda','Handicraft','metres',260,null,340,760,'Weaver cooperatives',ARRAY[520,540,555,575,590,570,600,640,700,790,860,880],ARRAY[1.0,0.98,1.02,1.08,1.05,0.95,0.92,1.0,1.18,1.38,1.32,1.15],'enterprise'),
('bamboo-craft','Bamboo Baskets','Bambu Tokri','Handicraft','pieces',140,null,260,700,'Tribal craft clusters',ARRAY[480,495,510,530,545,520,540,575,620,690,740,765],ARRAY[1.02,1.0,1.05,1.12,1.1,0.95,0.9,1.0,1.15,1.35,1.3,1.12],'enterprise'),
('terracotta','Terracotta Pots','Matka','Handicraft','pieces',95,null,300,850,'Potter villages',ARRAY[560,610,700,820,940,900,780,700,640,600,570,555],ARRAY[0.85,0.95,1.18,1.4,1.5,1.35,1.05,0.92,0.85,0.85,0.82,0.8],'enterprise')
ON CONFLICT (slug) DO NOTHING;