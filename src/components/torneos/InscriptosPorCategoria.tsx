import type { Participacion } from '../../types/Participaciones'
import ListaInscriptos from './ListaInscriptos'

interface Props {
  inscriptos: Participacion[]
}

type Sexos = Record<string, Participacion[]> // MASCULINO | FEMENINO | UNISEX

interface Division {
  categoriaId: number // se usa para ordenar segun el orden de carga de las categorias
  nombre: string // nombre especifico (SENIOR, ESCUELA_INICIAL, ESCUELA_80, etc.)
  sexos: Sexos
}

type Agrupados = Record<
  string, // tipoArco
  Record<
    string, // nombre de la categoria especifica
    Division
  >
>

const formatearNombre = (nombre: string) => nombre.replace(/_/g, ' ')

const InscriptosPorCategoria = ({ inscriptos }: Props) => {
  if (inscriptos.length === 0) {
    return (
      <p className="text-white/70">
        Todavía no hay arqueros inscriptos.
      </p>
    )
  }

  const agrupados = inscriptos.reduce<Agrupados>((acc, inscripto) => {
    const tipoArco = inscripto.tipoArco
    const categoria = inscripto.categoriaEspecifica
    const nombre = categoria.nombre

    // Solo SENIOR se separa por sexo
    const sexo =
      categoria.categoriaGeneral === 'SENIOR'
        ? inscripto.arquero.sexo
        : 'UNISEX'

    acc[tipoArco] ??= {}
    acc[tipoArco][nombre] ??= { categoriaId: categoria.id, nombre, sexos: {} }
    acc[tipoArco][nombre].sexos[sexo] ??= []

    acc[tipoArco][nombre].sexos[sexo].push(inscripto)

    return acc
  }, {})

  return (
    <div className="space-y-12">
      <h3 className="text-white text-xl">TOTAL INSCRIPTOS : {inscriptos.length}</h3>
      {Object.entries(agrupados).map(([tipoArco, divisiones]) => (
        <section key={tipoArco} className="space-y-6 border-4 border-white p-4 rounded-lg">
          <h2 className="text-2xl font-bold text-white">
            {tipoArco}
          </h2>

          {Object.values(divisiones)
            .sort((a, b) => a.categoriaId - b.categoriaId)
            .map(division => (
              <div key={division.nombre} className="space-y-4">
                <h3 className="text-lg font-semibold text-white">
                  {formatearNombre(division.nombre)}
                </h3>

                {Object.entries(division.sexos).map(([sexo, lista]) => (
                  <ListaInscriptos
                    key={sexo}
                    titulo={sexo}
                    inscriptos={lista}
                  />
                ))}
              </div>
            ))}
        </section>
      ))}
    </div>
  )
}

export default InscriptosPorCategoria
