import { useCallback, useEffect, useState } from 'react'
import { api } from './client.js'

// Carga datos de una ruta GET y permite recargarlos.
export function useFetch(path) {
  const [state, setState] = useState({ path, data: null, error: '' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false // evita que una respuesta vieja pise a una nueva
    api(path)
      .then((data) => !cancelled && setState({ path, data, error: '' }))
      .catch((e) => !cancelled && setState({ path, data: null, error: e.message }))
    return () => { cancelled = true }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const current = state.path === path
  return { data: current ? state.data : null, error: current ? state.error : '', reload }
}
