import { useEffect, useMemo, useState } from 'react'
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { getResultados } from '../api/resultados'

type TipoArco =
  | 'COMPUESTO'
  | 'RECURVO'
  | 'LONGBOW'
  | 'TRADICIONAL'
  | 'RASO'

interface ResultadoAPI {
  arqueroId: number
  arquero: string
  TipoArco: TipoArco
  categoria: string
  sexo: string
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

const helper = createColumnHelper<typeof features, ResultadoAPI>()

const columns = helper.columns([
  helper.accessor('arquero', { header: 'Arquero', sortFn: 'text' }),
  helper.accessor('TipoArco', { header: 'Arco', sortFn: 'text' }),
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
  datos: ResultadoAPI[]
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

const CopaCarpoResultados = () => {
  const [resultados, setResultados] = useState<ResultadoAPI[]>([])
  const [filtroActivo, setFiltroActivo] = useState<TipoArco | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResultados = async () => {
      try {
        const data = await getResultados(2026)
        setResultados(data.tablaGeneral)
        console.log(data.tablaGeneral);
      } catch (error) {
        console.error('Error cargando resultados', error)
      } finally {
        setLoading(false)
      }
    }

    fetchResultados()
  }, [])

  const toggleFiltro = (tipo: TipoArco) => {
    setFiltroActivo(prev => (prev === tipo ? null : tipo))
  }

  // Las listas se memorizan para que cada tabla reciba datos estables.
  // El orden por puntos lo resuelve cada tabla (se puede cambiar con un clic en el encabezado).
  const resultadosFiltrados = useMemo(
    () => resultados.filter(r => (filtroActivo ? r.TipoArco === filtroActivo : true)),
    [resultados, filtroActivo]
  )

  const seniorMasculino = useMemo(
    () => resultadosFiltrados.filter(r => r.categoria === 'SENIOR' && r.sexo === 'MASCULINO'),
    [resultadosFiltrados]
  )

  const seniorFemenino = useMemo(
    () => resultadosFiltrados.filter(r => r.categoria === 'SENIOR' && r.sexo === 'FEMENINO'),
    [resultadosFiltrados]
  )

  const escuela = useMemo(
    () => resultadosFiltrados.filter(r => r.categoria === 'ESCUELA'),
    [resultadosFiltrados]
  )

  if (loading) {
    return <p className="text-white">Cargando resultados...</p>
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold mb-6 text-white">
        Copa CARPO – Resultados
      </h1>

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
      {!filtroActivo && (
        <TablaResultados
          titulo="Tabla General – Copa CARPO"
          datos={resultadosFiltrados}
        />
      )}

      {/* POR CATEGORÍA */}
      {filtroActivo && (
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
