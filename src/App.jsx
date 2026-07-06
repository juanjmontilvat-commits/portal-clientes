import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import CalendarPage from './pages/Calendar/CalendarPage'
import ActividadesPage from './pages/Actividades/ActividadesPage'
import AdsPage from './pages/Ads/AdsPage'
import LeadsPage from './pages/Leads/LeadsPage'
import FacturacionPage from './pages/Facturacion/FacturacionPage'
import BannersAdmin from './pages/Banners/BannersAdmin'

function Gate({ children }) {
  const { session, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted">Cargando…</div>
  if (!session) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Gate><Layout /></Gate>}>
            <Route index element={<Dashboard />} />
            <Route path="calendario" element={<CalendarPage />} />
            <Route path="actividades" element={<ActividadesPage />} />
            <Route path="facturacion" element={<FacturacionPage />} />
            <Route path="ads" element={<AdsPage />} />
            <Route path="leads" element={<LeadsPage />} />
            <Route path="banners" element={<BannersAdmin />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
