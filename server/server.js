// server/server.js
// ==================
// Express SSR server for Vite + React
// Works for Dev (HMR) and Production

import fs from 'node:fs/promises'
import express from 'express'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const port = process.env.PORT || 5173
const isProduction = process.env.NODE_ENV === 'production'

const app = express()
let vite

// ==================
// DEVELOPMENT MODE
// ==================
if (!isProduction) {
  const { createServer } = await import('vite')
  vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom'
  })
  app.use(vite.middlewares)
}

// ==================
// PRODUCTION MODE
// ==================
if (isProduction) {
  const compression = (await import('compression')).default
  const sirv = (await import('sirv')).default

  // Serve static assets from dist/client
  app.use(compression())
  app.use(
    sirv(join(__dirname, '../dist/client'), { extensions: ['js', 'css'] })
  )
}

// ==================
// CATCH-ALL SSR ROUTE
// ==================
// FIX: Use `app.use` without a path to avoid PathError in Express 5 / path-to-regexp
app.use(async (req, res, next) => {
  try {
    const url = req.originalUrl

    let template, render

    if (!isProduction) {
      // DEV: Read index.html and load server entry via Vite
      template = await fs.readFile(join(__dirname, '../index.html'), 'utf-8')
      template = await vite.transformIndexHtml(url, template)
      render = (await vite.ssrLoadModule('/src/entry-server.jsx')).render
    } else {
      // PROD: Use pre-built template and server bundle
      template = await fs.readFile(join(__dirname, '../dist/client/index.html'), 'utf-8')
      const serverEntryPath = pathToFileURL(join(__dirname, '../dist/server/entry-server.js')).href
      render = (await import(serverEntryPath)).render
    }

    // Render HTML using SSR
    const { html, head } = await render(url)
    const finalHtml = template
      .replace('<!--app-head-->', head)
      .replace('<!--app-html-->', html)

    res.status(200).set({ 'Content-Type': 'text/html' }).send(finalHtml)
  } catch (e) {
    vite?.ssrFixStacktrace?.(e)
    console.error(e)
    next(e)
  }
})

// ==================
// START SERVER
// ==================
app.listen(port, () => {
  console.log(`✅ SSR server running at http://localhost:${port}`)
})
