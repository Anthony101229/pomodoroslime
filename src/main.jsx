import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './App.css'
import App from './App.jsx'
import Preview from './Preview.jsx'

const isPreview = new URLSearchParams(window.location.search).has('preview')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isPreview ? <Preview /> : <App />}
  </StrictMode>,
)
