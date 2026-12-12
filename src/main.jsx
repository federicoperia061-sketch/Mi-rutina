import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './themes.css'
import { applyTheme, savedTheme } from './components/Temas'

applyTheme(savedTheme(), !new URLSearchParams(location.search).get('estilo'))

ReactDOM.createRoot(document.getElementById('root')).render(<App />)

// Service worker: guarda la app en el teléfono para que abra sin conexión (solo en producción).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
