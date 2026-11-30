import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { applyTypeface, getStoredTypeface } from '@/lib/typefaces'

applyTypeface(getStoredTypeface())

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)