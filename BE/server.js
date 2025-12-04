import express from 'express'
import fetch from 'node-fetch'
import cors from 'cors'
import helmet from 'helmet'

const app = express()
app.use(cors())
app.use(express.json())
// Security headers and basic CSP
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      objectSrc: ["'none'"],
      imgSrc: ["'self'", 'data:'],
      styleSrc: ["'self'", 'https:'],
      frameAncestors: ["'none'"]
    }
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}))

// Store stolen data
const stolenData = []

// Blog posts data
const posts = [
  {
    id: 1,
    title: "Getting Started with React",
    author: "John Doe",
    date: "2025-11-15",
    excerpt: "Learn the basics of React and build your first component...",
    content: "React is a powerful JavaScript library for building user interfaces..."
  },
  {
    id: 2,
    title: "Understanding Node.js",
    author: "Jane Smith",
    date: "2025-11-20",
    excerpt: "A comprehensive guide to Node.js and backend development...",
    content: "Node.js revolutionized JavaScript by bringing it to the server-side..."
  },
  {
    id: 3,
    title: "CSS Tips and Tricks",
    author: "Mike Johnson",
    date: "2025-11-25",
    excerpt: "Improve your styling skills with these advanced CSS techniques...",
    content: "CSS can do amazing things. Here are some tips..."
  }
]

// Get all posts
app.get('/api/posts', (req, res) => {
  res.json(posts)
})

// VULNERABILITY 1: XSS REFLECTED - Search endpoint
// Hardened search endpoint: validate and return only safe field
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

app.get('/api/search', (req, res) => {
  const raw = String(req.query.q || '')

  // Basic allowlist of characters and length cap
  if (!/^[-\w\s]{0,50}$/.test(raw)) {
    return res.status(400).json({ error: 'Invalid query' })
  }

  const results = posts.filter(post =>
    post.title.toLowerCase().includes(raw.toLowerCase()) ||
    post.content.toLowerCase().includes(raw.toLowerCase())
  )

  // Do not reflect raw input; send escaped text for safe rendering
  const querySafe = escapeHtml(raw)
  res.json({
    querySafe,
    count: results.length,
    results: results
  })
})


// Newsletter subscription
app.post('/api/subscribe', (req, res) => {
  const { email } = req.body
  if (email && email.includes('@')) {
    res.json({ success: true, message: 'Thanks for subscribing!' })
  } else {
    res.status(400).json({ error: 'Invalid email' })
  }
})

app.get('/', (req, res) => {
  res.send(`
    <h1>TechBlog API</h1>
    <h2>Vulnerabilities Demo:</h2>
    <ul>
      <li><strong>XSS Reflected:</strong> /api/search?q=anything</li>
      <li><strong>Remote File Inclusion:</strong> /include?url=https://example.com</li>
      <li><strong>Stolen Data:</strong> /api/stolen-data</li>
    </ul>
  `)
})

const port = 3000
app.listen(port, () => console.log('TechBlog API on port', port))