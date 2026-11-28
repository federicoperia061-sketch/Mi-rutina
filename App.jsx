import { useState, useEffect, useRef, useCallback } from 'react'
import { supabase } from './supabase'
import { useGym } from './hooks/useGym'
import { BY } from './data/exercises'
import { today, num, nextDay, sessionId, generateRoutine } from './utils/training'
import Rutinas, { rowsFor } from './components/Rutinas'
import Progreso from './components/Progreso'
import { NewRoutineSheet, SwapSheet } from './components/Sheets'

const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* nada */ } }
}

function useToast() {
  const [msg, setMsg] = useState('')
  const t = useRef()
  const show = useCallback(m => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 2200) }, [])
  return [msg, show]
}

// Temporizador de descanso: arranca solo al cargar las reps de una serie.
function RestTimer({ end, setEnd, raised }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!end) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [end])
  const left = end ? Math.max(0, Math.ceil((end - now) / 1000)) : 0
  const done = !!end && left === 0
  useEffect(() => { if (done) try { navigator.vibrate && navigator.vibrate([250, 120, 250]) } catch { /* sin vibración */ } }, [done])
  if (!end) return null
  return <div className={'timer' + (done ? ' done' : '')} role="status" style={{ bottom: raised ? undefined : 14 }}>
    <span>{done ? '¡A la serie!' : 'Descanso'}</span>
    <b>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b>
    <button className="btn sm" onClick={() => setEnd(Math.max(end, Date.now()) + 15000)}>+15 s</button>
    <button className="btn sm ghost" onClick={() => setEnd(0)}>Cerrar</button>
  </div>
}

function SyncBadge({ sync, user }) {
  if (!supabase) return <span className="sync offline"><i />Solo en este dispositivo</span>
  if (!user) return null
  const p = sync.pending
  if (sync.status === 'syncing') return <span className="sync"><i />Sincronizando…</span>
  if (sync.status === 'offline') return <span className="sync offline"><i />Sin conexión{p ? ` · ${p} cambio${p > 1 ? 's' : ''} por subir` : ''}</span>
  if (sync.status === 'error') return <span className="sync error" title={sync.msg}><i />No se pudo sincronizar{p ? ` · ${p} por subir` : ''}</span>
  if (p) return <span className="sync pending"><i />{p} cambio{p > 1 ? 's' : ''} por subir</span>
  return <span className="sync ok"><i />Guardado en la nube</span>
}

