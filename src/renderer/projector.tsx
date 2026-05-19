import React from 'react'
import ReactDOM from 'react-dom/client'
import ProjectorApp from './projector/ProjectorApp'
import './styles/globals.css'

window.addEventListener('error', (e) => {
  console.error('[projector error]', e.error ?? e.message)
})
window.addEventListener('unhandledrejection', (e) => {
  console.error('[projector unhandled rejection]', e.reason)
})

ReactDOM.createRoot(document.getElementById('projector-root')!).render(
  <React.StrictMode>
    <ProjectorApp />
  </React.StrictMode>
)
