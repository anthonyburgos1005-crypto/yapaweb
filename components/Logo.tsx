import { LOGO } from '@/lib/logo';
const Letras = ({ de, color }: { de: [number, string][]; color: string }) => (
  <g fill="none" stroke={color} strokeWidth={LOGO.grosor} strokeLinecap="round" strokeLinejoin="round">
    {de.map(([x, d]) => <path key={x} transform={`translate(${x} 0)`} d={d} />)}
  </g>
);
export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={LOGO.caja} aria-hidden="true" focusable="false">
      <Letras de={LOGO.yapa} color="currentColor" />
      <g transform={LOGO.lugar}><g className="logo-punto">
        <path fill={LOGO.champan} fillRule="evenodd" d={LOGO.etiqueta} />
        <g transform="translate(245 0)"><Letras de={LOGO.web} color={LOGO.noche} /></g>
      </g></g>
    </svg>
  );
}