function Gym({ user }) {
  const { plan, sessions, sync, savePlan, saveSession, deleteSession } = useGym(user)
  const [tab, setTab] = useState('rut')
  const [date, setDate] = useState(today())
  const [dayIdx, setDayIdx] = useState(() => nextDay(sessions, plan.routine))
  const [drafts, setDrafts] = useState(() => ls.get('gym-drafts', {}))
  const [sheet, setSheet] = useState(null) // { kind: 'new', proposal } | { kind: 'swap', j }
  const [restEnd, setRestEnd] = useState(0)
  const [toast, showToast] = useToast()

  // Cuando llegan los datos de la nube, ubicarse en el día que toca (solo la primera vez).
  const placed = useRef(sessions.length > 0)
  useEffect(() => { if (!placed.current && sessions.length) { placed.current = true; setDayIdx(nextDay(sessions, plan.routine)) } }, [sessions, plan])

  const r = plan.routine, day = r.days[dayIdx] || r.days[0]
  const dk = `${r.id}|${dayIdx}|${date}`
  const existing = sessions.find(s => s.id === sessionId(date, r.id, dayIdx))
  const draft = drafts[dk]

  const updateDraft = fn => setDrafts(prev => {
    const d = structuredClone(prev[dk] || { _t: {} })
    d._t = d._t || {}
    fn(d)
    const next = { ...prev, [dk]: d }
    ls.set('gym-drafts', next)
    return next
  })
  const ensure = (d, exId) => {
    if (!d._t[exId]) { const it = day.items.find(x => x.ex === exId); d[exId] = rowsFor(null, it, existing, sessions, date); d._t[exId] = true }
    return d[exId]
  }
  const onCell = (exId, k, f, v) => updateDraft(d => {
    const rows = ensure(d, exId)
    rows[k][f] = v
    if (f === 'w' && k === 0) rows.forEach((s, i) => { if (i > 0 && !s.r) s.w = v }) // el peso de la 1ª serie se copia a las demás
  })
  const onAdd = exId => updateDraft(d => { const rows = ensure(d, exId); const l = rows[rows.length - 1] || {}; rows.push({ w: l.w || '', r: '', rir: '' }) })
  const onRemove = exId => updateDraft(d => { ensure(d, exId).pop() })

  function onSave() {
    if (!date) { showToast('Elegí la fecha'); return }
    const entries = day.items.map(it => ({
      ex: it.ex,
      sets: rowsFor(draft, it, existing, sessions, date).map(s => ({ w: num(s.w), r: num(s.r), rir: num(s.rir) })).filter(s => s.w != null && s.r != null && s.r > 0)
    })).filter(e => e.sets.length)
    if (!entries.length) { showToast('Cargá al menos una serie con peso y reps'); return }
    saveSession({ id: sessionId(date, r.id, dayIdx), date, day: dayIdx, dayName: `${day.name} · ${day.focus}`, routine: r.id, entries, savedAt: Date.now() })
    setDrafts(prev => { const next = { ...prev }; delete next[dk]; ls.set('gym-drafts', next); return next })
    showToast(navigator.onLine ? 'Entrenamiento guardado' : 'Guardado en el teléfono, se sube cuando haya señal')
  }

  function acceptRoutine() {
    const proposal = structuredClone(sheet.proposal)
    proposal.days.forEach(d => d.items.forEach(i => delete i.tried))
    savePlan({ routine: proposal, history: [...plan.history, { ...plan.routine, endedAt: new Date().toISOString() }] })
    setSheet(null); setDayIdx(0); showToast('Rutina nueva lista')
  }
  function pickSwap(j, id) {
    const np = structuredClone(plan)
    np.routine.days[dayIdx].items[j].ex = id
    savePlan(np); setSheet(null); showToast('Ejercicio cambiado')
  }

  const n = sessions.length
  return <>
    <div className="wrap">
      <header>
        <div>
          <h1>Mi rutina</h1>
          <div className="sub">{n} {n === 1 ? 'entrenamiento guardado' : 'entrenamientos guardados'} · PPL 3 días</div>
        </div>
        <div className="hdr-r">
          <button className="btn" onClick={() => setSheet({ kind: 'new', proposal: generateRoutine(plan) })}>Armar rutina nueva</button>
          <SyncBadge sync={sync} user={user} />
        </div>
      </header>
      <nav className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'rut'} onClick={() => setTab('rut')}>Rutinas</button>
        <button role="tab" aria-selected={tab === 'pro'} onClick={() => setTab('pro')}>Progreso</button>
      </nav>
      <main>
        {tab === 'rut'
          ? <Rutinas plan={plan} sessions={sessions} dayIdx={dayIdx} setDayIdx={setDayIdx} date={date} existing={existing} draft={draft}
              onCell={onCell} onAdd={onAdd} onRemove={onRemove} onSwap={j => setSheet({ kind: 'swap', j })}
              onRepsDone={ex => setRestEnd(Date.now() + (ex.t === 'P' ? 150 : 75) * 1000)} />
          : <Progreso plan={plan} sessions={sessions} onDelete={id => { deleteSession(id); showToast('Entrenamiento borrado') }} />}
      </main>
      {user && supabase && <p className="note" style={{ textAlign: 'center' }}>{user.email} · <button className="linkbtn" onClick={() => supabase.auth.signOut()}>Salir</button></p>}
    </div>
    {tab === 'rut' && <div className="savebar"><div className="wrap">
      <input type="date" value={date} onChange={e => setDate(e.target.value)} aria-label="Fecha del entrenamiento" />
      <button className="btn pri" onClick={onSave}>Guardar entrenamiento</button>
    </div></div>}
    <RestTimer end={restEnd} setEnd={setRestEnd} raised={tab === 'rut'} />
    {sheet?.kind === 'new' && <NewRoutineSheet plan={plan} proposal={sheet.proposal} setProposal={p => setSheet({ kind: 'new', proposal: p })}
      onRegenerate={() => setSheet({ kind: 'new', proposal: generateRoutine(plan) })} onAccept={acceptRoutine} onCancel={() => setSheet(null)} />}
    {sheet?.kind === 'swap' && <SwapSheet plan={plan} dayIdx={dayIdx} j={sheet.j} onPick={pickSwap} onCancel={() => setSheet(null)} />}
    <div className={'toast' + (toast ? ' on' : '')}>{toast}</div>
  </>
}

function Login() {
  const [busy, setBusy] = useState(false)
  async function signIn() {
    setBusy(true)
    await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })
  }
  return <div className="login">
    <h1>Mi rutina</h1>
    <p>Entrá con tu cuenta de Google para guardar tus entrenamientos en la nube. Después funciona también sin conexión.</p>
    {!navigator.onLine && <p className="warn">Necesitás conexión para entrar la primera vez.</p>}
    <button className="btn pri" onClick={signIn} disabled={busy}>{busy ? 'Abriendo Google…' : 'Entrar con Google'}</button>
  </div>
}

// Último usuario que entró: sirve para abrir la app sin señal aunque la sesión de Google haya vencido.
const LAST = 'gym-last-user'

export default function App() {
  const [user, setUser] = useState(undefined)
  useEffect(() => {
    if (!supabase) { setUser(null); return }
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null
      if (u) { ls.set(LAST, { id: u.id, email: u.email }); setUser(u) }
      else setUser(!navigator.onLine ? ls.get(LAST, null) : null)
    }).catch(() => setUser(ls.get(LAST, null)))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((e, session) => {
      const u = session?.user ?? null
      if (u) { ls.set(LAST, { id: u.id, email: u.email }); setUser(u) }
      else if (e === 'SIGNED_OUT') { localStorage.removeItem(LAST); setUser(null) }
    })
    return () => subscription.unsubscribe()
  }, [])
  if (user === undefined) return <div className="login"><p>Cargando…</p></div>
  if (supabase && !user) return <Login />
  return <Gym key={user?.id || 'local'} user={user} />
}
