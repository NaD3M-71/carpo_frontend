import { useEffect, useMemo, useState } from 'react'
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { useNavigate, useParams } from 'react-router-dom'
import { getResultados, getTablaCategoria } from '../api/resultados'
import { getAnioVigente, getEdiciones } from '../api/ediciones'
import { ETIQUETA_ESTADO, type Edicion } from '../types/Edicion'

type TipoArco =
  | 'COMPUESTO'
  | 'RECURVO'
  | 'LONGBOW'
  | 'TRADICIONAL'
  | 'RASO'

// Fila de la tabla general: un arquero con el total de todo el anio
interface ResultadoGeneralAPI {
  arqueroId: number
  arquero: string
  sexo: string
  puntosTotal: number
  torneosParticipados: number
  arcos: TipoArco[]
}

// Fila de una tabla por categoria: puntos acumulados en lo que se tiro en cada torneo
interface ResultadoCategoriaAPI {
  arqueroId: number
  arquero: string
  sexo: string
  puntosTotal: number
  torneosParticipados: number
}

interface RankingCategoriaAPI {
  ranking: ResultadoCategoriaAPI[]
}

interface TablaCategoriaAPI {
  senior: RankingCategoriaAPI
  escuela: RankingCategoriaAPI
}

interface FilaTabla {
  arqueroId: number
  arquero: string
  arco: string
  puntosTotal: number
  torneosParticipados: number
}

const CATEGORIAS: { key: TipoArco; label: string }[] = [
  { key: 'COMPUESTO', label: 'Compuesto' },
  { key: 'RECURVO', label: 'Recurvo' },
  { key: 'LONGBOW', label: 'Longbow' },
  { key: 'TRADICIONAL', label: 'Tradicional' },
  { key: 'RASO', label: 'Raso' }
]

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { text: sortFn_text },
})

const helper = createColumnHelper<typeof features, FilaTabla>()

const columns = helper.columns([
  helper.accessor('arquero', { header: 'Arquero', sortFn: 'text' }),
  helper.accessor('arco', { header: 'Arco', sortFn: 'text' }),
  helper.accessor('puntosTotal', { header: 'Puntos' }),
  helper.accessor('torneosParticipados', { header: 'Torneos' }),
])

const FLECHA = { asc: ' \u25B2', desc: ' \u25BC' } as const

// Columnas numéricas alineadas a la derecha, como estaban antes.
const esNumerica = (id: string) => id === 'puntosTotal' || id === 'torneosParticipados'

