import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

function semaforo(pct) {
  if (pct >= 25) return { label: 'Buena gestión', className: 'bg-green-100 text-green-800' }
  if (pct >= 15) return { label: 'Regular', className: 'bg-amber-100 text-amber-800' }
  return { label: 'Déficit de venta', className: 'bg-red-100 text-red-800' }
}

export default function LeadsPage() {
  const { activeClientId, can } = useAuth()
  const [leads, setLeads] = useState([])
  const [draft, setDraft] = useState({ nombre: '', apellido: '', telefono: '' })
  const canLoad = can('leads') === 'load' || can('leads') === 'validate'
  const canValidate = can('leads') === 'validate'

  useEffect(() => {
    if (!activeClientId) return
    load()
  }, [activeClientId])

  async function load() {
    const { data } = await supabase.from('leads').select('*').eq('client_id', activeClientId).order('created_at', { ascending: false })
    setLeads(data || [])
  }

  async function addLead() {
    if (!draft.nombre || !draft.telefono) return
    await supabase.from('leads').insert({ client_id: activeClientId, ...draft })
    setDraft({ nombre: '', apellido: '', telefono: '' })
    load()
  }

  async function setEstado(id, estado_venta) {
    await supabase.from('leads').update({ estado_venta, fecha_validacion: new Date().toISOString() }).eq('id', id)
    load()
  }

  const total = leads.length
  const vendidos = leads.filter(l => l.estado_venta === 'vendido').length
  const pct = total > 0 ? (vendidos / total) * 100 : 0
  const s = semaforo(pct)

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl">Leads</h1>

      <div className="border border-line rounded-card shadow-card p-5">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm font-medium">Leads del mes</p>
          <span className={`text-xs px-2 py-1 rounded-lg ${s.className}`}>{s.label}</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Metric label="Leads extraídos" value={total} />
          <Metric label="Vendidos por WhatsApp" value={vendidos} />
          <Metric label="% de cierre" value={`${pct.toFixed(0)}%`} />
        </div>
        <p className="text-xs text-muted mt-3">Extracción: responsabilidad de la agencia · % de cierre: responsabilidad del equipo de WhatsApp de Green Hair</p>
      </div>

      {canLoad && (
        <div className="grid grid-cols-4 gap-2">
          <input placeholder="Nombre" value={draft.nombre} onChange={e => setDraft({ ...draft, nombre: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5" />
          <input placeholder="Apellido" value={draft.apellido} onChange={e => setDraft({ ...draft, apellido: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5" />
          <input placeholder="Teléfono" value={draft.telefono} onChange={e => setDraft({ ...draft, telefono: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5" />
          <button onClick={addLead} className="text-sm border border-line rounded-lg px-2 py-1.5 hover:bg-paper">Agregar</button>
        </div>
      )}

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted text-xs">
            <th className="py-1">Nombre</th><th>Teléfono</th><th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {leads.map(l => (
            <tr key={l.id} className="border-t border-line">
              <td className="py-1.5">{l.nombre} {l.apellido}</td>
              <td>{l.telefono}</td>
              <td>
                {canValidate ? (
                  <select value={l.estado_venta} onChange={e => setEstado(l.id, e.target.value)} className="text-sm border border-line rounded-lg px-1">
                    <option value="pendiente">Pendiente</option>
                    <option value="vendido">Vendido</option>
                    <option value="no_vendido">No vendido</option>
                  </select>
                ) : l.estado_venta}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Metric({ label, value }) {
  return (
    <div className="bg-paper rounded-lg p-3">
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className="text-xl font-medium">{value}</p>
    </div>
  )
}
