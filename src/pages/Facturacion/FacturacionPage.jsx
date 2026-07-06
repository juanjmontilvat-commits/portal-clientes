import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

export default function FacturacionPage() {
  const { activeClientId } = useAuth()
  const [items, setItems] = useState([])

  useEffect(() => {
    if (!activeClientId) return
    supabase
      .from('suggestions')
      .select('id, text, tier, cost_usd, created_at, content_pieces!inner(client_id, scheduled_date, type)')
      .eq('content_pieces.client_id', activeClientId)
      .eq('is_billable', true)
      .then(({ data }) => setItems(data || []))
  }, [activeClientId])

  const total = items.reduce((s, i) => s + Number(i.cost_usd), 0)

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl">Facturación del mes</h1>

      <div className="border border-line rounded-card shadow-card p-5">
        <p className="text-xs text-muted mb-1">Total en modificaciones extra</p>
        <p className="text-3xl font-medium">${total.toFixed(2)}</p>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted text-xs">
            <th className="py-1">Fecha</th><th>Pieza</th><th>Nivel</th><th>Costo</th>
          </tr>
        </thead>
        <tbody>
          {items.map(i => (
            <tr key={i.id} className="border-t border-line">
              <td className="py-1.5">{i.content_pieces.scheduled_date}</td>
              <td>{i.content_pieces.type}</td>
              <td>{i.tier}</td>
              <td>${Number(i.cost_usd).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