const TablaResultados = ({
  titulo,
  datos
}: {
  titulo: string
  datos: FilaTabla[]
}) => {
  const table = useTable({
    features,
    columns,
    data: datos,
    // Por defecto se ordena por puntos de mayor a menor, igual que antes.
    initialState: { sorting: [{ id: 'puntosTotal', desc: true }] }
  })

  if (datos.length === 0) return null

  return (
    <div className="mb-10">
      <h2 className="mb-3 text-xl font-bold text-white">
        {titulo}
      </h2>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            {table.getHeaderGroups().map(group => (
              <tr key={group.id}>
                {group.headers.map(header => {
                  const orden = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      className={`cursor-pointer select-none px-4 py-3 hover:bg-gray-200 ${
                        esNumerica(header.column.id) ? 'text-right' : 'text-left'
                      }`}
                    >
                      {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                      {orden ? FLECHA[orden] : ''}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr key={row.id} className="border-t">
                {row.getAllCells().map(cell => (
                  <td
                    key={cell.id}
                    className={`px-4 py-3 ${esNumerica(cell.column.id) ? 'text-right' : ''} ${
                      cell.column.id === 'puntosTotal' ? 'font-semibold' : ''
                    }`}
                  >
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Convierte una lista de una tabla por categoria en filas de la tabla; el arco es el que se filtro.
const aFilas = (lista: ResultadoCategoriaAPI[], arco: string): FilaTabla[] =>
  lista.map(r => ({
    arqueroId: r.arqueroId,
    arquero: r.arquero,
    arco,
    puntosTotal: r.puntosTotal,
    torneosParticipados: r.torneosParticipados
  }))

const CopaCarpoResultados = () => {
  const [resultados, setResultados] = useState<ResultadoGeneralAPI[]>([])
  // La tabla por categoria se guarda con el año y el arco con los que se pidió,
  // para no mostrar datos de otra selección mientras llega la nueva.
  const [tablaCategoria, setTablaCategoria] = useState<{
    anio: number
    arco: TipoArco
    data: TablaCategoriaAPI
  } | null>(null)
  const [filtroActivo, setFiltroActivo] = useState<TipoArco | null>(null)
  const [loading, setLoading] = useState(true)
  const [ediciones, setEdiciones] = useState<Edicion[]>([])
  // undefined: todavía se está resolviendo; null: no hay ediciones
  const [anioVigente, setAnioVigente] = useState<number | null | undefined>(undefined)

  // La URL (/copa-carpo/2026) define la edición; sin año se usa la vigente.
  const { anio: anioUrl } = useParams()
  const navigate = useNavigate()
  const anio = anioUrl ? Number(anioUrl) : anioVigente
  // Sin edición (null) no hay nada que cargar, así que no se espera respuesta.
  const cargando = anio === undefined || (anio !== null && loading)

  useEffect(() => {
    getEdiciones().then(setEdiciones).catch(error => console.error('Error cargando ediciones', error))
    getAnioVigente().then(setAnioVigente)
  }, [])

  // Sin año en la URL se pasa a la URL estable de la edición vigente.
  useEffect(() => {
    if (!anioUrl && anioVigente) navigate(`/copa-carpo/${anioVigente}`, { replace: true })
  }, [anioUrl, anioVigente, navigate])

  useEffect(() => {
    if (anio === undefined || anio === null || !Number.isInteger(anio)) return

    let vigente = true
    getResultados(anio)
      .then(data => {
        if (vigente) setResultados(data.tablaGeneral ?? [])
      })
      .catch(error => {
        console.error('Error cargando resultados', error)
        if (vigente) setResultados([])
      })
      .finally(() => {
        if (vigente) setLoading(false)
      })
    return () => {
      vigente = false
    }
  }, [anio])

  const toggleFiltro = (tipo: TipoArco) => {
    setFiltroActivo(prev => (prev === tipo ? null : tipo))
  }

  // Con un arco seleccionado se pide la tabla por categoria al backend,
  // que acumula segun el arco y la categoria con la que se tiro cada torneo.
  useEffect(() => {
    if (!filtroActivo || anio === undefined || anio === null || !Number.isInteger(anio)) return

    let vigente = true
    getTablaCategoria(anio, filtroActivo)
      .then((data: TablaCategoriaAPI) => {
        if (vigente) setTablaCategoria({ anio, arco: filtroActivo, data })
      })
      .catch(error => {
        console.error('Error cargando tabla por categoria', error)
        if (vigente) {
          setTablaCategoria({
            anio,
            arco: filtroActivo,
            data: { senior: { ranking: [] }, escuela: { ranking: [] } }
          })
        }
      })
    return () => {
      vigente = false
    }
  }, [anio, filtroActivo])

  // Las listas se memorizan para que cada tabla reciba datos estables.
  // El orden por puntos lo resuelve cada tabla (se puede cambiar con un clic en el encabezado).
  const filasGeneral = useMemo<FilaTabla[]>(
    () =>
      resultados.map(r => ({
        arqueroId: r.arqueroId,
        arquero: r.arquero,
        arco: r.arcos.join(', '),
        puntosTotal: r.puntosTotal,
        torneosParticipados: r.torneosParticipados
      })),
    [resultados]
  )

  const tablaActual =
    filtroActivo && tablaCategoria && tablaCategoria.anio === anio && tablaCategoria.arco === filtroActivo
      ? tablaCategoria.data
      : null
  const cargandoCategoria = filtroActivo !== null && tablaActual === null

  const seniorMasculino = useMemo(
    () =>
      aFilas(
        (tablaActual?.senior.ranking ?? []).filter(r => r.sexo === 'MASCULINO'),
        filtroActivo ?? ''
      ),
    [tablaActual, filtroActivo]
  )

  const seniorFemenino = useMemo(
    () =>
      aFilas(
        (tablaActual?.senior.ranking ?? []).filter(r => r.sexo === 'FEMENINO'),
        filtroActivo ?? ''
      ),
    [tablaActual, filtroActivo]
  )

  const escuela = useMemo(
    () => aFilas(tablaActual?.escuela.ranking ?? [], filtroActivo ?? ''),
    [tablaActual, filtroActivo]
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold mb-6 text-white">
        Copa CARPO – Resultados {anio ?? ''}
      </h1>

      {(ediciones.length > 0 || anio) && (
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <label htmlFor="edicion" className="text-sm font-semibold text-white">
            Edición
          </label>
          <select
            id="edicion"
            value={anio ?? ''}
            onChange={e => navigate(`/copa-carpo/${e.target.value}`)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800"
          >
            {anio && !ediciones.some(ed => ed.anio === anio) && <option value={anio}>{anio}</option>}
            {ediciones.map(ed => (
              <option key={ed.id} value={ed.anio}>
                {ed.nombre} ({ETIQUETA_ESTADO[ed.estado]})
              </option>
            ))}
          </select>
        </div>
      )}

      {cargando && <p className="text-white">Cargando resultados...</p>}

      {!cargando && anio === null && (
        <p className="text-white">Todavía no hay ediciones de la Copa CARPO.</p>
      )}

      {!cargando && anio !== null && resultados.length === 0 && (
        <p className="text-white">Esta edición todavía no tiene resultados.</p>
      )}

      {/* Botones */}
      <div className="flex flex-wrap gap-3 mb-10">
        {CATEGORIAS.map(cat => (
          <button
            key={cat.key}
            onClick={() => toggleFiltro(cat.key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition
              ${
                filtroActivo === cat.key
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-gray-800 hover:bg-gray-200'
              }
            `}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* GENERAL */}
      {!cargando && !filtroActivo && (
        <TablaResultados
          titulo="Tabla General – Copa CARPO"
          datos={filasGeneral}
        />
      )}

      {/* POR CATEGORÍA */}
      {!cargando && filtroActivo && cargandoCategoria && (
        <p className="text-white">Cargando resultados...</p>
      )}

      {!cargando && filtroActivo && !cargandoCategoria && (
        <>
          <TablaResultados
            titulo="Senior Masculino"
            datos={seniorMasculino}
          />

          <TablaResultados
            titulo="Senior Femenino"
            datos={seniorFemenino}
          />

          <TablaResultados
            titulo="Escuela (Unisex)"
            datos={escuela}
          />
        </>
      )}
    </div>
  )
}

export default CopaCarpoResultados
