import { useAuth } from '../context/AuthContext'
import BannerSlot from '../components/BannerSlot'

export default function Dashboard() {
  const { activeClient } = useAuth()
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-accent font-medium">Bienvenida</p>
        <h1 className="font-display text-3xl mt-1">{activeClient?.name}</h1>
      </div>
      <BannerSlot slot="dashboard_top" />
      <div className="bg-surface shadow-card rounded-card p-5">
        <p className="text-sm text-secondary">
          Usa el menú de la izquierda para ver el calendario, actividades pendientes de
          aprobación, facturación, ADS y leads.
        </p>
      </div>
    </div>
  )
}
