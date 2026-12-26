import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { applyStoredA11y } from './lib/a11y'

applyStoredA11y()

createRoot(document.getElementById('root')!).render(<App />)
