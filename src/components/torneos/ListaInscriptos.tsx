import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import type { Participacion } from '../../types/Participaciones'
import { getNombreCompletoParticipante } from '../../utils/participantes'

interface Props {
  titulo: string
  inscriptos: Participacion[]
}

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { text: sortFn_text },
})

const helper = createColumnHelper<typeof features, Participacion>()

const columns = helper.columns([
  helper.display({
    id: 'posicion',
    header: '#',
    // Posición dentro de la lista que se está viendo (cambia si se reordena).
    cell: ({ table, row }) =>
      table.getRowModel().rows.findIndex((r) => r.id === row.id) + 1,
  }),
  helper.accessor((p) => getNombreCompletoParticipante(p), {
    id: 'arquero',
    header: 'Arquero',
    sortFn: 'text',
    cell: ({ cell, row }) => (
      <>
        {cell.getValue()}
        {row.original.esInvitado && (
          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-700">
            Invitado
          </span>
        )}
      </>
    ),
  }),
  helper.accessor('tipoArco', { header: 'Arco', sortFn: 'text' }),
  helper.accessor((p) => p.puntajeClasificacion ?? 0, { id: 'clasificacion', header: 'Clasif.' }),
  helper.accessor('esMejorClasificacion', {
    header: 'Mejor',
    enableSorting: false,
    cell: ({ cell }) => (cell.getValue() ? '✔' : '-'),
  }),
  helper.accessor((p) => p.medalla ?? '-', {
    id: 'medalla',
    header: 'Medalla',
    enableSorting: false,
  }),
  helper.accessor('puntosBase', { header: 'Base' }),
  helper.accessor('puntosExtra', { header: 'Extra' }),
  helper.accessor('puntosTotal', { header: 'Total' }),
])

const FLECHA = { asc: ' ▲', desc: ' ▼' } as const

const ListaInscriptos = ({ titulo, inscriptos }: Props) => {
  const table = useTable({ features, columns, data: inscriptos })

  return (
    <div className="overflow-x-auto">
      <h4 className="mb-2 text-sm font-semibold text-white">
        {titulo === 'UNISEX' ? '' : titulo}
      </h4>

      <table className="w-full border border-gray-200 bg-white text-sm">
        <thead className="bg-sky-50">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const orden = header.column.getIsSorted()
                const ordenable = header.column.getCanSort()
                return (
                  <th
                    key={header.id}
                    onClick={ordenable ? header.column.getToggleSortingHandler() : undefined}
                    className={`border px-2 py-1 ${
                      header.column.id === 'arquero' ? 'text-left' : ''
                    } ${header.column.id === 'puntosTotal' ? 'font-semibold' : ''} ${
                      ordenable ? 'cursor-pointer select-none hover:bg-sky-100' : ''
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
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="even:bg-sky-50/50 hover:bg-sky-100 transition"
            >
              {row.getAllCells().map((cell) => (
                <td
                  key={cell.id}
                  className={`border px-2 py-1 ${
                    cell.column.id === 'arquero' ? '' : 'text-center'
                  } ${cell.column.id === 'puntosTotal' ? 'font-semibold' : ''}`}
                >
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ListaInscriptos
