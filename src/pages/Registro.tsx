import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from '@tanstack/react-form'
import TrixEditor from '../components/TrixEditor'
import { ErrorCampo } from '../components/forms/CampoForm'
import { claseInput } from '../components/forms/campoUtils'
import {
  normalizarDni,
  normalizarTelefono,
  validarDni,
  validarTelefono,
} from '../utils/telefono'

const REGISTRO_HABILITADO =
  import.meta.env.VITE_REGISTRO_HABILITADO === 'true'

const LATERALIDAD = ['DIESTRO', 'ZURDO']
const SEXOS = ['MASCULINO', 'FEMENINO']
const CATEGORIAS = ['ESCUELA', 'SENIOR']
const TIPOS_ARCO = ['RASO', 'TRADICIONAL', 'COMPUESTO', 'RECURVO', 'LONGBOW']

interface RegistroValues {
  nombre: string
  apellido: string
  dni: string
  email: string
  password: string
  telefono: string
  direccion: string
  fechaNacimiento: string
  tipoArco: string
  lateralidad: string
  categoriaGeneral: string
  sexo: string
  edadCategoria: string
  bio: string
}

const valoresIniciales: RegistroValues = {
  nombre: '',
  apellido: '',
  dni: '',
  email: '',
  password: '',
  telefono: '',
  direccion: '',
  fechaNacimiento: '',
  tipoArco: '',
  lateralidad: '',
  categoriaGeneral: '',
  sexo: '',
  edadCategoria: 'SENIOR',
  bio: '',
}

// Campos de texto que el navegador puede completar solo.
const CAMPOS_AUTOCOMPLETABLES = [
  'nombre',
  'apellido',
  'dni',
  'email',
  'password',
  'telefono',
  'direccion',
  'fechaNacimiento',
] as const

const INPUT = 'w-full border px-3 py-2 rounded'
const LABEL = 'font-bold'

const requerido = (mensaje: string) => ({ value }: { value: string }) =>
  value.trim() ? undefined : mensaje

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Saca un mensaje legible de la respuesta de error del backend (express-validator u otro).
const mensajeDeRespuesta = async (res: Response): Promise<string | null> => {
  try {
    const data = await res.json()
    const primero = data?.errors?.[0]
    return primero?.msg ?? primero?.message ?? data?.error ?? data?.message ?? null
  } catch {
    return null
  }
}

