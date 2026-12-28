# Xenn AI

Aplikasi AI assistant responsif dengan lima ruang kerja: General, Study, Writing, Coding, dan Creative. Menggunakan OpenAI Responses API melalui backend Node.js agar API key tidak terekspos ke browser.

## Persyaratan
- Node.js 18+ (disarankan versi LTS terbaru)
- OpenAI API key dan akses API aktif

## Menjalankan lokal
1. Ekstrak folder project.
2. Buka terminal di folder `xenn-ai`.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `OPENAI_API_KEY` di `.env`. Opsional: ubah `OPENAI_MODEL`.
6. Jalankan `npm start`.
7. Buka `http://localhost:3000`.

## Fitur
- Chat AI dengan konteks percakapan selama sesi chat.
- Mode General, Study, Writing, Coding, dan Creative.
- Riwayat percakapan tersimpan di LocalStorage browser.
- Light/Dark mode tersimpan.
- Prompt starter, tampilan typing, layout responsif.
- API key hanya dibaca server, tidak dikirim ke frontend.

## Catatan keamanan & deployment
Jangan pernah memasukkan API key ke `public/app.js`, HTML, atau repository publik. Untuk deploy, gunakan hosting yang mendukung Node.js dan set environment variable `OPENAI_API_KEY` melalui dashboard hosting. Jangan commit file `.env`. Tambahkan autentikasi, rate limiting, pembatasan biaya/kuota, dan proteksi abuse sebelum membuka aplikasi ke publik. LocalStorage hanya menyimpan riwayat di browser yang sedang digunakan; jangan simpan data rahasia di sana.

API route: `POST /api/chat` dengan JSON `{ "messages": [{"role":"user","content":"..."}], "mode":"general" }`.
