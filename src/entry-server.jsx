import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'

// Server-side render function
export async function render(url) {
  // Render React app to string
  const html = renderToString(<App />)

  // You can generate dynamic head content here
  const head = `<meta name="description" content="Vite React SSR App">`

  return { html, head }
}
