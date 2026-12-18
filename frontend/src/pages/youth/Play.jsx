import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { Message, Status } from '../../components/ui.jsx'
import { useAction } from '../../components/useAction.js'
import QuizPlayer from '../../components/activities/QuizPlayer.jsx'
import Result from '../../components/activities/Result.jsx'
import WordSearchPlayer from '../../components/activities/WordSearchPlayer.jsx'
import CrosswordPlayer from '../../components/activities/CrosswordPlayer.jsx'
import WordGuessPlayer from '../../components/activities/WordGuessPlayer.jsx'
import PairsPlayer from '../../components/activities/PairsPlayer.jsx'
import FillPlayer from '../../components/activities/FillPlayer.jsx'
import HangmanPlayer from '../../components/activities/HangmanPlayer.jsx'

const PLAYERS = { sopa: WordSearchPlayer, crucigrama: CrosswordPlayer, parejas: PairsPlayer, completar: FillPlayer, cuestionario: QuizPlayer }

export default function Play() {
  const id = useSearchParams()[0].get('reto')
  const { user } = useAuth()
  const { data, error } = useFetch(`/activities/${id}/play`)
  const { busy, message, run } = useAction()
  const [result, setResult] = useState(null)
  const preview = user.role === 'comite' // el comité solo mira

  const send = (body) => run(async () => setResult(await api(`/activities/${id}/submit`, { method: 'POST', body })))

  if (result) return <Result result={result} />
  return (
    <>
      <Link to={preview ? '/comite/retos' : '/retos'}>← Volver</Link>
      <Status data={data} error={error} />
      {data && (
        <>
          <h1>{data.title}</h1>
          <p className="pre">{data.description}</p>
          <p className="muted">
            Vale hasta {data.points} puntos.
            {data.max_tries > 1 && !preview && ` Intento ${Math.min(data.used + 1, data.max_tries)} de ${data.max_tries}.`}
          </p>
          <Message value={message} />
          {data.kind === 'palabra' && <WordGuessPlayer id={id} data={data} onDone={setResult} preview={preview} />}
          {data.kind === 'ahorcado' && <HangmanPlayer id={id} data={data} onDone={setResult} preview={preview} />}
          {data.kind !== 'palabra' && data.kind !== 'ahorcado' && (() => { const Player = PLAYERS[data.kind] ?? QuizPlayer; return <Player data={data} onSubmit={send} busy={busy} preview={preview} /> })()}
        </>
      )}
    </>
  )
}
