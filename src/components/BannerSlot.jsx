import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

// Espacio publicitario reutilizable. La agencia sube banners (imagen + link)
// desde el panel de admin; este componente los muestra como "gatillo" de
// venta cruzada dentro del portal del cliente. Se coloca en cualquier página
// pasando un `slot` (ej. "dashboard_top", "calendar_sidebar") si luego se
// quiere medir en qué posición convierte mejor cada banner.
export default function BannerSlot({ slot = 'default' }) {
  const { activeClientId } = useAuth()
  const [banner, setBanner] = useState(null)

  useEffect(() => {
    if (!activeClientId) return
    async function load() {
      const today = new Date().toISOString().slice(0, 10)
      const { data } = await supabase
        .from('banners')
        .select('*')
        .or(`client_id.eq.${activeClientId},client_id.is.null`)
        .eq('active', true)
        .lte('start_date', today)
        .gte('end_date', today)
        .limit(1)
      setBanner(data?.[0] || null)
    }
    load()
  }, [activeClientId, slot])

  if (!banner) return null

  return (
    <a
      href={banner.link_url || '#'}
      target="_blank"
      rel="noreferrer"
      className="block rounded-card border border-line overflow-hidden hover:border-accent transition-colors"
    >
      <div className="flex items-center gap-4 p-4 bg-accent-soft">
        <img
          src={banner.image_url}
          alt={banner.title}
          className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-surface"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{banner.title}</p>
          <p className="text-xs text-muted mt-0.5">{banner.cta_text} →</p>
        </div>
      </div>
    </a>
  )
}
