import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

const NAV_ITEMS = [
  { to: '/', label: 'Inicio', icon: '🏠', module: null },
  { to: '/calendario', label: 'Calendario', icon: '🗓️', module: 'calendar' },
  { to: '/actividades', label: 'Actividades', icon: '✅', module: 'activities' },
  { to: '/facturacion', label: 'Facturación', icon: '🧾', module: 'billing' },
  { to: '/ads', label: 'ADS', icon: '📣', module: 'ads' },
  { to: '/leads', label: 'Leads', icon: '👥', module: 'leads' },
  { to: '/banners', label: 'Banners', icon: '🖼️', module: 'banners', requiresEdit: true },
]

const ROLE_LABEL = { ceo_agencia: 'CEO Agencia', ceo_cliente: 'CEO Cliente' }

export default function Sidebar() {
  const { activeClient, can, rolesForActiveClient } = useAuth()
  const role = rolesForActiveClient?.[0]

  const visibleItems = NAV_ITEMS.filter(item => {
    if (!item.module) return true
    const level = can(item.module)
    if (item.requiresEdit) return level === 'edit'
    return level !== 'none'
  })

  return (
    <aside className="w-64 flex-shrink-0 bg-surface flex flex-col shadow-card z-10">
      <div className="px-5 py-6 bg-accent-soft border-b border-line">
        <p className="text-xs text-secondary/70 uppercase tracking-wide font-medium">Cliente activo</p>
        <p className="font-display text-xl mt-0.5">{activeClient?.name || 'Cargando…'}</p>
        {role && (
          <span className="inline-block mt-2 text-xs font-medium px-2.5 py-1 rounded-full bg-surface/80 text-secondary">
            {ROLE_LABEL[role] || role}
          </span>
        )}
      </div>
      <nav className="flex-1 px-3 py-5 space-y-1">
        {visibleItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                isActive ? 'bg-accent-soft text-ink font-medium' : 'text-secondary hover:bg-paper'
              }`
            }
          >
            <span aria-hidden="true">{item.icon}</span>{item.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-line">
        <button
          onClick={() => supabase.auth.signOut()}
          className="w-full text-left px-3 py-2 rounded-xl text-sm text-muted hover:bg-paper"
        >
          ← Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
