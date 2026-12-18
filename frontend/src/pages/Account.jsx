import { useState } from 'react'
import { api } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Field, Message } from '../components/ui.jsx'
import { useAction } from '../components/useAction.js'
import ProfilePhoto from '../components/ProfilePhoto.jsx'

const EMPTY = { current_password: '', new_password: '' }

export default function Account() {
  const { user, startSession } = useAuth()
  const { busy, message, run } = useAction()
  const [form, setForm] = useState(EMPTY)
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    run(async () => {
      startSession(await api('/auth/change-password', { method: 'POST', body: form }))
      setForm(EMPTY)
    }, 'Contraseña actualizada.')
  }

  return (
    <>
    <h1>Mi cuenta</h1>
    <section className="card">
      <p><strong>{user.full_name}</strong><small className="muted">@{user.username}</small></p>
      <ProfilePhoto />
    </section>
    <form className="card" onSubmit={submit}>
      <h2>Cambiar contraseña</h2>
      <Field label="Contraseña actual">
        <input type="password" name="current_password" value={form.current_password}
          onChange={change} required autoComplete="current-password" />
      </Field>
      <Field label="Contraseña nueva (mínimo 8)">
        <input type="password" name="new_password" value={form.new_password}
          onChange={change} required minLength={8} autoComplete="new-password" />
      </Field>
      <Message value={message} />
      <button disabled={busy}>Cambiar contraseña</button>
    </form>
    </>
  )
}
