import { LOGO } from '@/lib/logo';
export function Logo({ punto = 'var(--marca)', web = 'var(--marca)', className }: { punto?: string; web?: string; className?: string }) {
  return (
    <svg className={className} viewBox={LOGO.caja} aria-hidden="true" focusable="false">
      <path fill="currentColor" d={LOGO.yapa} /><path fill={web} d={LOGO.web} />
      <circle className="logo-punto" fill={punto} cx={LOGO.cx} cy={-LOGO.r} r={LOGO.r} />
    </svg>
  );
}