const Registro = () => {
  const navigate = useNavigate()
  const [errorServidor, setErrorServidor] = useState('')

  const form = useForm({
    defaultValues: valoresIniciales,
    onSubmit: async ({ value }) => {
      setErrorServidor('')

      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/arqueros/register`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...value,
              nombre: value.nombre.trim(),
              apellido: value.apellido.trim(),
              email: value.email.trim(),
              direccion: value.direccion.trim(),
              dni: Number(normalizarDni(value.dni)),
              // El teléfono es texto en el backend: se envía normalizado, sin Number().
              telefono: normalizarTelefono(value.telefono),
              fotoUrl: 'foto-dni',
            }),
          }
        )

        if (!res.ok) {
          const mensaje = await mensajeDeRespuesta(res)
          throw new Error(mensaje ?? 'Error en el registro')
        }

        alert('Registro exitoso')
        navigate('/login')
      } catch (error) {
        console.error(error)
        setErrorServidor(
          error instanceof Error && error.message !== 'Failed to fetch'
            ? error.message
            : 'No se pudo completar el registro'
        )
      }
    },
  })

  if (!REGISTRO_HABILITADO) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center text-white">
        <h1 className="text-2xl font-bold mb-2">Registro cerrado</h1>
        <p className="text-white/70">
          El período de inscripción no se encuentra habilitado.
        </p>
      </div>
    )
  }

  // Algunos navegadores completan campos sin avisar a React. Antes de validar y
  // enviar, se copia al estado lo que realmente hay escrito en cada campo.
  const sincronizarAutocompletado = (formEl: HTMLFormElement) => {
    for (const nombre of CAMPOS_AUTOCOMPLETABLES) {
      const el = formEl.elements.namedItem(nombre)
      if (el instanceof HTMLInputElement && el.value !== form.getFieldValue(nombre)) {
        form.setFieldValue(nombre, el.value)
      }
    }
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    e.stopPropagation()
    sincronizarAutocompletado(e.currentTarget)
    form.handleSubmit()
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-bold text-white mb-6 text-center">
        REGISTRO DE ARQUEROS
      </h1>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl bg-white p-6 shadow"
      >
        {errorServidor && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
            {errorServidor}
          </p>
        )}

        <form.Field
          name="nombre"
          validators={{
            onBlur: requerido('El nombre es obligatorio'),
            onChange: ({ value }) => (value.length > 100 ? 'Máximo 100 caracteres' : undefined),
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="nombre" className={LABEL}>Nombre</label>
              <input
                id="nombre"
                name="nombre"
                autoComplete="given-name"
                placeholder="Nombre"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              />
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field
          name="apellido"
          validators={{
            onBlur: requerido('El apellido es obligatorio'),
            onChange: ({ value }) => (value.length > 100 ? 'Máximo 100 caracteres' : undefined),
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="apellido" className={LABEL}>Apellido</label>
              <input
                id="apellido"
                name="apellido"
                autoComplete="family-name"
                placeholder="Apellido"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              />
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="dni" validators={{ onBlur: ({ value }) => validarDni(value) }}>
          {(field) => (
            <div>
              <label htmlFor="dni" className={LABEL}>DNI</label>
              <input
                id="dni"
                name="dni"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Sin puntos ni espacios"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              />
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field
          name="email"
          validators={{
            onBlur: ({ value }) => {
              const email = value.trim()
              if (!email) return 'El email es obligatorio'
              return EMAIL_REGEX.test(email) ? undefined : 'Email no válido'
            },
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="email" className={LABEL}>Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Email"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              />
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field
          name="password"
          validators={{
            onBlur: ({ value }) =>
              value.length < 6 ? 'La contraseña debe tener al menos 6 caracteres' : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="password" className={LABEL}>Contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Contraseña"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              />
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="telefono" validators={{ onBlur: ({ value }) => validarTelefono(value) }}>
          {(field) => (
            <div>
              <label htmlFor="telefono" className={LABEL}>Teléfono</label>
              <input
                id="telefono"
                name="telefono"
                type="tel"
                autoComplete="tel"
                placeholder="Ej: 2804 123456"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              />
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field
          name="direccion"
          validators={{
            onBlur: requerido('La dirección es obligatoria'),
            onChange: ({ value }) => (value.length > 255 ? 'Máximo 255 caracteres' : undefined),
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="direccion" className={LABEL}>Dirección</label>
              <input
                id="direccion"
                name="direccion"
                autoComplete="street-address"
                placeholder="Dirección"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              />
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field
          name="fechaNacimiento"
          validators={{
            onChange: ({ value }) =>
              value && value > new Date().toISOString().slice(0, 10)
                ? 'La fecha no puede ser futura'
                : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="fechaNacimiento" className={LABEL}>Fecha de Nacimiento</label>
              <input
                id="fechaNacimiento"
                name="fechaNacimiento"
                type="date"
                autoComplete="bday"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              />
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="tipoArco" validators={{ onBlur: requerido('Elegí un tipo de arco') }}>
          {(field) => (
            <div>
              <label htmlFor="tipoArco" className={LABEL}>Tipo de Arco Principal</label>
              <select
                id="tipoArco"
                name="tipoArco"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              >
                <option value="" disabled>Tipo de arco</option>
                {TIPOS_ARCO.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="lateralidad" validators={{ onBlur: requerido('Elegí tu lateralidad') }}>
          {(field) => (
            <div>
              <label htmlFor="lateralidad" className={LABEL}>Lateralidad</label>
              <select
                id="lateralidad"
                name="lateralidad"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              >
                <option value="" disabled>Lateralidad</option>
                {LATERALIDAD.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="sexo" validators={{ onBlur: requerido('Elegí una opción') }}>
          {(field) => (
            <div>
              <label htmlFor="sexo" className={LABEL}>Sexo</label>
              <select
                id="sexo"
                name="sexo"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              >
                <option value="" disabled>Sexo</option>
                {SEXOS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="categoriaGeneral" validators={{ onBlur: requerido('Elegí una categoría') }}>
          {(field) => (
            <div>
              <label htmlFor="categoriaGeneral" className={LABEL}>
                Categoría General (puede cambiar mas adelante)
              </label>
              <select
                id="categoriaGeneral"
                name="categoriaGeneral"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={claseInput(field, INPUT)}
              >
                <option value="" disabled>Categoría</option>
                {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <ErrorCampo field={field} />
            </div>
          )}
        </form.Field>

        <form.Field name="bio">
          {(field) => (
            <div>
              <label className={LABEL}>
                Sobre vos, este campo es opcional y puede cambiar cuando consigas mas logros o tengas algo nuevo para contar ;)
              </label>
              <TrixEditor
                name="bio"
                value={field.state.value}
                onChange={(html) => field.handleChange(html)}
                placeholder="Contanos sobre vos..."
              />
            </div>
          )}
        </form.Field>

        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(isSubmitting) => (
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-blue-600 py-2 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Registrando...' : 'Registrarse'}
            </button>
          )}
        </form.Subscribe>
      </form>
    </div>
  )
}

export default Registro
