// El teléfono llega en muchos formatos: "2804 12-3456", "(0280) 4-123456",
// "+54 9 280 412 3456" o con espacios invisibles que agrega el autocompletado.
// El backend lo guarda como texto (hasta 50 caracteres), así que se envía
// normalizado: sin espacios ni símbolos y conservando solo un "+" inicial.
// Nunca hay que pasarlo por Number(): perdería el "+" y los ceros del inicio,
// y con cualquier espacio devuelve NaN.
export const normalizarTelefono = (valor: string): string => {
  const limpio = valor.replace(/[\s\u00A0\u200B-\u200D\uFEFF]/g, '')
  const prefijo = limpio.startsWith('+') ? '+' : ''
  return prefijo + limpio.replace(/\D/g, '')
}

export const validarTelefono = (valor: string): string | undefined => {
  const digitos = normalizarTelefono(valor).replace('+', '')
  if (!digitos) return 'El teléfono es obligatorio'
  if (digitos.length < 8 || digitos.length > 15) {
    return 'Ingresá un teléfono válido (entre 8 y 15 dígitos)'
  }
  return undefined
}

// El DNI también puede venir con puntos o espacios ("12.345.678").
export const normalizarDni = (valor: string): string => valor.replace(/\D/g, '')

export const validarDni = (valor: string): string | undefined => {
  const digitos = normalizarDni(valor)
  if (!digitos) return 'El DNI es obligatorio'
  if (digitos.length < 7 || digitos.length > 8) return 'El DNI debe tener 7 u 8 dígitos'
  return undefined
}
