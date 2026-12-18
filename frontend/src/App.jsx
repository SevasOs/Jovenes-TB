import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Privacy from './pages/Privacy.jsx'
import Play from './pages/youth/Play.jsx'
import ContentEditor from './pages/committee/ContentEditor.jsx'
import Gallery from './pages/Gallery.jsx'
import Account from './pages/Account.jsx'
import Ranking from './pages/Ranking.jsx'
import Dashboard from './pages/youth/Dashboard.jsx'
import Challenges from './pages/youth/Challenges.jsx'
import Wall from './pages/youth/Wall.jsx'
import Panel from './pages/committee/Panel.jsx'
import ManageChallenges from './pages/committee/ManageChallenges.jsx'
import Review from './pages/committee/Review.jsx'
import Points from './pages/committee/Points.jsx'
import Users from './pages/committee/Users.jsx'
import Birthdays from './pages/committee/Birthdays.jsx'
import Rankings from './pages/committee/Rankings.jsx'

const HOME = { joven: '/inicio', comite: '/comite' }

// El frontend solo oculta pantallas; quien protege los datos es el backend.
function RequireRole({ role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to={HOME[user.role]} replace />
  return <Layout />
}

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <p className="center muted">Cargando…</p>
  const home = user ? HOME[user.role] : '/login'

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={home} replace /> : <Login />} />
      <Route path="/registro" element={user ? <Navigate to={home} replace /> : <Register />} />

      <Route path="/privacidad" element={<Privacy />} />

      <Route element={<RequireRole role="joven" />}>
        <Route path="/inicio" element={<Dashboard />} />
        <Route path="/retos" element={<Challenges />} />
        <Route path="/muro" element={<Wall />} />
      </Route>

      <Route element={<RequireRole role="comite" />}>
        <Route path="/comite" element={<Panel />} />
        <Route path="/comite/retos" element={<ManageChallenges />} />
        <Route path="/comite/revision" element={<Review />} />
        <Route path="/comite/puntos" element={<Points />} />
        <Route path="/comite/usuarios" element={<Users />} />
        <Route path="/comite/calendario" element={<Birthdays />} />
        <Route path="/comite/rankings" element={<Rankings />} />
        <Route path="/comite/contenido" element={<ContentEditor />} />
      </Route>

      <Route element={<RequireRole />}>
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/galeria" element={<Gallery />} />
        <Route path="/jugar" element={<Play />} />
        <Route path="/cuenta" element={<Account />} />
      </Route>

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  )
}
