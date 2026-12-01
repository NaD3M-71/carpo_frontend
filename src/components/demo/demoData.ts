// Datos de ejemplo SOLO para la demo de TanStack. No tocan la API ni la base.
export interface ArqueroDemo {
  id: number
  nombre: string
  apellido: string
  tipoArco: string
  categoriaGeneral: string
  sexo: string
  puntaje: number | null
  mesesDeuda: number
}

export const ARQUEROS_DEMO: ArqueroDemo[] = [
  { id: 1, nombre: 'Martina', apellido: 'Quiroga', tipoArco: 'RECURVO', categoriaGeneral: 'ADULTOS', sexo: 'F', puntaje: 612, mesesDeuda: 0 },
  { id: 2, nombre: 'Tomas', apellido: 'Ferreyra', tipoArco: 'COMPUESTO', categoriaGeneral: 'ADULTOS', sexo: 'M', puntaje: 688, mesesDeuda: 0 },
  { id: 3, nombre: 'Lucia', apellido: 'Beltran', tipoArco: 'RASO', categoriaGeneral: 'JUVENILES', sexo: 'F', puntaje: 540, mesesDeuda: 1 },
  { id: 4, nombre: 'Facundo', apellido: 'Sosa', tipoArco: 'TRADICIONAL', categoriaGeneral: 'ADULTOS', sexo: 'M', puntaje: 498, mesesDeuda: 4 },
  { id: 5, nombre: 'Julieta', apellido: 'Montenegro', tipoArco: 'RECURVO', categoriaGeneral: 'MASTER', sexo: 'F', puntaje: 575, mesesDeuda: 0 },
  { id: 6, nombre: 'Ramiro', apellido: 'Paredes', tipoArco: 'LONGBOW', categoriaGeneral: 'ADULTOS', sexo: 'M', puntaje: 471, mesesDeuda: 2 },
  { id: 7, nombre: 'Camila', apellido: 'Ibarra', tipoArco: 'COMPUESTO', categoriaGeneral: 'JUVENILES', sexo: 'F', puntaje: 655, mesesDeuda: 0 },
  { id: 8, nombre: 'Nicolas', apellido: 'Arce', tipoArco: 'RASO', categoriaGeneral: 'ADULTOS', sexo: 'M', puntaje: null, mesesDeuda: 6 },
  { id: 9, nombre: 'Valentina', apellido: 'Roldan', tipoArco: 'RECURVO', categoriaGeneral: 'ADULTOS', sexo: 'F', puntaje: 601, mesesDeuda: 0 },
  { id: 10, nombre: 'Matias', apellido: 'Cardozo', tipoArco: 'TRADICIONAL', categoriaGeneral: 'MASTER', sexo: 'M', puntaje: 512, mesesDeuda: 3 },
  { id: 11, nombre: 'Agustina', apellido: 'Vera', tipoArco: 'RASO', categoriaGeneral: 'JUVENILES', sexo: 'F', puntaje: 523, mesesDeuda: 0 },
  { id: 12, nombre: 'Bruno', apellido: 'Salinas', tipoArco: 'COMPUESTO', categoriaGeneral: 'MASTER', sexo: 'M', puntaje: 671, mesesDeuda: 5 },
  { id: 13, nombre: 'Daniela', apellido: 'Herrera', tipoArco: 'LONGBOW', categoriaGeneral: 'ADULTOS', sexo: 'F', puntaje: 489, mesesDeuda: 1 },
  { id: 14, nombre: 'Pablo', apellido: 'Luna', tipoArco: 'RECURVO', categoriaGeneral: 'ADULTOS', sexo: 'M', puntaje: 590, mesesDeuda: 0 },
]
