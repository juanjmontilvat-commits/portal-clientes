import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import BannerSlot from '../components/BannerSlot'

function monthBounds(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1)
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) }
}

export default function Dashboard() {
  const { activeClient, activeClientId, can } = useAuth()
  const canEditFees = can('billing') === 'edit'
  const [metrics, setMetrics] = useState(null)
  const [fees, setFees] = useState([])

  useEffect(() => {
    if (!activeClientId) return
    loadMetrics()
    loadFees()
  }, [activeClientId])

  async function loadMetrics() {
    const { start, end } = monthBounds()

    const { count: piecesCount } = await supabase
      .from('content_pieces')
      .select('id', { count: 'exact', head: true })
      .eq('client_id', activeClientId)
      .gte('scheduled_date', start)
      .lte('scheduled_date', end)

    const { data: salesEntries } = await supabase
      .from('ad_sales_entries')
      .select('cantidad, canal, ads!inner(client_id)')
      .eq('ads.client_id', activeClientId)
      .gte('created_at', start)
      .lte('created_at', end + 'T23:59:59')

    const ventasTotal = (salesEntries || []).reduce((s, r) => s + r.cantidad, 0)
    const ventasIg = (salesEntries || []).filter(r => r.canal === 'instagram').reduce((s, r) => s + r.cantidad, 0)
    const ventasWa = (salesEntries || []).filter(r => r.canal === 'whatsapp').reduce((s, r) => s + r.cantidad, 0)

    const { data: ads } = await supabase.from('ads').select('daily_budget, start_date').eq('client_id', activeClientId)
    const adsSpend = (ads || []).reduce((sum, ad) => {
      const days = Math.max(1, Math.round((new Date() - new Date(ad.start_date)) / 86400000) + 1)
      return sum + ad.daily_budget * days
    }, 0)

    const { count: leadsCount } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('client_id', activeClientId)
      .gte('fecha_extraccion', start)
      .lte('fecha_extraccion', end)

    setMetrics({ piecesCount: piecesCount || 0, ventasTotal, ventasIg, ventasWa, adsSpend, leadsCount: leadsCount || 0 })
  }

  async function loadFees() {
    const { data } = await supabase
      .from('monthly_fees')
      .select('*')
      .eq('client_id', activeClientId)
      .order('period', { ascending: false })
    setFees(data || [])
  }

  const totalPendiente = fees.reduce((s, f) => s + Math.max(0, f.amount_due - f.amount_paid), 0)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-accent font-medium">Bienvenida</p>
        <h1 className="font-display text-3xl mt-1">{activeClient?.name}</h1>
      </div>

      {metrics && (
        <div className="grid grid-cols-3 gap-4">
          <Metric label="Publicaciones agendadas (mes)" value={metrics.piecesCount} />
          <Metric label="Ventas totales (mes)" value={metrics.ventasTotal} />
          <Metric label="Leads del mes" value={metrics.leadsCount} />
          <Metric label="Ventas por Instagram" value={metrics.ventasIg} />
          <Metric label="Ventas por WhatsApp" value={metrics.ventasWa} />
          <Metric label="Invertido en ADS (acumulado)" value={`$${metrics.adsSpend.toFixed(0)}`} />
        </div>
      )}

      <div className="bg-surface shadow-card rounded-card p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium">Estado de cuenta con REFRESKITOS</p>
          <span className={`text-sm font-medium px-2.5 py-1 rounded-full ${totalPendiente > 0 ? 'bg-warn-soft text-warn' : 'bg-accent-soft text-accent'}`}>
            {totalPendiente > 0 ? `Pendiente: $${totalPendiente.toFixed(0)}` : 'Al día'}
          </span>
        </div>
        <div className="space-y-1.5">
          {fees.map(f => (
            <FeeRow key={f.id} fee={f} canEdit={canEditFees} onChange={loadFees} />
          ))}
        </div>
        {canEditFees && <NewFeeForm clientId={activeClientId} onSaved={loadFees} />}
      </div>

      <BannerSlot slot="dashboard_footer" />
    </div>
  )
}

function Metric({ label, value }) {
  return (
    <div className="bg-surface shadow-card rounded-card p-4">
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className="text-2xl font-display">{value}</p>
    </div>
  )
}

function FeeRow({ fee, canEdit, onChange }) {
  const [due, setDue] = useState(fee.amount_due)
  const [paid, setPaid] = useState(fee.amount_paid)
  const pendiente = due - paid
  const label = new Date(fee.period).toLocaleDateString('es-VE', { month: 'long', year: 'numeric' })

  async function save() {
    await supabase.from('monthly_fees').update({ amount_due: Number(due), amount_paid: Number(paid) }).eq('id', fee.id)
    onChange?.()
  }

  return (
    <div className="flex items-center justify-between gap-3 py-2 border-t border-line first:border-t-0">
      <span className="text-sm capitalize flex-1">{label}</span>
      {canEdit ? (
        <>
          <div className="flex items-center gap-1 text-sm text-muted">
            <span>Debe</span>
            <input type="number" value={due} onChange={e => setDue(e.target.value)} onBlur={save} className="w-20 border border-line rounded-lg px-2 py-1" />
          </div>
          <div className="flex items-center gap-1 text-sm text-muted">
            <span>Pagó</span>
            <input type="number" value={paid} onChange={e => setPaid(e.target.value)} onBlur={save} className="w-20 border border-line rounded-lg px-2 py-1" />
          </div>
        </>
      ) : (
        <span className="text-sm text-muted">${due} · pagó ${paid}</span>
      )}
      <span className={`text-sm font-medium px-2 py-0.5 rounded-lg ${pendiente > 0 ? 'bg-warn-soft text-warn' : 'bg-accent-soft text-accent'}`}>
        {pendiente > 0 ? `Debe $${pendiente.toFixed(0)}` : 'Pagado'}
      </span>
    </div>
  )
}

function NewFeeForm({ clientId, onSaved }) {
  const [period, setPeriod] = useState('')
  const [amount, setAmount] = useState('600')

  async function save() {
    if (!period) return alert('Selecciona el mes')
    const { error } = await supabase.from('monthly_fees').insert({
      client_id: clientId, period: `${period}-01`, amount_due: Number(amount), amount_paid: 0,
    })
    if (error) return alert(error.message)
    setPeriod('')
    onSaved?.()
  }

  return (
    <div className="flex gap-2 mt-3 pt-3 border-t border-line">
      <input type="month" value={period} onChange={e => setPeriod(e.target.value)} className="text-sm border border-line rounded-lg px-2 py-1.5" />
      <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-24 text-sm border border-line rounded-lg px-2 py-1.5" />
      <button onClick={save} className="text-sm px-3 py-1.5 border border-line rounded-lg hover:bg-paper">+ Agregar mes</button>
    </div>
  )
}
