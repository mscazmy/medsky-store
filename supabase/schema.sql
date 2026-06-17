-- ============================================================
-- MedSky Store – Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── PROFILES (linked to auth.users) ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── ADMIN USERS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CATEGORIES ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PRODUCTS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  sku TEXT UNIQUE,
  description TEXT,
  short_description TEXT,
  price NUMERIC(10,2) NOT NULL,
  compare_price NUMERIC(10,2),
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  featured BOOLEAN DEFAULT FALSE,
  specifications JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ─── CUSTOMERS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'Iraq',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ORDERS ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  total_amount NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','processing','shipped','delivered','cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending','paid','failed','refunded')),
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ─── ORDER ITEMS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── REVIEWS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, user_id)
);

-- ─── WISHLIST ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.wishlist (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Profiles are viewable by owner" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Admin users (readable by admins only)
CREATE POLICY "Admins can read admin_users" ON public.admin_users FOR SELECT USING (auth.uid() = id);

-- Categories (public read, admin write)
CREATE POLICY "Categories are public" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL USING (
  EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
);

-- Products (public read, admin write)
CREATE POLICY "Products are public" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can manage products" ON public.products FOR ALL USING (
  EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
);

-- Customers (own row)
CREATE POLICY "Customers can view own data" ON public.customers FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Customers can upsert own data" ON public.customers FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Customers can update own data" ON public.customers FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all customers" ON public.customers FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
);

-- Orders (own orders, admins see all)
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (
  auth.uid() = customer_id OR EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
);
CREATE POLICY "Authenticated users can create orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Admins can update orders" ON public.orders FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
);

-- Order items
CREATE POLICY "Users can view own order items" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_items.order_id AND customer_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
);
CREATE POLICY "Authenticated users can create order items" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND customer_id = auth.uid())
);

-- Reviews (public read, own write)
CREATE POLICY "Reviews are public" ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated can add reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own reviews" ON public.reviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users/admins can delete reviews" ON public.reviews FOR DELETE USING (
  auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
);

-- Wishlist (own rows)
CREATE POLICY "Users can view own wishlist" ON public.wishlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can add to wishlist" ON public.wishlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can remove from wishlist" ON public.wishlist FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Categories
INSERT INTO public.categories (name, description) VALUES
  ('Diagnostic Equipment', 'Instruments and devices used for medical diagnosis and examination'),
  ('Monitoring Devices', 'Continuous patient monitoring systems and vital sign trackers'),
  ('Surgical Instruments', 'Precision surgical tools and operating room equipment'),
  ('Hospital Furniture', 'Beds, trolleys, and ergonomic hospital furnishings'),
  ('Laboratory Equipment', 'Scientific instruments for clinical lab analysis'),
  ('Mobility Aids', 'Wheelchairs, crutches, and assistive mobility devices'),
  ('Home Healthcare Devices', 'Medical devices for home and outpatient care'),
  ('Emergency Equipment', 'Life-saving emergency response and resuscitation equipment')
ON CONFLICT DO NOTHING;

-- Products (sample data)
INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  'Digital Blood Pressure Monitor',
  'MED-BP-001',
  'Professional-grade upper arm blood pressure monitor with memory function.',
  'Clinically validated digital blood pressure monitor with large LCD display. Features 60-reading memory, irregular heartbeat detection, and dual-user mode. Suitable for home and clinical use.',
  89.99, 129.99, 150, true,
  '{"Display":"Large LCD","Memory":"60 readings x 2 users","Cuff Size":"22-42cm","Power":"4x AA batteries","Weight":"280g","Standards":"CE, ISO 81060-2"}'::jsonb
FROM public.categories c WHERE c.name = 'Monitoring Devices'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  'Pulse Oximeter',
  'MED-OX-001',
  'Fingertip pulse oximeter for SpO2 and pulse rate measurement.',
  'Professional fingertip pulse oximeter with OLED display. Accurate SpO2 and pulse rate readings within seconds. Ideal for sports, altitude training, and clinical monitoring.',
  34.99, 49.99, 300, true,
  '{"Measurement Range":"70-99% SpO2","Accuracy":"±2%","Display":"OLED","Battery":"2x AAA","Weight":"50g","Certifications":"CE, FDA"}'::jsonb
FROM public.categories c WHERE c.name = 'Monitoring Devices'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  '12-Lead ECG Machine',
  'MED-ECG-001',
  'Portable 12-lead ECG machine with thermal printer and interpretation software.',
  'Professional 12-lead ECG machine for cardiac monitoring. Features automatic interpretation, large color touchscreen, and built-in thermal printer. Stores up to 200 ECG records.',
  1299.00, 1599.00, 25, true,
  '{"Leads":"12","Display":"7-inch color touchscreen","Memory":"200 records","Printer":"Built-in thermal","Battery":"Li-ion 4000mAh","Certifications":"CE, ISO 60601-1"}'::jsonb
