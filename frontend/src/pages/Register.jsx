import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, setToken } from '../api/client.js'
import { useFetch } from '../api/useFetch.js'
import { useAuth } from '../context/AuthContext.jsx'
import AuthShell from '../components/AuthShell.jsx'
import { Field, Message } from '../components/ui.jsx'
import PhotoPicker from '../components/PhotoPicker.jsx'
import { saveMyPhoto } from '../components/photos.js'
import { useAction } from '../components/useAction.js'
import GenderChoice from '../components/GenderChoice.jsx'

const STEPS = ['Sobre ti', 'Contacto', 'Tu cuenta']
const EMPTY = {
  first_name: '', last_name: '', birth_date: '', neighborhood: '', phone: '', email: '',
  guardian_name: '', guardian_phone: '', username: '', password: '', repeat: '',
  invite_code: '', accept_data_policy: false, photo: '', gender: '',
}
const PHONE = { type: 'tel', inputMode: 'tel', pattern: '\\+?[0-9 ]{7,18}', title: 'Solo números' }

function ageFrom(isoDate) {
  if (!isoDate) return null
  const birth = new Date(`${isoDate}T00:00:00`)
  const now = new Date()
  const before = now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())
  return now.getFullYear() - birth.getFullYear() - (before ? 1 : 0)
}

export default function Register() {
  const { startSession } = useAuth()
  const { busy, message, run } = useAction()
  const config = useFetch('/auth/register-config')
  const [form, setForm] = useState(EMPTY)
  const [step, setStep] = useState(0)
  const age = ageFrom(form.birth_date)
  const minor = age !== null && age < 18

  const change = (e) => {
    const { name, type, checked, value } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }
  const input = (name, props) => <input name={name} value={form[name]} onChange={change} {...props} />

  const submit = (e) => {
    e.preventDefault()
    if (step < STEPS.length - 1) return setStep(step + 1)
    run(async () => {
      if (form.password !== form.repeat) throw new Error('Las contraseñas no coinciden.')
      if (!form.gender) throw new Error('Elige si eres hombre o mujer.')
      if (!form.photo) throw new Error('Sube tu foto de perfil para crear la cuenta.')
      const { repeat: _repeat, photo, gender, ...data } = form
      // Los campos opcionales vacíos se envían como null.
      for (const key of ['email', 'neighborhood', 'guardian_name', 'guardian_phone']) {
        if (!data[key] || (!minor && key.startsWith('guardian'))) data[key] = null
      }
      const session = await api('/auth/register', { method: 'POST', body: data })
      // Primero se guardan el género y la foto y después se abre la sesión, para que la app no vuelva a pedirlos.
      // Si algo falla, al entrar la app le pide completar el perfil.
      setToken(session.access_token)
      await api('/extra/me', { method: 'PUT', body: { gender } }).catch(() => {})
      await saveMyPhoto(photo).catch(() => {})
      startSession(session)
    })
  }

  return (
    <AuthShell>
      <form onSubmit={submit}>
        <h1>Crear cuenta</h1>
        <ol className="progress-steps">
          {STEPS.map((name, i) => (
            <li key={name} className={i <= step ? 'on' : ''} aria-current={i === step ? 'step' : undefined}>
              {name}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <>
            <Field label="Nombres">{input('first_name', { required: true, maxLength: 60, autoComplete: 'given-name' })}</Field>
            <Field label="Apellidos">{input('last_name', { required: true, maxLength: 60, autoComplete: 'family-name' })}</Field>
            <GenderChoice value={form.gender} onChange={(gender) => setForm((f) => ({ ...f, gender }))} />
            <Field label="Fecha de nacimiento">
              {input('birth_date', { type: 'date', required: true, min: '1930-01-01', max: new Date().toISOString().slice(0, 10) })}
            </Field>
            <Field label="Barrio (opcional)">{input('neighborhood', { maxLength: 80 })}</Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field label="Tu celular">{input('phone', { ...PHONE, required: true, autoComplete: 'tel' })}</Field>
            <Field label="Correo (opcional)">{input('email', { type: 'email', autoComplete: 'email' })}</Field>
            {minor && (
              <fieldset>
                <legend>Tu papá, mamá o acudiente</legend>
                <p className="muted">Lo pedimos porque eres menor de edad.</p>
                <Field label="Nombre completo">{input('guardian_name', { required: true, maxLength: 80 })}</Field>
                <Field label="Celular">{input('guardian_phone', { ...PHONE, required: true })}</Field>
              </fieldset>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <PhotoPicker required value={form.photo} onChange={(photo) => setForm((f) => ({ ...f, photo }))} />
            <Field label="Usuario (sin espacios ni tildes)">
              {input('username', { required: true, minLength: 3, maxLength: 30, pattern: '[A-Za-z0-9_.]+', autoCapitalize: 'none', autoComplete: 'username' })}
            </Field>
            <Field label="Contraseña (mínimo 8)">
              {input('password', { type: 'password', required: true, minLength: 8, autoComplete: 'new-password' })}
            </Field>
            <Field label="Repite la contraseña">
              {input('repeat', { type: 'password', required: true, autoComplete: 'new-password' })}
            </Field>
            {config.data?.invite_required && (
              <Field label="Código de invitación">
                {input('invite_code', { required: true, autoCapitalize: 'characters' })}
              </Field>
            )}
            <label className="check">
              <input type="checkbox" name="accept_data_policy" checked={form.accept_data_policy}
                onChange={change} required />
              <span>
                {minor ? 'Mi acudiente autoriza y yo acepto' : 'Acepto'} el{' '}
                <Link to="/privacidad" target="_blank">tratamiento de mis datos</Link>.
              </span>
            </label>
          </>
        )}

        <Message value={message} />
        <div className="row">
          {step > 0 && <button type="button" className="secondary" onClick={() => setStep(step - 1)}>Atrás</button>}
          <button className="grow" disabled={busy}>{step < 2 ? 'Continuar' : 'Crear mi cuenta'}</button>
        </div>
        <p className="muted">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </AuthShell>
  )
}
