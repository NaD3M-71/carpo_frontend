import type { Torneo } from './Torneo'

export type EstadoEdicion = 'EN_CURSO' | 'FINALIZADA'

export interface Edicion {
  id: number
  copaId: number
  anio: number
  nombre: string
  estado: EstadoEdicion
  valorInscripcion: string | null
  copa?: { id: number; nombre: string }
  torneos?: Torneo[]
}

export interface RegistroCambio {
  id: number
  usuarioId: number | null
  accion: string
  entidad: string
  entidadId: number
  valorAnterior: Record<string, unknown> | null
  valorNuevo: Record<string, unknown> | null
  createdAt: string
}

export const ETIQUETA_ESTADO: Record<EstadoEdicion, string> = {
  EN_CURSO: 'Abierta',
  FINALIZADA: 'Cerrada',
}
