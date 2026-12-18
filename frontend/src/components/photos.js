// Fotos guardadas en el servidor (backend/app/fotos.py).
import { useEffect, useSyncExternalStore } from 'react'
import { api } from '../api/client.js'

let photos = {} // { idUsuario: dirección }
const listeners = new Set()

function subscribe(callback) {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

async function refresh() {
  try {
    photos = await api('/photos')
    listeners.forEach((notify) => notify())
  } catch {
    // Sin fotos se muestran las iniciales.
  }
}

// Devuelve todas las fotos y las vuelve a consultar al abrir la pantalla.
export function usePhotos() {
  useEffect(() => { refresh() }, [])
  return useSyncExternalStore(subscribe, () => photos)
}

export async function saveMyPhoto(photo) {
  await api('/photos/me', { method: 'PUT', body: { photo } })
  await refresh()
}

export async function removeMyPhoto() {
  await api('/photos/me', { method: 'DELETE' })
  await refresh()
}

export async function removePhotoOf(userId) {
  await api(`/photos/${userId}`, { method: 'DELETE' })
  await refresh()
}
