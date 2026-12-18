// Cambiar o quitar la foto de perfil (se guarda en el servidor).
import { useAuth } from '../context/AuthContext.jsx'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'
import { prepareImage } from './photo.js'
import { removeMyPhoto, saveMyPhoto, usePhotos } from './photos.js'
import { Message } from './ui.jsx'
import { useAction } from './useAction.js'

export default function ProfilePhoto() {
  const { user } = useAuth()
  const photo = usePhotos()[user.id]
  const { busy, message, run } = useAction()

  const change = (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    run(async () => saveMyPhoto(await prepareImage(file)), 'Foto actualizada.')
  }

  return (
    <div className="profile-photo">
      <Avatar name={user.full_name} src={photo} className="large" />
      <div className="row">
        <label className="file-button">
          <Icon name="camera" size={18} />
          {photo ? 'Cambiar foto' : 'Subir foto'}
          <input type="file" accept="image/*" onChange={change} disabled={busy} />
        </label>
        {photo && (
          <button type="button" className="link" disabled={busy}
            onClick={() => run(removeMyPhoto, 'Foto eliminada.')}>Quitar</button>
        )}
      </div>
      <Message value={message} />
    </div>
  )
}
