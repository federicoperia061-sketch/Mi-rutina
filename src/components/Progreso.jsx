import { useState, useRef, useEffect } from 'react'
import { BY, GL } from '../data/exercises'
import { fdate, fk, seriesFor, sortSessions, weeks, routineExIds } from '../utils/training'

const ML = { best: 'Mejor serie', avg: 'Promedio por serie', vol: 'Volumen del día' }
const NOTE = {
  best: 'La línea sigue tu mejor serie de cada día; los puntos chicos son todas tus series.',
  avg: 'La línea es el promedio de tus series de cada día: muestra si sostenés el rendimiento en todas, no solo en la primera. Los puntos chicos son cada serie.',
  vol: 'La línea es la suma de todas las series del día: el trabajo total del ejercicio.'
}
const r0 = v => fk(Math.round(v))
const MONO = 'IBM Plex Mono, monospace'

function Chart({ data, k }) {
  const ref = useRef(null)
  const [size, setSize] = useState({ W: 0, H: 0 })
  useEffect(() => {
    const el = ref.current
    const ro = new ResizeObserver(() => setSize({ W: el.clientWidth, H: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const { W, H } = size
  let body = null
  if (W && data.length) {
    const p = { t: 20, r: 18, b: 30, l: W < 520 ? 40 : 50 }, cw = W - p.l - p.r, ch = H - p.t - p.b
    const dots = k !== 'vol'
    const vals = dots ? data.flatMap(x => x.pr) : data.map(x => x[k])
    let mn = Math.min(...vals), mx = Math.max(...vals)
    if (mn === mx) { mn -= Math.max(1, mn * 0.1); mx += Math.max(1, mx * 0.1) }
    const pad = (mx - mn) * 0.12; mn = Math.max(0, mn - pad); mx += pad
    const x = i => p.l + (data.length > 1 ? i / (data.length - 1) * cw : cw / 2)
    const y = v => p.t + ch - (v - mn) / (mx - mn) * ch
    const pts = data.map((d, i) => [x(i), y(d[k])])
    const line = pts.map((q, i) => (i ? 'L' : 'M') + q[0] + ',' + q[1]).join('')
    const step = Math.ceil(data.length / (W < 520 ? 4 : 7))
    const lq = pts[pts.length - 1]
    body = <>
      {[0, 1, 2, 3, 4].map(i => { const v = mn + (mx - mn) * i / 4; return <g key={i}><line x1={p.l} x2={W - p.r} y1={y(v)} y2={y(v)} stroke="var(--bd)" /><text x={p.l - 8} y={y(v) + 4} fill="var(--t3)" fontSize="11" fontFamily={MONO} textAnchor="end">{Math.round(v)}</text></g> })}
      {data.map((d, i) => (i % step === 0 || i === data.length - 1) && <text key={'x' + i} x={x(i)} y={H - 10} fill="var(--t3)" fontSize="11" fontFamily={MONO} textAnchor="middle">{fdate(d.date)}</text>)}
      {dots && data.map((d, i) => d.pr.map((v, j) => <circle key={'s' + i + '-' + j} cx={x(i) + (j - (d.pr.length - 1) / 2) * 5} cy={y(v)} r="2.6" fill="var(--t2)" opacity=".55"><title>{fdate(d.date)} · serie {j + 1}: {fk(d.sets[j].w)} kg × {d.sets[j].r} = {r0(v)}</title></circle>))}
      <path d={`${line}L${lq[0]},${p.t + ch}L${pts[0][0]},${p.t + ch}Z`} fill="var(--grn)" opacity=".1" />
      <path d={line} fill="none" stroke="var(--grn)" strokeWidth="2.2" strokeLinejoin="round" />
      {pts.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={i === pts.length - 1 ? 4.5 : 3} fill="var(--grn)"><title>{fdate(data[i].date)}: {r0(data[i][k])}</title></circle>)}
      <text x={Math.min(lq[0], W - p.r - 4)} y={lq[1] - 10} fill="var(--ink)" fontSize="12" fontFamily={MONO} textAnchor="end">{r0(data[data.length - 1][k])}</text>
    </>
  }
  return <div className="fig" ref={ref}><svg role="img" aria-label={'Evolución de ' + ML[k]}>{body}</svg></div>
}

function Weeks({ sessions }) {
  return <>
    <h2 style={{ marginTop: 4 }}>Constancia</h2>
    <div className="weeks">
      {weeks(sessions).reverse().map(x => (
        <div className="wk" key={x.k}>
          <span>{x.current ? 'Esta semana' : 'Sem. ' + fdate(x.k)}</span>
          <div className="bar"><i style={{ width: Math.min(100, x.n / 3 * 100) + '%' }} /></div>
          <small>{x.n}/3 · {x.sets} series</small>
        </div>
      ))}
    </div>
  </>
}

export default function Progreso({ plan, sessions, onDelete }) {
  const [exSel, setExSel] = useState(null)
  const [metric, setMetric] = useState('best')
  const [confirm, setConfirm] = useState(null)
  const used = [...new Set(sessions.flatMap(s => s.entries.map(e => e.ex)))].filter(id => BY[id])
  if (!used.length) return <div className="empty">Todavía no hay entrenamientos guardados.<br />Cargá tus series en la pestaña Rutinas y acá se arma el gráfico de cada ejercicio.</div>

  const cur = routineExIds(plan.routine)
  const ex = exSel && used.includes(exSel) ? exSel : (used.find(id => cur.has(id)) || used[0])
  const groups = {}
  used.forEach(id => { (groups[BY[id].g] = groups[BY[id].g] || []).push(id) })
  const sr = seriesFor(sessions, ex), k = metric
  const first = sr[0][k], lastv = sr[sr.length - 1][k], best = Math.max(...sr.map(x => x[k]))
  const ch = first ? (lastv - first) / first * 100 : 0

  return <>
    <Weeks sessions={sessions} />
    <h2>Por ejercicio</h2>
    <label htmlFor="exSel" className="note" style={{ display: 'block', margin: '0 0 6px' }}>Ejercicio</label>
    <select id="exSel" value={ex} onChange={e => setExSel(e.target.value)}>
      {Object.keys(GL).filter(g => groups[g]).map(g => (
        <optgroup key={g} label={GL[g]}>{groups[g].map(id => <option key={id} value={id}>{BY[id].n}</option>)}</optgroup>
      ))}
    </select>
    <div className="seg">
      {Object.entries(ML).map(([m, l]) => <button key={m} aria-pressed={m === metric} onClick={() => setMetric(m)}>{l}</button>)}
    </div>
    <div className="kpis">
      <div className="kpi"><span>Último</span><b>{r0(lastv)}</b></div>
      <div className="kpi"><span>Mejor</span><b>{r0(best)}</b></div>
      <div className="kpi"><span>Cambio desde el inicio</span><b className={ch > 0 ? 'up' : ch < 0 ? 'dn' : ''}>{ch > 0 ? '+' : ''}{fk(ch)}%</b></div>
    </div>
    <Chart data={sr} k={k} />
    <p className="note">Cada serie vale <b>peso × reps</b> (por ejemplo 22,5 kg × 8 = 180). {NOTE[k]} Si la línea sube, estás progresando, ya sea con más peso o con más reps.</p>
    <table>
      <thead><tr><th>Fecha</th><th>Series: kg × reps @RIR (peso × reps)</th></tr></thead>
      <tbody>{sr.slice().reverse().map(x => <tr key={x.date}><td>{fdate(x.date)}</td><td>{x.sets.map(s => `${fk(s.w)}×${s.r}${s.rir != null ? ' @' + s.rir : ''} (${r0(s.w * s.r)})`).join(' · ')}</td></tr>)}</tbody>
    </table>
    <h2>Historial de entrenamientos</h2>
    {sortSessions(sessions).reverse().map(s => (
      <div className="sess" key={s.id}>
        <div>{s.dayName}<small>{fdate(s.date)} · {s.entries.length} ejercicios · {s.entries.reduce((a, e) => a + e.sets.length, 0)} series</small></div>
        {confirm === s.id
          ? <span><button className="btn sm danger" onClick={() => { onDelete(s.id); setConfirm(null) }}>Sí, borrar</button> <button className="btn ghost sm" onClick={() => setConfirm(null)}>No</button></span>
          : <button className="btn ghost sm danger" onClick={() => setConfirm(s.id)}>Borrar</button>}
      </div>
    ))}
  </>
}
