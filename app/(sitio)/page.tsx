import { Cierre, Preguntas, ServiciosResumen } from '@/components/Bloques';
import { Hero } from '@/components/Hero';
import { Planes } from '@/components/Planes';
import { Proceso } from '@/components/Proceso';
import { Trabajos } from '@/components/Trabajos';
import { Yapa } from '@/components/Yapa';
import { meta } from '@/lib/meta';
export const metadata = meta('Yapaweb | Diseño de páginas web y tiendas virtuales en Perú', 'Estudio digital en Moquegua. Páginas web desde S/ 300 y tiendas virtuales desde S/ 450. Ves un boceto antes de pagar y pagas en 3 cuotas.', '/');
export default function Inicio() { return (<><Hero /><Trabajos /><ServiciosResumen /><Yapa /><Proceso /><Planes /><Preguntas /><Cierre /></>); }
