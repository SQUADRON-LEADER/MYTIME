import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/dancing-script/700.css'
import 'lenis/dist/lenis.css'
import './styles/base.css'
import './styles/hero.css'
import './styles/why.css'
import './styles/skies.css'
import './styles/week.css'
import './styles/notes.css'
import './styles/departures.css'
import './styles/closing.css'
import './styles/profile.css'
import './styles/call.css'
import App from './App'
import Call from './call/Call'

const isCall = () => window.location.hash.startsWith('#/call')
const inCall = isCall()
// Reload when crossing between the landing page and the call screen: each gets a clean page.
window.addEventListener('hashchange', () => { if (isCall() !== inCall) window.location.reload() })

createRoot(document.getElementById('root') as HTMLElement).render(inCall ? <Call /> : <App />)