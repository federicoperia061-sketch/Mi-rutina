import { BY, GL } from '../data/exercises'
import { candidates, routineExIds } from '../utils/training'

const kind = e => e.t === 'P' ? 'Pesado 6-8' : 'Accesorio 12-15'

export function Sheet({ children }) {
  return <div className="sheet on" role="dialog" aria-modal="true"><div className="in">{children}</div></div>
}

// Propuesta de rutina nueva: se puede cambiar cada ejercicio antes de confirmar.
export function NewRoutineSheet({ plan, proposal, setProposal, onRegenerate, onAccept, onCancel }) {
  const cur = routineExIds(plan.routine)
  function reroll(di, j) {
    const d = proposal.days[di], it = d.items[j]
    const c = candidates(it.slot, new Set(d.items.map(x => x.ex)))
    if (!c.length) return
    const tried = it.tried || []
    let pool = c.filter(e => !tried.includes(e.id))
    if (!pool.length) pool = c
    const e = pool[Math.floor(Math.random() * pool.length)]
    const next = structuredClone(proposal)
    next.days[di].items[j] = { ...it, ex: e.id, tried: pool === c ? [it.ex] : [...tried, it.ex] }
    setProposal(next)
  }
  return <Sheet>
    <h1 style={{ fontSize: 28 }}>Rutina nueva</h1>
    <p className="sub">Rota ejercicios del repertorio manteniendo la misma estructura: mismos grupos, series y rangos. Cambiá los que no te gusten antes de confirmar.</p>
    {proposal.days.map((d, di) => (
      <div className="pday" key={di}>
        <h3>{d.name} · {d.focus}</h3>
        {d.items.map((it, j) => {
          const ex = BY[it.ex]
          return <div className="prow" key={j}>
            <div className="nm">{ex.n} {!cur.has(ex.id) && <span className="new">nuevo</span>}<small>{ex.how}</small><small>{GL[ex.g]} · {kind(ex)}</small></div>
            <button className="btn sm" onClick={() => reroll(di, j)}>Cambiar</button>
          </div>
        })}
      </div>
    ))}
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
      <button className="btn pri" onClick={onAccept}>Usar esta rutina</button>
      <button className="btn" onClick={onRegenerate}>Generar otra</button>
      <button className="btn ghost" onClick={onCancel}>Cancelar</button>
    </div>
    <p className="note">Tus registros anteriores no se borran: el progreso de cada ejercicio queda guardado y vuelve a aparecer si el ejercicio regresa en otra rutina.</p>
  </Sheet>
}

// Cambiar un solo ejercicio por otro del mismo hueco.
export function SwapSheet({ plan, dayIdx, j, onPick, onCancel }) {
  const items = plan.routine.days[dayIdx].items, it = items[j], cur = BY[it.ex]
  const c = candidates(it.slot, new Set(items.map(x => x.ex)))
  return <Sheet>
    <h1 style={{ fontSize: 26 }}>Cambiar ejercicio</h1>
    <p className="sub">En lugar de {cur.n}. Te muestro solo opciones del mismo grupo y tipo, para que la rutina mantenga su estructura.</p>
    {c.length ? c.map(e => (
      <div className="prow" key={e.id}>
        <div className="nm">{e.n}<small>{e.how}</small><small>{GL[e.g]} · {kind(e)}</small></div>
        <button className="btn sm" onClick={() => onPick(j, e.id)}>Elegir</button>
      </div>
    )) : <p className="note">No hay otras opciones para este lugar.</p>}
    <div style={{ marginTop: 16 }}><button className="btn ghost" onClick={onCancel}>Cancelar</button></div>
  </Sheet>
}
