# Portal de cliente — REFRESKITO

App visual para gestión con Green Hair. React + Vite + Tailwind, backend en
Supabase, deploy en Netlify.

## Solo 2 usuarios

- **CEO Agencia** (tú): acceso total — crea piezas, aprueba nada (las
  aprueba el cliente), carga ADS, valida leads, sube banners.
- **CEO Cliente** (Green Hair): ve el calendario, deja sugerencias, aprueba
  documentos, ve ADS/leads/facturación (solo lectura).

## Reconstruir Supabase desde cero

Si ya tenías un proyecto de Supabase con la versión anterior (con más
roles), primero límpialo:

1. SQL Editor → pega `supabase/reset.sql` → Run.
2. SQL Editor → pega `supabase/schema.sql` completo → Run.
3. Storage → si el bucket `banners` no existe, créalo (público). Si ya
   existe, no lo borres, `schema.sql` ya incluye sus políticas de acceso.

## Crear los 2 usuarios

1. Authentication → Users → Add user → crea tu correo (agencia) y copia su UUID.
2. Repite para el correo de la CEO de Green Hair y copia su UUID.
3. SQL Editor, corre (reemplaza ambos UUIDs):

```sql
insert into clients (name, slug, brand_json)
values ('Green Hair', 'green-hair', '{"accent": "#C1553D", "accent_soft": "#FBE7DF"}');

insert into billing_limits (client_id, free_pool_monthly)
select id, 15 from clients where slug = 'green-hair';

insert into client_members (client_id, user_id, role)
select id, 'TU_UUID_AGENCIA', 'ceo_agencia' from clients where slug = 'green-hair';

insert into client_members (client_id, user_id, role)
select id, 'UUID_CEO_GREEN_HAIR', 'ceo_cliente' from clients where slug = 'green-hair';
```

## Local / Netlify

```bash
npm install
cp .env.example .env.local   # completa con tu URL y anon key de Supabase
npm run dev
```

Netlify: Build command `npm run build`, Publish directory `dist`, y las
mismas dos variables de entorno (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
en Site settings → Environment variables.
