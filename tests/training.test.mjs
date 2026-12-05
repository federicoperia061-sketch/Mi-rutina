// node tests/training.test.mjs
import assert from 'node:assert/strict'
import { EX, BY, TPL, START } from '../src/data/exercises.js'
import { candidates, generateRoutine, defaultPlan, suggest, nextDay, lastFor, seriesFor, weeks, weekStart, num, routineExIds } from '../src/utils/training.js'

let n = 0
const t = (name, fn) => { fn(); n++; console.log('ok -', name) }

t('repertorio de 75 ejercicios con ids únicos', () => {
  assert.equal(EX.length, 75)
  assert.equal(new Set(EX.map(e => e.id)).size, 75)
})
t('la rutina inicial usa ejercicios que existen y respetan su hueco', () => {
  START.forEach((d, i) => d.forEach((id, j) => {
    assert.ok(BY[id], id)
    assert.ok(candidates(TPL[i].slots[j]).some(e => e.id === id), `${id} no entra en ${TPL[i].slots[j]}`)
  }))
})
t('rutina nueva: respeta huecos, sin repetidos por día, y cambia la mayoría de los ejercicios', () => {
  const plan = defaultPlan()
  for (let k = 0; k < 50; k++) {
    const r = generateRoutine(plan)
    r.days.forEach((d, i) => {
      assert.equal(d.items.length, TPL[i].slots.length)
      assert.equal(new Set(d.items.map(x => x.ex)).size, d.items.length)
      d.items.forEach(it => assert.ok(candidates(it.slot).some(e => e.id === it.ex)))
    })
    const cur = routineExIds(plan.routine)
    const same = r.days.flatMap(d => d.items).filter(it => cur.has(it.ex)).length
    assert.ok(same <= 2, 'repite ' + same) // solo se repite donde no hay alternativa (ej. sillón de cuádriceps)
  }
})
t('progresión doble', () => {
  const ex = BY['press-inclinado-con-mancuernas']
  assert.deepEqual(suggest(ex, { sets: [{ w: 22.5, r: 8 }, { w: 22.5, r: 8 }, { w: 22.5, r: 8 }] }), { up: true, w: 25 })
  assert.deepEqual(suggest(ex, { sets: [{ w: 22.5, r: 8 }, { w: 22.5, r: 7 }, { w: 22.5, r: 6 }] }), { up: false, w: 22.5 })
  assert.deepEqual(suggest(ex, { sets: [{ w: 10, r: 8 }, { w: 10, r: 8 }, { w: 10, r: 8 }] }), { up: true, w: 11 })
  assert.deepEqual(suggest(ex, { sets: [{ w: 100, r: 8 }, { w: 100, r: 8 }, { w: 100, r: 9 }] }), { up: true, w: 102.5 })
  assert.equal(suggest(ex, null), null)
})
t('día que toca, último registro y series', () => {
  const plan = defaultPlan()
  const ss = [
    { id: 'a', date: '2026-11-10', day: 0, routine: 'r0', entries: [{ ex: 'x', sets: [{ w: 20, r: 8 }] }] },
    { id: 'b', date: '2026-11-12', day: 1, routine: 'r0', entries: [{ ex: 'x', sets: [{ w: 22.5, r: 6 }, { w: 20, r: 8 }] }] }
  ]
  assert.equal(nextDay([], plan.routine), 0)
  assert.equal(nextDay(ss, plan.routine), 2)
  assert.equal(lastFor(ss, 'x').date, '2026-11-12')
  assert.equal(lastFor(ss, 'x', '2026-11-12').date, '2026-11-10')
  const sr = seriesFor(ss, 'x')
  assert.equal(sr.length, 2); assert.equal(sr[1].best, 160); assert.equal(sr[1].vol, 22.5 * 6 + 160); assert.equal(sr[1].avg, (135 + 160) / 2); assert.deepEqual(sr[1].pr, [135, 160])
})
t('semanas', () => {
  assert.equal(weekStart('2026-11-27'), '2026-11-23') // viernes -> lunes
  assert.equal(weekStart('2026-11-23'), '2026-11-23')
  const w = weeks([{ date: '2026-11-17', entries: [{ sets: [1, 2, 3] }] }], '2026-11-27')
  assert.equal(w.length, 2); assert.equal(w[0].n, 1); assert.equal(w[0].sets, 3); assert.equal(w[1].current, true)
})
t('números con coma', () => { assert.equal(num('22,5'), 22.5); assert.equal(num(''), null); assert.equal(num('x'), null) })
console.log(`\n${n} tests ok`)
