'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { formatDate } from '@/lib/utils'
import { MessageCircle, Send, Loader2 } from 'lucide-react'

interface Comment {
  id: number | string
  author: string
  content: string
  createdAt: string
}

interface CommentsSectionProps {
  dealId: string
  initialComments?: Comment[]
}

export function CommentsSection({ dealId, initialComments = [] }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/deals/${dealId}/comments`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setComments(data)
      })
      .catch(() => {})
  }, [dealId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = content.trim()
    if (!trimmed || trimmed.length > 2000) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`/api/deals/${dealId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author: author.trim() || 'Anónimo', content: trimmed }),
      })
      if (!res.ok) throw new Error('Error al publicar')
      const updated = await res.json()
      if (Array.isArray(updated)) setComments(updated)
      setContent('')
    } catch {
      setError('No se pudo publicar el comentario. Inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mt-10">
      <h2 className="mb-6 flex items-center gap-2 font-display text-xl font-bold text-marea-ink">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-marea-action/10">
          <MessageCircle className="h-4 w-4 text-marea-action" />
        </div>
        Comentarios ({comments.length})
      </h2>

      <form onSubmit={handleSubmit} className="mb-8 space-y-3">
        <Textarea
          placeholder="Escribe tu comentario sobre este chollo..."
          value={content}
          onChange={e => setContent(e.target.value)}
          rows={3}
          maxLength={2000}
          className="resize-none rounded-xl border-marea-border bg-marea-paper text-marea-ink placeholder:text-marea-muted"
        />
        {error && <p className="mb-3 text-xs text-red-600">{error}</p>}
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Tu nombre (opcional)"
            value={author}
            onChange={e => setAuthor(e.target.value)}
            className="h-10 flex-1 rounded-xl border border-marea-border bg-marea-paper px-4 text-sm text-marea-ink placeholder:text-marea-muted focus:outline-none focus:ring-2 focus:ring-marea-action/30"
          />
          <Button
            type="submit"
            size="sm"
            disabled={!content.trim() || loading}
            className="h-10 rounded-xl bg-marea-action px-5 font-semibold text-white hover:bg-[#0B5E75]"
          >
            {loading ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />}
            Comentar
          </Button>
        </div>
      </form>

      <div className="space-y-5">
        {comments.length === 0 && (
          <div className="rounded-2xl border border-marea-border bg-marea-paper py-10 text-center">
            <MessageCircle className="mx-auto mb-2 h-8 w-8 text-marea-border" />
            <p className="text-sm text-marea-muted">Sé el primero en comentar este chollo.</p>
          </div>
        )}
        {comments.map(comment => (
          <div
            key={comment.id}
            className="flex gap-3 rounded-2xl border border-marea-border bg-marea-paper p-4"
          >
            <Avatar className="h-9 w-9 flex-shrink-0">
              <AvatarFallback className="bg-marea-bone text-xs font-bold text-marea-action">
                {comment.author[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-semibold text-marea-ink">{comment.author}</span>
                <span className="text-xs text-marea-muted">{formatDate(comment.createdAt)}</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-marea-ink/80">{comment.content}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
