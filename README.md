# LeadHunter AI — RSN Edition

Dashboard Fullstack **Next.js (App Router)** + **Neon PostgreSQL (Drizzle ORM)** + **Google Places API (New)** + **Gemini 2.5 Flash** untuk mencari prospek bisnis lokal, membuatkan website prototype otomatis ber-watermark **RSN**, dan mengirim penawaran personal lewat WhatsApp 1-klik.

## Fitur Utama
1. **Google Places Prospector:** Tarik data bisnis lokal (nama, alamat, rating, ulasan, nomor HP, status website) dengan *Field Masking* hemat kuota dan anti-duplikat berdasarkan `place_id`.
2. **Filter Nomor WA Indonesia:** Otomatis memisahkan nomor HP (`08xx` -> `628xx`) dari nomor telepon kantor (`024xx`).
3. **Hybrid AI Website Prototype (`/demo/[slug]`):** Gemini 2.5 Flash membuat konten JSON website spesifik untuk bisnis target, lalu Next.js merendernya secara publik lengkap dengan watermark diagonal **RSN** dan pita bawah aktivasi domain resmi.
4. **Gemini WhatsApp Pitch Generator:** Menyusun pesan WA personal yang otomatis menyisipkan link prototype website klien.
5. **Proteksi PIN:** Middleware melindungi seluruh dashboard dan API, sementara halaman `/demo/[slug]` tetap bisa dibuka langsung oleh pemilik bisnis.

## Menjalankan Secara Lokal
```bash
npm install
cp .env.example .env.local
# Isi DATABASE_URL, GOOGLE_MAPS_API_KEY, GEMINI_API_KEY, dan APP_ACCESS_PIN di .env.local
npm run db:push
npm run dev
```
Buka `http://localhost:3000`.
