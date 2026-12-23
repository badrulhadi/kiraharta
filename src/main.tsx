import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'
import { watchInstall } from './install'
import { startLanguage } from './useLanguage'

watchInstall()
startLanguage()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
