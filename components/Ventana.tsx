import type { ReactNode } from 'react';
export function Ventana({ url, children, className = '' }: { url: string; children: ReactNode; className?: string }) {
  return (<div className={`ventana ${className}`} data-ui=""><div className="barra"><i /><i /><i /><span>{url}</span></div><div className="lienzo">{children}</div></div>);
}
