# El Agregador — Guía de despliegue

Aplicación de dossier diario de prensa española con planes Free y Premium.

**Stack:** Next.js 14 · Supabase · Stripe · Resend · Claude API · Vercel

---

## Prerrequisitos

- Node.js 18+
- Cuenta en [Supabase](https://supabase.com) (gratuita)
- Cuenta en [Stripe](https://stripe.com)
- Cuenta en [Resend](https://resend.com)
- API Key de [Anthropic](https://console.anthropic.com)
- Cuenta en [Vercel](https://vercel.com)

---

## Paso 1 — Clonar e instalar

```bash
cd el-agregador-app
npm install
```

---

## Paso 2 — Supabase

1. Crea un nuevo proyecto en [supabase.com](https://supabase.com/dashboard)
2. Ve a **SQL Editor** y ejecuta todo el contenido de `supabase/schema.sql`
3. En **Project Settings > API** copia:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

4. Habilita Email Auth en **Authentication > Providers > Email**
5. En **Authentication > URL Configuration** añade:
   - Site URL: `https://tu-dominio.vercel.app`
   - Redirect URLs: `https://tu-dominio.vercel.app/auth/callback`

---

## Paso 3 — Stripe

1. Crea un producto en el [Dashboard de Stripe](https://dashboard.stripe.com/products):
   - Nombre: `El Agregador Premium`
   - Precio: `4.99 EUR / mes` (recurring)
   - Copia el **Price ID** → `STRIPE_PREMIUM_PRICE_ID`

2. En **Developers > API Keys** copia:
   - `STRIPE_SECRET_KEY` (sk_live_... o sk_test_... para pruebas)
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (pk_live_...)

3. En **Developers > Webhooks** crea un endpoint:
   - URL: `https://tu-dominio.vercel.app/api/stripe-webhook`
   - Eventos a escuchar:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
   - Copia el **Signing secret** → `STRIPE_WEBHOOK_SECRET`

4. Activa el **Customer Portal** en Stripe:
   - Ve a **Settings > Customer Portal** y actívalo

---

## Paso 4 — Resend

1. Crea una cuenta en [resend.com](https://resend.com)
2. Añade y verifica tu dominio (ej: `elagregador.es`)
3. En **API Keys** crea una clave → `RESEND_API_KEY`
4. Define `RESEND_FROM_EMAIL=dossier@elagregador.es`

---

## Paso 5 — Anthropic

1. En [console.anthropic.com](https://console.anthropic.com) crea una API Key
2. `ANTHROPIC_API_KEY=sk-ant-...`

---

## Paso 6 — Variables de entorno

Copia `.env.example` a `.env.local` y rellena todos los valores:

```bash
cp .env.example .env.local
# Edita .env.local con tus valores reales
```

Para el `CRON_SECRET`, genera un string aleatorio largo:
```bash
openssl rand -hex 32
```

---

## Paso 7 — Desarrollo local

```bash
npm run dev
# Visita http://localhost:3000
```

Para probar los webhooks de Stripe localmente:
```bash
stripe listen --forward-to localhost:3000/api/stripe-webhook
```

---

## Paso 8 — Despliegue en Vercel

```bash
npx vercel
```

O conecta el repositorio desde el dashboard de Vercel.

**Variables de entorno en Vercel:** En tu proyecto de Vercel, ve a **Settings > Environment Variables** y añade todas las variables del `.env.example`.

**Cron Job:** El `vercel.json` ya configura el cron para ejecutar `/api/cron` cada hora entre las 5:00 y 22:00 UTC (6:00–23:00 España). Vercel ejecuta esto automáticamente en el plan gratuito (hobby) con algunas limitaciones; en planes Pro funciona sin restricciones.

El cron necesita el header `Authorization: Bearer <CRON_SECRET>`. Vercel lo envía automáticamente si defines `CRON_SECRET` como variable de entorno.

---

## Paso 9 — Probar el flujo completo

### Test de generación manual

```bash
curl -X POST https://tu-dominio.vercel.app/api/generate \
  -H "Authorization: Bearer TU_CRON_SECRET"
```

### Test de envío manual

```bash
curl -X POST https://tu-dominio.vercel.app/api/send-digest \
  -H "Authorization: Bearer TU_CRON_SECRET"
```

---

## Arquitectura

```
app/
├── page.tsx                    # Landing page
├── pricing/page.tsx            # Página de precios
├── auth/
│   ├── login/page.tsx          # Login
│   ├── signup/page.tsx         # Registro
│   └── callback/route.ts      # OAuth callback de Supabase
├── dashboard/
│   ├── page.tsx                # Dashboard principal
│   └── preferences/page.tsx   # Preferencias del usuario
├── archivo/page.tsx            # Archivo de ediciones
└── api/
    ├── cron/route.ts           # Ejecutado por Vercel Cron cada hora
    ├── generate/route.ts       # Genera el HTML del día con Claude
    ├── send-digest/route.ts    # Envía emails a usuarios de esa hora
    ├── preferences/route.ts    # GET/PUT preferencias del usuario
    ├── subscribe/route.ts      # Crea sesión de Stripe Checkout
    ├── stripe-webhook/route.ts # Procesa eventos de Stripe
    ├── edition/[date]/route.ts # Sirve una edición HTML por fecha
    └── auth/signout/route.ts   # Cierra sesión

lib/
├── supabase/
│   ├── client.ts               # Cliente del lado del navegador
│   └── server.ts               # Cliente SSR + cliente admin
├── stripe.ts                   # Checkout + Portal de facturación
├── resend.ts                   # Envío de emails
├── claude.ts                   # Generación del dossier con IA
└── utils.ts                    # Helpers

supabase/
└── schema.sql                  # Tablas, RLS, triggers
```

---

## Periódicos disponibles

| ID           | Nombre              | Plan    |
|--------------|---------------------|---------|
| lavanguardia | La Vanguardia       | Free    |
| larazon      | La Razón            | Free    |
| elpais       | El País             | Free    |
| abc          | ABC                 | Free    |
| elmundo      | El Mundo            | Premium |
| elespanol    | El Español          | Premium |
| publico      | Público             | Premium |
| elcorreo     | El Correo           | Premium |
| lavoz        | La Voz de Galicia   | Premium |
| ara          | Ara                 | Premium |

---

## Precios sugeridos

- **Free:** 0 €/mes
- **Premium:** 4,99 €/mes o 39,99 €/año

---

## Comandos útiles

```bash
npm run dev       # Desarrollo local en http://localhost:3000
npm run build     # Build de producción
npm run lint      # Linting
```

---

*El Agregador · Cuatro cabeceras, una lectura*
