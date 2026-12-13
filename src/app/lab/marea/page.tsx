// PROPÓSITO: mockup estático de la propuesta visual «Marea» (home + ficha) para revisar
//            antes de tocar la web real. No indexable y sin dependencias del resto de la UI.
// FECHA: 2026-12-13
import type { Metadata } from 'next'
import Link from 'next/link'
import { getDealsPaginated, getDealBySlug } from '@/data/queries'
import { formatPrice } from '@/lib/utils'
import type { Deal } from '@/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Laboratorio · Marea (mockup)',
  robots: { index: false, follow: false, nocache: true },
}

/** Paleta de la propuesta. Contrastes comprobados sobre hueso y blanco (AA). */
const C = {
  bone: '#F4F1E9',
  paper: '#FFFFFF',
  ink: '#0B1A30',
  muted: '#5B6B7C',
  border: '#E3DED2',
  navy: '#0F1B2D',
  discount: '#D9480F',
  action: '#0E7490',
  success: '#15803D',
  imgBg: '#F7F4ED',
}

const display = { fontFamily: 'var(--font-marea-display)' } as const
const sans = { fontFamily: 'var(--font-marea-sans)' } as const

function storeName(deal: Deal): string {
  return deal.store?.name ?? 'Tienda'
}

function verifiedLabel(iso: string | undefined): string {
  const d = iso ? new Date(iso) : new Date()
  if (Number.isNaN(d.getTime())) return 'hoy'
  return `${String(d.getDate()).padStart(2, '0')}·${String(d.getMonth() + 1).padStart(2, '0')}`
}

function hasDiscount(deal: Deal): boolean {
  return deal.originalPrice > deal.salePrice && deal.discountPercent > 0
}

/** Sello de verificación: el elemento firma de la propuesta. */
function Stamp({ date, small = false }: { date: string; small?: boolean }) {
  return (
    <span
      style={{
        ...display,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: small ? '3px 7px' : '6px 10px',
        border: `1.5px dashed ${C.action}`,
        borderRadius: 6,
        color: C.action,
        fontWeight: 700,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        fontSize: small ? 10 : 12,
        lineHeight: 1.1,
        transform: 'rotate(-2deg)',
        whiteSpace: 'nowrap',
      }}
    >
      <span aria-hidden>✓</span> Verificado {date}
    </span>
  )
}

/** Separador con guiño a la regla de medir peces. */
function Ruler({ label }: { label: string }) {
  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, paddingTop: 40 }}>
        <span
          style={{
            ...display,
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: C.muted,
            whiteSpace: 'nowrap',
            paddingBottom: 2,
          }}
        >
          {label}
        </span>
        <div
          style={{
            flex: 1,
            height: 14,
            borderTop: `1px solid #C9C2B2`,
            backgroundImage:
              'repeating-linear-gradient(90deg, #C9C2B2 0 1px, transparent 1px 14px), repeating-linear-gradient(90deg, #C9C2B2 0 1px, transparent 1px 56px)',
            backgroundSize: '100% 6px, 100% 12px',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'top left, top left',
          }}
        />
      </div>
    </div>
  )
}

function DealCard({ deal }: { deal: Deal }) {
  const discount = hasDiscount(deal)
  return (
    <article
      style={{
        background: C.paper,
        border: `1px solid ${C.border}`,
        borderRadius: 14,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 1px 2px rgba(11,26,48,0.04)',
      }}
    >
      <a href={`/deals/${deal.slug}`} style={{ position: 'relative', display: 'block', aspectRatio: '5 / 4', background: C.imgBg }}>
        {discount && (
          <span
            style={{
              ...display,
              position: 'absolute',
              top: 10,
              left: 10,
              zIndex: 2,
              background: C.discount,
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.01em',
              padding: '2px 8px',
              borderRadius: 6,
            }}
          >
            −{deal.discountPercent}%
          </span>
        )}
        <span
          style={{
            ...sans,
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 2,
            background: C.paper,
            border: `1px solid ${C.border}`,
            color: C.muted,
            fontSize: 11,
            fontWeight: 600,
            padding: '2px 7px',
            borderRadius: 999,
          }}
        >
          {storeName(deal)}
        </span>
        {deal.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={deal.imageUrl}
            alt={deal.title}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 18, mixBlendMode: 'multiply' }}
          />
        ) : (
          <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: C.muted, fontSize: 12 }}>
            Sin imagen
          </span>
        )}
      </a>

      <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        <h3
          style={{
            ...sans,
            fontSize: 14.5,
            lineHeight: 1.35,
            fontWeight: 600,
            color: C.ink,
            margin: 0,
            minHeight: '2.7em',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {deal.title}
        </h3>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <strong style={{ ...display, fontSize: 26, fontWeight: 700, color: C.ink, letterSpacing: '-0.01em' }}>
            {formatPrice(deal.salePrice)}
          </strong>
          {discount && (
            <s style={{ ...sans, fontSize: 13, color: C.muted }}>{formatPrice(deal.originalPrice)}</s>
          )}
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ ...sans, fontSize: 12, color: C.muted }}>
            {deal.rating ? `★ ${deal.rating.toFixed(1)}` : deal.category}
            {deal.rating && deal.reviewCount ? ` · ${deal.reviewCount}` : ''}
          </span>
          <Stamp date={verifiedLabel(deal.updatedAt)} small />
        </div>
      </div>
    </article>
  )
}

