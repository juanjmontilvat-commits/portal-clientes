import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import BannerSlot from '../../components/BannerSlot'

export default function ActividadesPage() {
  const { activeClientId, can } = useAuth()
  const [approvals, setApprovals] = useState([])
  const [tasks, setTasks] = useState([])
  const [requests, setRequests] = useState([])
  const canApprove = can('activities') === 'approve' || can('activities') === 'edit'

  useEffect(() => {
    if (!activeClientId) return
    load()
  }, [activeClientId])

  async function load() {
    const [a, t, r] = await Promise.all([
      supabase.from('approvals').select('*').eq('client_id', activeClientId).order('created_at', { ascending: false }),
      supabase.from('team_tasks').select('*').eq('client_id', activeClientId),
      supabase.from('client_requests').select('*').eq('client_id', activeClientId),
    ])
    setApprovals(a.data || [])
    setTasks(t.data || [])
    setRequests(r.data || [])
  }

  async function resolve(id, status) {
    await supabase.from('approvals').update({ status, resolved_at: new Date().toISOString() }).eq('id', id)
    load()
  }

  const pending = approvals.filter(a => a.status === 'pendiente')
  const history = approvals.filter(a => a.status !== 'pendiente')

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl">Actividades generales</h1>

      <BannerSlot slot="activities_top" />

      <section>
        <p className="text-sm font-medium text-warn mb-2">Requiere tu aprobación</p>
        <div className="space-y-2">
          {pending.length === 0 && <p className="text-sm text-muted">Todo al día — nada pendiente.</p>}
          {pending.map(item => (
            <div key={item.id} className="border border-warn/40 bg-warn-soft rounded-lg p-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted">Vence {item.due_date}</p>
              </div>
              {canApprove ? (
                <div className="flex gap-2">
                  <button onClick={() => resolve(item.id, 'aprobado')} className="text-sm px-3 py-1 rounded-lg border border-line hover:bg-surface">Aprobar</button>
                  <button onClick={() => resolve(item.id, 'rechazado')} className="text-sm px-3 py-1 rounded-lg border border-line hover:bg-surface">Rechazar</button>
                </div>
              ) : (
                <a href={item.doc_url} target="_blank" rel="noreferrer" className="text-sm text-accent">Ver</a>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <p className="text-sm font-medium text-secondary mb-2">En proceso por tu equipo</p>
        <div className="space-y-1.5">
          {tasks.map(t => (
            <div key={t.id} className="flex items-center gap-3 px-3 py-2 border border-line rounded-lg text-sm">
              <span className="text-muted">⏳</span>{t.title}
            </div>
          ))}
        </div>
      </section>

      <section>
        <p className="text-sm font-medium text-secondary mb-2">Solicitudes que hiciste</p>
        <div className="space-y-1.5">
          {requests.map(r => (
            <div key={r.id} className="flex items-center justify-between px-3 py-2 border border-line rounded-lg text-sm">
              <span>{r.title}</span>
              <span className="text-xs px-2 py-0.5 rounded-lg bg-accent-soft">{r.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <p className="text-sm font-medium text-muted mb-2">Historial</p>
        <div className="divide-y divide-line">
          {history.map(item => (
            <div key={item.id} className="flex items-center justify-between py-2 text-sm text-muted">
              <span>{item.title}</span>
              <span>{item.status} · {item.resolved_at?.slice(0, 10)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
