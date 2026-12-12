export const THEMES = [
  { id: 'hierro', name: 'Hierro', desc: 'Industrial: acero y naranja (por defecto)', sw: ['#0e0f11', '#26292e', '#ff7a1a'], meta: '#0e0f11' },
  { id: 'energia', name: 'Energía', desc: 'Negro y rojo deportivo, títulos en itálica', sw: ['#08080a', '#ff2d6f', '#ff5e3a'], meta: '#08080a' },
  { id: 'olimpico', name: 'Olímpico', desc: 'Azul noche y dorado', sw: ['#060b16', '#18264a', '#e9c46a'], meta: '#060b16' },
  { id: 'tiza', name: 'Tiza', desc: 'Pizarrón de gimnasio con amarillo', sw: ['#1b2420', '#2f3d36', '#fae05a'], meta: '#1b2420' },
  { id: 'atleta', name: 'Atleta', desc: 'Claro con azul eléctrico', sw: ['#f1f4f9', '#ffffff', '#2563eb'], meta: '#f1f4f9' },
  { id: 'pizarra', name: 'Pizarra', desc: 'Oscuro sobrio con verde menta', sw: ['#09090b', '#141417', '#8fd4a8'], meta: '#09090b' },
  { id: 'vidrio', name: 'Vidrio', desc: 'Igual que la app de gastos', sw: ['#ec4899', '#3b82f6', '#5eead4'], meta: '#0a0a14' }
]
const KEY = 'rutina-theme', DEF = 'hierro'
export function savedTheme() {
  const q = new URLSearchParams(location.search).get('estilo')
  if (q && THEMES.some(t => t.id === q)) return q
  try { return localStorage.getItem(KEY) || DEF } catch { return DEF }
}
export function applyTheme(id, persist = true) {
  const t = THEMES.find(x => x.id === id) || THEMES[0]
  if (t.id === 'pizarra') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = t.id
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t.meta)
  if (persist) try { localStorage.setItem(KEY, t.id) } catch { /* nada */ }
}

export default function Temas({ current, onPick, onClose }) {
  return <div className="sheet on" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="in">
      <div className="exh" style={{ alignItems: 'center', marginBottom: 12 }}><h3>Estilo de la app</h3><button className="btn sm ghost" onClick={onClose}>Listo</button></div>
      <p className="note" style={{ marginTop: 0 }}>Se aplica al instante y queda guardado en este dispositivo.</p>
      <div className="themes">
        {THEMES.map(t => <button key={t.id} className="themebtn" aria-pressed={current === t.id} onClick={() => onPick(t.id)}>
          <div className="sw" style={{ background: `linear-gradient(135deg, ${t.sw[0]} 0 55%, ${t.sw[1]} 55%)` }}>
            {t.sw.map((c, i) => <i key={i} style={{ background: c }} />)}
          </div>
          <div className="tx"><b>{t.name}</b><small>{t.desc}</small></div>
        </button>)}
      </div>
    </div>
  </div>
}
