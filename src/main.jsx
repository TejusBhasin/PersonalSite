import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { applyTypeface, getStoredTypeface } from '@/lib/typefaces'
import { applySiteTheme } from '@/hooks/useSiteTheme'

applyTypeface(getStoredTypeface())
applySiteTheme()

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)