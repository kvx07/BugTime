import { createRoot } from 'react-dom/client'
import App from './App'

const art = document.querySelector<HTMLLinkElement>('#city')!
document.documentElement.style.setProperty('--scene', 'url("' + art.href + '")')
createRoot(document.getElementById('root')!).render(<App />)
