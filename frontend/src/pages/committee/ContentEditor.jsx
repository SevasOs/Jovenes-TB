// Crear o editar el contenido de un reto: cuestionario o cualquiera de los juegos.
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { Field, Message, Status } from '../../components/ui.jsx'
import { useAction } from '../../components/useAction.js'
import QuizEditor, { fromApi, newQuestion, toApi } from '../../components/activities/QuizEditor.jsx'
import WordsEditor from '../../components/activities/WordsEditor.jsx'
import CrosswordEditor, { newEntry } from '../../components/activities/CrosswordEditor.jsx'
import WordGuessEditor from '../../components/activities/WordGuessEditor.jsx'
import PairsEditor, { newPair } from '../../components/activities/PairsEditor.jsx'
import FillEditor from '../../components/activities/FillEditor.jsx'
import HangmanEditor from '../../components/activities/HangmanEditor.jsx'
import TypePicker from '../../components/activities/TypePicker.jsx'
import { GAME_KINDS, KIND_LABEL } from '../../components/activities/kinds.js'

const lines = (text) => text.split('\n').map((w) => w.trim()).filter(Boolean)
const FIRST = { cuestionario: 'Cuestionario', sopa: 'Sopa de letras' }
const LIVE = ['sopa', 'crucigrama'] // estos se arman en el servidor y se ven mientras escribes

const EMPTY = {
  questions: [newQuestion()], showAnswers: true, words: '', difficulty: 'media', seed: null,
  entries: [newEntry(), newEntry(), newEntry()], secret: '', hints: ['', '', ''], attempts: 6,
  pairs: [newPair(), newPair()], text: '', useBank: true, distractors: '', tries: 1,
}

// En estos tipos el jugador puede volver a intentarlo; en palabra y ahorcado el límite son sus propios fallos.
const RETRY = ['cuestionario', 'sopa', 'crucigrama', 'parejas', 'completar']

// Lo que se envía al guardar o al pedir la vista previa.
function toBody(kind, c, seed) {
  const open = kind === 'cuestionario' && c.questions.some((q) => q.type === 'open')
  const base = { kind, show_answers: c.showAnswers, tries: RETRY.includes(kind) && !open ? c.tries : 1 }
  switch (kind) {
    case 'cuestionario': return { ...base, questions: c.questions.map(toApi) }
    case 'sopa': return { ...base, show_answers: true, words: lines(c.words), difficulty: c.difficulty, seed }
    case 'crucigrama': return { ...base, entries: c.entries.filter((e) => e.word.trim() && e.clue.trim()), seed }
    case 'palabra': return { ...base, secret: c.secret, hints: c.hints.map((h) => h.trim()).filter(Boolean), attempts: c.attempts }
    case 'ahorcado': return { ...base, secret: c.secret, hints: c.hints.slice(0, 2).map((h) => h.trim()).filter(Boolean), attempts: c.attempts }
    case 'parejas': return { ...base, pairs: c.pairs.filter((p) => p.left.trim() && p.right.trim()) }
    default: return { ...base, text: c.text, use_bank: c.useBank, distractors: lines(c.distractors) }
  }
}

// ¿Hay suficiente escrito para pedir la vista previa?
const ready = (kind, c) => (kind === 'sopa' ? lines(c.words).length >= 3
  : c.entries.filter((e) => e.word.trim() && e.clue.trim()).length >= 3)

function fromSaved(a) {
  const c = { ...EMPTY, showAnswers: a.show_answers, seed: a.seed ?? null, tries: a.tries ?? 1 }
  if (a.kind === 'cuestionario') c.questions = a.questions.map(fromApi)
  if (a.kind === 'sopa') { c.words = a.words.join('\n'); c.difficulty = a.difficulty }
  if (a.kind === 'crucigrama') c.entries = a.entries
  if (a.kind === 'palabra') { c.secret = a.secret; c.attempts = a.attempts; c.hints = [...a.hints, '', '', ''].slice(0, 3) }
  if (a.kind === 'ahorcado') { c.secret = a.secret; c.attempts = a.attempts; c.hints = [...a.hints, '', '', ''].slice(0, 3) }
  if (a.kind === 'parejas') c.pairs = a.pairs
  if (a.kind === 'completar') { c.text = a.text; c.useBank = a.use_bank; c.distractors = a.distractors.join('\n') }
  return c
}

