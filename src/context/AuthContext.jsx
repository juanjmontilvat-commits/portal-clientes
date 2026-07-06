import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)

// Todo lo que un rol puede hacer, por módulo. Usado para mostrar/ocultar
// navegación y acciones en la UI — la seguridad real vive en las políticas
// RLS de Supabase (ver supabase/schema.sql), esto es solo la capa visual.
export const PERMISSIONS = {
  ceo_cliente:      { calendar: 'edit_suggestions', activities: 'approve', billing: 'view', ads: 'view', leads: 'view', banners: 'view' },
  ceo_agencia:       { calendar: 'edit', activities: 'edit', billing: 'edit', ads: 'edit', leads: 'validate', banners: 'edit' },
  'diseño':          { calendar: 'edit', activities: 'view', billing: 'none', ads: 'none', leads: 'none', banners: 'view' },
  cuentas:           { calendar: 'view', activities: 'view', billing: 'edit', ads: 'view', leads: 'none', banners: 'view' },
  gestor_ads:        { calendar: 'none', activities: 'none', billing: 'none', ads: 'edit', leads: 'none', banners: 'view' },
  gestor_ventas:     { calendar: 'view', activities: 'none', billing: 'none', ads: 'load_checkpoint', leads: 'none', banners: 'view' },
  gestor_ecommerce:  { calendar: 'none', activities: 'none', billing: 'none', ads: 'none', leads: 'load', banners: 'view' },
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [memberships, setMemberships] = useState([]) // [{client_id, role, clients: {...}}]
  const [activeClientId, setActiveClientId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session) loadMemberships(data.session.user.id)
      else setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (s) loadMemberships(s.user.id)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  async function loadMemberships(userId) {
    const { data } = await supabase
      .from('client_members')
      .select('client_id, role, clients(id, name, slug, brand_json)')
      .eq('user_id', userId)
    setMemberships(data || [])
    if (data && data.length > 0) setActiveClientId(data[0].client_id)
    setLoading(false)
  }

  // Todos los roles que el usuario tiene dentro del cliente activo
  const rolesForActiveClient = memberships
    .filter(m => m.client_id === activeClientId)
    .map(m => m.role)

  const activeClient = memberships.find(m => m.client_id === activeClientId)?.clients

  // Combina permisos si el usuario tiene varios roles en el mismo cliente
  // (ej. diseño + cuentas + gestor_ads en una sola cuenta)
  function can(moduleKey) {
    const levels = { none: 0, view: 1, load_checkpoint: 2, load: 2, edit_suggestions: 2, approve: 3, validate: 3, edit: 4 }
    let best = 'none'
    rolesForActiveClient.forEach(role => {
      const level = PERMISSIONS[role]?.[moduleKey] || 'none'
      if (levels[level] > levels[best]) best = level
    })
    return best
  }

  return (
    <AuthContext.Provider value={{
      session, memberships, activeClientId, setActiveClientId,
      activeClient, rolesForActiveClient, can, loading,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
