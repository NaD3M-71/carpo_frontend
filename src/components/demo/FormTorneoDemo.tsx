import { useState } from 'react'
import { useForm } from '@tanstack/react-form'

const MODALIDADES = ['3D', 'SALA', 'CAMPO', 'MULTI_TARGET', 'AIRE_LIBRE']
const ESTADOS = ['ABIERTO', 'CERRADO'] as const

interface TorneoFormValues {
  nombre: string
  modalidad: string
  anio: number
  lugar: string
  fechaInicio: string
  fechaFin: string
  fechaLimiteInscripcion: string
  descripcion: string
  esCopaCARPO: boolean
  estado: (typeof ESTADOS)[number]
}

const valoresIniciales: TorneoFormValues = {
  nombre: '',
  modalidad: '',
  anio: new Date().getFullYear(),
  lugar: '',
  fechaInicio: '',
  fechaFin: '',
  fechaLimiteInscripcion: '',
  descripcion: '',
  esCopaCARPO: false,
  estado: 'ABIERTO',
}

// Mismo criterio que FormTorneo: mediodia UTC para que la fecha no se corra de dia.
const toStoredDate = (fecha: string) => `${fecha}T12:00:00Z`

const requerido = (mensaje: string) => ({ value }: { value: string }) =>
  value.trim() ? undefined : mensaje

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500'
const inputErrorClass =
  'w-full rounded-lg border border-red-400 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500'

// Los errores pueden ser string o issues de un schema; en esta demo siempre son string.
const MensajeError = ({ errors, mostrar }: { errors: unknown[]; mostrar: boolean }) => {
  const mensaje = errors.find((e): e is string => typeof e === 'string')
  if (!mostrar || !mensaje) return null
  return <p className="mt-1 text-xs text-red-600">{mensaje}</p>
}

