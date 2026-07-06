import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

const RATES = {
  menor: { image: 2, video: 3 },
  moderado: { image: 3, video: 4 },
  rediseño: { image: 5, video: 8 },
}

export default function DayDetail({ pieces, onClose, onChange }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-secondary">Detalle del día</p>
        <button onClick={onClose} className="text-sm text-muted hover:text-ink">Cerrar</button>
      </div>
      {pieces.map(piece => <PieceCard key={piece.id} piece={piece} onChange={onChange} />)}
    </div>
  )
}

function PieceCard({ piece, onChange }) {
  const { activeClientId, can } = useAuth()
  const [text, setText] = useState('')
  const [tier, setTier] = useState('menor')
  const [saving, setSaving] = useState(false)
  const canSuggest = can('calendar') !== 'none'
  const isFeed = piece.type === 'feed'

  async function addSuggestion() {
    if (!text.trim()) return
    setSaving(true)

    let isBillable = false
    let cost = 0

    if (isFeed) {
      // Cuenta cuántas sugerencias de piezas 'feed' hay este mes para este cliente
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      const { count } = await supabase
        .from('suggestions')
        .select('id, content_pieces!inner(client_id, type)', { count: 'exact', head: true })
        .eq('content_pieces.client_id', activeClientId)
        .eq('content_pieces.type', 'feed')
        .gte('created_at', startOfMonth.toISOString())

      const { data: limits } = await supabase
        .from('billing_limits')
        .select('free_pool_monthly')
        .eq('client_id', activeClientId)
        .single()

      const pool = limits?.free_pool_monthly ?? 15
      if ((count || 0) >= pool) {
        isBillable = true
        cost = RATES[tier][piece.format]
      }
    }

    await supabase.from('suggestions').insert({
      content_piece_id: piece.id,
      text,
      tier: isFeed ? tier : null,
      is_billable: isBillable,
      cost_usd: cost,
    })

    setText('')
    setSaving(false)
    onChange?.()
  }

  return (
    <div className="grid grid-cols-2 gap-5 bg-surface border border-line rounded-card shadow-card p-5">
      <div>
        <div className="aspect-[4/5] rounded-lg bg-paper border border-line flex items-center justify-center">
          <span className="text-muted text-sm">{piece.format === 'video' ? '▶ Video' : '🖼 Imagen'}</span>
        </div>
        {piece.drive_url && (
          <a href={piece.drive_url} target="_blank" rel="noreferrer" className="text-sm text-accent mt-2 inline-block">
            Ver pieza en Drive →
          </a>
        )}
      </div>
      <div>
        <p className="text-xs text-muted mb-0.5">Objetivo</p>
        <p className="text-sm mb-3">{piece.objetivo || '—'}</p>
        <p className="text-xs text-muted mb-0.5">Caption</p>
        <p className="text-sm mb-4">{piece.caption || '—'}</p>

        {canSuggest && (
          <div className="border-t border-line pt-3">
            <p className="text-xs text-muted mb-2">Sugerencias</p>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Escribe la modificación que necesitas"
              className="w-full min-h-[60px] text-sm rounded-lg border border-line px-3 py-2"
            />
            <div className="flex gap-2 mt-2">
              {isFeed && (
                <select value={tier} onChange={e => setTier(e.target.value)} className="flex-1 text-sm rounded-lg border border-line px-2">
                  <option value="menor">Ajuste menor</option>
                  <option value="moderado">Cambio moderado</option>
                  <option value="rediseño">Rediseño completo</option>
                </select>
              )}
              <button
                onClick={addSuggestion}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg border border-line text-sm hover:bg-paper disabled:opacity-50"
              >
                Agregar
              </button>
            </div>
            {!isFeed && <p className="text-xs text-muted mt-2">Las stories no cuentan al pool ni se facturan.</p>}
          </div>
        )}
      </div>
    </div>
  )
}
