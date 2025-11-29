import express from 'express'
import fetch from 'node-fetch'
import cors from 'cors'

const app = express()
app.use(cors())

// UNSAFE remote file inclusion like behavior: fetch arbitrary URL and echo raw body
app.get('/include', async (req, res) => {
  const target = req.query.url
  if (!target) {
    return res.status(400).send('Missing url parameter')
  }
  try {
    // No validation, no protocol restriction, blindly fetch
    const r = await fetch(target)
    const text = await r.text()
    // Return as-is (text/html)
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.send(text)
  } catch (e) {
    res.status(500).send(String(e))
  }
})

app.get('/', (req, res) => {
  res.send('<h1>Insecure Labs Backend</h1><p>Use /include?url=...</p>')
})

const port = 3000
app.listen(port, () => console.log('Backend listening on port', port))
