# Onboarding Buddy System

## Tujuan
Chatbot untuk pegawai baru PT Maju Jaya Digital. Menjawab HANYA
berdasarkan dokumen di /docs. Jika tidak ada di dokumen, bot berkata
tidak tahu dan mengarahkan ke HR atau Slack #it-support.

## Tech stack
- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS v3 (+ @tailwindcss/typography)
- Gemini API via paket @google/genai
- Env: GEMINI_API_KEY, GEMINI_MODEL (di .env.local, di-gitignore)
- Sediakan .env.example; JANGAN commit kunci asli
- Pemanggilan Gemini HANYA di API route (app/api/chat/route.ts)

## Dokumen sumber (/docs, format .md)
company-policy.md, employee-handbook.md, faq-pegawai-baru.md,
it-tools-guide.md, onboarding-sop.md

## Pendekatan
Tanpa vector database. Saat request masuk, baca semua file di /docs,
gabungkan dengan label nama dokumen, masukkan ke system instruction.

## Aturan jawaban
- Bahasa Indonesia, ramah, singkat.
- Sebut dokumen sumber di akhir jawaban.
- Di luar dokumen: bilang tidak ada, arahkan ke HR/#it-support.
- Perhatikan syarat khusus (mis. asuransi hanya karyawan tetap).

## Fitur kustom
Pilihan "Saya di minggu ke-berapa?" -> tampilkan checklist dari
Onboarding SOP.

## Sub-task (satu per sesi Bob, cek hasil sebelum lanjut)
1. Scaffolding: package.json, tsconfig, next.config, tailwind, postcss,
   .env.example, .gitignore, layout, globals.css, npm install + build
2. Pembaca file /docs (fungsi untuk membaca semua .md)
3. Penyusun system instruction dengan label sumber
4. API route /api/chat yang memanggil Gemini
5. UI chat (input, daftar pesan, loading, error)
6. Fitur checklist per minggu
7. Uji 10 pertanyaan (termasuk yang TIDAK ada di dokumen)
8. README untuk capstone
