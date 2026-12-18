import { useState } from 'react'

// Ejecuta una acción (guardar, aprobar…), bloquea el botón y muestra el resultado.
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const run = async (action, successText) => {
    setBusy(true)
    setMessage(null)
    try {
      await action()
      if (successText) setMessage({ ok: true, text: successText })
      return true
    } catch (e) {
      setMessage({ ok: false, text: e.message })
      return false
    } finally {
      setBusy(false)
    }
  }

  return { busy, message, run }
}
