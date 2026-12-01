import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { createColumnHelper, tableFeatures, useTable } from '@tanstack/react-table'
import { getInscriptos } from '../../api/torneos'
import { guardarResultados } from '../../api/resultados'
import type { Participacion } from '../../types/Participaciones'
import { getNombreCompletoParticipante } from '../../utils/participantes'

type Medalla = 'ORO' | 'PLATA' | 'BRONCE'

type ResultadoForm = {
  puntajeClasificacion?: number
  posicionClasificacion?: number
  posicionFinal?: number
  esMejorClasificacion?: boolean
  medalla?: Medalla
  puntosExtra?: number
}

type Agrupados = Record<
  string, // tipoArco
  Record<
    string, // categoriaEspecifica.nombre
    Record<
      string, // sexo | 'UNISEX'
      Participacion[]
    >
  >
>

type CambiarResultado = (
  id: number,
  field: keyof ResultadoForm,
  value: ResultadoForm[keyof ResultadoForm]
) => void

// Los valores que se están cargando viven en el componente padre. Las columnas
// de la tabla son fijas, así que las celdas leen los valores desde este contexto.
const ResultadosContext = createContext<{
  resultados: Record<number, ResultadoForm>
  onChange: CambiarResultado
}>({ resultados: {}, onChange: () => {} })

const aNumero = (valor: string) => (valor === '' ? undefined : Number(valor))

const CeldaNumero = ({
  id,
  campo,
  titulo,
  ancho,
}: {
  id: number
  campo: 'puntajeClasificacion' | 'posicionClasificacion' | 'posicionFinal' | 'puntosExtra'
  titulo: string
  ancho: string
}) => {
  const { resultados, onChange } = useContext(ResultadosContext)
  return (
    <input
      type="number"
      title={titulo}
      className={`${ancho} border px-1`}
      value={resultados[id]?.[campo] ?? ''}
      onChange={e => onChange(id, campo, aNumero(e.target.value))}
    />
  )
}

const CeldaMejor = ({ id }: { id: number }) => {
  const { resultados, onChange } = useContext(ResultadosContext)
  return (
    <input
      type="checkbox"
      title="Es mejor clasificación"
      checked={resultados[id]?.esMejorClasificacion ?? false}
      onChange={e => onChange(id, 'esMejorClasificacion', e.target.checked)}
    />
  )
}

const CeldaMedalla = ({ id }: { id: number }) => {
  const { resultados, onChange } = useContext(ResultadosContext)
  return (
    <select
      title="Medalla"
      className="border"
      value={resultados[id]?.medalla ?? ''}
      onChange={e =>
        onChange(id, 'medalla', e.target.value === '' ? undefined : (e.target.value as Medalla))
      }
    >
      <option value="">-</option>
      <option value="ORO">ORO</option>
      <option value="PLATA">PLATA</option>
      <option value="BRONCE">BRONCE</option>
    </select>
  )
}

// Tabla de carga: no ordena ni filtra, porque reordenar filas mientras se
// escribe sería confuso. Solo usa TanStack Table para definir columnas y filas.
const features = tableFeatures({})
const helper = createColumnHelper<typeof features, Participacion>()

const columns = helper.columns([
  helper.display({
    id: 'arquero',
    header: 'Arquero',
    cell: ({ row }) => (
      <>
        {getNombreCompletoParticipante(row.original)}
        {row.original.esInvitado && (
          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-700">
            Invitado
          </span>
        )}
      </>
    ),
  }),
  helper.display({
    id: 'puntajeClasificacion',
    header: 'Clasif.',
    cell: ({ row }) => (
      <CeldaNumero id={row.original.id} campo="puntajeClasificacion" titulo="Puntaje de clasificación" ancho="w-20" />
    ),
  }),
  helper.display({
    id: 'posicionClasificacion',
    header: 'Pos. Clasif.',
    cell: ({ row }) => (
      <CeldaNumero id={row.original.id} campo="posicionClasificacion" titulo="Posición de clasificación" ancho="w-16" />
    ),
  }),
  helper.display({
    id: 'posicionFinal',
    header: 'Pos. Final',
    cell: ({ row }) => (
      <CeldaNumero id={row.original.id} campo="posicionFinal" titulo="Posición final" ancho="w-16" />
    ),
  }),
  helper.display({
    id: 'esMejorClasificacion',
    header: 'Mejor',
    cell: ({ row }) => <CeldaMejor id={row.original.id} />,
  }),
  helper.display({
    id: 'medalla',
    header: 'Medalla',
    cell: ({ row }) => <CeldaMedalla id={row.original.id} />,
  }),
  helper.display({
    id: 'puntosExtra',
    header: 'Pts. Extra',
    cell: ({ row }) => (
      <CeldaNumero id={row.original.id} campo="puntosExtra" titulo="Puntos extra" ancho="w-16" />
    ),
  }),
])

