import { useState, useEffect } from 'react'

export default function App() {
  const [posts, setPosts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchData, setSearchData] = useState(null)
  const [selectedPost, setSelectedPost] = useState(null)
  const [email, setEmail] = useState('')
  const [subscribeMessage, setSubscribeMessage] = useState('')

  useEffect(() => {
    fetchPosts()
    // Check if there's a search query in URL on page load
    const urlParams = new URLSearchParams(window.location.search)
    const queryParam = urlParams.get('search')
    if (queryParam) {
      setSearchQuery(queryParam)
      performSearch(queryParam)
    }
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/posts')
      const data = await response.json()
      setPosts(data)
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  const performSearch = async (query) => {
    try {
      const response = await fetch(`http://localhost:3000/api/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      setSearchData(data)
      setSelectedPost(null)
    } catch (error) {
      console.error('Error searching:', error)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    
    // Update URL with search query
    const url = new URL(window.location)
    url.searchParams.set('search', searchQuery)
    window.history.pushState({}, '', url)
    
    performSearch(searchQuery)
  }

  const handleSubscribe = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:3000/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const data = await response.json()
      if (response.ok) {
        setSubscribeMessage(data.message)
        setEmail('')
      } else {
        setSubscribeMessage(data.error)
      }
    } catch (error) {
      setSubscribeMessage('Subscription failed. Please try again.')
    }
  }

  const viewPost = (post) => {
    setSelectedPost(post)
    setSearchData(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-indigo-600 cursor-pointer" onClick={() => { setSelectedPost(null); setSearchData(null); }}>
              TechBlog
            </h1>
            <nav className="flex gap-6">
              <a href="#" className="text-gray-600 hover:text-indigo-600">Home</a>
              <a href="#" className="text-gray-600 hover:text-indigo-600">About</a>
              <a href="#" className="text-gray-600 hover:text-indigo-600">Contact</a>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              Search
            </button>
          </form>
          <p className="mt-2 text-sm text-gray-500">
            Try searching: <span className="text-indigo-600 cursor-pointer" onClick={() => { setSearchQuery('React'); handleSearch({preventDefault: () => {}}); }}>React</span>, <span className="text-indigo-600 cursor-pointer" onClick={() => { setSearchQuery('Node'); handleSearch({preventDefault: () => {}}); }}>Node</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Search Results - VULNERABLE XSS */}
            {searchData && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-2xl font-bold mb-4">Search Results</h2>
                {/* CRITICAL XSS VULNERABILITY: User input rendered without sanitization */}
                <div className="text-gray-600 mb-4 p-3 bg-blue-50 border-l-4 border-blue-500">
                  <div dangerouslySetInnerHTML={{ __html: `You searched for: <strong class="text-blue-700">${searchData.query}</strong>` }} />
                </div>
                <p className="text-sm text-gray-500 mb-4">Found {searchData.count} articles</p>
                
                {searchData.results.length > 0 ? (
                  <div className="space-y-4">
                    {searchData.results.map(post => (
                      <div key={post.id} className="border-b pb-4">
                        <h3 
                          className="text-xl font-semibold text-indigo-600 cursor-pointer hover:underline"
                          onClick={() => viewPost(post)}
                        >
                          {post.title}
                        </h3>
                        <p className="text-sm text-gray-500">{post.date} • {post.author}</p>
                        <p className="text-gray-700 mt-2">{post.excerpt}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No articles found matching your search.</p>
                )}
              </div>
            )}

            {/* Single Post View */}
            {selectedPost && (
              <div className="bg-white rounded-lg shadow-md p-8">
                <h1 className="text-3xl font-bold mb-4">{selectedPost.title}</h1>
                <p className="text-gray-500 mb-6">{selectedPost.date} • By {selectedPost.author}</p>
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed">{selectedPost.content}</p>
                </div>
                <button
                  onClick={() => setSelectedPost(null)}
                  className="mt-6 text-indigo-600 hover:underline"
                >
                  ← Back to articles
                </button>
              </div>
            )}

            {/* Blog Posts Grid */}
            {!searchData && !selectedPost && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Latest Articles</h2>
                <div className="space-y-6">
                  {posts.map(post => (
                    <div key={post.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                      <h3 
                        className="text-2xl font-semibold text-indigo-600 mb-2 cursor-pointer hover:underline"
                        onClick={() => viewPost(post)}
                      >
                        {post.title}
                      </h3>
                      <p className="text-sm text-gray-500 mb-3">{post.date} • By {post.author}</p>
                      <p className="text-gray-700 mb-4">{post.excerpt}</p>
                      <button
                        onClick={() => viewPost(post)}
                        className="text-indigo-600 hover:underline font-medium"
                      >
                        Read more →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Newsletter */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4">Subscribe to Newsletter</h3>
              <p className="text-gray-600 mb-4">Get the latest articles delivered to your inbox.</p>
              <form onSubmit={handleSubscribe}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  className="w-full px-4 py-2 border rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  Subscribe
                </button>
              </form>
              {subscribeMessage && (
                <p className="mt-3 text-sm text-green-600">{subscribeMessage}</p>
              )}
            </div>

            {/* Popular Tags */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4">Popular Tags</h3>
              <div className="flex flex-wrap gap-2">
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">React</span>
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">Node.js</span>
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">CSS</span>
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">JavaScript</span>
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">Web Dev</span>
              </div>
            </div>

            {/* About */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4">About TechBlog</h3>
              <p className="text-gray-600">
                Your go-to resource for web development tutorials, tips, and best practices.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white mt-12 py-8 border-t">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2025 TechBlog. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}