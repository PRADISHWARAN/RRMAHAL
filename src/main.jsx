import { createRoot } from 'react-dom/client'

// Self-hosted fonts (no third-party requests):
// Fraunces — the display serif, with optical sizes for huge editorial type
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/fraunces/full-italic.css'
// Alegreya Sans SC — true small caps for labels; Alegreya Sans for small text
import '@fontsource/alegreya-sans-sc/400.css'
import '@fontsource/alegreya-sans-sc/500.css'
import '@fontsource/alegreya-sans/400.css'
import '@fontsource/alegreya-sans/500.css'
// Tamil: Noto Serif Tamil for headings, Noto Sans Tamil for labels/body
import '@fontsource-variable/noto-serif-tamil/index.css'
import '@fontsource-variable/noto-sans-tamil/index.css'

import './styles/global.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<App />)
