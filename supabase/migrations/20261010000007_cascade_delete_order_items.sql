-- ==========================================================
-- MIGRATION 007 : INDÉPENDANCE DES PRODUITS & HISTORIQUE DES COMMANDES
-- ==========================================================

-- 1. Rendre product_id optionnel (nullable) pour permettre la suppression du produit
ALTER TABLE order_items ALTER COLUMN product_id DROP NOT NULL;

-- 2. Ajouter une colonne product_name pour figer le nom du produit au moment de l'achat
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS product_name TEXT;

-- 3. Fonction & Trigger pour capturer automatiquement le nom du produit lors de la commande
CREATE OR REPLACE FUNCTION snapshot_order_item_product_name()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.product_name IS NULL AND NEW.product_id IS NOT NULL THEN
        SELECT name INTO NEW.product_name FROM products WHERE id = NEW.product_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_snapshot_order_item_product_name ON order_items;
CREATE TRIGGER trg_snapshot_order_item_product_name
    BEFORE INSERT OR UPDATE ON order_items
    FOR EACH ROW
    EXECUTE FUNCTION snapshot_order_item_product_name();

-- 4. Remplacer la contrainte RESTRICT par ON DELETE SET NULL :
-- La suppression d'un produit ne supprime PAS la commande ni ses lignes,
-- le nom du produit, sa quantité et son prix unitaire restent intacts dans l'historique de la commande.
ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_product_id_fkey;
ALTER TABLE order_items
    ADD CONSTRAINT order_items_product_id_fkey
    FOREIGN KEY (product_id)
    REFERENCES products(id)
    ON DELETE SET NULL;

-- 5. La suppression d'une commande supprime toujours ses articles en cascade
ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;
ALTER TABLE order_items
    ADD CONSTRAINT order_items_order_id_fkey
    FOREIGN KEY (order_id)
    REFERENCES orders(id)
    ON DELETE CASCADE;
