-- ==========================================
-- MIGRATION 003 : STORAGE - BUCKET product-images
-- ==========================================

-- Créer le bucket public pour les images produits
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------
-- POLITIQUES D'ACCÈS AU BUCKET (Storage RLS)
-- ------------------------------------------

-- Lecture publique : tout le monde peut voir les images
CREATE POLICY "storage_product_images_select_public"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'product-images');

-- Upload réservé aux admins authentifiés
CREATE POLICY "storage_product_images_insert_admin"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'product-images'
        AND auth.role() = 'authenticated'
    );

-- Mise à jour réservée aux admins authentifiés
CREATE POLICY "storage_product_images_update_admin"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'product-images'
        AND auth.role() = 'authenticated'
    );

-- Suppression réservée aux admins authentifiés
CREATE POLICY "storage_product_images_delete_admin"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'product-images'
        AND auth.role() = 'authenticated'
    );

-- NOTE: Structure des fichiers dans le bucket :
--   product-images/{product_id}/{filename}
--   Ex: product-images/abc-123/cover.webp
