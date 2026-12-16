import Link from 'next/link'
import Image from 'next/image'
import { Fish } from 'lucide-react'
import { NewsletterForm } from './newsletter-form'
import { ManageCookiesButton } from './manage-cookies-button'

export function Footer() {
  const currentYear = new Date().getFullYear()
  return (
    <footer className="relative overflow-hidden border-t border-marea-bone/10 bg-marea-navy">
      <div className="pointer-events-none absolute inset-0 opacity-[0.03]">
        <Image src="/images/cat-nautica.jpg" alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-x-12 gap-y-8 py-16 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          <div>
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-marea-bone">
                <Fish className="h-4 w-4 text-marea-navy" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-marea-bone">PesCatch</span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-marea-bone/60">
              La plataforma líder en chollos de pesca en España. Buscamos, verificamos y publicamos las mejores ofertas en material de pesca para que ahorres en tu pasión.
            </p>
            <div className="mt-5">
              <label className="mb-2.5 block text-sm font-medium text-marea-bone/80">Top 10 chollos cada lunes · 1 email/semana, cero spam</label>
              <NewsletterForm />
            </div>
            <a
              href="https://t.me/pescatch"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-marea-bone/20 bg-marea-bone/5 px-4 py-2.5 text-sm font-semibold text-marea-bone no-underline transition-colors duration-200 hover:border-marea-bone/40 hover:bg-marea-bone/10"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
              Únete al canal de Telegram
            </a>
          </div>

          <div>
            <h3 className="mb-5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-marea-bone/90">Enlaces</h3>
            <ul className="space-y-2.5">
              {[
                { href: '/top-chollos', label: 'Top Chollos' },
                { href: '/chollos-hoy', label: 'Chollos de Hoy' },
                { href: '/search', label: 'Buscar Ofertas' },
                { href: '/categories', label: 'Categorías' },
                { href: '/about', label: 'Sobre Nosotros' },
                { href: '/contact', label: 'Contacto' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-marea-bone/60 transition-colors duration-200 hover:text-marea-bone">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-marea-bone/90">Legal</h3>
            <ul className="space-y-2.5">
              {[
                { href: '/privacy', label: 'Privacidad' },
                { href: '/terms', label: 'Términos' },
                { href: '/cookies', label: 'Cookies' },
                { href: '/affiliate', label: 'Afiliados' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-marea-bone/60 transition-colors duration-200 hover:text-marea-bone">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <ManageCookiesButton />
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-marea-bone/10 py-6 sm:flex-row">
          <p className="text-xs text-marea-bone/50">
            &copy; {currentYear} PesCatch. Todos los derechos reservados.
          </p>
          <p className="max-w-md text-center text-xs text-marea-bone/50 sm:text-right">
            En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables.{' '}
            <Link href="/affiliate" className="font-medium text-marea-bone/80 hover:underline">
              Más info
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
