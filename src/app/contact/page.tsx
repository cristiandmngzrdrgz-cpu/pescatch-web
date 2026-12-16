'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { trackContactForm } from '@/lib/analytics'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.email.trim() || !form.message.trim()) return
    setStatus('loading')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setStatus('success')
        setForm({ name: '', email: '', message: '' })
        trackContactForm()
      } else {
        const data = await res.json()
        setError(data.error || 'Error al enviar')
        setStatus('error')
      }
    } catch {
      setError('Error de conexión')
      setStatus('error')
    }
  }

  const fieldClass =
    'h-11 w-full rounded-xl border border-marea-border bg-marea-bone/50 px-3.5 text-sm text-marea-ink placeholder:text-marea-muted focus-visible:border-marea-action focus-visible:ring-marea-action/25'

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold tracking-tight text-marea-ink">Contacto</h1>
      <p className="mb-8 text-lg text-marea-muted">
        ¿Tienes alguna pregunta, sugerencia o has encontrado un error? Escríbenos.
      </p>

      <div className="space-y-6">
        <div className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-4 font-display text-xl font-bold text-marea-ink">Formulario de contacto</h2>
          {status === 'success' ? (
            <div className="rounded-xl border border-marea-success/25 bg-marea-success/10 p-4 text-center">
              <p className="font-semibold text-marea-success">Mensaje enviado correctamente. Te responderemos pronto.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-marea-muted">Nombre (opcional)</label>
                <Input
                  value={form.name}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Tu nombre"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-marea-muted">Email *</label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="tu@email.com"
                  className={status === 'error' ? `${fieldClass} border-marea-discount/60` : fieldClass}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-marea-muted">Mensaje *</label>
                <textarea
                  value={form.message}
                  onChange={e => setForm(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Escribe tu mensaje aquí..."
                  rows={5}
                  className="w-full resize-none rounded-xl border border-marea-border bg-marea-bone/50 p-3.5 text-sm text-marea-ink transition-all duration-200 placeholder:text-marea-muted focus:outline-none focus:ring-2 focus:ring-marea-action/25"
                  style={{ minHeight: '120px' }}
                  required
                />
              </div>
              {status === 'error' && (
                <p className="text-xs font-medium text-marea-discount">{error}</p>
              )}
              <Button
                type="submit"
                disabled={status === 'loading'}
                className="h-11 rounded-xl bg-marea-action px-6 text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 disabled:opacity-60"
              >
                {status === 'loading' ? 'Enviando...' : 'Enviar mensaje'}
              </Button>
            </form>
          )}
        </div>

        <div className="rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
          <h2 className="mb-4 font-display text-xl font-bold text-marea-ink">Email directo</h2>
          <p className="text-sm text-marea-muted">
            Para consultas generales:{' '}
            <a href="mailto:contacto@pescatch.es" className="font-medium text-marea-action hover:underline">
              contacto@pescatch.es
            </a>
          </p>
          <p className="mt-2 text-sm text-marea-muted">
            Para reportar un error en un deal:{' '}
            <a href="mailto:errores@pescatch.es" className="font-medium text-marea-action hover:underline">
              errores@pescatch.es
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
