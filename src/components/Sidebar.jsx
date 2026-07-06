import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

const NAV_ITEMS = [
  { to: '/', label: 'Inicio', icon: 'home', module: null },
  { to: '/calendario', label: 'Calendario', icon: 'calendar', module: 'calendar' },
  { to: '/actividades', label: 'Actividades', icon: 'checklist', module: 'activities' },
  { to: '/facturacion', label: 'Facturación', icon: 'receipt', module: 'billing' },
  { to: '/ads', label: 'ADS', icon: 'ad', module: 'ads' },
  { to: '/leads', label: 'Leads', icon: 'users', module: 'leads' },
  { to: '/banners', label: 'Banners (admin)', icon: 'speakerphone', module: 'banners', requiresEdit: true },
]

export default function Sidebar() {
  const { activeClient, can } = useAuth()

  const visibleItems = NAV_ITEMS.filter(item => {
    if (!item.module) return true
    const level = can(item.module)
    if (item.requiresEdit) return level === 'edit'
    return level !== 'none'
  })

  return (
    <aside className="w-60 flex-shrink-0 border-r border-line bg-surface flex flex-col">
      <div className="px-5 py-5 border-b border-line">
        <p className="text-xs text-muted uppercase tracking-wide">Cliente activo</p>
        <p className="font-display text-lg mt-0.5">{activeClient?.name || 'Cargando…'}</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {visibleItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-accent-soft text-ink font-medium' : 'text-muted hover:bg-paper'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-line">
        <button
          onClick={() => supabase.auth.signOut()}
          className="w-full text-left px-3 py-2 rounded-lg text-sm text-muted hover:bg-paper"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
