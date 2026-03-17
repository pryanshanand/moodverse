import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'rgba(12,18,35,0.95)',
            color: '#f0f2ff',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(20px)',
            fontFamily: 'Syne, sans-serif',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#56cfe1', secondary: '#050810' } },
          error:   { iconTheme: { primary: '#ff4d6d', secondary: '#050810' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
