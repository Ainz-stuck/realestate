# Megaworld Residences Portal

Next.js 16 + Supabase real estate discovery portal, buyer workflow, unified RBAC `/admin` control plane, and Realtime Agent Inquiry Desk.

## Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

## Supabase Setup

Run the idempotent migrations in order inside the Supabase SQL Editor:
1. `supabase/migrations/001_portal_schema.sql` — tables, RBAC RLS policies, atomic RPCs, realtime publications, and private/public storage buckets
2. `supabase/migrations/003_seed_catalog.sql` — initial Megaworld townships, properties, and sample inventory

Promote your first admin account after registering on `/register`:
```sql
update public.profiles set role = 'admin', is_active = true where email = 'your-admin@email.com';
```

## Development & Verification

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```
