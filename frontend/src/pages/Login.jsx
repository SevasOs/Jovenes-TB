import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import AuthShell from '../components/AuthShell.jsx'
import { Field, Message } from '../components/ui.jsx'
import { useAction } from '../components/useAction.js'

export default function Login() {
  const { startSession } = useAuth()
  const { busy, message, run } = useAction()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    run(async () => startSession(await api('/auth/login', { method: 'POST', body: form })))
  }

  return (
    <AuthShell>
      <form onSubmit={submit}>
        <h1>Iniciar sesión</h1>
        <Field label="Usuario o correo">
          <input name="identifier" value={form.identifier} onChange={change} required
            autoCapitalize="none" autoComplete="username" />
        </Field>
        <Field label="Contraseña">
          <input type="password" name="password" value={form.password} onChange={change} required
            autoComplete="current-password" />
        </Field>
        <Message value={message} />
        <button className="wide" disabled={busy}>Entrar</button>
        <p className="muted">¿Eres nuevo? <Link to="/registro">Crea tu cuenta</Link></p>
      </form>
    </AuthShell>
  )
}
