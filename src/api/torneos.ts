import type { CategoriasResponse } from '../types/CategoriaEspecifica'
import type { Arquero, Participacion, ParticipacionesResponse } from '../types/Participaciones'
import type { Arqueros } from '../types/Arquero'
import type { Torneo, TorneosResponse } from '../types/Torneo'
import api from './axios'
import { getArquerosPaginado } from './arqueros'


export const getTorneos = async (): Promise<Torneo[]> => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/torneos`)

  if (!res.ok) {
    throw new Error('Error al obtener torneos')
  }

  const data: TorneosResponse = await res.json()
  return data.torneos
}

export const getTorneoById = async (id: number): Promise<Torneo> => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/torneos/${id}`)
  if (!res.ok) {
    throw new Error('Error al obtener torneo')
  }
  const data: TorneosResponse = await res.json()
  return data.torneo
}


export const getInscriptos = async (
  torneoId: number
): Promise<Participacion[]> => {
  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/participaciones/torneo/${torneoId}`
  )

  if (!res.ok) {
    throw new Error('Error al obtener participaciones del torneo')
  }

  const data: ParticipacionesResponse = await res.json()
  return data.participaciones
}


export interface InscripcionPayload {
  torneoId: number
  categoriaEspecificaId: number
  tipoArco: string
  sexo: string
  arqueroId?: number
  esInvitado?: boolean
  invitadoNombre?: string
  invitadoApellido?: string
}

export const inscribirseATorneo = async (
  payload: InscripcionPayload,
) => {
  const { data } = await api.post(
    `${import.meta.env.VITE_API_URL}/participaciones`,
    payload
  )

  return data
}

export const desinscribirseDelTorneo = async (
  participacionId: number
) => {
  const { data } = await api.delete(
    `${import.meta.env.VITE_API_URL}/participaciones/${participacionId}`
  )
  return data
}

export const getCategoriasPorModalidad = async (modalidad: string) => {
  const res  = await fetch(
    `${import.meta.env.VITE_API_URL}/torneos/categorias/${modalidad}`
  )
  const data : CategoriasResponse = await res.json()
  return data.categoriasEspecificas
}

// Trae TODOS los arqueros activos recorriendo las paginas del listado.
// El endpoint /arqueros esta paginado (25 por pagina), asi que hay que
// pedir la primera para saber totalPages y luego el resto en paralelo.
export const getArqueros = async (): Promise<Arquero[]> => {
  const primera = await getArquerosPaginado(1)

  const restantes = await Promise.all(
    Array.from({ length: primera.totalPages - 1 }, (_, i) =>
      getArquerosPaginado(i + 2)
    )
  )

  return [primera, ...restantes].flatMap(p => p.arqueros) as Arquero[]
}

export const getArqueroById = async (id: number): Promise<Arqueros> => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/arqueros/${id}`)
  if (!res.ok) {
    throw new Error('Error al obtener arquero')
  }
  const data: Arqueros = await res.json()
  return data.arquero
}

export interface TorneoPayload {
  nombre: string
  modalidad: string
  fechaInicio: string
  fechaFin?: string
  fechaLimiteInscripcion?: string
  lugar: string
  anio: number
  descripcion?: string
  esCopaCARPO?: boolean
  edicionId?: number | null
  estado?: string
}

export const crearTorneo = async (payload: TorneoPayload) => {
  const { data } = await api.post(
    `${import.meta.env.VITE_API_URL}/torneos/create`,
    payload
  )
  return data
}

export const actualizarTorneo = async (id: number, payload: Partial<TorneoPayload>) => {
  const { data } = await api.put(
    `${import.meta.env.VITE_API_URL}/torneos/${id}`,
    payload
  )
  return data
}

export const eliminarTorneo = async (id: number) => {
  const { data } = await api.delete(
    `${import.meta.env.VITE_API_URL}/torneos/${id}`
  )
  return data
}