import fs from 'node:fs/promises'
import express from 'express'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Resolve __dirname in ES module
const __dirname = dirname(fileURLToPath(import.meta.url))

// Constants
const isProduction = process.env.NODE_ENV === 'production'
const port = process.env.PORT || 5173
const base = process.env.BASE || '/'

// Cached production assets
const templateHtml = isProduction
  ? await fs.readFile(join(__dirname, 'index.html'), 'utf-8')
  : ''

// Create HTTP server
const app = express()

// Add Vite or respective production middlewares
/** @type {import('vite').ViteDevServer | undefined} */
let vite
if (!isProduction) {
  const { createServer } = await import('vite')
  vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    base,
  })
  app.use(vite.middlewares)
} else {
  const compression = (await import('compression')).default
  const sirv = (await import('sirv')).default
  app.use(compression())
  app.use(base, sirv(join(__dirname, 'dist/client'), { extensions: [] }))
}

// Serve HTML
app.use('*all', async (req, res) => {
  try {
    const url = req.originalUrl.replace(base, '')

    let template
    let render
    if (!isProduction) {
      // Development mode: read fresh template and load server module via Vite
      template = await fs.readFile(join(__dirname, 'index.html'), 'utf-8')
      template = await vite.transformIndexHtml(url, template)
      render = (await vite.ssrLoadModule('/src/entry-server.jsx')).render
    } else {
      // Production mode: use cached template and built server module
      template = templateHtml
      render = (await import(join(__dirname, 'dist/server/entry-server.js'))).render
    }

    const rendered = await render(url)

    const html = template
      .replace('<!--app-head-->', rendered.head ?? '')
      .replace('<!--app-html-->', rendered.html ?? '')

    res.status(200).set({ 'Content-Type': 'text/html' }).send(html)
  } catch (e) {
    vite?.ssrFixStacktrace?.(e)
    console.log(e.stack)
    res.status(500).end(e.stack)
  }
})

// Start HTTP server
app.listen(port, () => {
  console.log(`✅ Server started at http://localhost:${port}`)
})
