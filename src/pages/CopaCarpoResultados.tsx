import { useEffect, useState } from 'react'
import { getResultados, getTablaCategoria } from '../api/resultados'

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

const TablaResultados = ({
  titulo,
  datos
}: {
  titulo: string
  datos: FilaTabla[]
}) => {
  if (datos.length === 0) return null

  return (
    <div className="mb-10">
      <h2 className="mb-3 text-xl font-bold text-white">
        {titulo}
      </h2>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Arquero</th>
              <th className="px-4 py-3 text-left">Arco</th>
              <th className="px-4 py-3 text-right">Puntos</th>
              <th className="px-4 py-3 text-right">Torneos</th>
            </tr>
          </thead>
          <tbody>
            {datos.map(r => (
              <tr key={r.arqueroId} className="border-t">
                <td className="px-4 py-3">{r.arquero}</td>
                <td className="px-4 py-3">{r.arco}</td>
                <td className="px-4 py-3 text-right font-semibold">
                  {r.puntosTotal}
                </td>
                <td className="px-4 py-3 text-right">
                  {r.torneosParticipados}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const ANIO = 2026

const CopaCarpoResultados = () => {
  const [resultados, setResultados] = useState<ResultadoGeneralAPI[]>([])
  const [tablaCategoria, setTablaCategoria] = useState<TablaCategoriaAPI | null>(null)
  const [filtroActivo, setFiltroActivo] = useState<TipoArco | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResultados = async () => {
      try {
        const data = await getResultados(ANIO)
        setResultados(data.tablaGeneral)
      } catch (error) {
        console.error('Error cargando resultados', error)
      } finally {
        setLoading(false)
      }
    }

    fetchResultados()
  }, [])

  // Con un arco seleccionado se pide la tabla por categoria al backend,
  // que acumula segun el arco y la categoria con la que se tiro cada torneo
  useEffect(() => {
    if (!filtroActivo) {
      setTablaCategoria(null)
      return
    }

    let cancelado = false

    const fetchCategoria = async () => {
      try {
        const data = await getTablaCategoria(ANIO, filtroActivo)
        if (!cancelado) setTablaCategoria(data)
      } catch (error) {
        console.error('Error cargando tabla por categoria', error)
      }
    }

    fetchCategoria()

    return () => {
      cancelado = true
    }
  }, [filtroActivo])

  const toggleFiltro = (tipo: TipoArco) => {
    setFiltroActivo(prev => (prev === tipo ? null : tipo))
  }

  const filasGeneral: FilaTabla[] = [...resultados]
    .sort((a, b) => b.puntosTotal - a.puntosTotal)
    .map(r => ({
      arqueroId: r.arqueroId,
      arquero: r.arquero,
      arco: r.arcos.join(', '),
      puntosTotal: r.puntosTotal,
      torneosParticipados: r.torneosParticipados
    }))

  const aFilas = (lista: ResultadoCategoriaAPI[]): FilaTabla[] =>
    lista.map(r => ({
      arqueroId: r.arqueroId,
      arquero: r.arquero,
      arco: filtroActivo ?? '',
      puntosTotal: r.puntosTotal,
      torneosParticipados: r.torneosParticipados
    }))

  const senior = tablaCategoria?.senior.ranking ?? []
  const seniorMasculino = aFilas(senior.filter(r => r.sexo === 'MASCULINO'))
  const seniorFemenino = aFilas(senior.filter(r => r.sexo === 'FEMENINO'))
  const escuela = aFilas(tablaCategoria?.escuela.ranking ?? [])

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
          datos={filasGeneral}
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
