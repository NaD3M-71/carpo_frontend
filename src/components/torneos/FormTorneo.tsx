import { useEffect, useState } from 'react'
import { useForm, useStore } from '@tanstack/react-form'
import { crearTorneo, actualizarTorneo, type TorneoPayload } from '../../api/torneos'
import type { Torneo, EstadoTorneo } from '../../types/Torneo'
import { getEdiciones, mensajeDeError } from '../../api/ediciones'
import { ETIQUETA_ESTADO, type Edicion } from '../../types/Edicion'
import { ErrorCampo } from '../forms/CampoForm'
import { claseInput } from '../forms/campoUtils'

interface Props {
  torneo?: Torneo
  onClose: () => void
  onSuccess: () => void
}

const MODALIDADES = ['3D', 'SALA', 'CAMPO', 'MULTI_TARGET', 'AIRE_LIBRE']
const ESTADOS: EstadoTorneo[] = ['ABIERTO', 'CERRADO']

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
  edicionId: string
  estado: EstadoTorneo
}

const toInputDate = (isoString?: string | null) => {
  if (!isoString) return ''
  return isoString.slice(0, 10)
}

// Se guarda al mediodia UTC (09:00 en Argentina) para que la fecha no se corra
// de dia al mostrarla en hora local. A medianoche UTC se veria el dia anterior.
const toStoredDate = (fecha: string) => `${fecha}T12:00:00Z`

const requerido = (mensaje: string) => ({ value }: { value: string }) =>
  value.trim() ? undefined : mensaje

const INPUT = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500'

