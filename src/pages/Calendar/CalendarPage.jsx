import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import DayDetail from './DayDetail'

export default function CalendarPage() {
  const { activeClientId, can } = useAuth()
  const [pieces, setPieces] = useState([])
  const [selectedDate, setSelectedDate] = useState(null)
  const [monthCursor, setMonthCursor] = useState(new Date())
  const [showNewForm, setShowNewForm] = useState(false)
  const canEdit = can('calendar') === 'edit'

  useEffect(() => {
    if (!activeClientId) return
    load()
  }, [activeClientId, monthCursor])

  async function load() {
    const year = monthCursor.getFullYear()
    const month = monthCursor.getMonth()
    const start = new Date(year, month, 1).toISOString().slice(0, 10)
    const end = new Date(year, month + 1, 0).toISOString().slice(0, 10)
    const { data } = await supabase
      .from('content_pieces')
      .select('*')
      .eq('client_id', activeClientId)
      .gte('scheduled_date', start)
      .lte('scheduled_date', end)
    setPieces(data || [])
  }

  const daysInMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 0).getDate()
  const monthLabel = monthCursor.toLocaleDateString('es-VE', { month: 'long', year: 'numeric' })

  function piecesFor(day) {
    const dateStr = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), day)
      .toISOString().slice(0, 10)
    return pieces.filter(p => p.scheduled_date === dateStr)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl capitalize">{monthLabel}</h1>
        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 rounded-lg border border-line text-sm hover:bg-paper"
            onClick={() => setMonthCursor(new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1))}
          >
            ← Anterior
          </button>
          <button
            className="px-3 py-1.5 rounded-lg border border-line text-sm hover:bg-paper"
            onClick={() => setMonthCursor(new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1))}
          >
            Siguiente →
          </button>
          {canEdit && (
            <button
              className="px-3 py-1.5 rounded-lg bg-ink text-white text-sm"
              onClick={() => setShowNewForm(v => !v)}
            >
              {showNewForm ? 'Cancelar' : '+ Nueva pieza'}
            </button>
          )}
        </div>
      </div>

      {showNewForm && (
        <NewPieceForm
          clientId={activeClientId}
          onSaved={() => { setShowNewForm(false); load() }}
        />
      )}

      <div className="flex gap-4 mb-4 text-sm text-muted">
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-accent inline-block" />Feed</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#7F77DD] inline-block" />Story</span>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
          const dayPieces = piecesFor(day)
          return (
            <button
              key={day}
              onClick={() => dayPieces.length && setSelectedDate({ day, pieces: dayPieces })}
              className={`aspect-square rounded-lg border flex flex-col items-center justify-center gap-1 transition-colors ${
                dayPieces.length ? 'border-line hover:border-accent cursor-pointer' : 'border-line/50 cursor-default'
              }`}
            >
              <span className="text-xs text-muted">{day}</span>
              <div className="flex gap-0.5">
                {dayPieces.map(p => (
                  <span
                    key={p.id}
                    className={`w-1.5 h-1.5 rounded-full ${p.type === 'feed' ? 'bg-accent' : 'bg-[#7F77DD]'}`}
                  />
                ))}
              </div>
            </button>
          )
        })}
      </div>

      {selectedDate && (
        <div className="mt-8">
          <DayDetail
            pieces={selectedDate.pieces}
            onClose={() => setSelectedDate(null)}
            onChange={load}
          />
        </div>
      )}
    </div>
  )
}

function NewPieceForm({ clientId, onSaved }) {
  const [form, setForm] = useState({
    scheduled_date: '', type: 'feed', format: 'image', objetivo: '', caption: '', drive_url: '',
  })
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!form.scheduled_date) return alert('Falta la fecha')
    setSaving(true)
    const { error } = await supabase.from('content_pieces').insert({ client_id: clientId, ...form })
    setSaving(false)
    if (error) return alert(error.message)
    onSaved?.()
  }

  return (
    <div className="border border-line rounded-card shadow-card p-5 mb-6 space-y-3">
      <p className="text-sm font-medium">Nueva pieza</p>
      <div className="grid grid-cols-3 gap-2">
        <input type="date" value={form.scheduled_date} onChange={e => setForm({ ...form, scheduled_date: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5" />
        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5">
          <option value="feed">Feed</option>
          <option value="story">Story</option>
        </select>
        <select value={form.format} onChange={e => setForm({ ...form, format: e.target.value })} className="text-sm border border-line rounded-lg px-2 py-1.5">
          <option value="image">Imagen</option>
          <option value="video">Video</option>
        </select>
      </div>
      <input placeholder="Objetivo" value={form.objetivo} onChange={e => setForm({ ...form, objetivo: e.target.value })} className="w-full text-sm border border-line rounded-lg px-3 py-2" />
      <textarea placeholder="Caption" value={form.caption} onChange={e => setForm({ ...form, caption: e.target.value })} className="w-full text-sm border border-line rounded-lg px-3 py-2 min-h-[60px]" />
      <input placeholder="Link de Drive" value={form.drive_url} onChange={e => setForm({ ...form, drive_url: e.target.value })} className="w-full text-sm border border-line rounded-lg px-3 py-2" />
      <button onClick={save} disabled={saving} className="w-full bg-ink text-white text-sm rounded-lg py-2 disabled:opacity-60">
        {saving ? 'Guardando…' : 'Guardar pieza'}
      </button>
    </div>
  )
}
