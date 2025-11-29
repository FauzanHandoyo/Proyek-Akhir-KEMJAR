# Insecure Labs (Educational Only)

Demo lokal untuk memahami dua celah umum:

1. Reflected XSS (Frontend saja) – parameter URL `?q=` langsung di-render tanpa sanitasi.
2. Remote File Inclusion (Backend + Frontend) – backend mengambil konten dari URL arbitrer dan mengirimkannya mentah ke browser.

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

## Mitigasi (JANGAN diterapkan di contoh ini agar tetap terlihat berbahaya)
- Gunakan escaping/sanitasi output (misal DOMPurify) untuk input user.
- Batasi skema dan domain yang diizinkan (allowlist) saat melakukan fetch.
- Gunakan Content Security Policy (CSP).
- Validasi dan normalisasi input server-side.

## Lisensi
Hanya untuk edukasi internal; jangan gunakan di produksi.