FROM public.categories c WHERE c.name = 'Diagnostic Equipment'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  'Portable Ultrasound Device',
  'MED-US-001',
  'Handheld wireless ultrasound scanner compatible with smartphones.',
  'Next-generation handheld ultrasound probe. Connects wirelessly to iOS and Android devices via dedicated app. Suitable for point-of-care diagnostics, emergency medicine, and obstetrics.',
  2499.00, 3200.00, 12, true,
  '{"Frequency":"2-10 MHz","Connectivity":"WiFi","Compatibility":"iOS & Android","Battery":"3+ hours","Depth":"20cm max","Weight":"295g"}'::jsonb
FROM public.categories c WHERE c.name = 'Diagnostic Equipment'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured)
SELECT 
  c.id,
  'Medical Examination Bed',
  'MED-BED-001',
  'Height-adjustable medical examination couch with paper roll holder.',
  'Professional medical examination bed with adjustable backrest (0-75°) and height (58-90cm). Includes paper roll holder and storage shelf. Upholstered with medical-grade wipe-clean vinyl.',
  649.00, NULL, 8, false
FROM public.categories c WHERE c.name = 'Hospital Furniture'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  'Standard Wheelchair',
  'MED-WC-001',
  'Lightweight folding wheelchair with removable footrests.',
  'Durable steel frame folding wheelchair. Features padded armrests, swing-away removable footrests, and rear anti-tip safety bars. Weight capacity: 120kg.',
  299.00, 399.00, 45, false,
  '{"Weight Capacity":"120kg","Seat Width":"45cm","Frame":"Steel","Folded Width":"28cm","Weight":"15kg","Footrests":"Swing-away removable"}'::jsonb
FROM public.categories c WHERE c.name = 'Mobility Aids'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  'Infusion Pump',
  'MED-IP-001',
  'Volumetric infusion pump with air bubble and occlusion detection.',
  'Hospital-grade volumetric infusion pump with high-precision delivery. Features large color display, drug library with 1000+ entries, and advanced safety alarms.',
  1849.00, 2200.00, 15, true,
  '{"Flow Rate":"0.1-999.9 mL/h","Accuracy":"±2%","Drug Library":"1000+ drugs","Display":"Color LCD","Battery":"8+ hours","Certifications":"CE, ISO 60601-1"}'::jsonb
FROM public.categories c WHERE c.name = 'Emergency Equipment'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  'Automated External Defibrillator (AED)',
  'MED-AED-001',
  'Public-access AED with voice guidance and CPR coaching.',
  'User-friendly AED designed for both professional and lay responders. Provides step-by-step voice guidance, CPR coaching, and automatic rhythm analysis. IP55 rated for durability.',
  1499.00, 1899.00, 20, true,
  '{"Shock Energy":"150J","Analysis":"Automatic","Guidance":"Voice + visual","IP Rating":"IP55","Battery":"4-5 years standby","Certifications":"CE, FDA 510(k)"}'::jsonb
FROM public.categories c WHERE c.name = 'Emergency Equipment'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  'Multi-Parameter Patient Monitor',
  'MED-PM-001',
  'Bedside monitor for ECG, SpO2, NIBP, and temperature.',
  'Comprehensive bedside patient monitor with 12.1-inch color touchscreen. Monitors ECG, SpO2, NIBP, temperature, and respiratory rate. Supports 72-hour waveform storage.',
  3299.00, 4000.00, 10, true,
  '{"Display":"12.1-inch color","Parameters":"ECG, SpO2, NIBP, Temp, Resp","Storage":"72-hour waveforms","Network":"WiFi, LAN","Alarm":"Visual + audio","Certifications":"CE, ISO 60601-1"}'::jsonb
FROM public.categories c WHERE c.name = 'Monitoring Devices'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (category_id, name, sku, short_description, description, price, compare_price, stock_quantity, featured, specifications)
SELECT 
  c.id,
  'Nebulizer Compressor',
  'MED-NB-001',
  'Quiet compressor nebulizer for respiratory therapy at home.',
  'Efficient compressor nebulizer suitable for adults and children. Quiet operation (< 45dB), converts liquid medication to fine mist for deep lung penetration.',
  79.00, 99.00, 200, false,
  '{"Particle Size":"MMAD 2.5µm","Noise Level":"<45dB","Nebulization Rate":"0.4 mL/min","Power":"220V AC","Included":"Mask + mouthpiece","Certifications":"CE, ISO 13485"}'::jsonb
FROM public.categories c WHERE c.name = 'Home Healthcare Devices'
ON CONFLICT DO NOTHING;

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
-- Run these separately in Supabase Storage settings or via API:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('category-images', 'category-images', true);
