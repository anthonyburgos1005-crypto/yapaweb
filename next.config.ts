import type { NextConfig } from 'next';
// Sitio estático: la carpeta "out" se sube a cualquier hosting.
const config: NextConfig = { output: 'export', basePath: process.env.NEXT_PUBLIC_BASE || undefined, env: { NEXT_PUBLIC_DEMO: process.env.NEXT_PUBLIC_DEMO ?? '' }, trailingSlash: true, images: { unoptimized: true }, reactStrictMode: true };
export default config;
