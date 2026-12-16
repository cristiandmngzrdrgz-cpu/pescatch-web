import Link from 'next/link'

interface BreadcrumbItem {
  label: string
  href?: string
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="mb-6 flex items-center gap-2 text-sm text-marea-muted">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-2">
          {i > 0 && <span className="text-marea-border">/</span>}
          {item.href ? (
            <Link href={item.href} className="transition-colors hover:text-marea-action">
              {item.label}
            </Link>
          ) : (
            <span className="text-marea-ink">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
