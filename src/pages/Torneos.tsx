import { useCallback, useEffect, useState } from 'react'
import { getTorneos } from '../api/torneos'
import { getEdicionPorAnio, getEdiciones } from '../api/ediciones'
import type { Torneo } from '../types/Torneo'
import { ETIQUETA_ESTADO, type Edicion } from '../types/Edicion'
import TorneosSection from '../components/torneos/TorneosSection'
import FormTorneo from '../components/torneos/FormTorneo'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const TorneosIndex = () => {
  const { user } = useAuth()
  const esAdmin = user?.rol === 'ADMIN' || user?.rol === 'SUPERADMIN'

  const [ediciones, setEdiciones] = useState<Edicion[]>([])
  // Edición que se está viendo: la abierta por defecto, o una anterior.
  const [anioSeleccionado, setAnioSeleccionado] = useState<number | null>(null)
  const [verAnteriores, setVerAnteriores] = useState(false)
  const [torneos, setTorneos] = useState<Torneo[]>([])
  const [loading, setLoading] = useState(true)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [torneoEditando, setTorneoEditando] = useState<Torneo | undefined>(undefined)

  const edicionAbierta = ediciones.find(e => e.estado === 'EN_CURSO') ?? ediciones[0]
  const edicionActual = ediciones.find(e => e.anio === anioSeleccionado)
  const anteriores = ediciones.filter(e => e.id !== edicionAbierta?.id)

  const cargarTorneos = useCallback(async (anio: number | null) => {
    try {
      if (anio === null) {
        // Todavía no hay ediciones: se muestran todos los torneos, como antes.
        setTorneos(await getTorneos())
      } else {
        const edicion = await getEdicionPorAnio(anio)
        setTorneos(edicion.torneos ?? [])
      }
    } catch (error) {
      console.error('Error cargando torneos', error)
      setTorneos([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const iniciar = async () => {
      let lista: Edicion[] = []
      try {
        lista = await getEdiciones()
      } catch (error) {
        console.error('Error cargando ediciones', error)
      }
      setEdiciones(lista)
      const inicial = lista.find(e => e.estado === 'EN_CURSO') ?? lista[0]
      setAnioSeleccionado(inicial?.anio ?? null)
      await cargarTorneos(inicial?.anio ?? null)
    }
    iniciar()
  }, [cargarTorneos])

  const elegirEdicion = async (anio: number) => {
    setAnioSeleccionado(anio)
    setLoading(true)
    await cargarTorneos(anio)
  }

  const abrirCrear = () => {
    setTorneoEditando(undefined)
    setModalAbierto(true)
  }

  const abrirEditar = (torneo: Torneo) => {
    setTorneoEditando(torneo)
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    setModalAbierto(false)
    setTorneoEditando(undefined)
  }

  const abiertos = torneos.filter(t => t.estado === 'ABIERTO')
  const cerrados = torneos.filter(t => t.estado === 'CERRADO')
  const viendoAnterior = !!edicionActual && edicionActual.id !== edicionAbierta?.id

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-16">
      <div className="space-y-4">
        {edicionActual && (
          <h1 className="text-3xl font-bold text-white">
            {edicionActual.nombre}{' '}
            <span className="text-lg font-normal text-gray-300">({ETIQUETA_ESTADO[edicionActual.estado]})</span>
          </h1>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={edicionActual ? `/copa-carpo/${edicionActual.anio}` : '/copa-carpo'}
            className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg"
          >
            Ver Resultados Copa CARPO
          </Link>

          {anteriores.length > 0 && !viendoAnterior && (
            <button
              type="button"
              onClick={() => setVerAnteriores(v => !v)}
              className="inline-block border border-white/40 text-white font-bold py-2 px-4 rounded-lg hover:bg-white/10"
            >
              Ver ediciones pasadas
            </button>
          )}

          {viendoAnterior && edicionAbierta && (
            <button
              type="button"
              onClick={() => {
                setVerAnteriores(false)
                elegirEdicion(edicionAbierta.anio)
              }}
              className="inline-block border border-white/40 text-white font-bold py-2 px-4 rounded-lg hover:bg-white/10"
            >
              Volver a la edición actual
            </button>
          )}

          {esAdmin && (
            <button
              type="button"
              onClick={abrirCrear}
              className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg"
            >
              + Crear torneo
            </button>
          )}
        </div>

        {verAnteriores && !viendoAnterior && (
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="edicion-pasada" className="text-sm font-semibold text-white">
              Edición
            </label>
            <select
              id="edicion-pasada"
              defaultValue=""
              onChange={e => {
                setVerAnteriores(false)
                elegirEdicion(Number(e.target.value))
              }}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800"
            >
              <option value="" disabled>Elegir edición</option>
              {anteriores.map(ed => (
                <option key={ed.id} value={ed.anio}>
                  {ed.nombre}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <p className="text-center text-white">Cargando torneos...</p>
      ) : (
        <>
          <TorneosSection
            titulo="Torneos Abiertos"
            torneos={abiertos}
            estado="ABIERTO"
            onEdit={esAdmin ? abrirEditar : undefined}
          />

          <TorneosSection
            titulo="Torneos Cerrados"
            torneos={cerrados}
            estado="CERRADO"
            onEdit={esAdmin ? abrirEditar : undefined}
          />
        </>
      )}

      {modalAbierto && (
        <FormTorneo
          torneo={torneoEditando}
          onClose={cerrarModal}
          onSuccess={() => cargarTorneos(anioSeleccionado)}
        />
      )}
    </div>
  )
}

export default TorneosIndex
