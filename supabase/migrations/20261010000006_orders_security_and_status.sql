-- ==========================================================
-- MIGRATION 006 : SÉCURITÉ DU NUMÉRO DE TÉLÉPHONE & STATUTS
-- ==========================================================

-- 1. Limitation des statuts de commande à 3 modes : 'pending', 'canceled', 'faite'
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check 
    CHECK (status IN ('pending', 'canceled', 'faite'));

-- 2. Sécurisation du format du numéro de téléphone
-- Format accepté : 10 chiffres commençant par 05, 06, 07 ou format international +2135..., +2136..., +2137...
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_phone_check;
ALTER TABLE orders ADD CONSTRAINT orders_phone_check 
    CHECK (customer_phone ~ '^(0|\+213)[5-7][0-9]{8}$');

-- 3. Fonction & Trigger Anti-Spam (Cooldown de 3 minutes par numéro de téléphone)
CREATE OR REPLACE FUNCTION check_order_spam_prevention()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM orders
        WHERE customer_phone = NEW.customer_phone
          AND created_at > (now() - INTERVAL '3 minutes')
    ) THEN
        RAISE EXCEPTION 'Anti-spam : Une commande a déjà été enregistrée pour ce numéro récemment. Veuillez patienter 3 minutes.'
            USING ERRCODE = 'P0001';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_order_spam_prevention ON orders;
CREATE TRIGGER trigger_order_spam_prevention
    BEFORE INSERT ON orders
    FOR EACH ROW
    EXECUTE FUNCTION check_order_spam_prevention();
