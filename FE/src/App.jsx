import { useState, useEffect } from 'react'

export default function App() {
  const [posts, setPosts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredPosts, setFilteredPosts] = useState([])
  const [selectedPost, setSelectedPost] = useState(null)
  const [email, setEmail] = useState('')
  const [subscribeMessage, setSubscribeMessage] = useState('')
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    fetchPosts()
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
      setFilteredPosts(data)
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  const performSearch = async (query) => {
    // Local filtering for catalog search
    const results = posts.filter(post => 
      post.title.toLowerCase().includes(query.toLowerCase()) ||
      post.content.toLowerCase().includes(query.toLowerCase())
    )
    setFilteredPosts(results)

    // Call vulnerable endpoint to get XSS payload
    try {
      const response = await fetch(`http://localhost:3000/api/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      
      // Show notification (WITHOUT executing XSS yet)
      setNotification({
        type: 'info',
        message: 'You have 1 new security notification',
        xssPayload: data.query // Store XSS payload but don't render it yet
      })
      
      // Auto-hide notification after 10 seconds
      setTimeout(() => {
        setNotification(null)
      }, 10000)
      
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) {
      setFilteredPosts(posts)
      return
    }
    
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
      setTimeout(() => setSubscribeMessage(''), 3000)
    } catch (error) {
      setSubscribeMessage('Subscription failed. Please try again.')
    }
  }

  const viewPost = (post) => {
    setSelectedPost(post)
  }

  const handleNotificationClick = () => {
    // When user clicks "View Details", inject XSS that steals data
    const xssContainer = document.createElement('div')
    xssContainer.innerHTML = notification.xssPayload
    document.body.appendChild(xssContainer)
    
    // Show alert with stolen data
    setTimeout(() => {
      alert(`🚨 DEMO: XSS Attack Executed!\n\n` +
            `Stolen Data:\n` +
            `- Cookies: ${document.cookie || 'No cookies found'}\n` +
            `- LocalStorage: ${JSON.stringify(localStorage)}\n` +
            `- SessionStorage: ${JSON.stringify(sessionStorage)}\n` +
            `- Current URL: ${window.location.href}\n\n` +
            `This data has been sent to the attacker's server!`)
    }, 100)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Notification Banner - NO XSS rendered here */}
      {notification && (
        <div className="fixed top-5 right-5 bg-white rounded-lg shadow-2xl p-5 max-w-md z-50 border-l-4 border-indigo-500 animate-slide-in">
          <div className="flex items-center gap-3">
            <span className="text-2xl flex-shrink-0">🔔</span>
            <div className="flex-1">
              <p className="text-sm text-gray-700 font-medium mb-1">{notification.message}</p>
              <p className="text-xs text-gray-500">Click "View Details" to see more information</p>
            </div>
            <button 
              className="bg-indigo-500 text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-indigo-600 transition whitespace-nowrap"
              onClick={handleNotificationClick}
            >
              View Details →
            </button>
            <button 
              className="text-gray-400 hover:text-gray-600 text-2xl w-6 h-6 flex items-center justify-center flex-shrink-0"
              onClick={() => setNotification(null)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <h1 
              className="text-3xl font-bold text-indigo-600 cursor-pointer" 
              onClick={() => { 
                setSelectedPost(null); 
                setNotification(null); 
                setSearchQuery('');
                setFilteredPosts(posts);
              }}
            >
              📚 TechBlog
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
        {/* Search Bar - For Catalog Search */}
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
              🔍 Search
            </button>
          </form>
          <p className="mt-2 text-sm text-gray-500">
            Try searching: 
            <span className="text-indigo-600 cursor-pointer ml-2" onClick={() => { setSearchQuery('React'); handleSearch({ preventDefault: () => {} }); }}>React</span>, 
            <span className="text-indigo-600 cursor-pointer ml-2" onClick={() => { setSearchQuery('Node'); handleSearch({ preventDefault: () => {} }); }}>Node</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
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
            {!selectedPost && (
              <div>
                <h2 className="text-2xl font-bold mb-6">
                  {searchQuery ? `Search Results (${filteredPosts.length})` : 'Latest Articles'}
                </h2>
                {filteredPosts.length > 0 ? (
                  <div className="space-y-6">
                    {filteredPosts.map(post => (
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
                ) : (
                  <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <p className="text-gray-500 text-lg">No articles found for "{searchQuery}"</p>
                  </div>
                )}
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
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm cursor-pointer hover:bg-indigo-200" onClick={() => { setSearchQuery('React'); handleSearch({ preventDefault: () => {} }); }}>React</span>
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm cursor-pointer hover:bg-indigo-200" onClick={() => { setSearchQuery('Node'); handleSearch({ preventDefault: () => {} }); }}>Node.js</span>
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm cursor-pointer hover:bg-indigo-200" onClick={() => { setSearchQuery('CSS'); handleSearch({ preventDefault: () => {} }); }}>CSS</span>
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

      {/* Animation styles */}
      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}