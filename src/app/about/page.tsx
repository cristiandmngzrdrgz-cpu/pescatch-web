import { Fish, Target, Shield } from 'lucide-react'

const VALUES = [
  {
    icon: Target,
    title: 'Misión',
    text: 'Que ningún pescador pague de más por material de calidad.',
    iconClass: 'bg-marea-action/10 text-marea-action',
  },
  {
    icon: Shield,
    title: 'Verificación',
    text: 'Cada chollo es verificado manualmente. Si no es una oferta real, no se publica.',
    iconClass: 'bg-marea-success/10 text-marea-success',
  },
  {
    icon: Fish,
    title: 'Comunidad',
    text: 'Hecho por pescadores, para pescadores. Entendemos tu pasión.',
    iconClass: 'bg-[#B45309]/10 text-[#B45309]',
  },
]

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 font-display text-3xl font-bold tracking-tight text-marea-ink">Sobre PesCatch</h1>

      <div className="space-y-8 text-marea-muted">
        <section>
          <p className="text-lg leading-relaxed">
            PesCatch nació de una idea simple: <strong className="font-semibold text-marea-ink">encontrar los mejores chollos
            de material de pesca para que tú solo tengas que pescar.</strong>
          </p>
          <p className="mt-4 text-lg leading-relaxed">
            Somos pescadores y sabemos lo caro que puede llegar a ser el material. Por eso buscamos,
            verificamos y publicamos las mejores ofertas en tiendas online de confianza.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {VALUES.map((item) => (
            <div key={item.title} className="rounded-2xl border border-marea-border bg-marea-paper p-5 text-center">
              <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${item.iconClass}`}>
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-1 text-sm font-bold text-marea-ink">{item.title}</h3>
              <p className="text-xs leading-relaxed text-marea-muted">{item.text}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">Cómo verificamos los chollos</h2>
          <div className="space-y-3">
            {[
              'Monitorizamos precios en Amazon y AliExpress',
              'Comparamos con el precio medio del mercado.',
              'Solo publicamos deals con al menos un 15% de descuento real.',
              'Verificamos disponibilidad, envío y reputación de la tienda.',
              'Actualizamos los precios diariamente.',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 font-bold text-marea-action">{i + 1}.</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">Transparencia: cómo nos financiamos</h2>
          <p className="text-sm leading-relaxed">
            PesCatch es gratuito. Nos financiamos con comisiones de afiliado (Amazon y AliExpress):
            si compras desde nuestros enlaces, la tienda nos paga una parte sin que pagues más.
            Próximamente también mostraremos anuncios de Google AdSense. Nunca publicamos un chollo
            por interés comercial: si no hay descuento real verificado, no se publica.
          </p>
        </section>

        <section className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">Contacto</h2>
          <p className="text-sm leading-relaxed">
            ¿Tienes alguna pregunta, sugerencia o has encontrado un error? Escríbenos a{' '}
            <a href="mailto:contacto@pescatch.es" className="font-medium text-marea-action hover:underline">
              contacto@pescatch.es
            </a>
          </p>
        </section>
      </div>
    </div>
  )
}