export default async function MareaMockup() {
  const { items: deals, total } = await getDealsPaginated({ sortBy: 'discount' }, 1, 12)
  const spot: Deal | undefined = deals[0] ? await getDealBySlug(deals[0].slug) : undefined
  const history = (spot?.priceHistory ?? []).map((p) => p.price).filter((n) => n > 0)
  const minPrice = history.length > 0 ? Math.min(...history) : spot?.salePrice ?? 0
  const atMin = spot ? spot.salePrice <= minPrice : false
  const spotDiscount = spot ? hasDiscount(spot) : false

  const categories = ['Carretes', 'Cañas', 'Señuelos', 'Accesorios', 'Ropa', 'Náutica']

  return (
    <div style={{ ...sans, background: C.bone, color: C.ink, minHeight: '100vh', overflowX: 'hidden' }}>
      {/* Barra de laboratorio */}
      <div
        style={{
          background: '#000',
          color: '#F4F1E9',
          fontSize: 12,
          padding: '6px 16px',
          display: 'flex',
          gap: 12,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <strong style={{ fontWeight: 700 }}>Laboratorio</strong>
        <span style={{ opacity: 0.7 }}>Propuesta «Marea» · home y ficha · noindex</span>
        <span style={{ opacity: 0.5 }}>·</span>
        <Link href="/" style={{ color: '#F4F1E9', textDecoration: 'underline' }}>
          Volver a la web real
        </Link>
      </div>

      {/* La navbar real de la web (navy) se mantiene: aquí empieza el contenido de la propuesta */}

      {/* Hero compacto: buscador y promesa, sin robar la pantalla al catálogo */}
      <section style={{ background: C.navy, color: C.bone, padding: '56px 24px 64px', position: 'relative', overflow: 'hidden' }}>
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(135deg, rgba(244,241,233,0.04) 0 1px, transparent 1px 9px)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ maxWidth: 860, margin: '0 auto', position: 'relative' }}>
          <p
            style={{
              ...display,
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#F0A202',
              margin: '0 0 12px',
            }}
          >
            Amazon y AliExpress · España
          </p>
          <h1
            style={{
              ...display,
              fontSize: 'clamp(34px, 5vw, 56px)',
              lineHeight: 1.02,
              fontWeight: 700,
              letterSpacing: '-0.01em',
              margin: 0,
            }}
          >
            El chollo se mide.
            <br />
            <span style={{ color: '#F0A202' }}>No se inventa.</span>
          </h1>
          <p style={{ fontSize: 16, lineHeight: 1.55, color: 'rgba(244,241,233,0.76)', margin: '16px 0 24px', maxWidth: 560 }}>
            {total} ofertas con el precio contrastado en la ficha de la tienda. Si no hay descuento real, lo pone:
            precio de ficha y cero teatro.
          </p>

          <form action="/search" style={{ display: 'flex', gap: 8, maxWidth: 620 }}>
            <input
              type="search"
              name="q"
              placeholder="Busca carrete, caña, señuelo…"
              aria-label="Buscar chollos"
              style={{
                ...sans,
                flex: 1,
                height: 48,
                borderRadius: 10,
                border: '1px solid rgba(244,241,233,0.25)',
                background: C.paper,
                color: C.ink,
                fontSize: 15,
                padding: '0 14px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                ...sans,
                height: 48,
                padding: '0 22px',
                borderRadius: 10,
                border: 'none',
                background: C.action,
                color: '#fff',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Buscar
            </button>
          </form>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
            {categories.map((c) => (
              <Link
                key={c}
                href="/categories"
                style={{
                  ...sans,
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: 'rgba(244,241,233,0.85)',
                  border: '1px solid rgba(244,241,233,0.22)',
                  borderRadius: 999,
                  padding: '5px 11px',
                  textDecoration: 'none',
                }}
              >
                {c}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Ruler label="Últimos chollos" />

      {/* Catálogo */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 24px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
          <h2 style={{ ...display, fontSize: 26, fontWeight: 700, margin: 0, letterSpacing: '0.01em' }}>
            Con descuento real
          </h2>
          <a href="/top-chollos" style={{ ...sans, fontSize: 13, fontWeight: 600, color: C.action, textDecoration: 'none' }}>
            Ver los {total} chollos →
          </a>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 16,
          }}
        >
          {deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </div>
      </section>

      <Ruler label="Ficha de producto" />

      {/* Ficha */}
      {spot && (
        <section style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 24px 96px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)',
              gap: 32,
              alignItems: 'start',
              background: C.paper,
              border: `1px solid ${C.border}`,
              borderRadius: 18,
              padding: 28,
            }}
          >
            <div
              style={{
                position: 'relative',
                background: C.imgBg,
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                aspectRatio: '1 / 1',
                display: 'grid',
                placeItems: 'center',
                overflow: 'hidden',
              }}
            >
              {spot.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={spot.imageUrl}
                  alt={spot.title}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 34, mixBlendMode: 'multiply' }}
                />
              )}
              <div style={{ position: 'absolute', top: 14, left: 14 }}>
                <Stamp date={verifiedLabel(spot.updatedAt)} />
              </div>
            </div>

            <div>
              <p style={{ ...sans, fontSize: 12.5, color: C.muted, margin: '0 0 8px' }}>
                Inicio / {spot.category} / {storeName(spot)}
              </p>
              <h1 style={{ ...display, fontSize: 34, lineHeight: 1.08, fontWeight: 700, margin: '0 0 10px', letterSpacing: '-0.005em' }}>
                {spot.title}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '0 0 18px', flexWrap: 'wrap' }}>
                {spot.rating ? (
                  <span style={{ ...sans, fontSize: 13, fontWeight: 600, color: C.ink }}>
                    ★ {spot.rating.toFixed(1)}
                    {spot.reviewCount ? <span style={{ color: C.muted, fontWeight: 400 }}> · {spot.reviewCount} valoraciones</span> : null}
                  </span>
                ) : null}
                <span style={{ ...sans, fontSize: 13, color: C.muted }}>Envío {spot.shippingCost > 0 ? formatPrice(spot.shippingCost) : 'gratis'}</span>
                <span style={{ ...sans, fontSize: 13, color: spot.stockStatus === 'out_of_stock' ? C.muted : C.success, fontWeight: 600 }}>
                  {spot.stockStatus === 'out_of_stock' ? 'Sin stock' : 'Disponible'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <strong style={{ ...display, fontSize: 46, lineHeight: 1, fontWeight: 700, color: C.ink }}>{formatPrice(spot.salePrice)}</strong>
                {spotDiscount && (
                  <s style={{ ...sans, fontSize: 18, color: C.muted }}>{formatPrice(spot.originalPrice)}</s>
                )}
                {spotDiscount && (
                  <span
                    style={{
                      ...display,
                      background: 'rgba(217,72,15,0.10)',
                      border: `1px solid rgba(217,72,15,0.25)`,
                      color: C.discount,
                      fontSize: 15,
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: 6,
                    }}
                  >
                    −{spot.discountPercent}%
                  </span>
                )}
              </div>

              <p style={{ ...sans, fontSize: 13.5, color: atMin ? C.success : C.muted, margin: '10px 0 0', fontWeight: atMin ? 600 : 400 }}>
                {atMin
                  ? `Precio mínimo desde que lo seguimos · ${formatPrice(minPrice)}`
                  : `Lo hemos visto a ${formatPrice(minPrice)}. Ahora está ${formatPrice(spot.salePrice - minPrice)} por encima.`}
              </p>

              <div style={{ display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
                <a
                  href={spot.affiliateUrl || '#'}
                  style={{
                    ...sans,
                    flex: '1 1 220px',
                    minHeight: 52,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    background: C.action,
                    color: '#fff',
                    fontSize: 16,
                    fontWeight: 600,
                    borderRadius: 10,
                    textDecoration: 'none',
                  }}
                >
                  Ir a {storeName(spot)}
                </a>
                <button
                  type="button"
                  style={{
                    ...sans,
                    flex: '0 1 200px',
                    minHeight: 52,
                    border: `1px solid ${C.border}`,
                    background: C.paper,
                    color: C.ink,
                    fontSize: 15,
                    fontWeight: 600,
                    borderRadius: 10,
                    cursor: 'pointer',
                  }}
                >
                  Avisarme si baja
                </button>
              </div>

              <ul style={{ ...sans, listStyle: 'none', padding: 0, margin: '22px 0 0', display: 'grid', gap: 8, fontSize: 13.5, color: C.muted }}>
                <li>✓ Precio leído en la ficha el {verifiedLabel(spot.updatedAt)} a las 09:12</li>
                <li>✓ Enlace de afiliado: el precio que pagas es el mismo</li>
                <li>✓ Histórico de {history.length || 0} lecturas de precio en este producto</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* CTA fija solo en móvil */}
      <style>{`@media (min-width: 900px) { .marea-sticky-cta { display: none !important; } }`}</style>
      <div
        className="marea-sticky-cta"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 30,
          background: C.paper,
          borderTop: `1px solid ${C.border}`,
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          boxShadow: '0 -6px 18px rgba(11,26,48,0.08)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <strong style={{ ...display, fontSize: 22, fontWeight: 700, color: C.ink }}>
            {spot ? formatPrice(spot.salePrice) : '—'}
          </strong>
          <span style={{ ...sans, fontSize: 11, color: C.muted }}>Verificado {spot ? verifiedLabel(spot.updatedAt) : 'hoy'}</span>
        </div>
        <a
          href={spot?.affiliateUrl || '#'}
          style={{
            ...sans,
            marginLeft: 'auto',
            background: C.action,
            color: '#fff',
            fontSize: 15,
            fontWeight: 600,
            padding: '12px 20px',
            borderRadius: 10,
            textDecoration: 'none',
          }}
        >
          Ir a {spot ? storeName(spot) : 'la tienda'}
        </a>
      </div>
    </div>
  )
}
