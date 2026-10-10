# Migrations Supabase

Exécuter dans cet ordre dans le **SQL Editor** de ton dashboard Supabase, ou via la CLI :

```bash
supabase db push
```

| Fichier | Description |
|---|---|
| `20261010000001_create_tables.sql` | Création des tables `products`, `orders`, `order_items` + index |
| `20261010000002_rls_policies.sql` | Activation du RLS + politiques public/admin |
| `20261010000003_storage.sql` | Bucket `product-images` + politiques de stockage |
| `20261010000004_trigger_mock_email.sql` | Trigger de notification mock après chaque commande |

## Pré-requis

- Avoir un projet Supabase créé sur [supabase.com](https://supabase.com)
- Copier `.env.example` → `.env` et renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`
