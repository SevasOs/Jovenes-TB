// BORRADOR: revísenlo con alguien que conozca la ley antes de usarlo.
import { Link } from 'react-router-dom'
import { BRAND, CHURCH, CONTACT } from '../theme/config.js'

export default function Privacy() {
  return (
    <main className="page">
      <h1>Tratamiento de datos personales</h1>
      <div className="card">
        <p><strong>Responsable:</strong> {CHURCH}, a través del comité de {BRAND}. Contacto: {CONTACT}.</p>
        <p><strong>Qué datos pedimos:</strong> nombre, fecha de nacimiento, barrio, celular, correo y, si
          eres menor de edad, nombre y celular de tu acudiente.</p>
        <p><strong>Para qué:</strong> administrar tu cuenta, los retos y el ranking, y comunicarnos contigo o
          con tu acudiente sobre las actividades del grupo.</p>
        <p><strong>Quién los ve:</strong> el comité. En el ranking los demás jóvenes solo ven tu nombre,
          usuario, grupo de edad y puntos. No se venden ni se comparten con terceros.</p>
        <p><strong>Tus derechos:</strong> puedes pedir conocer, corregir o borrar tus datos, o retirar esta
          autorización, escribiendo al comité (Ley 1581 de 2012).</p>
        <p><strong>Menores de edad:</strong> se necesita la autorización del acudiente.</p>
      </div>
      <Link to="/registro">Volver al registro</Link>
    </main>
  )
}
