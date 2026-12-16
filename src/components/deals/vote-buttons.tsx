'use client'

import { useState } from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface VoteButtonsProps {
  dealId: string
  initialUp: number
  initialDown: number
}

function getVoteKey(dealId: string) {
  return `pescatch_vote_${dealId}`
}

export function VoteButtons({ dealId, initialUp, initialDown }: VoteButtonsProps) {
  const [vote, setVote] = useState<'up' | 'down' | null>(() => {
    try {
      const stored = localStorage.getItem(getVoteKey(dealId))
      return stored === 'up' || stored === 'down' ? stored : null
    } catch {
      return null
    }
  })
  const [upCount, setUpCount] = useState(initialUp)
  const [downCount, setDownCount] = useState(initialDown)

  const handleVote = async (type: 'up' | 'down') => {
    if (vote === type) return

    if (vote) {
      if (vote === 'up') setUpCount(prev => prev - 1)
      else setDownCount(prev => prev - 1)
    }

    setVote(type)
    localStorage.setItem(getVoteKey(dealId), type)
    if (type === 'up') setUpCount(prev => prev + 1)
    else setDownCount(prev => prev + 1)

    try {
      const res = await fetch(`/api/deals/${dealId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vote: type }),
      })
      if (res.ok) {
        const data = await res.json()
        setUpCount(data.votesUp)
        setDownCount(data.votesDown)
      }
    } catch {}
  }

  return (
    <div className="flex items-center gap-1">
      <div className="mr-2 text-sm text-marea-muted">útil?</div>
      <Button
        variant="ghost"
        size="sm"
        className={`h-10 w-10 rounded-xl border p-0 ${vote === 'up' ? 'border-marea-success bg-marea-success/10 text-marea-success' : 'border-marea-border text-marea-muted hover:text-marea-ink'}`}
        onClick={() => handleVote('up')}
        title="útil"
      >
        <ChevronUp className="h-5 w-5" />
      </Button>
      <span className="w-6 text-center text-sm font-bold tabular-nums text-marea-ink">{upCount}</span>

      <Button
        variant="ghost"
        size="sm"
        className={`ml-2 h-10 w-10 rounded-xl border p-0 ${vote === 'down' ? 'border-red-500 bg-red-50 text-red-600' : 'border-marea-border text-marea-muted hover:text-marea-ink'}`}
        onClick={() => handleVote('down')}
        title="No útil"
      >
        <ChevronDown className="h-5 w-5" />
      </Button>
      <span className="w-6 text-center text-sm font-bold tabular-nums text-marea-ink">{downCount}</span>

      {vote && <span className="ml-2 text-xs font-medium text-marea-action">Gracias!</span>}
    </div>
  )
}
