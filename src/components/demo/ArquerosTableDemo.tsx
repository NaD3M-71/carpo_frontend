import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { TIPOS_ARCO } from '../../constants/tiposArco'
import { ARQUEROS_DEMO, type ArqueroDemo } from './demoData'

// Todo lo que sea estable (features, columnas, datos) va fuera del componente
// para que la tabla no recalcule los modelos en cada render.
const features = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  filterFns: { includesString: filterFn_includesString, equalsString: filterFn_equalsString },
})

const helper = createColumnHelper<typeof features, ArqueroDemo>()

const columns = helper.columns([
  helper.accessor((a) => `${a.apellido}, ${a.nombre}`, {
    id: 'arquero',
    header: 'Arquero',
    sortFn: 'text',
    cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
  }),
  helper.accessor('tipoArco', {
    header: 'Arco',
    filterFn: 'equalsString',
  }),
  helper.accessor('categoriaGeneral', { header: 'Categoria' }),
  helper.accessor('sexo', { header: 'Sexo' }),
  helper.accessor('puntaje', {
    header: 'Puntaje',
    sortUndefined: 'last',
    cell: (info) => info.getValue() ?? '-',
  }),
  helper.accessor('mesesDeuda', {
    header: 'Cuota',
    cell: (info) => {
      const meses = info.getValue()
      if (meses === 0) {
        return <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">Al dia</span>
      }
      if (meses > 3) {
        return <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Moroso ({meses} meses)</span>
      }
      return <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">Debe {meses} {meses === 1 ? 'mes' : 'meses'}</span>
    },
  }),
])

const FLECHA = { asc: ' ▲', desc: ' ▼' } as const

const ArquerosTableDemo = () => {
  const table = useTable({
    features,
    columns,
    data: ARQUEROS_DEMO,
    globalFilterFn: 'includesString',
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  })

  const { globalFilter, pagination } = table.state
  const filtroArco = (table.getColumn('tipoArco')?.getFilterValue() as string | undefined) ?? ''
  const totalFiltrados = table.getFilteredRowModel().rows.length

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={(globalFilter as string | undefined) ?? ''}
          onChange={(e) => table.setGlobalFilter(e.target.value)}
          placeholder="Buscar en toda la tabla..."
          className="flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={filtroArco}
          onChange={(e) => table.getColumn('tipoArco')?.setFilterValue(e.target.value || undefined)}
          className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="" className="text-gray-900">Todos los arcos</option>
          {TIPOS_ARCO.map((t) => (
            <option key={t} value={t} className="text-gray-900">{t}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-sm">
          <thead className="bg-sky-50 text-left text-gray-700">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const orden = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      className="cursor-pointer select-none whitespace-nowrap px-3 py-2 font-semibold hover:bg-sky-100"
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
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-t border-gray-100 text-gray-700 transition even:bg-sky-50/50 hover:bg-sky-100">
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-2">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}

            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-gray-500">
                  No se encontraron arqueros con ese filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-white">
        <span className="text-white/70">
          {totalFiltrados} {totalFiltrados === 1 ? 'arquero' : 'arqueros'}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="rounded-lg border border-white/30 px-3 py-1 hover:bg-white/10 disabled:opacity-40"
          >
            Anterior
          </button>
          <span>
            Pagina {pagination.pageIndex + 1} de {Math.max(table.getPageCount(), 1)}
          </span>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="rounded-lg border border-white/30 px-3 py-1 hover:bg-white/10 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  )
}

export default ArquerosTableDemo
