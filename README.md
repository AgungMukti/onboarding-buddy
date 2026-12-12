# 🤝 Onboarding Buddy

Chatbot berbasis AI untuk pegawai baru **PT Maju Jaya Digital**. Menjawab pertanyaan seputar kebijakan, prosedur, dan panduan perusahaan secara otomatis, dilengkapi checklist onboarding interaktif per minggu.

---

## ✨ Fitur

| Fitur | Keterangan |
|---|---|
| 💬 Chat AI | Tanya jawab bebas tentang kebijakan & prosedur perusahaan |
| 📋 Checklist Mingguan | Pilih minggu 1–4, tampilkan checklist onboarding interaktif yang bisa dicentang |
| 🔒 Berbasis Dokumen | Bot hanya menjawab berdasarkan dokumen di `/docs`, tidak mengarang |
| ❓ Pertanyaan Cepat | Chip shortcut pertanyaan populer di atas kolom input |
| 🛡️ Penanganan Error | Pesan ramah saat Gemini tidak tersedia atau info tidak ada di dokumen |

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router) + React 18 + TypeScript
- **Styling**: Tailwind CSS v3 + @tailwindcss/typography
- **AI**: Google Gemini API via `@google/genai`
- **Dokumen Sumber**: File Markdown di `/docs` (dibaca saat runtime, tanpa vector DB)

---

## 🚀 Cara Menjalankan

### 1. Clone & Install

```bash
git clone <repo-url>
cd onboarding-buddy
npm install
```

### 2. Konfigurasi Environment

Salin file contoh dan isi dengan kredensial kamu:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
GEMINI_API_KEY=AIzaSy...     # Dapatkan di https://aistudio.google.com/app/apikey
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 3. Jalankan Dev Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### 4. Build Production

```bash
npm run build
npm start
```

---

## 📁 Struktur Proyek

```
onboarding-buddy/
├── app/
│   ├── api/chat/route.ts   # API route POST /api/chat → panggil Gemini
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # UI chat utama
│   └── globals.css
├── docs/                    # Dokumen sumber (dibaca saat runtime)
│   ├── company-policy.md
│   ├── employee-handbook.md
│   ├── faq-pegawai-baru.md
│   ├── it-tools-guide.md
│   └── onboarding-sop.md
├── lib/
│   ├── docs.ts              # Fungsi membaca semua file .md di /docs
│   └── prompt.ts            # Fungsi buildSystemPrompt() dengan dokumen embedded
├── .env.example             # Template env (tanpa kunci asli)
└── .env.local               # Env lokal (di-gitignore)
```

---

## 🔄 Cara Kerja

```
User kirim pesan
      ↓
app/page.tsx  →  POST /api/chat  {messages}
                        ↓
              lib/prompt.ts → baca semua /docs/*.md
              → bangun system instruction + dokumen
                        ↓
              @google/genai → Gemini API
                        ↓
              {reply} → tampil di UI
```

Bot hanya membaca dokumen Markdown di `/docs` dan memasukkannya ke *system instruction* Gemini setiap request. Tanpa vector database, tanpa embedding.

---

## 📝 Menambah/Mengubah Dokumen

Cukup edit file `.md` di folder `/docs`. Perubahan langsung berlaku di request berikutnya tanpa restart server.

---

## 🧪 Hasil Uji 10 Pertanyaan

| # | Pertanyaan | Status |
|---|---|---|
| 1 | Apa saja benefit karyawan baru? | ✅ Dijawab lengkap |
| 2 | Bagaimana cara mengajukan cuti? | ✅ Dijawab (portal HR internal) |
| 3 | Berapa hari cuti tahunan? | ✅ Dijawab (12 hari) |
| 4 | Apakah ada tunjangan kesehatan? | ✅ Dijawab (karyawan tetap) |
| 5 | Bagaimana jika ada kendala IT? | ✅ Dijawab (#it-support / email) |
| 6 | Apa sistem jam kerja di perusahaan? | ✅ Dijawab (hybrid 3 WFO 2 WFH) |
| 7 | Bagaimana sistem evaluasi kinerja? | ✅ Dijawab (6 bulan sekali) |
| 8 | Apa visi perusahaan? | ✅ Dijawab (teknologi terdepan ASEAN) |
| 9 | Berapa gaji karyawan baru? | ✅ Bilang tidak ada, arahkan ke HR |
| 10 | Apakah ada bonus tahunan? | ✅ Bilang tidak ada, arahkan ke HR |

---

## 🔐 Keamanan

- API key Gemini **tidak pernah dikirim ke client** — hanya digunakan di API route (server-side)
- File `.env.local` sudah masuk `.gitignore`
- `.env.example` disediakan tanpa nilai sensitif

---

## 👤 Dibuat oleh

Capstone Project — PT Maju Jaya Digital Onboarding System
