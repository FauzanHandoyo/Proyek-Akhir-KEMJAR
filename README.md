# Insecure Labs (Educational Only)

Demo lokal untuk memahami dua celah umum:

1. Reflected XSS – input (contoh parameter `q`) dipantulkan kembali dan di-render tanpa proses encoding/sanitasi, memungkinkan eksekusi JavaScript berbahaya.
2. Remote File Inclusion (RFI/SSRF) – backend mengambil konten dari URL arbitrer dan mengirimkannya mentah ke browser.

## Peringatan
Semua kode **sengaja tidak aman**. Jalankan hanya di mesin lokal terisolasi. Jangan deploy ke internet publik.

## Menjalankan
### Backend
```powershell
cd BE
npm install
npm start
```
### Frontend
Dalam terminal terpisah:
```powershell
cd FE
npm install
npm run dev
```
Buka: `http://localhost:5173/`

### Uji Reflected XSS
Tambahkan payload di URL:
```
http://localhost:5173/?q=<img src=x onerror=alert('XSS')>
```
Browser akan menjalankan `alert()`.

### Uji Remote File Inclusion
Pada bagian RFI di halaman, masukkan URL contoh:
```
https://example.com
```
Atau host file HTML sederhana di tempat lain lalu masukkan URL-nya.

## Solusi Menutup Celah Reflected XSS
Implementasikan langkah-langkah berikut (direkomendasikan diterapkan bersama, bukan parsial):

### 1. Jangan Render Input Mentah
Pastikan backend tidak pernah mengirimkan kembali nilai user tanpa encoding. Sebagai contoh ubah endpoint `/api/search`:
```js
// Sebelumnya (rentan)
res.json({ query: req.query.q })

// Sesudah (hilangkan pantulan atau kirim versi ter-encode)
import { escape } from 'lodash-es' // atau library lain
res.json({ querySafe: escape(String(req.query.q || '')) })
```
Di frontend, tampilkan `querySafe` sebagai teks biasa, jangan gunakan `dangerouslySetInnerHTML`.

### 2. Gunakan Encoding/ Sanitasi Output di Frontend
Jika tetap perlu menampilkan HTML yang dikirim user (biasanya tidak), sanitasi:
```js
import DOMPurify from 'dompurify'
const safe = DOMPurify.sanitize(untrustedHtml, { USE_PROFILES: { html: true } })
```
Render `safe`, bukan input mentah.

### 3. Content Security Policy (CSP)
Tambahkan header di backend (contoh Express + helmet):
```js
import helmet from 'helmet'
app.use(helmet({
	contentSecurityPolicy: {
		directives: {
			defaultSrc: ["'self'"],
			scriptSrc: ["'self'", "'nonce-xyz'"],
			objectSrc: ["'none'"],
			imgSrc: ["'self'", 'data:'],
			styleSrc: ["'self'", 'https:', "'unsafe-inline'"],
			frameAncestors: ["'none'"]
		}
	}
}))
```
Gunakan nonce dinamis untuk skrip inline agar payload XSS tanpa nonce gagal dijalankan.

### 4. Hindari Inline Event Handler
Jangan gunakan `onerror="..."`, `onclick="..."` dalam HTML. Pakai addEventListener di kode JS terpisah.

### 5. Validasi & Normalisasi Input
Batasi panjang query, karakter yang diterima (misal hanya huruf, angka, spasi):
```js
const q = String(req.query.q || '')
if (!/^[-\w\s]{0,50}$/.test(q)) return res.status(400).json({ error: 'Invalid query' })
```

### 6. Audit Penggunaan `dangerouslySetInnerHTML`
Lakukan grep berkala terhadap komponen React yang memakai API tersebut; ganti dengan rendering teks biasa.

### 7. Pisahkan Data dari Presentasi
Kirimkan hanya data mentah (title, content plain text) lalu format di frontend. Hindari mengirim HTML yang berasal dari user kecuali melalui pipeline sanitasi ketat.

### 8. Gunakan Security Headers Tambahan
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` untuk membatasi API browser.

### 9. Monitoring & Log
Catat request yang mengandung pola `<script`, `onerror=`, `javascript:` untuk analisis anomali. Jangan otomatis mem-block tanpa konteks (hindari false positive) namun jadikan alert.

### 10. Uji Otomatis
Tambahkan test yang memanggil `/api/search?q=<img src=x onerror=alert(1)>` dan memverifikasi respons telah ter-escape (tidak berisi `<img`).

## Langkah Cepat Hardening Search Endpoint
1. Hapus field `query` mentah dari respons.
2. Gunakan validasi regex sederhana untuk karakter yang diizinkan.
3. Tambah CSP ketat dengan nonce.
4. Pastikan FE tidak menggunakan `dangerouslySetInnerHTML` untuk input user.

## Solusi Menutup Celah Remote File Inclusion (Ringkas)
- Terapkan allowlist domain (contoh hanya `example.com`, `trusted.internal`).
- Blok skema berbahaya (`file://`, `ftp://`, `gopher://`). Izinkan hanya `https://`.
- Gunakan timeout & ukuran maksimum saat fetch.
- Jangan forward konten langsung sebagai `text/html`; kirim sebagai teks/plain atau lakukan sanitasi (strip `<script>`).
- Pertimbangkan mem-proxy hanya tipe konten tertentu (misal JSON atau markdown yang kemudian di-render aman).

## Checklist Implementasi Produksi
- [ ] Semua pantulan input user telah di-escape/sanitasi.
- [ ] Tidak ada `dangerouslySetInnerHTML` untuk data user.
- [ ] CSP aktif dengan nonce.
- [ ] Endpoint eksternal memakai allowlist & validasi skema.
- [ ] Security headers tambahan di-set.
- [ ] Test otomatis XSS & RFI lulus.
- [ ] Logging anomali aktif.

> Catatan: Repositori ini sengaja menyimpan versi tidak aman untuk pembelajaran. Terapkan langkah di atas sebelum digunakan di lingkungan nyata.

## Lisensi
Hanya untuk edukasi internal; jangan gunakan di produksi.
