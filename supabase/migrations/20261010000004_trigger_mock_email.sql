-- ==========================================
-- MIGRATION 004 : TRIGGER - MOCK EMAIL NOTIFICATION
-- ==========================================

-- Fonction appelée automatiquement à chaque INSERT sur orders
CREATE OR REPLACE FUNCTION mock_notify_vendor_on_order()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE NOTICE '[MOCK EMAIL TRIGGER] Nouvelle commande #% enregistrée ! Client: %, Téléphone: %, Total: % DA',
        NEW.id,
        NEW.customer_name,
        NEW.customer_phone,
        NEW.total_amount;

    RETURN NEW;
END;
$$;

-- Association du trigger à la table orders (après chaque INSERT)
CREATE TRIGGER trigger_mock_order_notification
    AFTER INSERT ON orders
    FOR EACH ROW
    EXECUTE FUNCTION mock_notify_vendor_on_order();
