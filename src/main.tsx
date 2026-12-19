import '@fontsource-variable/dm-sans'
import '@fontsource-variable/lora'
import { lang, t } from './lib/language'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './tiqma.css'
import App from './App.tsx'

document.documentElement.lang = lang
document.title = t('Tiqma Japanese Learner – Lär dig japanska', 'Tiqma Japanese Learner – Learn Japanese')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
