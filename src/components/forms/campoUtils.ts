import type { AnyFieldApi } from '@tanstack/react-form'

// Devuelve el primer mensaje de error del campo, ya sea un string o un objeto con "message".
const primerMensaje = (field: AnyFieldApi): string | undefined => {
  for (const error of field.state.meta.errors) {
    if (typeof error === 'string') return error
    if (error && typeof error === 'object' && 'message' in error) {
      return String((error as { message: unknown }).message)
    }
  }
  return undefined
}

// El error se muestra recién cuando el usuario tocó el campo o intentó enviar el formulario.
export const mensajeVisible = (field: AnyFieldApi): string | undefined =>
  field.state.meta.isTouched || field.state.meta.isDirty ? primerMensaje(field) : undefined

export const claseInput = (field: AnyFieldApi, base: string): string =>
  mensajeVisible(field) ? `${base} border-red-400` : base
