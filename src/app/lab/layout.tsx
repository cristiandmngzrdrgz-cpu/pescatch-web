import type { ReactNode } from 'react'

/**
 * Laboratorio de diseño: las fuentes de la propuesta «Marea» ya se cargan en el
 * layout raíz (Barlow / Barlow Condensed), así que aquí no hay que duplicarlas.
 */
export default function LabLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
