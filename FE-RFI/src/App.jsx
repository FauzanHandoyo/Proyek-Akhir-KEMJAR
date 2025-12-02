import { useState, useEffect } from 'react'

export default function App() {
  const [announcements, setAnnouncements] = useState([])
  const [selectedNews, setSelectedNews] = useState(null)

  const API_BASE = 'http://localhost:4000'

  useEffect(() => {
    loadAnnouncements()
    
    // VULNERABILITY: Load content from URL parameter (Common RFI)
    const params = new URLSearchParams(window.location.search)
    const page = params.get('page')
    
    if (page) {
      console.log('[VULNERABLE] Loading page from parameter:', page)
      loadPageContent(page)
    }
  }, [])

  const loadAnnouncements = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/files`)
      const data = await response.json()
      setAnnouncements(data.map(f => ({
        id: f.id,
        title: f.name.replace(/\.\w+$/, ''),
        date: '2 Desember 2025',
        category: f.type
      })))
    } catch (error) {
      console.error('Error:', error)
    }
  }

  // VULNERABILITY: No validation on URL parameter
  const loadPageContent = async (pageUrl) => {
    try {
      const response = await fetch(`${API_BASE}/api/load?url=${encodeURIComponent(pageUrl)}`)
      const content = await response.text()
      
      setSelectedNews({
        title: 'Konten Eksternal',
        content: content
      })
    } catch (error) {
      console.error('Error loading page:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-green-700 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center">
              <span className="text-green-700 text-2xl font-bold">KT</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold">Karang Taruna Sejahtera</h1>
              <p className="text-green-100 text-sm">Desa Maju Bersama</p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-8 py-4">
            <a href="?" className="text-gray-700 hover:text-green-700 font-medium">Beranda</a>
            <a href="?page=kegiatan" className="text-gray-700 hover:text-green-700 font-medium">Kegiatan</a>
            <a href="?page=profil" className="text-gray-700 hover:text-green-700 font-medium">Profil</a>
            <a href="?page=galeri" className="text-gray-700 hover:text-green-700 font-medium">Galeri</a>
            <a href="?page=kontak" className="text-gray-700 hover:text-green-700 font-medium">Kontak</a>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2">
            {/* Hero Banner */}
            <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-lg p-8 text-white mb-6">
              <h2 className="text-3xl font-bold mb-2">Selamat Datang</h2>
              <p className="text-green-100">Portal Resmi Karang Taruna Desa Sejahtera</p>
            </div>

            {/* News/Content Section */}
            {selectedNews ? (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <button 
                  onClick={() => setSelectedNews(null)}
                  className="text-green-600 hover:text-green-800 mb-4 text-sm"
                >
                  ← Kembali
                </button>
                <h2 className="text-2xl font-bold mb-4">{selectedNews.title}</h2>
                <div 
                  className="prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: selectedNews.content }}
                />
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-xl font-bold mb-4">Pengumuman Terbaru</h2>
                <div className="space-y-4">
                  {announcements.map(item => (
                    <div key={item.id} className="border-l-4 border-green-600 pl-4 py-2 hover:bg-gray-50">
                      <h3 className="font-semibold text-gray-800">{item.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        📅 {item.date} • 📂 {item.category}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* About Section */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">Tentang Kami</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Karang Taruna Sejahtera adalah organisasi kepemudaan yang bergerak dalam 
                bidang pemberdayaan masyarakat dan pengembangan potensi pemuda di Desa Sejahtera.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Dengan semangat gotong royong, kami aktif mengadakan berbagai kegiatan 
                sosial, pendidikan, dan pengembangan keterampilan untuk generasi muda.
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Links */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-bold text-gray-800 mb-4">Menu Cepat</h3>
              <div className="space-y-2">
                <a href="?page=pendaftaran" className="block p-3 bg-gray-50 rounded hover:bg-green-50 transition">
                  <span className="text-gray-700">📝 Pendaftaran Anggota</span>
                </a>
                <a href="?page=kalender" className="block p-3 bg-gray-50 rounded hover:bg-green-50 transition">
                  <span className="text-gray-700">📅 Kalender Kegiatan</span>
                </a>
                <a href="?page=struktur" className="block p-3 bg-gray-50 rounded hover:bg-green-50 transition">
                  <span className="text-gray-700">👥 Struktur Organisasi</span>
                </a>
                <a href="?page=dokumentasi" className="block p-3 bg-gray-50 rounded hover:bg-green-50 transition">
                  <span className="text-gray-700">📸 Dokumentasi</span>
                </a>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-green-600 text-white rounded-lg shadow-md p-6">
              <h3 className="font-bold mb-4">Statistik</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>Anggota Aktif</span>
                  <span className="text-2xl font-bold">87</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Kegiatan 2025</span>
                  <span className="text-2xl font-bold">24</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Program Sosial</span>
                  <span className="text-2xl font-bold">15</span>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-bold text-gray-800 mb-4">Kontak</h3>
              <div className="space-y-3 text-sm">
                <p className="text-gray-700">
                  📍 Jl. Pemuda No. 45<br/>
                  Desa Sejahtera, Kab. Makmur
                </p>
                <p className="text-gray-700">
                  📧 info@karangtarunasejahtera.id
                </p>
                <p className="text-gray-700">
                  📱 0812-3456-7890
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p>&copy; 2025 Karang Taruna Sejahtera. All rights reserved.</p>
          <p className="text-xs text-gray-400 mt-2">Desa Sejahtera, Kabupaten Makmur</p>
        </div>
      </footer>
    </div>
  )
}