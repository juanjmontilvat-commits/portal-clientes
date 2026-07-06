import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

export default function Layout() {
  const { activeClient, loading, memberships } = useAuth()

  useEffect(() => {
    const accent = activeClient?.brand_json?.accent || '#C1553D'
    const accentSoft = activeClient?.brand_json?.accent_soft || '#FBE7DF'
    document.documentElement.style.setProperty('--client-accent', accent)
    document.documentElement.style.setProperty('--client-accent-soft', accentSoft)
  }, [activeClient])

  if (!loading && memberships.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper px-4">
        <div className="bg-surface shadow-card rounded-card p-8 max-w-sm text-center space-y-3">
          <p className="font-display text-xl">Sin acceso asignado</p>
          <p className="text-sm text-secondary">
            Tu usuario existe pero no está vinculado a ningún cliente todavía. Revisa la tabla
            <code className="mx-1 px-1.5 py-0.5 bg-paper rounded">client_members</code>
            en Supabase.
          </p>
          <button onClick={() => supabase.auth.signOut()} className="text-sm text-accent">
            Cerrar sesión
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-8 max-w-5xl">
        <Outlet />
      </main>
    </div>
  )
}
