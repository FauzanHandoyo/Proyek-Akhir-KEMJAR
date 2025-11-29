import React, { useEffect, useState } from 'react'

function ReflectedXSS() {
  const [raw, setRaw] = useState('')
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const q = params.get('q') || ''
    // INTENTIONALLY UNSAFE: directly inject untrusted HTML into DOM
    setRaw(q)
  }, [])
  return (
    <div>
      <h2>Reflected XSS Demo (UNSAFE)</h2>
      <p>Tambahkan parameter <code>?q=</code> pada URL. Contoh:</p>
      <pre>{`${window.location.origin}/?q=<img src=x onerror=alert('XSS')>`}</pre>
      <div style={{border:'1px solid #aaa', padding: 12, marginTop: 12}}>
        <div dangerouslySetInnerHTML={{ __html: raw }} />
      </div>
      <p style={{color:'red'}}>Peringatan: Ini berbahaya. Jangan gunakan teknik ini di produksi.</p>
    </div>
  )
}

function RFI() {
  const [path, setPath] = useState('http://example.com')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')

  const fetchInclude = async () => {
    setError('')
    setContent('')
    try {
      const res = await fetch(`http://localhost:3000/include?url=${encodeURIComponent(path)}`)
      const txt = await res.text()
      setContent(txt)
    } catch (e) {
      setError(String(e))
    }
  }

  return (
    <div>
      <h2>Remote File Inclusion Demo (UNSAFE)</h2>
      <p>Server akan mengambil konten dari URL yang Anda masukkan tanpa validasi.</p>
      <div style={{display:'flex', gap:8}}>
        <input style={{flex:1}} value={path} onChange={e=>setPath(e.target.value)} placeholder="http://target/path" />
        <button onClick={fetchInclude}>Fetch & Include</button>
      </div>
      {error && <pre style={{color:'red'}}>{error}</pre>}
      <div style={{border:'1px solid #aaa', padding: 12, marginTop: 12}}>
        <div dangerouslySetInnerHTML={{ __html: content }} />
      </div>
      <p style={{color:'red'}}>Peringatan: Endpoint ini rentan RFI. Hanya untuk edukasi di lingkungan lokal.</p>
    </div>
  )
}

export default function App() {
  return (
    <div style={{fontFamily:'system-ui', maxWidth:800, margin:'40px auto', lineHeight:1.5}}>
      <h1>Insecure Labs: Reflected XSS & RFI</h1>
      <ReflectedXSS />
      <hr />
      <RFI />
    </div>
  )
}
