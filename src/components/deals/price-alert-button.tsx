'use client'

import { useState, useSyncExternalStore } from 'react'
import { Bell } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatPrice } from '@/lib/utils'

interface PriceAlertButtonProps {
  dealId: string
  dealSlug: string
  currentPrice: number
  alertCancelled?: boolean
}

const EMAIL_KEY = 'pescatch_alert_email'

function subscribeEmail(cb: () => void): () => void {
  window.addEventListener('storage', cb)
  return () => window.removeEventListener('storage', cb)
}

function getEmailSnapshot(): string {
  try {
    return localStorage.getItem(EMAIL_KEY) || ''
  } catch {
    return ''
  }
}

export function PriceAlertButton({ dealId, currentPrice, alertCancelled = false }: PriceAlertButtonProps) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [targetPrice, setTargetPrice] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [cancelled, setCancelled] = useState(alertCancelled)
  const storedEmail = useSyncExternalStore(subscribeEmail, getEmailSnapshot, () => '')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('loading')
    try {
      const res = await fetch('/api/price-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          dealId,
          targetPrice: targetPrice ? Number(targetPrice) : undefined,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        localStorage.setItem(EMAIL_KEY, email.trim())
        setStatus('success')
        setMessage('')
        setCancelled(false)
      } else {
        setStatus('error')
        setMessage(data.error || 'Error al activar la alerta')
      }
    } catch {
      setStatus('error')
      setMessage('Error de conexión')
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={`h-11 w-full rounded-xl ${cancelled ? 'border-marea-success bg-marea-success/5 text-marea-success' : 'border-marea-border bg-marea-paper text-marea-ink hover:border-marea-action/50 hover:text-marea-action'}`}
        onClick={() => {
          if (!email && storedEmail) setEmail(storedEmail)
          setOpen(true)
        }}
      >
        <Bell className="mr-1.5 h-4 w-4" />
        {cancelled ? 'Alerta reactivable' : 'Avísame si baja de precio'}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border border-marea-border bg-marea-paper text-marea-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold text-marea-ink">Alerta de precio</DialogTitle>
            <DialogDescription className="text-marea-muted">
              Te avisaremos por email cuando el precio baje de tu objetivo. Precio actual:{' '}
              <span className="font-bold text-marea-ink">{formatPrice(currentPrice)}</span>
            </DialogDescription>
          </DialogHeader>

          {status === 'success' ? (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-marea-success">
                ¡Alerta activada! Te avisaremos si baja de precio.
              </p>
              <Button variant="outline" className="w-full rounded-xl border-marea-border text-marea-ink hover:bg-marea-bone" onClick={() => setOpen(false)}>
                Cerrar
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-marea-muted">
                  Tu email
                </label>
                <Input
                  type="email"
                  required
                  placeholder="tu@email.com"
                  value={email || (open && storedEmail ? storedEmail : '')}
                  onChange={e => setEmail(e.target.value)}
                  className={`h-10 rounded-xl bg-marea-paper text-sm text-marea-ink placeholder:text-marea-muted ${status === 'error' ? 'border-red-500' : 'border-marea-border'}`}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-marea-muted">
                  Precio objetivo (opcional)
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={formatPrice(currentPrice)}
                  value={targetPrice}
                  onChange={e => setTargetPrice(e.target.value)}
                  className="h-10 rounded-xl border-marea-border bg-marea-paper text-sm text-marea-ink placeholder:text-marea-muted"
                />
                <p className="text-[0.7rem] text-marea-muted">
                  Si lo dejas vacío, te avisamos con cualquier bajada.
                </p>
              </div>
              {status === 'error' && (
                <p className="text-xs text-red-600">{message}</p>
              )}
              <Button
                type="submit"
                disabled={status === 'loading'}
                className="h-10 w-full rounded-xl bg-marea-action font-semibold text-white hover:bg-[#0B5E75]"
              >
                {status === 'loading' ? 'Activando...' : 'Activar alerta'}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
