export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold tracking-tight text-marea-ink">Política de Privacidad</h1>
      <p className="mb-8 text-sm text-marea-muted">Última actualización: 16 de octubre de 2026</p>

      <div className="space-y-6 rounded-2xl border border-marea-border bg-marea-paper p-6 text-marea-muted md:p-8">
        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">1. Responsable del tratamiento</h2>
          <p className="text-sm leading-relaxed">
            PesCatch (en adelante, &quot;el Responsable&quot;) es el responsable del tratamiento de los datos personales
            de los usuarios de la web pescatch.es. Si tienes preguntas, puedes contactarnos a través de
            contacto@pescatch.es.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">2. Datos que recogemos</h2>
          <p className="mb-3 text-sm leading-relaxed">
            Recogemos únicamente los datos que el usuario proporciona voluntariamente:
          </p>
          <ul className="ml-5 list-disc space-y-1.5 text-sm">
            <li>Nombre y dirección de email (solo en el formulario de newsletter)</li>
            <li>Nombre y contenido de comentarios (cuando el usuario comenta en un deal)</li>
            <li>Datos de navegación básicos a través de Vercel Analytics (analítica sin cookies de rastreo)</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">3. Finalidad del tratamiento</h2>
          <p className="text-sm leading-relaxed">Los datos se utilizan exclusivamente para:</p>
          <ul className="mt-2 ml-5 list-disc space-y-1.5 text-sm">
            <li>Enviar newsletters con chollos de pesca (solo si el usuario se suscribe)</li>
            <li>Publicar los comentarios que el usuario envíe</li>
            <li>Analizar el tráfico web para mejorar el servicio</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">4. Base legal</h2>
          <p className="text-sm leading-relaxed">
            El tratamiento se basa en el consentimiento explícito del usuario (art. 6.1.a RGPD) y en el
            interés legítimo del Responsable de mejorar su servicio.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">5. Enlaces de afiliado</h2>
          <p className="text-sm leading-relaxed">
            PesCatch participa en programas de afiliación (Amazon y AliExpress). Cuando un usuario hace clic
            en un enlace de afiliado y realiza una compra, recibimos una comisión. Esto no supone un coste
            adicional para el usuario. Los enlaces de afiliado pueden recoger cookies de terceros según las
            políticas de cada plataforma.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">6. Publicidad (Google AdSense)</h2>
          <p className="text-sm leading-relaxed">
            Cuando se activa, PesCatch muestra anuncios de Google AdSense. Google utiliza cookies
            (incluida DoubleClick) para personalizar anuncios según tu navegación, medir rendimiento y
            evitar fraude. Puedes gestionar la personalización en{' '}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="font-medium text-marea-action hover:underline">
              adssettings.google.com
            </a>{' '}
            y consultar cómo usa Google los datos en{' '}
            <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="font-medium text-marea-action hover:underline">
              policies.google.com/technologies/ads
            </a>
            . Si rechazas el consentimiento, verás anuncios no personalizados. Publicamos{' '}
            <a href="/ads.txt" className="font-medium text-marea-action hover:underline">
              ads.txt
            </a>{' '}
            con nuestros vendedores autorizados.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">7. Cookies</h2>
          <p className="text-sm leading-relaxed">
            Utilizamos cookies propias y de terceros. Para más información, consulta nuestra{' '}
            <a href="/cookies" className="font-medium text-marea-action hover:underline">Política de Cookies</a>.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">8. Derechos del usuario</h2>
          <p className="text-sm leading-relaxed">Tienes derecho a:</p>
          <ul className="mt-2 ml-5 list-disc space-y-1.5 text-sm">
            <li>Acceder a tus datos personales</li>
            <li>Solicitar la rectificación o eliminación de tus datos</li>
            <li>Oponerte al tratamiento o solicitar la limitación</li>
            <li>Portabilidad de datos</li>
            <li>Retirar el consentimiento en cualquier momento</li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed">
            Para ejercer estos derechos, envía un email a contacto@pescatch.es con una copia de tu DNI.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">9. Conservación de datos</h2>
          <p className="text-sm leading-relaxed">
            Los datos personales se conservarán mientras el usuario mantenga su suscripción o no solicite
            su eliminación. Los datos de navegación se eliminan automáticamente tras 26 meses.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">10. Seguridad</h2>
          <p className="text-sm leading-relaxed">
            Implementamos medidas técnicas y organizativas para proteger los datos personales, incluyendo
            cifrado HTTPS, acceso restringido y políticas de seguridad de la información.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-marea-ink">11. Cambios en la política</h2>
          <p className="text-sm leading-relaxed">
            Nos reservamos el derecho de modificar esta política. Los cambios se publicarán en esta página
            con la fecha de última actualización.
          </p>
        </section>
      </div>
    </div>
  )
}
