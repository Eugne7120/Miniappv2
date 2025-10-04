# PUMPK MiniApp v2 (Portrait + Gemini)
- Portrait-first layout (100vh), background mirip kamar futuristik.
- Drawer chat dengan AI (proxy Gemini via Vercel serverless).
- Fallback suara: Web Speech API (browser).

## Deploy
1) Vercel → New Project → Import/upload folder ini.
2) Tambahkan **Environment Variable**: `GEMINI_API_KEY=...` (Project Settings → Environment Variables).
3) Deploy → buka URL → hubungkan ke @BotFather sebagai Web App.

## Struktur
- `/index.html` — UI
- `/style.css` — tema & layout potrait
- `/script.js` — logika status + AI drawer
- `/api/gemini.js` — serverless proxy (Edge) untuk memanggil Gemini (jangan expose key di client)
- `/assets/character.svg` — avatar

## Background
Background dirancang mirip contoh: nuansa hijau/cyan gelap, glow neon, kaca. Kamu bisa ganti dengan gambar sendiri pakai `body{background-image: url(...)}`.

## Catatan
- Untuk audio otomatis langsung dari Gemini (output suara), aktifkan model/audio endpoint sesuai dukungan akun. Jika tidak, fallback TTS browser sudah aktif.
