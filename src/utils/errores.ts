import { isAxiosError } from 'axios'

// Devuelve el mensaje que mando el backend (error o errores de validacion)
// y, si no hay, el mensaje por defecto
export function getMensajeError(error: unknown, porDefecto: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data

    if (typeof data?.error === 'string') return data.error

    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors.map((e: { msg: string }) => e.msg).join('\n')
    }
  }

  return porDefecto
}
