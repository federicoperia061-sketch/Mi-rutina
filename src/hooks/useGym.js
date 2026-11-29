import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../supabase'
import { defaultPlan } from '../utils/training'

// Primero local, después la nube: todo se guarda al instante en el teléfono (funciona sin señal)
// y una cola de cambios pendientes se sube a Supabase cuando hay conexión.

const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin espacio o modo privado */ } }
}

const toRow = (uid, s) => ({ user_id: uid, id: s.id, date: s.date, day: s.day, day_name: s.dayName, routine: s.routine, entries: s.entries, saved_at: s.savedAt, updated_at: new Date().toISOString() })
const fromRow = r => ({ id: r.id, date: r.date, day: r.day, dayName: r.day_name, routine: r.routine, entries: r.entries, savedAt: r.saved_at })

// Supabase devuelve como máximo 1000 filas por consulta: se trae por páginas.
async function loadSessions(uid) {
  const rows = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('gym_sessions').select('*').eq('user_id', uid).order('date').order('id').range(from, from + 999)
    if (error) throw error
    rows.push(...data)
    if (data.length < 1000) break
  }
  return rows.map(fromRow)
}

export function useGym(user) {
  const uid = user?.id || 'local'
  const K = useCallback(k => `gym:${uid}:${k}`, [uid])
  const [plan, setPlan] = useState(() => ls.get(K('plan'), null) || defaultPlan())
  const [sessions, setSessions] = useState(() => ls.get(K('sessions'), []))
  const [sync, setSync] = useState({ status: 'idle', pending: ls.get(K('queue'), []).length })
  const busy = useRef(false)
  const state = useRef({ plan, sessions })
  state.current = { plan, sessions }

  // Al cambiar de usuario, cargar lo que hay en el teléfono para ese usuario.
  useEffect(() => {
    const p = ls.get(K('plan'), null) || defaultPlan()
    const s = ls.get(K('sessions'), [])
    setPlan(p); setSessions(s); state.current = { plan: p, sessions: s }
    setSync({ status: 'idle', pending: ls.get(K('queue'), []).length })
  }, [K])

  const enqueue = useCallback(op => {
    const q = ls.get(K('queue'), []).filter(o => !(o.t === op.t && o.id === op.id) && !(op.t !== 'plan' && o.t !== 'plan' && o.id === op.id))
    q.push({ ...op, v: Date.now() + Math.random() }); ls.set(K('queue'), q)
    setSync(s => ({ ...s, pending: q.length }))
  }, [K])

  const runSync = useCallback(async () => {
    if (!supabase || !user || busy.current) return
    if (!navigator.onLine) { setSync(s => ({ ...s, status: 'offline' })); return }
    busy.current = true
    setSync(s => ({ ...s, status: 'syncing' }))
    try {
      // 1) Subir los cambios pendientes, en orden.
      let q = ls.get(K('queue'), [])
      while (q.length) {
        const op = q[0]
        if (op.t === 'plan') {
          const { error } = await supabase.from('gym_plans').upsert({ user_id: user.id, plan: state.current.plan, updated_at: new Date().toISOString() })
          if (error) throw error
        } else if (op.t === 'sess') {
          const s = state.current.sessions.find(x => x.id === op.id)
          if (s) { const { error } = await supabase.from('gym_sessions').upsert(toRow(user.id, s)); if (error) throw error }
        } else if (op.t === 'del') {
          const { error } = await supabase.from('gym_sessions').delete().eq('user_id', user.id).eq('id', op.id)
          if (error) throw error
        }
        q = ls.get(K('queue'), []).filter(o => o.v !== op.v) // si se volvió a cambiar mientras subía, queda en la cola
        ls.set(K('queue'), q)
      }
      // 2) Bajar lo de la nube (por si cargaste desde otro dispositivo).
      const { data: pRow, error: pErr } = await supabase.from('gym_plans').select('plan').eq('user_id', user.id).maybeSingle()
      if (pErr) throw pErr
      const remote = await loadSessions(user.id)
      if (ls.get(K('queue'), []).length === 0) { // si mientras tanto cargaste algo, no pisarlo
        if (pRow?.plan?.routine) { setPlan(pRow.plan); ls.set(K('plan'), pRow.plan); state.current.plan = pRow.plan }
        else await supabase.from('gym_plans').upsert({ user_id: user.id, plan: state.current.plan })
        setSessions(remote); ls.set(K('sessions'), remote); state.current.sessions = remote
      }
      setSync({ status: 'ok', pending: ls.get(K('queue'), []).length, at: Date.now() })
    } catch (e) {
      setSync({ status: navigator.onLine ? 'error' : 'offline', pending: ls.get(K('queue'), []).length, msg: e?.message })
    } finally {
      busy.current = false
    }
  }, [K, user])

  // Sincronizar al abrir, al recuperar la conexión y al volver a la app.
  useEffect(() => {
    runSync()
    const onVis = () => { if (document.visibilityState === 'visible') runSync() }
    window.addEventListener('online', runSync)
    document.addEventListener('visibilitychange', onVis)
    return () => { window.removeEventListener('online', runSync); document.removeEventListener('visibilitychange', onVis) }
  }, [runSync])

  const savePlan = useCallback(np => {
    setPlan(np); ls.set(K('plan'), np); state.current.plan = np
    enqueue({ t: 'plan' }); runSync()
  }, [K, enqueue, runSync])

  const saveSession = useCallback(s => {
    const next = [...state.current.sessions.filter(x => x.id !== s.id), s]
    setSessions(next); ls.set(K('sessions'), next); state.current.sessions = next
    enqueue({ t: 'sess', id: s.id }); runSync()
  }, [K, enqueue, runSync])

  const deleteSession = useCallback(id => {
    const next = state.current.sessions.filter(x => x.id !== id)
    setSessions(next); ls.set(K('sessions'), next); state.current.sessions = next
    enqueue({ t: 'del', id }); runSync()
  }, [K, enqueue, runSync])

  return { plan, sessions, sync, savePlan, saveSession, deleteSession, runSync }
}
