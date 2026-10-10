-- ==========================================
-- MIGRATION 001 : SCHEMA DE LA BASE DE DONNÉES
-- ==========================================

-- ==========================================
-- 1. TABLE DES PRODUITS
-- ==========================================
CREATE TABLE products (
    id          UUID           DEFAULT gen_random_uuid() PRIMARY KEY,
    name        TEXT           NOT NULL,
    description TEXT,
    price       NUMERIC(10, 2) NOT NULL,
    stock       INTEGER        NOT NULL DEFAULT 0,
    images      TEXT[]         DEFAULT '{}', -- URLs vers Supabase Storage (bucket: product-images)
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 2. TABLE DES COMMANDES
-- ==========================================
CREATE TABLE orders (
    id               UUID           DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_name    TEXT           NOT NULL,
    customer_phone   TEXT           NOT NULL,
    customer_address TEXT,
    total_amount     NUMERIC(10, 2) NOT NULL,
    status           TEXT           NOT NULL DEFAULT 'pending',
        -- Valeurs possibles: 'pending' | 'called' | 'completed' | 'cancelled'
    created_at       TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

    CONSTRAINT orders_status_check CHECK (status IN ('pending', 'called', 'completed', 'cancelled'))
);

-- ==========================================
-- 3. TABLE DE LIAISON (Articles de la commande)
-- ==========================================
CREATE TABLE order_items (
    id         UUID           DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id   UUID           NOT NULL REFERENCES orders(id)   ON DELETE CASCADE,
    product_id UUID           NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity   INTEGER        NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL
);

-- Index pour accélérer les jointures fréquentes
CREATE INDEX idx_order_items_order_id   ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