export default function ContentEditor() {
  const [params] = useSearchParams()
  const id = params.get('reto')
  const challenges = useFetch('/committee/challenges')
  const saved = useFetch(`/committee/activities/${id}`) // 404 si todavía no tiene contenido
  const { busy, message, run } = useAction()
  const asked = params.get('tipo')
  const [kind, setKind] = useState(GAME_KINDS.some((k) => k.key === asked && k.key !== 'normal') ? asked : '')
  const [cfg, setCfg] = useState(EMPTY)
  const [layout, setLayout] = useState(null)
  const [layoutError, setLayoutError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const set = (patch) => setCfg((c) => ({ ...c, ...patch }))
  

  const challenge = challenges.data?.find((c) => String(c.id) === id)

  // Carga lo guardado una sola vez.
  useEffect(() => {
    const a = saved.data
    if (!a || loaded) return
    setLoaded(true)
    setKind(a.kind)
    setCfg(fromSaved(a))
    if (LIVE.includes(a.kind)) setLayout(a)
  }, [saved.data, loaded])

  // Vista previa en vivo: pide el armado al servidor poco después de dejar de escribir.
  useEffect(() => {
    if (!LIVE.includes(kind)) return undefined
    if (!ready(kind, cfg)) { setLayout(null); setLayoutError(''); return undefined }
    const timer = setTimeout(async () => {
      try {
        setLayout(await api('/committee/activities/preview', { method: 'POST', body: toBody(kind, cfg, cfg.seed) }))
        setLayoutError('')
      } catch (e) { setLayout(null); setLayoutError(e.message) }
    }, 600)
    return () => clearTimeout(timer)
  }, [kind, cfg.words, cfg.difficulty, cfg.entries, cfg.seed]) // eslint-disable-line react-hooks/exhaustive-deps

  const shuffle = () => set({ seed: Math.floor(Math.random() * 2_000_000_000) })
  const hasOpen = cfg.questions.some((q) => q.type === 'open')

  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const result = await api(`/committee/activities/${id}`, { method: 'PUT', body: toBody(kind, cfg, layout?.seed ?? cfg.seed) })
      if (LIVE.includes(kind)) setLayout(result)
      saved.reload()
    }, 'Guardado.')
  }

  const missing = saved.error && !saved.error.includes('no tiene') // un error distinto de "todavía no tiene contenido"
  const title = kind ? (FIRST[kind] ?? KIND_LABEL[kind]) : 'Nuevo juego o cuestionario'
  return (
    <>
      <Link to="/comite/retos">← Volver a los retos</Link>
      <h1>{title}</h1>
      <Status data={challenges.data} error={challenges.error || (missing ? saved.error : '')} />
      {challenges.data && !challenge && <p className="alert error">No encontramos ese reto.</p>}
      {challenge && <p><strong>{challenge.title}</strong><small className="muted">Vale {challenge.points} puntos</small></p>}

      {challenge && !kind && (
        <section className="card wide">
          <TypePicker value="" onChange={setKind} kinds={GAME_KINDS.filter((k) => k.key !== 'normal')} />
        </section>
      )}

      {challenge && kind && (
        <form onSubmit={save}>
          {kind === 'cuestionario' && (
            <QuizEditor
              questions={cfg.questions}
              setQuestions={(next) =>
                setCfg((c) => ({ ...c, questions: typeof next === 'function' ? next(c.questions) : next }))
              }
            />
          )}
          {kind === 'sopa' && (
            <WordsEditor words={cfg.words} setWords={(words) => set({ words })} difficulty={cfg.difficulty}
              setDifficulty={(difficulty) => set({ difficulty })} layout={layout} error={layoutError} onShuffle={shuffle} />
          )}
          {kind === 'crucigrama' && (
            <CrosswordEditor entries={cfg.entries} setEntries={(entries) => set({ entries })} layout={layout} error={layoutError} onShuffle={shuffle} />
          )}
          {kind === 'palabra' && (
            <WordGuessEditor secret={cfg.secret} setSecret={(secret) => set({ secret })} hints={cfg.hints}
              setHints={(hints) => set({ hints })} attempts={cfg.attempts} setAttempts={(attempts) => set({ attempts })} />
          )}
          {kind === 'ahorcado' && (
            <HangmanEditor secret={cfg.secret} setSecret={(secret) => set({ secret })} hints={cfg.hints}
              setHints={(hints) => set({ hints })} attempts={cfg.attempts} setAttempts={(attempts) => set({ attempts })} />
          )}
          {kind === 'parejas' && <PairsEditor pairs={cfg.pairs} setPairs={(pairs) => set({ pairs })} />}
          {kind === 'completar' && (
            <FillEditor text={cfg.text} setText={(text) => set({ text })} useBank={cfg.useBank} setUseBank={(useBank) => set({ useBank })}
              distractors={cfg.distractors} setDistractors={(distractors) => set({ distractors })} />
          )}

          <section className="card">
            <h2>Intentos</h2>
            {RETRY.includes(kind) ? (
              <>
                <Field label="Intentos permitidos por joven">
                  <select value={hasOpen && kind === 'cuestionario' ? 1 : cfg.tries} disabled={hasOpen && kind === 'cuestionario'}
                    onChange={(e) => set({ tries: Number(e.target.value) })}>
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n === 1 ? '1 intento' : `${n} intentos`}</option>)}
                  </select>
                </Field>
                <p className="note">
                  {hasOpen && kind === 'cuestionario'
                    ? 'Con preguntas abiertas solo hay 1 intento, porque las revisas a mano.'
                    : 'Solo cuenta el mejor resultado: si mejora, se suma únicamente la diferencia de puntos.'}
                </p>
              </>
            ) : (
              <p className="note">
                {kind === 'ahorcado'
                  ? 'Se juega una sola vez: el límite es el número de fallos permitidos que eliges arriba.'
                  : 'Se juega una sola vez: el límite es el número de intentos que eliges arriba.'}
              </p>
            )}
          </section>

          {kind !== 'sopa' && (
            <section className="card">
              <label className="check">
                <input type="checkbox" checked={cfg.showAnswers} onChange={(e) => set({ showAnswers: e.target.checked })} />
                Mostrar las respuestas correctas al terminar
              </label>
              <p className="note">
                {kind === 'cuestionario' && hasOpen
                  ? 'Tiene preguntas abiertas: el envío queda pendiente en "Revisar", con una nota sugerida, hasta que lo apruebes.'
                  : 'Se califica solo: los puntos son proporcionales a lo que acierte y se suman al instante.'}
              </p>
            </section>
          )}
          <Message value={message} />
          <div className="row">
            <button disabled={busy}>Guardar</button>
            {saved.data && <Link className="button secondary" to={`/jugar?reto=${id}`}>Vista previa</Link>}
          </div>
          <p className="muted">Cuando alguien ya envió el reto, el contenido no se puede cambiar.</p>
        </form>
      )}
    </>
  )
}

