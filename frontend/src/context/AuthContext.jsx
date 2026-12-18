import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from '../api/client.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))

  // Recibe la respuesta de login/registro.
  const startSession = useCallback(({ access_token, user }) => {
    setToken(access_token)
    setUser(user)
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  // Al abrir la app, recupera la sesión guardada.
  useEffect(() => {
    if (getToken()) {
      api('/auth/me').then(setUser).catch(() => {}).finally(() => setLoading(false))
    }
  }, [])

  useEffect(() => {
    window.addEventListener('session-expired', logout)
    return () => window.removeEventListener('session-expired', logout)
  }, [logout])

  return (
    <AuthContext.Provider value={{ user, loading, startSession, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
