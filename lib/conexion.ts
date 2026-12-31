// Se llenan en el archivo .env.local (mira .env.example). La clave pública no es secreta: los permisos los pone la base.
export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '');
export const SUPABASE_CLAVE = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? '';
export const DEMO = process.env.NEXT_PUBLIC_DEMO === '1';
export const CONECTADO = !DEMO && !!SUPABASE_URL && !!SUPABASE_CLAVE;
