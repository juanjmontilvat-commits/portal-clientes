import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

function semaforo(roas) {
  if (roas >= 3) return { label: 'Efectivo', className: 'bg-green-100 text-green-800' }
  if (roas >= 1.5) return { label: 'Regular', className: 'bg-amber-100 text-amber-800' }
  return { label: 'Apagar', className: 'bg-red-100 text-red-800' }
}

export default function AdsPage() {
  const { activeClientId, can } = useAuth()
  const [ads, setAds] = useState([])
  const [selectedAd, setSelectedAd] = useState(null)
  const [sales, setSales] = useState([])
  const canEditAds = can('ads') === 'edit'
  const canLoadCheckpoint = can('ads') === 'load_checkpoint' || canEditAds

  useEffect(() => {
    if (!activeClientId) return
    supabase.from('ads').select('*').eq('client_id', activeClientId).then(({ data }) => setAds(data || []))
  }, [activeClientId])

  useEffect(() => {
    if (!selectedAd) return
    supabase.from('ad_sales_entries').select('*').eq('ad_id', selectedAd.id).then(({ data }) => setSales(data || []))
  }, [selectedAd])

  function totals(ad, salesList) {
    const daysActive = Math.max(1, Math.round((new Date() - new Date(ad.start_date)) / 86400000) + 1)
    const spend = ad.daily_budget * daysActive
    const revenue = salesList.reduce((s, r) => s + Number(r.monto_total), 0)
    return { spend, revenue, roas: spend > 0 ? revenue / spend : 0 }
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl">ADS</h1>

      {canEditAds && (
        <NewAdForm clientId={activeClientId} onSaved={() => {
          supabase.from('ads').select('*').eq('client_id', activeClientId).then(({ data }) => setAds(data || []))
        }} />
      )}

      <div className="grid grid-cols-2 gap-4">
        {ads.map(ad => {
          const t = totals(ad, ad.id === selectedAd?.id ? sales : [])
          const s = semaforo(t.roas)
          return (
            <button
              key={ad.id}
              onClick={() => setSelectedAd(ad)}
              className="text-left border border-line rounded-card shadow-card p-4 hover:border-accent"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-sm">{ad.name}</p>
                  <p className="text-xs text-muted">${ad.daily_budget}/día desde {ad.start_date}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-lg ${s.className}`}>{s.label}</span>
              </div>
            </button>
          )
        })}
      </div>

      {selectedAd && canLoadCheckpoint && (
        <CheckpointForm ad={selectedAd} onSaved={() => {
          supabase.from('ad_sales_entries').select('*').eq('ad_id', selectedAd.id).then(({ data }) => setSales(data || []))
        }} />
      )}
    </div>
  )
}

function CheckpointForm({ ad, onSaved }) {
  const [rows, setRows] = useState([{ servicio: '', canal: 'instagram', tipo_cliente: 'recurrente', cantidad: '', monto_total: '' }])

  function updateRow(i, field, value) {
    const next = [...rows]
    next[i][field] = value
    setRows(next)
  }

  async function save() {
    const { data: checkpoint } = await supabase
      .from('ad_checkpoints')
      .insert({ ad_id: ad.id, period_start: new Date().toISOString().slice(0, 10), period_end: new Date().toISOString().slice(0, 10) })
      .select().single()

    const validRows = rows.filter(r => r.servicio && r.cantidad && r.monto_total)
    if (validRows.length && checkpoint) {
      await supabase.from('ad_sales_entries').insert(
        validRows.map(r => ({ ...r, ad_id: ad.id, checkpoint_id: checkpoint.id, cantidad: Number(r.cantidad), monto_total: Number(r.monto_total) }))
      )
    }
    setRows([{ servicio: '', canal: 'instagram', tipo_cliente: 'recurrente', cantidad: '', monto_total: '' }])
    onSaved?.()
  }

  return (
    <div className="border border-line rounded-card shadow-card p-5">
      <p className="text-sm font-medium mb-3">Cargar checkpoint — {ad.name}</p>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-5 gap-2">
            <select value={r.canal} onChange={e => updateRow(i, 'canal', e.target.value)} className="text-sm border border-line rounded-lg px-2">
              <option value="instagram">Instagram</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
            <select value={r.tipo_cliente} onChange={e => updateRow(i, 'tipo_cliente', e.target.value)} className="text-sm border border-line rounded-lg px-2">
              <option value="recurrente">Recurrente</option>
              <option value="nuevo">Nuevo</option>
            </select>
            <input placeholder="Servicio" value={r.servicio} onChange={e => updateRow(i, 'servicio', e.target.value)} className="text-sm border border-line rounded-lg px-2" />
            <input placeholder="Cant." type="number" value={r.cantidad} onChange={e => updateRow(i, 'cantidad', e.target.value)} className="text-sm border border-line rounded-lg px-2" />
            <input placeholder="Monto $" type="number" value={r.monto_total} onChange={e => updateRow(i, 'monto_total', e.target.value)} className="text-sm border border-line rounded-lg px-2" />
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-3">
        <button onClick={() => setRows([...rows, { servicio: '', canal: 'instagram', tipo_cliente: 'recurrente', cantidad: '', monto_total: '' }])} className="text-sm px-3 py-1.5 border border-line rounded-lg hover:bg-paper">
          + Agregar servicio
        </button>
        <button onClick={save} className="text-sm px-3 py-1.5 border border-line rounded-lg hover:bg-paper flex-1">Guardar checkpoint</button>
      </div>
    </div>
  )
}

function NewAdForm({ clientId, onSaved }) {
  const [form, setForm] = useState({ name: '', start_date: '', daily_budget: '' })
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!form.name || !form.start_date || !form.daily_budget) return alert('Completa todos los campos')
    setSaving(true)
    const { error } = await supabase.from('ads').insert({
      client_id: clientId, name: form.name, start_date: form.start_date, daily_budget: Number(form.daily_budget),
    })
    setSaving(false)
    if (error) return alert(error.message)
    setForm({ name: '', start_date: '', daily_budget: '' })
    onSaved?.()
  }

  return (
    <div className="border border-line rounded-card shadow-card p-5 space-y-3">
      <p className="text-sm font-medium">Nuevo ADS</p>
      <div className="grid grid-cols-3 gap-2">
        <input placeholder="Nombre (ej. ADS de color)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5" />
        <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5" />
        <input type="number" placeholder="Presupuesto diario $" value={form.daily_budget} onChange={e => setForm({ ...form, daily_budget: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5" />
      </div>
      <button onClick={save} disabled={saving} className="w-full bg-ink text-white text-sm rounded-lg py-2 disabled:opacity-60">
        {saving ? 'Guardando…' : 'Crear ADS'}
      </button>
    </div>
  )
}
