# Sarcárnico

Catálogo de productos en tiempo real, auto-administrable, pensado para stock de alta rotación (se vende en 1-5 días).

Este proyecto está construido con:
- **Next.js** (App Router, React 19)
- **TypeScript**
- **Tailwind CSS v4**
- **Supabase** (Base de datos y autenticación)
- **Cloudinary** (Almacenamiento de imágenes)

## Estructura de Carpetas

- `/src/app`: Rutas públicas, catálogo, login y panel de administración (`/admin01`).
- `/src/components`: Componentes UI reutilizables (tarjetas de productos, header, footer, etc.).
- `/src/lib`: Integraciones con Supabase y Cloudinary, y configuración de contacto del negocio (`site-config.ts`).
- `/src/types`: Interfaces de TypeScript para productos y categorías.

## Configuración de contacto

El número de WhatsApp, la dirección del local y el horario se leen desde variables de entorno
(`NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_STORE_ADDRESS`, `NEXT_PUBLIC_STORE_HOURS`) en `.env.local`,
centralizados en `src/lib/site-config.ts`. Actualiza esas variables para reflejar los datos reales del negocio.

## Panel de administración

En `/admin01` se gestionan productos y categorías. Cada producto tiene botones de acción directos para:
- **Stock**: marcar "En Stock" / "Sin Stock".
- **Últimas Unidades**: activar la urgencia de "¡Últimas Unidades!" que se muestra en el catálogo público.
- **Destacado**: mostrar el producto en la portada.

El campo "Proveedor" es una nota interna (no se muestra al público) para llevar registro de qué proveedor
entregó cada lote; el panel permite filtrar la tabla de productos por proveedor.
