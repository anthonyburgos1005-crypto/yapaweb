# Yapaweb

Sitio público de Yapaweb: Next.js (App Router), TypeScript estricto y Motion. Se exporta como archivos estáticos, así que funciona en cualquier hosting.

## GitHub
- Cada cambio se prueba solo. Al llegar a `main`, la web se publica en GitHub Pages (`.github/workflows/web.yml`).
- Con dominio propio: conecta el dominio en Settings > Pages y crea la variable `DOMINIO` con `yapaweb.com`.
- El contrato y los PDF no se suben: el repositorio es público y llevan datos personales. Guárdalos aparte.
- `npm run github` compila la versión para la dirección gratuita, en `out-github`.

## Modelo del panel de ventas
Está en `/panel-de-ventas/` y en la portada. Usa datos inventados y no guarda nada. Lógica en `lib/tienda.ts`, pantalla en `components/ModeloPanel.tsx`.

## Publicar en otro hosting
1. Registra el dominio y contrata un hosting con SSL.
2. `npm install` y luego `npm run build`. La web queda en la carpeta `out/`.
3. Sube **el contenido** de `out/` a `public_html` (o la carpeta pública de tu hosting).
4. Configura `404.html` como página de error, si tu hosting lo pide.
5. Registra `https://yapaweb.com/sitemap.xml` en Google Search Console.

## Trabajar en tu computadora
Necesitas Node 22 o superior.
- `npm run dev`: editar y ver cambios al momento.
- `npm run build` y `npm run ver`: ver la versión final en http://localhost:4321
- `npm run demo` y `node tools/servir.mjs out-demo 4331`: probar el panel con datos inventados en http://localhost:4331/panel/
- `npm run prueba`: comprueba precios, cuotas y permisos de la base. `npm run prueba:nube`: prueba el panel de punta a punta. `npm run prueba:web`: prueba el sitio en el navegador (con `npm run ver` abierto).

## Dónde se cambia cada cosa
- Precios: `lib/precios.ts`
- WhatsApp, correo, redes, textos, proyectos y preguntas: `lib/sitio.ts`
- Colores y diseño: `app/estilos.css` (web) y `app/panel/panel.css` (panel)
- Cotización, contrato y guía en PDF: `documentos/*.html`, luego `node tools/documentos.mjs`
- Capturas de proyectos: `public/proyectos/`. Logos: `public/marca/`
- Tarjeta, volante y lista de recursos: `node tools/imprenta.mjs`

## Panel administrador y área de clientes
Están en `/panel/`. Se activan al conectar Supabase: sigue `documentos/Guia_panel_Yapaweb.pdf`. Sin los datos de `.env.local`, la web funciona igual, el cotizador envía por WhatsApp y `/panel/` avisa que aún no está activo.
- Tablas y permisos: `supabase/migrations/0001_inicio.sql`. El administrador ve todo; cada cliente, solo lo suyo; el público solo puede enviar una solicitud.
- El correo de la ficha del cliente debe ser igual al de su usuario en Supabase.
- La clave `publishable` es pública por diseño. La clave `secret` no se usa en este proyecto.

## Decisiones técnicas
- CSS propio en lugar de Tailwind: menos código para una web de este tamaño.
- Todo son archivos estáticos: la seguridad del panel la pone la base de datos, no la pantalla.
- En Windows, Next exporta algunos archivos de navegación con otro nombre; `tools/arreglar.mjs` lo corrige al compilar.

## Pendiente
Avisos automáticos por correo, archivos adjuntos, asistente con IA, correo corporativo, redes sociales y analítica.
