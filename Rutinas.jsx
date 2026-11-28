import { BY, GL, RX } from '../data/exercises'
import { fdate, fk, lastFor, suggest, nextDay } from '../utils/training'

// Filas de series de un ejercicio: lo que escribiste (borrador), o lo ya guardado ese día,
// o 3 series vacías con el peso sugerido.
export function rowsFor(draft, it, existing, sessions, date) {
  if (draft && draft._t && draft._t[it.ex] && draft[it.ex]) return draft[it.ex]
  const prev = existing && existing.entries.find(e => e.ex === it.ex)
  if (prev) return prev.sets.map(s => ({ w: String(s.w), r: String(s.r), rir: s.rir == null ? '' : String(s.rir) }))
  const sg = suggest(BY[it.ex], lastFor(sessions, it.ex, date))
  return [0, 1, 2].map(() => ({ w: sg ? String(sg.w) : '', r: '', rir: '' }))
}

function Hint({ ex, sg }) {
  const rx = RX[ex.t]
  if (!sg) return <div className="hint">Primera vez: elegí un peso con el que te queden 1 a 3 reps en reserva.</div>
  if (sg.up) return <div className="hint">Llegaste a {rx.hi} reps en todas las series: <b>subí a {fk(sg.w)} kg</b> y volvé a {rx.lo} reps.</div>
  return <div className="hint">Mantené <b>{fk(sg.w)} kg</b> y sumá reps hasta llegar a {rx.hi} en las 3 series.</div>
}

function Exercise({ it, j, rows, last, onCell, onAdd, onRemove, onSwap, onRepsDone }) {
  const ex = BY[it.ex], rx = RX[ex.t], sg = suggest(ex, last)
  const ph = (f, k) => f === 'w' ? (last && last.sets[k] ? fk(last.sets[k].w) : 'kg') : f === 'r' ? (last && last.sets[k] ? last.sets[k].r : `${rx.lo}-${rx.hi}`) : '0-3'
  const lbl = { w: 'peso', r: 'repeticiones', rir: 'reps en reserva' }
  return (
    <section className="ex">
      <div className="exh">
        <div>
          <h3>{ex.n}</h3>
          <div className="how">{ex.how}</div>
          <div className="pres">3 × {rx.lo}-{rx.hi} reps · descanso {rx.rest} · {GL[ex.g]}</div>
        </div>
        <span className={'tag ' + ex.t}>{ex.t === 'P' ? 'Pesado' : 'Accesorio'}</span>
      </div>
      <div className="last">{last ? `Última vez (${fdate(last.date)}): ${last.sets.map(s => `${fk(s.w)}×${s.r}${s.rir != null ? ' @' + s.rir : ''}`).join(' · ')}` : 'Sin registros todavía'}</div>
      <Hint ex={ex} sg={sg} />
      <div className="sets">
        <span></span><span className="h">Peso (kg)</span><span className="h">Reps</span><span className="h">RIR</span>
        {rows.map((s, k) => [
          <span key={'n' + k} className="n">S{k + 1}</span>,
          ...['w', 'r', 'rir'].map(f => (
            <input key={f + k} inputMode="decimal" value={s[f]} placeholder={ph(f, k)} aria-label={`Serie ${k + 1} ${lbl[f]}`}
              onChange={e => onCell(it.ex, k, f, e.target.value)}
              onBlur={e => { if (f === 'r' && parseFloat(e.target.value) > 0) onRepsDone(ex) }} />
          ))
        ])}
      </div>
      <div className="exfoot">
        <div className="addset" style={{ margin: 0 }}>
          <button className="btn ghost sm" onClick={() => onAdd(it.ex)}>+ serie</button>
          {rows.length > 1 && <button className="btn ghost sm" onClick={() => onRemove(it.ex)}>− serie</button>}
        </div>
        <button className="btn ghost sm" onClick={() => onSwap(j)}>Cambiar ejercicio</button>
      </div>
    </section>
  )
}

export default function Rutinas({ plan, sessions, dayIdx, setDayIdx, date, existing, draft, onCell, onAdd, onRemove, onSwap, onRepsDone }) {
  const r = plan.routine, day = r.days[dayIdx], nd = nextDay(sessions, r)
  const weeks = Math.floor((Date.now() - new Date(r.createdAt)) / 6048e5)
  return (
    <>
      <div className="days">
        {r.days.map((x, i) => (
          <button key={i} className="day" aria-pressed={i === dayIdx} onClick={() => setDayIdx(i)}>
            <b>{x.name}{i === nd && <span className="next"> · te toca</span>}</b><span className="f">{x.focus}</span>
          </button>
        ))}
      </div>
      <div className="meta">
        <span>{day.items.length} ejercicios · 3 series cada uno</span>
        <span>Rutina desde el {fdate(r.createdAt.slice(0, 10))} · {weeks} {weeks === 1 ? 'semana' : 'semanas'}{weeks >= 8 ? ' · ya podés armar una nueva' : ''}</span>
      </div>
      {existing && <div className="note" style={{ marginTop: 0 }}>Ya guardaste este día el {fdate(date)}. Si cambiás algo y guardás, se actualiza.</div>}
      {day.items.map((it, j) => (
        <Exercise key={it.ex + j} it={it} j={j} rows={rowsFor(draft, it, existing, sessions, date)} last={lastFor(sessions, it.ex, date)}
          onCell={onCell} onAdd={onAdd} onRemove={onRemove} onSwap={onSwap} onRepsDone={onRepsDone} />
      ))}
      <p className="note">Solo se guardan las series con peso y reps cargados. El RIR es opcional (reps que te quedaban en reserva). Lo que vas escribiendo queda en borrador aunque cierres la app. Al cargar las reps de una serie arranca solo el temporizador de descanso (2:30 en pesados, 1:15 en accesorios).</p>
    </>
  )
}
