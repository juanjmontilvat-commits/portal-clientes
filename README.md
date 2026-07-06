# Portal de cliente — REFRESKITO

App visual multi-cliente para gestión con clientes (arranca con Green Hair).
React + Vite + Tailwind, backend en Supabase, deploy en Netlify.

## Módulos incluidos

- **Calendario**: feed/stories, detalle de pieza, sugerencias con niveles de
  facturación (menor/moderado/rediseño), pool de 15 gratis al mes solo para feed.
- **Actividades generales**: aprobaciones con timestamp, tareas en proceso,
  solicitudes del cliente, historial.
- **ADS**: checkpoints semanales de ventas por servicio/canal, ROAS acumulado
  y semáforo de rentabilidad.
- **Leads**: registro diario de leads extraídos, validación de cierre por
  WhatsApp, % de conversión con semáforo.
- **Facturación**: desglose de modificaciones extra facturadas.
- **Banners**: espacios de venta cruzada que la agencia administra, visibles
  para el cliente en cualquier pantalla (componente `BannerSlot`).

Roles: `ceo_cliente`, `ceo_agencia`, `diseño`, `cuentas`, `gestor_ads`,
`gestor_ventas`, `gestor_ecommerce` — una misma persona puede tener varios
roles a la vez (varias filas en `client_members` con el mismo `user_id`).

## 1. Levantar el proyecto localmente

```bash
npm install
cp .env.example .env.local
# completa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
npm run dev
```

## 2. Crear el proyecto en Supabase

1. Crea un proyecto nuevo en supabase.com.
2. Ve a SQL Editor y pega el contenido de `supabase/schema.sql`, ejecútalo.
3. Ve a Storage y crea un bucket público llamado `banners` (para las
   imágenes de venta cruzada).
4. Crea al menos un registro en `clients` (ej. Green Hair) y un registro en
   `client_members` que vincule tu usuario de `auth.users` con ese cliente
   y el rol `ceo_agencia`, para poder entrar y probar todo.
5. Copia la URL del proyecto y el `anon key` desde Settings → API a tu
   `.env.local`.

## 3. Subir a GitHub

```bash
git init
git add .
git commit -m "Portal de cliente v1"
gh repo create refreskitosdigital/portal-clientes --private --source=. --push
```

(o crea el repo manualmente en GitHub y haz `git remote add origin ...`)

## 4. Deploy en Netlify

1. Conecta el repo en Netlify.
2. Build command: `npm run build` · Publish directory: `dist`.
3. En Environment variables agrega `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY` (los mismos del `.env.local`).
4. Deploy.

## Pendiente para siguientes iteraciones

- Formulario de carga de piezas (imagen/video + objetivo + pilares) para el
  rol `diseño` — hoy las piezas se insertan directo en Supabase.
- Selector de cliente activo en el header (hoy toma el primero de la lista
  de membresías del usuario).
- Notificaciones cuando algo pasa a "requiere tu aprobación".
- Exportación de la base de ventas de ADS a CSV/Excel desde la UI (la
  lógica de agregación ya está en `ad_sales_entries`).
