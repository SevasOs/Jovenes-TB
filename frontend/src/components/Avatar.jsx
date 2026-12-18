// Foto de perfil; si no hay, las iniciales.
export default function Avatar({ name, src, className = '' }) {
  const initials = name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return (
    <span className={`avatar ${className}`}>
      {src ? <img src={src} alt="" /> : initials}
    </span>
  )
}
