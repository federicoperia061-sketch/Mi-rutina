export const fu = v => v == null ? '—' : '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const fp = v => v == null ? '—' : (v >= 0 ? '+' : '') + v.toFixed(2) + '%'
export const gid = () => crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substr(2, 9)

export const AT = [
  { value: 'stock_us', label: 'Acción US' },
  { value: 'cedear', label: 'Cedear' },
  { value: 'etf', label: 'ETF' },
  { value: 'crypto', label: 'Crypto' },
  { value: 'cash', label: 'Cash' }
]

export const SECTORS = ['Tecnología', 'Finanzas', 'Salud', 'Energía', 'Consumo Discrecional', 'Consumo Básico', 'Industria', 'Materiales', 'Real Estate', 'Comunicaciones', 'Utilities', 'Crypto', 'Otro']

/* Theme — Editorial minimalista */
export const DBG = '#0c0c0e'
export const CBG = '#111113'
export const BDR = 'rgba(255,255,255,.08)'
export const T1 = '#f2f2f0'
export const T2 = '#9a9a97'
export const T3 = '#6b6b6b'
export const GRN = '#8fd4a8'
export const RED = '#f0918e'
export const BLU = '#8ab4f0'
export const AMB = '#f0c96b'
export const PUR = '#b3a9e8'
export const M = "'IBM Plex Mono', monospace"
export const FN = "'Inter Tight', sans-serif"
export const PAL = ['#b3a9e8', '#8fd4a8', '#f0918e', '#f0c96b', '#8ab4f0', '#e0a9d4', '#7ecbc4', '#d4a373', '#a8d4b8', '#c4a8d4', '#d4c48f', '#8fb8d4']
export const cs = { background: CBG, border: '1px solid ' + BDR }
export const ls = { display: 'block', fontSize: 10, color: T3, marginBottom: 6, fontFamily: FN, textTransform: 'uppercase', letterSpacing: '.6px', fontWeight: 600 }
export const is = { background: 'transparent', border: '1px solid ' + BDR, borderRadius: 6, padding: '10px 12px', color: T1, fontSize: 14, outline: 'none', fontFamily: FN, width: '100%', boxSizing: 'border-box' }
