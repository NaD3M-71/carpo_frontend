import type { AnyFieldApi } from '@tanstack/react-form'
import { mensajeVisible } from './campoUtils'

export const ErrorCampo = ({ field }: { field: AnyFieldApi }) => {
  const mensaje = mensajeVisible(field)
  if (!mensaje) return null
  return <p className="mt-1 text-xs text-red-600">{mensaje}</p>
}
