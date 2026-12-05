// Lógica de entrenamiento: sin React ni Supabase, para poder testearla con node.
import { EX, BY, RX, TPL, START } from '../data/exercises.js'

// ---------- Fechas y números ----------
export const today = (d = new Date()) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10) }
export const fdate = (s, ref = today()) => { const [y, m, d] = s.split('-'); return `${+d}/${+m}${y !== ref.slice(0, 4) ? '/' + y.slice(2) : ''}` }
export const num = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n }
export const fk = n => n == null ? '—' : (Math.round(n * 10) / 10).toLocaleString('es-AR')
export const weekStart = ds => { const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10) }

// ---------- Rutinas ----------
export const mkRoutine = (ids, now = new Date()) => ({
  id: 'r' + now.getTime(),
  createdAt: now.toISOString(),
  days: TPL.map((d, i) => ({ name: d.name, focus: d.focus, items: d.slots.map((slot, j) => ({ slot, ex: ids[i][j] })) }))
})
export const defaultPlan = () => ({ routine: { ...mkRoutine(START), id: 'r0' }, history: [] })
export const routineExIds = r => new Set(r.days.flatMap(d => d.items.map(i => i.ex)))

// Ejercicios que pueden ocupar un hueco (mismo grupo, tipo y subgrupo), sin los ya tomados.
export function candidates(slot, taken = new Set()) {
  const [g, t, sub] = slot
  const subs = sub ? sub.split(',') : null
  return EX.filter(e => e.g === g && (t === '*' || e.t === t) && (!subs || subs.includes(e.sub)) && e.sub !== 'trap' && !taken.has(e.id))
}

// Cuándo se usó por última vez cada ejercicio, para rotar primero los que hace más que no se hacen.
function lastUsedMap(plan) {
  const m = {}
  ;[...plan.history, plan.routine].forEach(r => r.days.forEach(d => d.items.forEach(i => { m[i.ex] = Math.max(m[i.ex] || 0, +new Date(r.createdAt)) })))
  return m
}

// Arma una rutina nueva: cada hueco toma un ejercicio que no esté en la rutina actual, priorizando
// los que hace más que no se usan (con algo de azar para que no salga siempre igual).
export function generateRoutine(plan, rand = Math.random, now = new Date()) {
  const lu = lastUsedMap(plan), cur = routineExIds(plan.routine)
  const ids = TPL.map((d, i) => {
    const taken = new Set()
    return d.slots.map((slot, j) => {
      let c = candidates(slot, taken)
      const fresh = c.filter(e => !cur.has(e.id))
      if (fresh.length) c = fresh
      const id = c.length
        ? c.map(e => ({ e, s: (lu[e.id] || 0) + rand() * 864e5 * 20 })).sort((a, b) => a.s - b.s)[0].e.id
        : plan.routine.days[i].items[j].ex
      taken.add(id)
      return id
    })
  })
  return mkRoutine(ids, now)
}

// ---------- Registros ----------
export const sortSessions = ss => ss.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.savedAt || 0) - (b.savedAt || 0))

export function lastFor(sessions, exId, before) {
  const ss = sortSessions(sessions).filter(s => !before || s.date < before)
  for (let i = ss.length - 1; i >= 0; i--) {
    const e = ss[i].entries.find(x => x.ex === exId)
    if (e && e.sets.length) return { date: ss[i].date, sets: e.sets }
  }
  return null
}

// El día que toca: el siguiente al último entrenado con la rutina actual.
export function nextDay(sessions, routine) {
  const ss = sortSessions(sessions).filter(s => s.routine === routine.id)
  return ss.length ? (ss[ss.length - 1].day + 1) % routine.days.length : 0
}

// Progresión doble: si en la última sesión llegaste al tope del rango en todas las series (al menos 3),
// sube la carga ~2,5% redondeando al salto disponible (1 kg bajo 20 kg, si no 2,5 kg). Si no, mantener.
export function suggest(ex, last) {
  if (!last || !last.sets.length) return null
  const rx = RX[ex.t]
  const w = Math.max(...last.sets.map(s => s.w))
  const all = last.sets.length >= 3 && last.sets.every(s => s.r >= rx.hi)
  if (all) {
    const step = w < 20 ? 1 : 2.5
    return { up: true, w: Math.max(w + step, Math.round(w * 1.025 / step) * step) }
  }
  return { up: false, w }
}

export const sessionId = (date, routineId, day) => `s-${date}-${routineId}-d${day}`

// Datos de un ejercicio a lo largo del tiempo, para el gráfico.
// Cada serie vale peso × reps. best = mejor serie del día, avg = promedio de las series, vol = suma de todas.
export function seriesFor(sessions, exId) {
  return sortSessions(sessions).map(s => {
    const e = s.entries.find(x => x.ex === exId)
    if (!e || !e.sets.length) return null
    const pr = e.sets.map(x => x.w * x.r), vol = pr.reduce((a, b) => a + b, 0)
    return { date: s.date, sets: e.sets, pr, best: Math.max(...pr), avg: vol / pr.length, vol }
  }).filter(Boolean)
}

// Entrenamientos y series por semana (lunes a domingo), desde la primera semana con datos, hasta 8 semanas.
export function weeks(sessions, ref = today()) {
  const w0 = weekStart(ref), out = []
  for (let i = 7; i >= 0; i--) {
    const d = new Date(w0 + 'T12:00:00'); d.setDate(d.getDate() - 7 * i)
    const k = d.toISOString().slice(0, 10)
    const ss = sessions.filter(s => weekStart(s.date) === k)
    out.push({ k, current: k === w0, n: ss.length, sets: ss.reduce((a, s) => a + s.entries.reduce((b, e) => b + e.sets.length, 0), 0) })
  }
  const first = out.findIndex(x => x.n)
  return first < 0 ? out.slice(-1) : out.slice(first)
}

export { EX, BY, RX }
