import { useFetch } from '../../api/useFetch.js'
import { Status, formatDate } from '../../components/ui.jsx'

export default function Wall() {
  const { data, error } = useFetch('/posts')
  return (
    <>
      <h1>Muro de novedades</h1>
      <Status data={data} error={error} />
      {data?.length === 0 && <p className="muted">Todavía no hay novedades.</p>}
      {data?.map((post) => (
        <article key={post.id} className="card">
          <h3>{post.title}</h3>
          <p className="pre">{post.body}</p>
          <small className="muted">{formatDate(post.created_at)}</small>
        </article>
      ))}
    </>
  )
}
