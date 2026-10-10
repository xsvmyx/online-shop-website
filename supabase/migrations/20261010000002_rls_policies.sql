-- ==========================================
-- MIGRATION 002 : ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Activer RLS sur toutes les tables
ALTER TABLE products    ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------
-- POLITIQUES SUR LA TABLE PRODUCTS
-- ------------------------------------------

-- Lecture publique (visiteurs et clients)
CREATE POLICY "products_select_public"
    ON products FOR SELECT
    USING (true);

-- Accès admin complet (CRUD) - réservé aux utilisateurs authentifiés
CREATE POLICY "products_all_admin"
    ON products FOR ALL
    USING (auth.role() = 'authenticated');

-- ------------------------------------------
-- POLITIQUES SUR LA TABLE ORDERS
-- ------------------------------------------

-- Les clients (public) peuvent créer une commande
CREATE POLICY "orders_insert_public"
    ON orders FOR INSERT
    WITH CHECK (true);

-- L'admin gère toutes les commandes (lecture, mise à jour, suppression)
CREATE POLICY "orders_all_admin"
    ON orders FOR ALL
    USING (auth.role() = 'authenticated');

-- ------------------------------------------
-- POLITIQUES SUR LA TABLE ORDER_ITEMS
-- ------------------------------------------

-- Les clients peuvent insérer les articles de leur commande
CREATE POLICY "order_items_insert_public"
    ON order_items FOR INSERT
    WITH CHECK (true);

-- L'admin gère tous les articles de commande
CREATE POLICY "order_items_all_admin"
    ON order_items FOR ALL
    USING (auth.role() = 'authenticated');
