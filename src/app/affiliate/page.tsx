export default function AffiliatePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold tracking-tight text-marea-ink">Programa de Afiliados</h1>
      <p className="mb-8 text-sm text-marea-muted">Última actualización: 16 de octubre de 2026</p>

      <div className="space-y-6 text-marea-muted">
        <section className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">¿Qué son los enlaces de afiliado?</h2>
          <p className="text-sm leading-relaxed">
            PesCatch forma parte de varios programas de afiliación. Cuando haces clic en un enlace de
            &quot;Comprar&quot; y realizas una compra en la tienda correspondiente, recibimos una pequeña comisión
            por la venta. Esto <strong className="font-semibold text-marea-success">no incrementa el precio</strong> que pagas
            — es la tienda quien nos paga una parte de su beneficio por haberte dirigido a ella.
          </p>
        </section>

        <section className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">Nuestros socios</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { name: 'Amazon Associates', desc: 'El programa de afiliados de Amazon. Comisiones entre 1-10% según categoría.', url: 'https://affiliate-program.amazon.es' },
              { name: 'AliExpress Affiliate', desc: 'Programa de afiliados de AliExpress para productos de pesca.', url: 'https://portals.aliexpress.com' },
            ].map((partner) => (
              <div key={partner.name} className="rounded-xl border border-marea-border bg-marea-bone/60 p-4 transition-all duration-200 hover:border-marea-action/40">
                <h3 className="mb-1 text-sm font-semibold text-marea-ink">{partner.name}</h3>
                <p className="text-xs leading-relaxed text-marea-muted">{partner.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">¿Cómo funciona?</h2>
          <div className="space-y-3 text-sm leading-relaxed">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 font-bold text-marea-action">1.</span>
              <p>Encuentras un chollo que te interesa en PesCatch.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 font-bold text-marea-action">2.</span>
              <p>Haces clic en el botón &quot;Comprar en [tienda]&quot;.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 font-bold text-marea-action">3.</span>
              <p>Te redirigimos a la tienda con un enlace especial que nos identifica como referente.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 font-bold text-marea-action">4.</span>
              <p>Si compras, la tienda nos paga una comisión por haberte recomendado el producto.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 font-bold text-marea-success">5.</span>
              <p>Tú pagas exactamente el mismo precio que si hubieras entrado directamente a la tienda.</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">Transparencia</h2>
          <p className="text-sm leading-relaxed">
            Creemos en la transparencia total. Por eso:
          </p>
          <ul className="mt-2 ml-5 list-disc space-y-1.5 text-sm">
            <li>Cada deal indica claramente la tienda de origen</li>
            <li>Los precios mostrados son los precios reales de la tienda</li>
            <li>No cobramos al usuario por ningún servicio</li>
            <li>Nuestro objetivo es ayudarte a ahorrar, no a gastar más</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">Exención de responsabilidad</h2>
          <p className="text-sm leading-relaxed">
            En calidad de afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los
            requisitos aplicables. Los precios y disponibilidad están sujetos a cambios por parte de las
            tiendas. PesCatch no se hace responsable de errores en los precios publicados.
          </p>
        </section>
      </div>
    </div>
  )
}
