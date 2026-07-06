import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

export default function BannersAdmin() {
  const { activeClientId } = useAuth()
  const [banners, setBanners] = useState([])
  const [form, setForm] = useState({ title: '', link_url: '', cta_text: 'Ver más', start_date: '', end_date: '', file: null, applyToAll: false })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('banners').select('*').order('created_at', { ascending: false })
    setBanners(data || [])
  }

  async function save() {
    if (!form.file || !form.title) return
    const fileName = `${Date.now()}_${form.file.name}`
    const { error: uploadError } = await supabase.storage.from('banners').upload(fileName, form.file)
    if (uploadError) return alert(uploadError.message)
    const { data: publicUrl } = supabase.storage.from('banners').getPublicUrl(fileName)

    await supabase.from('banners').insert({
      client_id: form.applyToAll ? null : activeClientId,
      title: form.title,
      image_url: publicUrl.publicUrl,
      link_url: form.link_url,
      cta_text: form.cta_text,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
    })
    setForm({ title: '', link_url: '', cta_text: 'Ver más', start_date: '', end_date: '', file: null, applyToAll: false })
    load()
  }

  async function toggleActive(id, active) {
    await supabase.from('banners').update({ active: !active }).eq('id', id)
    load()
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl">Banners de venta cruzada</h1>
      <p className="text-sm text-muted -mt-4">Estos banners aparecen dentro del portal del cliente como gatillos de venta de otros servicios de la agencia.</p>

      <div className="border border-line rounded-card shadow-card p-5 space-y-3">
        <input placeholder="Título (ej. 50% off en páginas web)" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full text-sm border border-line rounded-lg px-3 py-2" />
        <input type="file" accept="image/*" onChange={e => setForm({ ...form, file: e.target.files[0] })} className="text-sm" />
        <input placeholder="Link de destino" value={form.link_url} onChange={e => setForm({ ...form, link_url: e.target.value })} className="w-full text-sm border border-line rounded-lg px-3 py-2" />
        <div className="grid grid-cols-2 gap-3">
          <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} className="text-sm border border-line rounded-lg px-3 py-2" />
          <input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} className="text-sm border border-line rounded-lg px-3 py-2" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.applyToAll} onChange={e => setForm({ ...form, applyToAll: e.target.checked })} />
          Mostrar en todos los clientes
        </label>
        <button onClick={save} className="w-full text-sm border border-line rounded-lg px-3 py-2 hover:bg-paper">Publicar banner</button>
      </div>

      <div className="space-y-2">
        {banners.map(b => (
          <div key={b.id} className="flex items-center gap-4 border border-line rounded-lg p-3">
            <img src={b.image_url} alt={b.title} className="w-14 h-14 rounded-lg object-cover" />
            <div className="flex-1">
              <p className="text-sm font-medium">{b.title}</p>
              <p className="text-xs text-muted">{b.client_id ? 'Cliente específico' : 'Todos los clientes'} · {b.start_date} → {b.end_date}</p>
            </div>
            <button onClick={() => toggleActive(b.id, b.active)} className="text-sm px-3 py-1.5 border border-line rounded-lg hover:bg-paper">
              {b.active ? 'Activo' : 'Pausado'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
