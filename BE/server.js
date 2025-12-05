import express from 'express'
import fetch from 'node-fetch'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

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
const performSearch = async (query) => {
  const results = posts.filter(post =>
    post.title.toLowerCase().includes(query.toLowerCase()) ||
    post.content.toLowerCase().includes(query.toLowerCase())
  )
  setFilteredPosts(results)
 
  try {
    const response = await fetch(`http://localhost:3000/api/search?q=${encodeURIComponent(query)}`)
    const data = await response.json()
    const sink = document.createElement('div')
    sink.textContent = data.query  // Menggunakan textContent, bukan innerHTML
    document.body.appendChild(sink)
  } catch (error) {
    console.error('Error calling /api/search:', error)
  }
}



// Newsletter subscription
app.post('/api/subscribe', (req, res) => {
  const { email } = req.body
  if (email && email.includes('@')) {
    res.json({ success: true, message: 'Thanks for subscribing!' })
  } else {
    res.status(400).json({ error: 'Invalid email' })
  }
})


const port = 3000
app.listen(port, () => console.log('TechBlog API on port', port))