import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  actualizarEdicion,
  cambiarEstadoEdicion,
  crearEdicion,
  getEdiciones,
  getRegistroEdiciones,
  mensajeDeError,
} from '../api/ediciones'
import { ETIQUETA_ESTADO, type Edicion, type EstadoEdicion, type RegistroCambio } from '../types/Edicion'

const INPUT = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500'

const ETIQUETA_ACCION: Record<string, string> = {
  EDICION_CREADA: 'Edición creada',
  EDICION_ACTUALIZADA: 'Configuración modificada',
  EDICION_CERRADA: 'Edición cerrada',
  EDICION_REABIERTA: 'Edición reabierta',
}

const COLOR_ESTADO: Record<EstadoEdicion, string> = {
  EN_CURSO: 'bg-green-100 text-green-800',
  FINALIZADA: 'bg-red-100 text-red-800',
}

const FormEdicion = ({
  edicion,
  onGuardado,
  onCancelar,
}: {
  edicion: Edicion
  onGuardado: () => void
  onCancelar: () => void
}) => {
  const [nombre, setNombre] = useState(edicion.nombre)
  const [valor, setValor] = useState(edicion.valorInscripcion ?? '')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!nombre.trim()) {
      setError('El nombre es obligatorio')
      return
    }
    setGuardando(true)
    try {
      await actualizarEdicion(edicion.id, {
        nombre: nombre.trim(),
        valorInscripcion: valor === '' ? null : Number(valor),
      })
      onGuardado()
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo guardar la edición'))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} noValidate className="mt-4 space-y-3 rounded-lg bg-gray-50 p-4">
      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor={`nombre-${edicion.id}`}>Nombre</label>
        <input id={`nombre-${edicion.id}`} className={INPUT} value={nombre} onChange={e => setNombre(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor={`valor-${edicion.id}`}>Valor de inscripción</label>
        <input id={`valor-${edicion.id}`} type="number" min="0" step="0.01" className={INPUT} value={valor} onChange={e => setValor(e.target.value)} />
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={onCancelar} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100">
          Cancelar
        </button>
        <button type="submit" disabled={guardando} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  )
}

const AdminEdiciones = () => {
  const { user } = useAuth()
  const esSuperadmin = user?.rol === 'SUPERADMIN'

  const [ediciones, setEdiciones] = useState<Edicion[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [editando, setEditando] = useState<number | null>(null)
  const [anioNuevo, setAnioNuevo] = useState('')
  const [registro, setRegistro] = useState<RegistroCambio[] | null>(null)

  const cargar = useCallback(async () => {
    try {
      const lista = await getEdiciones()
      setEdiciones(lista)
      setAnioNuevo(prev => prev || String((lista[0]?.anio ?? new Date().getFullYear() - 1) + 1))
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudieron cargar las ediciones'))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const avisar = (mensaje: string) => {
    setError('')
    setAviso(mensaje)
  }

  const fallo = (err: unknown, respaldo: string) => {
    setAviso('')
    setError(mensajeDeError(err, respaldo))
  }

  const crear = async (e: React.FormEvent) => {
    e.preventDefault()
    const anio = Number(anioNuevo)
    if (!Number.isInteger(anio) || anio < 2000 || anio > 2100) {
      fallo(null, 'Ingresá un año entre 2000 y 2100')
      return
    }
    try {
      const nueva = await crearEdicion({ anio })
      avisar(`Se creó la edición ${nueva.anio}, abierta, con la configuración de la anterior. Desde ahora los torneos nuevos van a esta edición.`)
      setAnioNuevo('')
      setEditando(nueva.id)
      await cargar()
    } catch (err) {
      fallo(err, 'No se pudo crear la edición')
    }
  }

  const cambiarEstado = async (edicion: Edicion, estado: EstadoEdicion) => {
    const mensaje =
      estado === 'FINALIZADA'
        ? `Vas a cerrar la edición ${edicion.anio}. Se bloquean los cambios en sus torneos, inscripciones y resultados, y solo un superadmin puede reabrirla. Hacelo cuando se haya jugado el último torneo. ¿Confirmás?`
        : `Vas a reabrir la edición ${edicion.anio}. Vuelve a permitir cambios en sus torneos, inscripciones y resultados. ¿Confirmás?`
    if (!window.confirm(mensaje)) return

    try {
      await cambiarEstadoEdicion(edicion.id, estado)
      avisar(`La edición ${edicion.anio} quedó ${ETIQUETA_ESTADO[estado].toLowerCase()}.`)
      await cargar()
    } catch (err) {
      fallo(err, 'No se pudo cambiar el estado')
    }
  }

  const verRegistro = async () => {
    if (registro) {
      setRegistro(null)
      return
    }
    try {
      setRegistro(await getRegistroEdiciones())
    } catch (err) {
      fallo(err, 'No se pudo cargar el registro de cambios')
    }
  }

  const anioDe = (id: number) => ediciones.find(e => e.id === id)?.anio ?? id

  if (cargando) return <p className="p-8 text-white">Cargando...</p>

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <h1 className="text-3xl font-bold text-white">Ediciones de la Copa CARPO</h1>

      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      {aviso && <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-800">{aviso}</p>}

      <form onSubmit={crear} noValidate className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow">
        <div>
          <label htmlFor="anio-nuevo" className="mb-1 block text-sm font-medium text-gray-700">Año de la nueva edición</label>
          <input id="anio-nuevo" type="number" className={INPUT} value={anioNuevo} onChange={e => setAnioNuevo(e.target.value)} />
        </div>
        <button type="submit" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
          Crear edición
        </button>
        <p className="w-full text-sm text-gray-500">
          Se crea abierta a partir de la edición anterior (nombre y valor de inscripción). No se copian torneos, inscriptos ni resultados. La edición anterior tiene que estar cerrada: solo hay una abierta a la vez.
        </p>
      </form>

      {ediciones.length === 0 && <p className="text-white">Todavía no hay ediciones.</p>}

      <div className="space-y-4">
        {ediciones.map(edicion => {
          const cerrada = edicion.estado === 'FINALIZADA'
          return (
            <section key={edicion.id} className="rounded-xl bg-white p-5 shadow">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">{edicion.nombre}</h2>
                  {edicion.valorInscripcion && (
                    <p className="text-sm text-gray-500">
                      Inscripción: ${Number(edicion.valorInscripcion).toLocaleString('es-AR')}
                    </p>
                  )}
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${COLOR_ESTADO[edicion.estado]}`}>
                  {ETIQUETA_ESTADO[edicion.estado]}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                {!cerrada && (
                  <button
                    type="button"
                    onClick={() => setEditando(editando === edicion.id ? null : edicion.id)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    {editando === edicion.id ? 'Cerrar edición de datos' : 'Editar configuración'}
                  </button>
                )}
                {!cerrada && (
                  <button
                    type="button"
                    onClick={() => cambiarEstado(edicion, 'FINALIZADA')}
                    className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                  >
                    Cerrar edición
                  </button>
                )}
                {cerrada && esSuperadmin && (
                  <button
                    type="button"
                    onClick={() => cambiarEstado(edicion, 'EN_CURSO')}
                    className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
                  >
                    Reabrir edición
                  </button>
                )}
              </div>

              {cerrada && (
                <p className="mt-3 text-sm text-gray-500">
                  La edición está cerrada: sus torneos, inscripciones y resultados no se pueden modificar.
                  {!esSuperadmin && ' Solo un superadmin puede reabrirla.'}
                </p>
              )}

              {editando === edicion.id && !cerrada && (
                <FormEdicion
                  edicion={edicion}
                  onCancelar={() => setEditando(null)}
                  onGuardado={async () => {
                    setEditando(null)
                    avisar('Configuración guardada.')
                    await cargar()
                  }}
                />
              )}
            </section>
          )
        })}
      </div>

      {esSuperadmin && (
        <section className="space-y-3">
          <button
            type="button"
            onClick={verRegistro}
            className="rounded-lg border border-white/40 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            {registro ? 'Ocultar registro de cambios' : 'Ver registro de cambios'}
          </button>

          {registro && (
            <div className="overflow-x-auto rounded-xl bg-white shadow">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-left">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Edición</th>
                    <th className="px-4 py-3">Acción</th>
                    <th className="px-4 py-3">Detalle</th>
                    <th className="px-4 py-3">Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  {registro.length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-3 text-gray-500">Todavía no hay cambios registrados.</td></tr>
                  )}
                  {registro.map(r => (
                    <tr key={r.id} className="border-t">
                      <td className="px-4 py-3 whitespace-nowrap">{new Date(r.createdAt).toLocaleString('es-AR')}</td>
                      <td className="px-4 py-3">{anioDe(r.entidadId)}</td>
                      <td className="px-4 py-3">{ETIQUETA_ACCION[r.accion] ?? r.accion}</td>
                      <td className="px-4 py-3">
                        {r.valorAnterior?.estado && r.valorNuevo?.estado
                          ? `${ETIQUETA_ESTADO[r.valorAnterior.estado as EstadoEdicion] ?? r.valorAnterior.estado} a ${ETIQUETA_ESTADO[r.valorNuevo.estado as EstadoEdicion] ?? r.valorNuevo.estado}`
                          : ''}
                      </td>
                      <td className="px-4 py-3">{r.usuarioId ?? 'Eliminado'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default AdminEdiciones
