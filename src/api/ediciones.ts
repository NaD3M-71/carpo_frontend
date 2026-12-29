import axios from 'axios'
import api from './axios'
import type { Edicion, EstadoEdicion, RegistroCambio } from '../types/Edicion'

export interface EdicionPayload {
  nombre?: string
  valorInscripcion?: number | null
}

// Mensaje que devuelve el servidor (por ejemplo "La edición 2026 está cerrada...")
// o el texto de respaldo si no hay uno.
export const mensajeDeError = (error: unknown, respaldo: string): string => {
  if (axios.isAxiosError(error)) {
    const mensaje = error.response?.data?.error ?? error.response?.data?.message
    if (typeof mensaje === 'string') return mensaje
  }
  return respaldo
}

export const getEdiciones = async (): Promise<Edicion[]> => {
  const { data } = await api.get('/ediciones')
  return data.ediciones
}

export const getEdicionVigente = async (): Promise<Edicion> => {
  const { data } = await api.get('/ediciones/vigente')
  return data.edicion
}

// Edición de un año con todos sus torneos (abiertos y cerrados).
export const getEdicionPorAnio = async (anio: number): Promise<Edicion> => {
  const { data } = await api.get(`/ediciones/anio/${anio}`)
  return data.edicion
}

// Año de la edición vigente, calculado una sola vez y compartido (null si todavía
// no hay ediciones).
let anioVigente: Promise<number | null> | null = null
export const getAnioVigente = (): Promise<number | null> => {
  anioVigente ??= getEdicionVigente()
    .then(edicion => edicion.anio)
    .catch(() => null)
  return anioVigente
}

export const crearEdicion = async (datos: EdicionPayload & { anio: number }): Promise<Edicion> => {
  const { data } = await api.post('/ediciones', datos)
  return data.edicion
}

export const actualizarEdicion = async (id: number, datos: EdicionPayload): Promise<Edicion> => {
  const { data } = await api.put(`/ediciones/${id}`, datos)
  return data.edicion
}

export const cambiarEstadoEdicion = async (id: number, estado: EstadoEdicion): Promise<Edicion> => {
  const { data } = await api.patch(`/ediciones/${id}/estado`, { estado })
  return data.edicion
}

export const getRegistroEdiciones = async (): Promise<RegistroCambio[]> => {
  const { data } = await api.get('/ediciones/registro')
  return data.registros
}
