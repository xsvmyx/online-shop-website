-- ==========================================
-- MIGRATION 005 : GRANTS POUR LE RÔLE ANON
-- ==========================================
-- Sans ces GRANT, les policies RLS ne suffisent pas :
-- PostgreSQL refuse l'accès au niveau des privilèges de table.

-- Lecture des produits (visiteurs)
GRANT SELECT ON products TO anon;

-- Création de commandes et articles (clients sans compte)
GRANT INSERT ON orders      TO anon;
GRANT INSERT ON order_items TO anon;

-- L'admin (authenticated) a accès complet
GRANT ALL ON products    TO authenticated;
GRANT ALL ON orders      TO authenticated;
GRANT ALL ON order_items TO authenticated;
