-- Namespaced Schema SQL for Sarcárnico Product Catalog
-- Shared Database Architecture (Prevents conflict with other projects like Lumarty, Ultratug)

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Sarcarnico Categories Table
CREATE TABLE IF NOT EXISTS sarcarnico_categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  image_url VARCHAR(1024),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Create Sarcarnico Products Table
CREATE TABLE IF NOT EXISTS sarcarnico_products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  price INT NOT NULL, -- Precio detalle (unitario)
  offer_price INT, -- Optional discount price
  wholesale_price INT, -- Precio por mayor
  image_url VARCHAR(1024),
  image_url_2 VARCHAR(1024),
  image_url_3 VARCHAR(1024),
  category_id UUID REFERENCES sarcarnico_categories(id) ON DELETE SET NULL,
  in_stock BOOLEAN DEFAULT TRUE NOT NULL,
  low_stock BOOLEAN DEFAULT FALSE NOT NULL, -- "Últimas unidades" urgency flag, since stock turns over in 1-5 days
  featured BOOLEAN DEFAULT FALSE NOT NULL,
  supplier VARCHAR(255), -- Internal note: which supplier/proveedor this batch came from (admin-only, not shown publicly)
  stock_quantity INT, -- Cantidad exacta disponible (opcional, además del toggle rápido in_stock)
  expiration_date DATE, -- Fecha de vencimiento del lote actual
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sarcarnico_products_category ON sarcarnico_products(category_id);
CREATE INDEX IF NOT EXISTS idx_sarcarnico_products_slug ON sarcarnico_products(slug);
CREATE INDEX IF NOT EXISTS idx_sarcarnico_categories_slug ON sarcarnico_categories(slug);

-- Enable Row Level Security (RLS)
ALTER TABLE sarcarnico_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE sarcarnico_products ENABLE ROW LEVEL SECURITY;

-- 3. Create Security Policies (Anyone can read, only authenticated can write/edit/delete)
-- Categories Policies
CREATE POLICY "Allow public read access on sarcarnico_categories"
  ON sarcarnico_categories FOR SELECT USING (true);

CREATE POLICY "Allow admin write access on sarcarnico_categories"
  ON sarcarnico_categories FOR ALL USING (auth.role() = 'authenticated');

-- Products Policies
CREATE POLICY "Allow public read access on sarcarnico_products"
  ON sarcarnico_products FOR SELECT USING (true);

CREATE POLICY "Allow admin write access on sarcarnico_products"
  ON sarcarnico_products FOR ALL USING (auth.role() = 'authenticated');

-- Trigger to auto-update products.updated_at
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_sarcarnico_products_modtime
    BEFORE UPDATE ON sarcarnico_products
    FOR EACH ROW
    EXECUTE PROCEDURE update_modified_column();
