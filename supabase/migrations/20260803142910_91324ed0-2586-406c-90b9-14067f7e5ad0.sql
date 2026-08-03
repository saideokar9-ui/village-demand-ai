CREATE TABLE public.grains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  local_name text NOT NULL DEFAULT '',
  category text NOT NULL,
  unit text NOT NULL DEFAULT 'quintal',
  price_per_unit numeric NOT NULL,
  msp numeric,
  stock numeric NOT NULL DEFAULT 0,
  capacity_per_week numeric NOT NULL DEFAULT 0,
  region text NOT NULL DEFAULT '',
  history numeric[] NOT NULL,
  seasonality numeric[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.grains TO anon;
GRANT SELECT ON public.grains TO authenticated;
GRANT ALL ON public.grains TO service_role;

ALTER TABLE public.grains ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Grain catalogue is publicly readable"
ON public.grains FOR SELECT
TO anon, authenticated
USING (true);

INSERT INTO public.grains (slug, name, local_name, category, unit, price_per_unit, msp, stock, capacity_per_week, region, history, seasonality) VALUES
('wheat','Wheat','Gehun','Cereal','quintal',2450,2275,860,180,'Punjab, Haryana, UP','{142,138,151,147,159,163,158,171,166,178,183,190}','{1.20,1.15,1.05,1.30,1.35,1.10,0.95,0.90,0.95,1.05,1.15,1.20}'),
('paddy','Paddy Rice','Dhan','Cereal','quintal',2320,2183,1240,260,'West Bengal, Bihar, Odisha','{210,224,218,231,229,244,252,247,261,268,274,283}','{1.05,1.00,0.95,0.90,0.95,1.10,1.25,1.30,1.20,1.35,1.25,1.10}'),
('maize','Maize','Makka','Cereal','quintal',2090,2225,540,150,'Karnataka, MP, Bihar','{96,103,99,112,108,119,124,121,133,129,141,148}','{0.95,0.90,1.00,1.05,1.10,1.20,1.25,1.15,1.05,1.00,0.95,0.95}'),
('bajra','Bajra (Pearl Millet)','Bajra','Millet','quintal',2625,2625,310,90,'Rajasthan, Gujarat','{58,62,57,66,71,68,74,79,76,83,88,92}','{0.90,0.85,0.95,1.05,1.15,1.20,1.25,1.15,1.05,1.00,0.95,0.90}'),
('jowar','Jowar (Sorghum)','Jowar','Millet','quintal',3225,3371,265,70,'Maharashtra, Karnataka','{44,47,45,51,49,55,58,54,61,64,62,69}','{0.95,0.95,1.00,1.10,1.15,1.10,1.05,1.00,1.05,1.15,1.10,1.00}'),
('ragi','Ragi (Finger Millet)','Nachni','Millet','quintal',4290,4290,180,55,'Karnataka, Tamil Nadu','{28,31,30,35,34,39,42,40,46,49,52,57}','{1.00,1.05,1.10,1.15,1.20,1.15,1.10,1.05,1.10,1.20,1.25,1.15}'),
('barley','Barley','Jau','Cereal','quintal',1980,1850,220,60,'Rajasthan, UP','{34,32,37,35,39,41,38,44,42,47,45,50}','{1.15,1.20,1.10,1.25,1.30,1.05,0.90,0.85,0.90,1.00,1.10,1.15}'),
('chana','Bengal Gram','Chana','Pulse','quintal',5650,5440,410,110,'MP, Maharashtra, Rajasthan','{72,78,74,83,88,85,94,99,96,105,111,118}','{1.25,1.30,1.20,1.10,1.00,0.90,0.85,0.90,1.00,1.15,1.25,1.30}'),
('tur','Tur Dal (Pigeon Pea)','Arhar','Pulse','quintal',7550,7000,290,80,'Maharashtra, Karnataka','{51,55,53,60,58,66,69,67,74,79,83,89}','{1.10,1.15,1.05,0.95,0.90,0.90,0.95,1.05,1.15,1.25,1.30,1.20}'),
('moong','Green Gram','Moong','Pulse','quintal',8680,8558,175,50,'Rajasthan, MP','{31,34,33,38,36,42,45,43,49,52,55,60}','{0.95,0.90,0.95,1.05,1.15,1.25,1.30,1.20,1.10,1.00,0.95,0.90}'),
('soybean','Soybean','Soya','Oilseed','quintal',4890,4892,620,140,'MP, Maharashtra','{118,126,121,134,131,143,150,146,158,164,171,180}','{0.90,0.90,0.95,1.00,1.05,1.10,1.20,1.25,1.30,1.20,1.05,0.95}'),
('mustard','Mustard Seed','Sarson','Oilseed','quintal',5950,5650,480,120,'Rajasthan, Haryana','{88,94,91,101,98,108,113,110,119,125,131,138}','{1.30,1.25,1.15,1.05,0.95,0.90,0.85,0.90,1.00,1.10,1.20,1.30}');