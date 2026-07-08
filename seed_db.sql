-- Migration and Seed script for Sarcárnico database
-- Run this in your Supabase SQL Editor to populate/update the data

-- 1. Clean existing products and categories to avoid foreign key violations or stale categories
DELETE FROM sarcarnico_products;
DELETE FROM sarcarnico_categories;

-- 2. Seed Categories (with valid UUIDs)
INSERT INTO sarcarnico_categories (id, name, slug, description, image_url)
VALUES
  ('c1111111-1111-1111-1111-111111111111', 'Vacuno', 'vacuno', 'Cortes de vacuno a precio de oportunidad. Stock limitado, se renueva constantemente.', 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop'),
  ('c2222222-2222-2222-2222-222222222222', 'Cerdo', 'cerdo', 'Cortes de cerdo frescos, ideales para parrilla y olla.', 'https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?q=80&w=600&auto=format&fit=crop'),
  ('c3333333-3333-3333-3333-333333333333', 'Pollo', 'pollo', 'Pollo entero y presas seleccionadas, siempre a buen precio.', 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?q=80&w=600&auto=format&fit=crop'),
  ('c4444444-4444-4444-4444-444444444444', 'Embutidos y Combos', 'embutidos-combos', 'Longanizas, chorizos y combos parrilleros armados para el fin de semana.', 'https://images.unsplash.com/photo-1534080391025-09795d197a5b?q=80&w=600&auto=format&fit=crop')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url;

-- 3. Seed Products (with valid UUIDs mapped to Category UUIDs)
INSERT INTO sarcarnico_products (id, name, slug, description, price, offer_price, wholesale_price, image_url, image_url_2, image_url_3, category_id, in_stock, low_stock, featured, supplier, stock_quantity, expiration_date)
VALUES
  -- Vacuno (c1111111-1111-1111-1111-111111111111)
  ('b0000001-0000-0000-0000-000000000001', 'Asado de Tira (1kg)', 'asado-de-tira-1kg', 'Lote fresco recién llegado. Precio de remate por volumen, se agota rápido.', 6990, 5990, 5490, 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop', NULL, NULL, 'c1111111-1111-1111-1111-111111111111', TRUE, TRUE, TRUE, 'Proveedor Sur', 8, '2026-07-13'),
  ('b0000002-0000-0000-0000-000000000002', 'Posta Negra (1kg)', 'posta-negra-1kg', 'Corte magro ideal para olla o plancha. Lote limitado.', 7490, NULL, 6890, 'https://images.unsplash.com/photo-1558030006-450675393462?q=80&w=600&auto=format&fit=crop', NULL, NULL, 'c1111111-1111-1111-1111-111111111111', TRUE, FALSE, TRUE, 'Proveedor Sur', 22, '2026-07-14'),
  ('b0000007-0000-0000-0000-000000000007', 'Lomo Liso (1kg)', 'lomo-liso-1kg', 'Corte tierno ideal para bistec o al horno.', 8990, NULL, 8200, 'https://images.unsplash.com/photo-1558030006-450675393462?q=80&w=600&auto=format&fit=crop', NULL, NULL, 'c1111111-1111-1111-1111-111111111111', TRUE, FALSE, TRUE, 'Proveedor Sur', 14, '2026-07-13'),

  -- Cerdo (c2222222-2222-2222-2222-222222222222)
  ('b0000003-0000-0000-0000-000000000003', 'Costillar de Cerdo (1kg)', 'costillar-cerdo-1kg', 'Costillar fresco, perfecto para la parrilla del finde.', 5490, 4790, 4300, 'https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?q=80&w=600&auto=format&fit=crop', NULL, NULL, 'c2222222-2222-2222-2222-222222222222', TRUE, TRUE, TRUE, 'Proveedor Norte', 5, '2026-07-12'),
  ('b0000008-0000-0000-0000-000000000008', 'Chuleta de Cerdo (1kg)', 'chuleta-de-cerdo-1kg', 'Chuletas frescas, corte parejo, ideales para freír o a la plancha.', 4990, 4290, 3900, 'https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?q=80&w=600&auto=format&fit=crop', NULL, NULL, 'c2222222-2222-2222-2222-222222222222', TRUE, TRUE, TRUE, 'Proveedor Norte', 6, '2026-07-12'),

  -- Pollo (c3333333-3333-3333-3333-333333333333)
  ('b0000004-0000-0000-0000-000000000004', 'Pollo Entero (aprox. 2kg)', 'pollo-entero-2kg', 'Pollo fresco entero, directo del proveedor a precio bajo.', 3990, NULL, NULL, 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?q=80&w=600&auto=format&fit=crop', NULL, NULL, 'c3333333-3333-3333-3333-333333333333', TRUE, FALSE, FALSE, 'Avícola Central', 30, '2026-07-11'),

  -- Embutidos y Combos (c4444444-4444-4444-4444-444444444444)
  ('b0000005-0000-0000-0000-000000000005', 'Longaniza Parrillera (1kg)', 'longaniza-parrillera-1kg', 'Longaniza artesanal condimentada, lista para la parrilla.', 4490, 3990, 3600, 'https://images.unsplash.com/photo-1534080391025-09795d197a5b?q=80&w=600&auto=format&fit=crop', NULL, NULL, 'c4444444-4444-4444-4444-444444444444', TRUE, TRUE, TRUE, 'Chacinería Los Aromos', 10, '2026-07-15'),
  ('b0000006-0000-0000-0000-000000000006', 'Combo Parrillero Familiar', 'combo-parrillero-familiar', 'Asado de tira, longaniza y costillar en un solo pack a precio conveniente. Ideal para 6-8 personas.', 15990, 13990, NULL, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=600&auto=format&fit=crop', NULL, NULL, 'c4444444-4444-4444-4444-444444444444', TRUE, FALSE, TRUE, NULL, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  offer_price = EXCLUDED.offer_price,
  wholesale_price = EXCLUDED.wholesale_price,
  image_url = EXCLUDED.image_url,
  image_url_2 = EXCLUDED.image_url_2,
  image_url_3 = EXCLUDED.image_url_3,
  category_id = EXCLUDED.category_id,
  in_stock = EXCLUDED.in_stock,
  low_stock = EXCLUDED.low_stock,
  featured = EXCLUDED.featured,
  supplier = EXCLUDED.supplier,
  stock_quantity = EXCLUDED.stock_quantity,
  expiration_date = EXCLUDED.expiration_date;
