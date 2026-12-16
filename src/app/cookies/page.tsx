export default function CookiesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold tracking-tight text-marea-ink">Política de Cookies</h1>
      <p className="mb-8 text-sm text-marea-muted">Última actualización: 16 de octubre de 2026</p>

      <div className="space-y-6 rounded-2xl border border-marea-border bg-marea-paper p-6 text-marea-muted md:p-8">
        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">1. ¿Qué son las cookies?</h2>
          <p className="text-sm leading-relaxed">
            Las cookies son pequeños archivos de texto que se almacenan en el dispositivo del usuario
            cuando visita un sitio web. Permiten recordar preferencias y mejorar la experiencia de navegación.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">2. Cookies que utilizamos</h2>
          <div className="space-y-4">
            <div className="rounded-xl border border-marea-border bg-marea-bone/60 p-4">
              <h3 className="mb-1 text-sm font-semibold text-marea-action">Cookies propias</h3>
              <p className="text-sm">Utilizamos localStorage para guardar:</p>
              <ul className="mt-2 ml-5 list-disc space-y-1 text-sm">
                <li>Favoritos del usuario (sin datos personales)</li>
                <li>Historial de votos (para evitar votos repetidos)</li>
                <li>Elección de cookies (<code>cookie_consent</code> y <code>cookie_consent_date</code>)</li>
              </ul>
            </div>

            <div className="rounded-xl border border-marea-border bg-marea-bone/60 p-4">
              <h3 className="mb-1 text-sm font-semibold text-marea-ink">Cookies de afiliados</h3>
              <p className="text-sm">Cuando haces clic en un enlace de afiliado (Amazon o AliExpress), esas
                plataformas pueden instalar cookies propias para rastrear la compra. Estas cookies las
                gestionan terceros y están sujetas a sus propias políticas de privacidad.</p>
            </div>

            <div className="rounded-xl border border-marea-border bg-marea-bone/60 p-4">
              <h3 className="mb-1 text-sm font-semibold text-marea-success">Cookies de analítica</h3>
              <p className="text-sm">Utilizamos Vercel Analytics, una analítica respetuosa con la privacidad
                que no utiliza cookies de rastreo y cumple con el RGPD.</p>
            </div>

            <div className="rounded-xl border border-marea-border bg-marea-bone/60 p-4">
              <h3 className="mb-1 text-sm font-semibold text-marea-ink">Cookies de publicidad (Google AdSense)</h3>
              <p className="text-sm">
                Cuando se activa, Google AdSense instala cookies (DoubleClick, _gads) para personalizar anuncios,
                medir impresiones y prevenir fraude. Con tu consentimiento, la personalización está activada;
                si lo rechazas, verás anuncios no personalizados (Consent Mode v2). Gestiona tus preferencias en{' '}
                <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="font-medium text-marea-action underline hover:no-underline">
                  adssettings.google.com
                </a>
                . Puedes cambiar tu elección borrando <code>cookie_consent</code> en localStorage o desde el banner inferior.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">3. Cómo gestionar las cookies</h2>
          <p className="text-sm leading-relaxed">
            Puedes configurar tu navegador para bloquear o eliminar cookies. Consulta la ayuda de tu
            navegador para saber cómo hacerlo. Ten en cuenta que desactivar las cookies puede afectar
            a la funcionalidad del sitio.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">4. Cookies de terceros</h2>
          <p className="text-sm leading-relaxed">
            Los enlaces de afiliado redirigen a sitios de terceros (Amazon, AliExpress, etc.)
            que tienen sus propias políticas de cookies. Recomendamos revisar las políticas de cada
            plataforma antes de realizar una compra.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">5. Cambios en esta política</h2>
          <p className="text-sm leading-relaxed">
            Nos reservamos el derecho de modificar esta política de cookies en cualquier momento.
            Los cambios se publicarán en esta página.
          </p>
        </section>
      </div>
    </div>
  )
}
