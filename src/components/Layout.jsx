import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { activeClient } = useAuth()

  useEffect(() => {
    const accent = activeClient?.brand_json?.accent || '#1D9E75'
    const accentSoft = activeClient?.brand_json?.accent_soft || '#E1F5EE'
    document.documentElement.style.setProperty('--client-accent', accent)
    document.documentElement.style.setProperty('--client-accent-soft', accentSoft)
  }, [activeClient])

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-8 max-w-5xl">
        <Outlet />
      </main>
    </div>
  )
}
