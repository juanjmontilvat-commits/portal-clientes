import { useAuth } from '../context/AuthContext'
import BannerSlot from '../components/BannerSlot'

export default function Dashboard() {
  const { activeClient } = useAuth()
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted">Bienvenida</p>
        <h1 className="font-display text-2xl">{activeClient?.name}</h1>
      </div>
      <BannerSlot slot="dashboard_top" />
      <p className="text-sm text-muted">
        Usa el menú de la izquierda para ver el calendario, actividades pendientes de aprobación,
        facturación, ADS y leads.
      </p>
    </div>
  )
}
