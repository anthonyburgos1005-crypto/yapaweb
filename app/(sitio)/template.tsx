'use client';
import { useEffect, useState } from 'react';
let primera = true;
/** Fundido al cambiar de página. La primera carga se muestra al instante. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [clase] = useState(primera ? undefined : 'entra');
  useEffect(() => { primera = false; }, []);
  return <div className={clase}>{children}</div>;
}
