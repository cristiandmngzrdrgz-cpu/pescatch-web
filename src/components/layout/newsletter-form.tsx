'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { trackNewsletterSubscribe } from '@/lib/analytics'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  if (status === 'success') {
    return <p className="text-sm font-semibold text-emerald-400">Listo! Cada lunes, top chollos en tu email.</p>
  }

  return (
    <form onSubmit={async (e) => {
      e.preventDefault()
      if (!email.trim()) return
      setStatus('loading')
      try {
        const res = await fetch('/api/newsletter/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() }),
        })
        const data = await res.json()
        if (res.ok) {
          setStatus('success')
          setMessage('')
          trackNewsletterSubscribe()
        } else {
          setStatus('error')
          setMessage(data.error || 'Error al suscribir')
        }
      } catch {
        setStatus('error')
        setMessage('Error de conexión')
      }
    }} className="flex gap-2 max-w-sm flex-col">
      <div className="flex gap-2">
      <Input
        type="email"
        placeholder="tu@email.com"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className={`flex-1 h-10 rounded-xl bg-marea-paper px-3 text-sm text-marea-ink transition-all duration-200 placeholder:text-marea-muted ${status === 'error' ? 'border border-red-500' : 'border border-marea-border'}`} />
      <Button type="submit" disabled={status === 'loading'} className="h-10 px-5 font-semibold rounded-xl bg-marea-action text-white transition-colors duration-200 hover:bg-[#0B5E75]">
        {status === 'loading' ? '...' : 'Quiero los chollos'}
      </Button>
      </div>
      {status === 'error' && (
        <p className="text-xs text-red-400">{message}</p>
      )}
    </form>
  )
}
