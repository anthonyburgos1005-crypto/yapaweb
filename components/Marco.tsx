import '@/app/estilos.css';
import { Pie } from './Bloques';
import { Cabecera } from './Cabecera';
import { Aparecer, WhatsAppFlotante } from './Efectos';
export function Marco({ children }: { children: React.ReactNode }) {
  return (<><a className="saltar" href="#contenido">Ir al contenido</a><Cabecera /><main id="contenido">{children}</main><Pie /><WhatsAppFlotante /><Aparecer /></>);
}
