export type EstacaColor = 'ROJA' | 'AZUL' | 'AMARILLA' | 'NARANJA'

export interface EstacaInfo {
  color: EstacaColor
  label: string
  hex: string
}

export interface CategoriaEstaca {
  nombre: string
  categoriaGeneral: string
}

const ORDEN_ESTACAS: EstacaColor[] = ['ROJA', 'AZUL', 'AMARILLA', 'NARANJA']

// 3D: la division sale de categoriaGeneral (ESCUELA / SENIOR)
const MAPA_3D: Record<string, Record<string, EstacaColor>> = {
  RECURVO:     { SENIOR: 'ROJA' },
  COMPUESTO:   { SENIOR: 'ROJA', ESCUELA: 'AZUL' },
  RASO:        { SENIOR: 'AZUL', ESCUELA: 'AMARILLA' },
  TRADICIONAL: { SENIOR: 'AZUL', ESCUELA: 'AMARILLA' },
  LONGBOW:     { SENIOR: 'AZUL', ESCUELA: 'AMARILLA' },
}

// CAMPO: la division sale del nombre de la categoria (ESCUELA_INICIAL / ESCUELA_AVANZADA / SENIOR)
const MAPA_CAMPO: Record<string, Record<string, EstacaColor>> = {
  RECURVO:     { ESCUELA_INICIAL: 'AMARILLA', ESCUELA_AVANZADA: 'AZUL', SENIOR: 'ROJA' },
  COMPUESTO:   { ESCUELA_INICIAL: 'AMARILLA', ESCUELA_AVANZADA: 'AZUL', SENIOR: 'ROJA' },
  RASO:        { ESCUELA_INICIAL: 'NARANJA',  ESCUELA_AVANZADA: 'AMARILLA', SENIOR: 'AZUL' },
  TRADICIONAL: { ESCUELA_INICIAL: 'NARANJA',  ESCUELA_AVANZADA: 'AMARILLA', SENIOR: 'AZUL' },
  // Longbow solo tiene escuela y senior
  LONGBOW:     { ESCUELA_INICIAL: 'NARANJA',  ESCUELA_AVANZADA: 'NARANJA',  SENIOR: 'AMARILLA' },
}

const INFO: Record<EstacaColor, Omit<EstacaInfo, 'color'>> = {
  ROJA:     { label: 'Estaca Roja',     hex: '#dc2626' },
  AZUL:     { label: 'Estaca Azul',     hex: '#2563eb' },
  AMARILLA: { label: 'Estaca Amarilla', hex: '#eab308' },
  NARANJA:  { label: 'Estaca Naranja',  hex: '#f97316' },
}

export function getEstacaColor(
  modalidad: string,
  tipoArco: string,
  categoria: CategoriaEstaca
): EstacaColor {
  if (modalidad === 'CAMPO') {
    return MAPA_CAMPO[tipoArco]?.[categoria.nombre] ?? 'AMARILLA'
  }
  return MAPA_3D[tipoArco]?.[categoria.categoriaGeneral] ?? 'AMARILLA'
}

export function getEstacaInfo(color: EstacaColor): EstacaInfo {
  return { color, ...INFO[color] }
}

export function ordenarEstacas(colores: EstacaColor[]): EstacaColor[] {
  return [...new Set(colores)].sort(
    (a, b) => ORDEN_ESTACAS.indexOf(a) - ORDEN_ESTACAS.indexOf(b)
  )
}

export const MODALIDADES_POR_ESTACA = new Set(['3D', 'CAMPO'])