const FormTorneoDemo = () => {
  const [enviado, setEnviado] = useState<Record<string, unknown> | null>(null)

  const form = useForm({
    defaultValues: valoresIniciales,
    onSubmit: async ({ value }) => {
      // Simula la llamada a crearTorneo(); aca no se envia nada al backend.
      await new Promise((r) => setTimeout(r, 600))
      setEnviado({
        nombre: value.nombre,
        modalidad: value.modalidad,
        fechaInicio: toStoredDate(value.fechaInicio),
        lugar: value.lugar,
        anio: value.anio,
        ...(value.fechaFin && { fechaFin: toStoredDate(value.fechaFin) }),
        ...(value.fechaLimiteInscripcion && {
          fechaLimiteInscripcion: toStoredDate(value.fechaLimiteInscripcion),
        }),
        ...(value.descripcion && { descripcion: value.descripcion }),
        esCopaCARPO: value.esCopaCARPO,
        estado: value.estado,
      })
    },
  })

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl bg-white shadow-xl">
        <div className="border-b px-6 pb-4 pt-6">
          <h2 className="text-xl font-bold text-gray-800">Crear torneo</h2>
        </div>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          className="space-y-4 px-6 py-5"
        >
          <form.Field
            name="nombre"
            validators={{
              onBlur: requerido('El nombre es obligatorio'),
              onChange: ({ value }) =>
                value.length > 150 ? 'Maximo 150 caracteres' : undefined,
            }}
          >
            {(field) => (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Nombre *</label>
                <input
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={field.state.meta.errors.length ? inputErrorClass : inputClass}
                />
                <MensajeError errors={field.state.meta.errors} mostrar={field.state.meta.isTouched} />
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-2 gap-4">
            <form.Field name="modalidad" validators={{ onBlur: requerido('Elegi una modalidad') }}>
              {(field) => (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Modalidad *</label>
                  <select
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={field.state.meta.errors.length ? inputErrorClass : inputClass}
                  >
                    <option value="" disabled>Seleccionar</option>
                    {MODALIDADES.map((m) => (
                      <option key={m} value={m}>{m.replace('_', ' ')}</option>
                    ))}
                  </select>
                  <MensajeError errors={field.state.meta.errors} mostrar={field.state.meta.isTouched} />
                </div>
              )}
            </form.Field>

            <form.Field
              name="anio"
              validators={{
                onChange: ({ value }) =>
                  value < 2000 || value > 2100 ? 'Entre 2000 y 2100' : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Año *</label>
                  <input
                    type="number"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(Number(e.target.value))}
                    className={field.state.meta.errors.length ? inputErrorClass : inputClass}
                  />
                  <MensajeError errors={field.state.meta.errors} mostrar={field.state.meta.isTouched} />
                </div>
              )}
            </form.Field>
          </div>

          <form.Field name="lugar" validators={{ onBlur: requerido('El lugar es obligatorio') }}>
            {(field) => (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Lugar *</label>
                <input
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={field.state.meta.errors.length ? inputErrorClass : inputClass}
                />
                <MensajeError errors={field.state.meta.errors} mostrar={field.state.meta.isTouched} />
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-2 gap-4">
            <form.Field name="fechaInicio" validators={{ onBlur: requerido('La fecha de inicio es obligatoria') }}>
              {(field) => (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Fecha inicio *</label>
                  <input
                    type="date"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={field.state.meta.errors.length ? inputErrorClass : inputClass}
                  />
                  <MensajeError errors={field.state.meta.errors} mostrar={field.state.meta.isTouched} />
                </div>
              )}
            </form.Field>

            {/* Validacion cruzada: se vuelve a validar cuando cambia fechaInicio */}
            <form.Field
              name="fechaFin"
              validators={{
                onChangeListenTo: ['fechaInicio'],
                onChange: ({ value, fieldApi }) => {
                  const inicio = fieldApi.form.getFieldValue('fechaInicio')
                  return value && inicio && value < inicio
                    ? 'No puede ser anterior al inicio'
                    : undefined
                },
              }}
            >
              {(field) => (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Fecha fin</label>
                  <input
                    type="date"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={field.state.meta.errors.length ? inputErrorClass : inputClass}
                  />
                  <MensajeError errors={field.state.meta.errors} mostrar />
                </div>
              )}
            </form.Field>
          </div>

          <form.Field
            name="fechaLimiteInscripcion"
            validators={{
              onChangeListenTo: ['fechaInicio'],
              onChange: ({ value, fieldApi }) => {
                const inicio = fieldApi.form.getFieldValue('fechaInicio')
                return value && inicio && value > inicio
                  ? 'Debe ser antes del inicio del torneo'
                  : undefined
              },
            }}
          >
            {(field) => (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Fecha limite de inscripcion
                </label>
                <input
                  type="date"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={field.state.meta.errors.length ? inputErrorClass : inputClass}
                />
                <MensajeError errors={field.state.meta.errors} mostrar />
              </div>
            )}
          </form.Field>

          <form.Field name="descripcion">
            {(field) => (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Descripcion</label>
                <textarea
                  rows={3}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-2 gap-4">
            <form.Field name="estado">
              {(field) => (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Estado</label>
                  <select
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value as TorneoFormValues['estado'])}
                    className={inputClass}
                  >
                    {ESTADOS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}
            </form.Field>

            <form.Field name="esCopaCARPO">
              {(field) => (
                <div className="flex items-center gap-2 pt-6">
                  <input
                    id="demoCopaCARPO"
                    type="checkbox"
                    checked={field.state.value}
                    onChange={(e) => field.handleChange(e.target.checked)}
                    className="h-4 w-4 accent-red-600"
                  />
                  <label htmlFor="demoCopaCARPO" className="text-sm font-medium text-gray-700">
                    Copa CARPO
                  </label>
                </div>
              )}
            </form.Field>
          </div>

          <form.Subscribe selector={(s) => ({ canSubmit: s.canSubmit, isSubmitting: s.isSubmitting })}>
            {({ canSubmit, isSubmitting }) => (
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    form.reset()
                    setEnviado(null)
                  }}
                  className="flex-1 rounded-lg border border-gray-300 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Limpiar
                </button>
                <button
                  type="submit"
                  disabled={!canSubmit || isSubmitting}
                  className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Guardando...' : 'Crear torneo'}
                </button>
              </div>
            )}
          </form.Subscribe>
        </form>
      </div>

      <div className="space-y-4 text-white">
        <div className="rounded-2xl bg-white/10 p-5">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-white/70">
            Estado en vivo del formulario
          </h3>
          <form.Subscribe selector={(s) => s.values}>
            {(values) => (
              <pre className="overflow-x-auto text-xs text-white/90">
                {JSON.stringify(values, null, 2)}
              </pre>
            )}
          </form.Subscribe>
        </div>

        <div className="rounded-2xl bg-white/10 p-5">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-white/70">
            Payload que se enviaria al backend
          </h3>
          {enviado ? (
            <pre className="overflow-x-auto text-xs text-green-300">
              {JSON.stringify(enviado, null, 2)}
            </pre>
          ) : (
            <p className="text-sm text-white/60">Completa y envia el formulario para verlo.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default FormTorneoDemo
