import { useState } from 'react'
import ArquerosTableDemo from '../components/demo/ArquerosTableDemo'
import FormTorneoDemo from '../components/demo/FormTorneoDemo'

type Vista = 'tabla' | 'formulario'

const DemoTanstack = () => {
  const [vista, setVista] = useState<Vista>('tabla')

  const tabClass = (activa: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-semibold transition ${
      activa ? 'bg-white text-gray-900' : 'bg-white/10 text-white hover:bg-white/20'
    }`

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 text-white">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">Prueba de TanStack</h1>
        <p className="text-sm text-white/70">
          TanStack Table y TanStack Form con los estilos de Tailwind del proyecto. Datos de ejemplo, sin conexion al backend.
        </p>
      </div>

      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => setVista('tabla')} className={tabClass(vista === 'tabla')}>
          Tabla de arqueros
        </button>
        <button type="button" onClick={() => setVista('formulario')} className={tabClass(vista === 'formulario')}>
          Formulario de torneo
        </button>
      </div>

      {vista === 'tabla' ? <ArquerosTableDemo /> : <FormTorneoDemo />}
    </div>
  )
}

export default DemoTanstack
