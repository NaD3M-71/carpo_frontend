import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createColumnHelper,
  rowPaginationFeature,
  tableFeatures,
  useTable,
  type PaginationState,
} from '@tanstack/react-table'
import { getArquerosPaginado } from '../api/arqueros'
import type { ArqueroListItem } from '../types/Arquero'

// La búsqueda y la paginación las resuelve el servidor (manualPagination),
// así que la tabla solo muestra la página que llega y maneja la navegación.
const features = tableFeatures({ rowPaginationFeature })
const helper = createColumnHelper<typeof features, ArqueroListItem>()

const columns = helper.columns([
  helper.display({
    id: 'arquero',
    header: 'Arquero',
    cell: ({ row }) => (
      <Link
        to={`/arqueros/${row.original.id}`}
        className="block px-4 py-3 hover:bg-white/20 transition"
      >
        {row.original.apellido}, {row.original.nombre}
      </Link>
    ),
  }),
])

const Arqueros = () => {
  const [arqueros, setArqueros] = useState<ArqueroListItem[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const page = pagination.pageIndex + 1
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Reinicia a la página 1 cada vez que cambia el texto de búsqueda
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [busqueda])

  useEffect(() => {
    const fetchArqueros = async () => {
      try {
        setLoading(true)
        const data = await getArquerosPaginado(page, busqueda)
        setArqueros(data.arqueros)
        setTotalPages(data.totalPages)
        setError(null)
      } catch (err) {
        console.error(err)
        setError('No se pudo cargar el listado de arqueros')
      } finally {
        setLoading(false)
      }
    }

    const timeout = setTimeout(fetchArqueros, 300)
    return () => clearTimeout(timeout)
  }, [page, busqueda])

  const table = useTable({
    features,
    columns,
    data: arqueros,
    manualPagination: true,
    pageCount: totalPages,
    state: { pagination },
    onPaginationChange: setPagination,
  })

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 text-white space-y-6">
      <h1 className="text-3xl font-bold text-center">🏹 Arqueros</h1>

      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por nombre o apellido..."
        className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {error && <p className="text-red-400 text-center">{error}</p>}

      {loading ? (
        <p className="text-center text-white/70">Cargando...</p>
      ) : arqueros.length === 0 ? (
        <p className="text-center text-white/70">No se encontraron arqueros.</p>
      ) : (
        <div className="rounded-xl bg-white/10">
          <table className="w-full">
            <thead className="sr-only">
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-white/10">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <td key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="rounded-lg bg-white/10 px-4 py-2 font-semibold hover:bg-white/20 disabled:opacity-40 disabled:hover:bg-white/10"
          >
            Anterior
          </button>
          <span className="text-white/80">
            Página {page} de {totalPages}
          </span>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="rounded-lg bg-white/10 px-4 py-2 font-semibold hover:bg-white/20 disabled:opacity-40 disabled:hover:bg-white/10"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  )
}

export default Arqueros
