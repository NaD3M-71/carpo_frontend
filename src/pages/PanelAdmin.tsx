import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface Acceso {
  titulo: string
  descripcion: string
  to?: string
  roles: string[]
}

// Panel provisorio: cada acceso se muestra solo a los roles que lo pueden usar.
const ACCESOS: Acceso[] = [
  {
    titulo: 'Ediciones',
    descripcion: 'Crear la edición del año, cerrarla o reabrirla, y ver el registro de cambios.',
    to: '/admin/ediciones',
    roles: ['ADMIN', 'SUPERADMIN'],
  },
  {
    titulo: 'Torneos',
    descripcion: 'Crear y editar torneos, inscribir arqueros y cargar resultados.',
    to: '/torneos',
    roles: ['ADMIN', 'SUPERADMIN'],
  },
  {
    titulo: 'Cuotas y morosidad',
    descripcion: 'Próximamente: cobro de cuotas y aviso a socios con más de 3 meses de deuda.',
    roles: ['ADMIN', 'SUPERADMIN', 'TESORERO'],
  },
]

const PanelAdmin = () => {
  const { user } = useAuth()
  const accesos = ACCESOS.filter(a => user && a.roles.includes(user.rol))

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold text-white">Panel de administración</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        {accesos.map(a =>
          a.to ? (
            <Link
              key={a.titulo}
              to={a.to}
              className="rounded-xl bg-white p-5 shadow transition-shadow hover:shadow-lg"
            >
              <h2 className="text-lg font-bold text-gray-800">{a.titulo}</h2>
              <p className="mt-1 text-sm text-gray-600">{a.descripcion}</p>
            </Link>
          ) : (
            <div key={a.titulo} className="rounded-xl bg-white/70 p-5 shadow">
              <h2 className="text-lg font-bold text-gray-700">{a.titulo}</h2>
              <p className="mt-1 text-sm text-gray-500">{a.descripcion}</p>
            </div>
          )
        )}
      </div>
    </div>
  )
}

export default PanelAdmin
