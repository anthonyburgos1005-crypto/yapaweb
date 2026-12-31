import type { Metadata } from 'next';
import './panel.css';
import { Panel } from '@/components/panel/Panel';
export const metadata: Metadata = { title: 'Área de clientes | Yapaweb', robots: { index: false, follow: false } };
export default function Pagina() { return <Panel />; }