const TablaGrupo = ({ lista }: { lista: Participacion[] }) => {
  const table = useTable({ features, columns, data: lista })

  return (
    <div className="overflow-x-auto">
      <table className="w-full border text-sm bg-white">
        <thead className="bg-sky-50">
          {table.getHeaderGroups().map(group => (
            <tr key={group.id}>
              {group.headers.map(header => (
                <th
                  key={header.id}
                  className={`border px-2 py-1 ${header.column.id === 'arquero' ? 'text-left' : ''}`}
                >
                  {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map(row => (
            <tr key={row.id} className="even:bg-sky-50/50">
              {row.getAllCells().map(cell => (
                <td
                  key={cell.id}
                  className={`border px-2 py-1 ${
                    cell.column.id === 'esMejorClasificacion' ? 'text-center' : ''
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
  )
}

const ResultadosTorneo = () => {
  const { id } = useParams()
  const torneoId = Number(id)

  const [inscriptos, setInscriptos] = useState<Participacion[]>([])
  const [resultados, setResultados] = useState<Record<number, ResultadoForm>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const data = await getInscriptos(torneoId)
      setInscriptos(data)

      const inicial: Record<number, ResultadoForm> = {}
      data.forEach(p => {
        inicial[p.id] = {
          puntajeClasificacion: p.puntajeClasificacion ?? undefined,
          posicionClasificacion: p.posicionClasificacion ?? undefined,
          posicionFinal: p.posicionFinal ?? undefined,
          esMejorClasificacion: p.esMejorClasificacion ?? false,
          medalla: p.medalla ? (p.medalla as Medalla) : undefined,
          puntosExtra: p.puntosExtra ?? undefined,
        }
      })
      setResultados(inicial)
      setLoading(false)
    }

    fetchData()
  }, [torneoId])

  const handleChange = (
    participacionId: number,
    field: keyof ResultadoForm,
    value: ResultadoForm[keyof ResultadoForm]
  ) => {
    setResultados(prev => ({
      ...prev,
      [participacionId]: { ...prev[participacionId], [field]: value },
    }))
  }

  const handleGuardar = async () => {
    const payload = Object.entries(resultados).map(([id, data]) => ({
      id: Number(id),
      ...data,
    }))
    await guardarResultados(torneoId, payload)
    alert('Resultados guardados correctamente')
  }

  const agrupados = useMemo(
    () =>
      inscriptos.reduce<Agrupados>((acc, p) => {
        const cat = p.categoriaEspecifica.nombre
        const sexo = p.categoriaEspecifica.requiereSexo ? p.sexo : 'UNISEX'
        acc[p.tipoArco] ??= {}
        acc[p.tipoArco][cat] ??= {}
        acc[p.tipoArco][cat][sexo] ??= []
        acc[p.tipoArco][cat][sexo].push(p)
        return acc
      }, {}),
    [inscriptos]
  )

  if (loading) return <p className="text-white p-8">Cargando...</p>

  return (
    <ResultadosContext.Provider value={{ resultados, onChange: handleChange }}>
    <div className="mx-auto max-w-5xl px-6 py-10 space-y-10">
      <h2 className="text-2xl font-bold text-white">Carga de resultados</h2>

      {Object.entries(agrupados).map(([tipoArco, categorias]) => (
        <section key={tipoArco} className="space-y-6 rounded-xl border border-white/20 bg-white/5 p-6">
          <h3 className="text-xl font-bold text-white border-b border-white/20 pb-2">
            {tipoArco}
          </h3>

          {Object.entries(categorias).map(([cat, sexos]) => (
            <div key={cat} className="space-y-3">
              <h4 className="text-base font-semibold text-white/80">
                {cat.replaceAll('_', ' ')}
              </h4>

              {Object.entries(sexos).map(([sexo, lista]) => (
                <div key={sexo}>
                  {sexo !== 'UNISEX' && (
                    <p className="text-sm text-white/50 mb-1">{sexo}</p>
                  )}
                  <TablaGrupo lista={lista} />
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}

      <button
        type="button"
        onClick={handleGuardar}
        className="rounded-lg bg-sky-500 px-6 py-2.5 font-semibold text-white hover:bg-sky-400 transition-colors"
      >
        Guardar resultados
      </button>
    </div>
    </ResultadosContext.Provider>
  )
}

export default ResultadosTorneo