const FormTorneo = ({ torneo, onClose, onSuccess }: Props) => {
  const esEdicion = !!torneo
  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: {
      nombre: torneo?.nombre ?? '',
      modalidad: torneo?.modalidad ?? '',
      anio: torneo?.anio ?? new Date().getFullYear(),
      lugar: torneo?.lugar ?? '',
      fechaInicio: toInputDate(torneo?.fechaInicio),
      fechaFin: toInputDate(torneo?.fechaFin),
      fechaLimiteInscripcion: toInputDate(torneo?.fechaLimiteInscripcion),
      descripcion: torneo?.descripcion ?? '',
      esCopaCARPO: torneo?.esCopaCARPO ?? true,
      edicionId: torneo?.edicionId ? String(torneo.edicionId) : '',
      estado: torneo?.estado ?? 'ABIERTO',
    } as TorneoFormValues,
    onSubmit: async ({ value }) => {
      setError('')

      if (ediciones.length > 0 && !value.edicionId) {
        setError('Elegí la edición a la que pertenece el torneo.')
        return
      }

      const payload: TorneoPayload = {
        nombre: value.nombre.trim(),
        modalidad: value.modalidad,
        fechaInicio: toStoredDate(value.fechaInicio),
        lugar: value.lugar.trim(),
        anio: value.anio,
        ...(value.fechaFin && { fechaFin: toStoredDate(value.fechaFin) }),
        ...(value.fechaLimiteInscripcion && {
          fechaLimiteInscripcion: toStoredDate(value.fechaLimiteInscripcion),
        }),
        ...(value.descripcion && { descripcion: value.descripcion }),
        esCopaCARPO: value.esCopaCARPO,
        edicionId: value.edicionId ? Number(value.edicionId) : null,
        estado: value.estado,
      }

      try {
        if (esEdicion) {
          await actualizarTorneo(torneo.id, payload)
        } else {
          await crearTorneo(payload)
        }
        onSuccess()
        onClose()
      } catch (err) {
        console.error(err)
        setError(mensajeDeError(err, 'No se pudo guardar el torneo. Revisá los datos e intentá de nuevo.'))
      }
    },
  })

  const [ediciones, setEdiciones] = useState<Edicion[]>([])
  const edicionSeleccionada = useStore(form.store, (s) => s.values.edicionId)

  // Al crear un torneo, la edición por defecto es la que está abierta.
  useEffect(() => {
    getEdiciones()
      .then((lista) => {
        setEdiciones(lista)
        if (!esEdicion) {
          const abierta = lista.find((ed) => ed.estado === 'EN_CURSO')
          if (abierta) {
            form.setFieldValue('edicionId', String(abierta.id))
            form.setFieldValue('anio', abierta.anio)
          }
        }
      })
      .catch((err) => console.error('Error cargando ediciones', err))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">
            {esEdicion ? 'Editar torneo' : 'Crear torneo'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          className="px-6 py-5 space-y-4"
        >
          {error && (
            <p className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-2 text-sm">
              {error}
            </p>
          )}

          <form.Field
            name="nombre"
            validators={{
              onBlur: requerido('El nombre es obligatorio'),
              onChange: ({ value }) => (value.length > 150 ? 'Máximo 150 caracteres' : undefined),
            }}
          >
            {(field) => (
              <div>
                <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                <input
                  id="nombre"
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={claseInput(field, INPUT)}
                />
                <ErrorCampo field={field} />
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-2 gap-4">
            <form.Field name="modalidad" validators={{ onBlur: requerido('Elegí una modalidad') }}>
              {(field) => (
                <div>
                  <label htmlFor="modalidad" className="block text-sm font-medium text-gray-700 mb-1">Modalidad *</label>
                  <select
                    id="modalidad"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={claseInput(field, INPUT)}
                  >
                    <option value="" disabled>Seleccionar</option>
                    {MODALIDADES.map((m) => (
                      <option key={m} value={m}>{m.replace('_', ' ')}</option>
                    ))}
                  </select>
                  <ErrorCampo field={field} />
                </div>
              )}
            </form.Field>

            <form.Field
              name="anio"
              validators={{
                onChange: ({ value }) =>
                  !Number.isInteger(value) || value < 2000 || value > 2100
                    ? 'Ingresá un año entre 2000 y 2100'
                    : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label htmlFor="anio" className="block text-sm font-medium text-gray-700 mb-1">Año *</label>
                  <input
                    id="anio"
                    type="number"
                    disabled={!!edicionSeleccionada}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(Number(e.target.value))}
                    className={claseInput(field, INPUT)}
                  />
                  <ErrorCampo field={field} />
                </div>
              )}
            </form.Field>
          </div>

          <form.Field
            name="lugar"
            validators={{
              onBlur: requerido('El lugar es obligatorio'),
              onChange: ({ value }) => (value.length > 100 ? 'Máximo 100 caracteres' : undefined),
            }}
          >
            {(field) => (
              <div>
                <label htmlFor="lugar" className="block text-sm font-medium text-gray-700 mb-1">Lugar *</label>
                <input
                  id="lugar"
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={claseInput(field, INPUT)}
                />
                <ErrorCampo field={field} />
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-2 gap-4">
            <form.Field
              name="fechaInicio"
              validators={{ onBlur: requerido('La fecha de inicio es obligatoria') }}
            >
              {(field) => (
                <div>
                  <label htmlFor="fechaInicio" className="block text-sm font-medium text-gray-700 mb-1">Fecha inicio *</label>
                  <input
                    id="fechaInicio"
                    type="date"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={claseInput(field, INPUT)}
                  />
                  <ErrorCampo field={field} />
                </div>
              )}
            </form.Field>

            {/* Se vuelve a validar cuando cambia la fecha de inicio */}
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
                  <label htmlFor="fechaFin" className="block text-sm font-medium text-gray-700 mb-1">Fecha fin</label>
                  <input
                    id="fechaFin"
                    type="date"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={claseInput(field, INPUT)}
                  />
                  <ErrorCampo field={field} />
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
                  ? 'No puede ser posterior al inicio del torneo'
                  : undefined
              },
            }}
          >
            {(field) => (
              <div>
                <label htmlFor="fechaLimite" className="block text-sm font-medium text-gray-700 mb-1">Fecha límite de inscripción</label>
                <input
                  id="fechaLimite"
                  type="date"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={claseInput(field, INPUT)}
                />
                <ErrorCampo field={field} />
              </div>
            )}
          </form.Field>

          <form.Field name="descripcion">
            {(field) => (
              <div>
                <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  id="descripcion"
                  rows={3}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={INPUT}
                />
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-2 gap-4">
            <form.Field name="estado">
              {(field) => (
                <div>
                  <label htmlFor="estado" className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                  <select
                    id="estado"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value as EstadoTorneo)}
                    className={INPUT}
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
                    type="checkbox"
                    id="esCopaCARPO"
                    checked={field.state.value}
                    onChange={(e) => field.handleChange(e.target.checked)}
                    className="h-4 w-4 accent-red-600"
                  />
                  <label htmlFor="esCopaCARPO" className="text-sm font-medium text-gray-700">
                    Suma puntos para la Copa CARPO
                  </label>
                </div>
              )}
            </form.Field>
          </div>

          <form.Field name="edicionId">
              {(field) => (
                <div>
                  <label htmlFor="edicionId" className="block text-sm font-medium text-gray-700 mb-1">Edición *</label>
                  <select
                    id="edicionId"
                    value={field.state.value}
                    onChange={(e) => {
                      field.handleChange(e.target.value)
                      const edicion = ediciones.find((ed) => String(ed.id) === e.target.value)
                      if (edicion) form.setFieldValue('anio', edicion.anio)
                    }}
                    className={INPUT}
                  >
                    <option value="" disabled>Seleccionar edición</option>
                    {ediciones
                      .filter((ed) => ed.estado === 'EN_CURSO' || String(ed.id) === field.state.value)
                      .map((ed) => (
                        <option key={ed.id} value={ed.id}>
                          {ed.nombre} ({ETIQUETA_ESTADO[ed.estado]})
                        </option>
                      ))}
                  </select>
                  <p className="mt-1 text-xs text-gray-500">El año del torneo lo define la edición.</p>
                  {ediciones.length === 0 && (
                    <p className="mt-1 text-sm text-red-600">
                      Todavía no hay ediciones. Creala primero en la pantalla de Ediciones.
                    </p>
                  )}
                </div>
              )}
          </form.Field>

          <form.Subscribe selector={(s) => s.isSubmitting}>
            {(isSubmitting) => (
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-lg border border-gray-300 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear torneo'}
                </button>
              </div>
            )}
          </form.Subscribe>
        </form>
      </div>
    </div>
  )
}

export default FormTorneo
