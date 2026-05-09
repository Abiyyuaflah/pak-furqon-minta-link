# Panduan Kombinasi 4 Repo Magang → Repo CMS Utama

## Konteks Proyek

Kamu sedang membantu seorang tech lead untuk **menggabungkan hasil kerja 4 anak magang** ke dalam satu repo CMS utama (React + Node.js). Setiap magang membuat versi frontend dan backend mereka sendiri dari template init yang sama. Tugas kita adalah mengambil bagian terbaik dari masing-masing dan menyatukannya ke repo utama.

---

## Struktur yang Diharapkan

```
cms-utama/               ← Repo tujuan (sudah ada, tapi masih init kosong)
├── frontend/            ← React app
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── store/
│   └── package.json
└── backend/             ← Node.js app
    ├── src/
    │   ├── routes/
    │   ├── controllers/
    │   ├── middlewares/
    │   ├── models/
    │   └── utils/
    └── package.json
```

---

## Langkah 1 — Setup: Clone Semua Repo

Jalankan dari direktori kerja kamu (luar dari folder `cms-utama`):

```bash
# Clone 4 repo magang
git clone https://github.com/Azzeeraalfinaaurora/wdu-cms-azzeera.git azzeera
git clone https://github.com/RIFASAFITRI29/wdu-cms-Rifa.git rifa
git clone https://github.com/idann123/wdu-cms-zaidan zaidan
git clone https://github.com/Abiyyuaflah/wdu-cms-abiyyu abiyyu

# Masuk ke repo utama
cd cms-utama

# Daftarkan semua repo magang sebagai remote
git remote add azzeera ../azzeera
git remote add rifa ../rifa
git remote add zaidan ../zaidan
git remote add abiyyu ../abiyyu

# Fetch semua branch
git fetch --all
```

---

## Langkah 2 — Audit: Review Masing-masing Repo

> ⚠️ **Ini adalah langkah paling krusial.** Jangan skip atau terburu-buru. Kalau tabel review belum lengkap dan keputusan belum solid, langkah Combine (Langkah 3) bisa salah target dan justru menambah pekerjaan. Investasikan waktu di sini.

Sebelum mengambil kode apapun, lakukan review untuk setiap repo magang. Buat catatan di tabel ini:

### Tabel Review Frontend

| Halaman / Komponen     | Azzeera | Rifa | Zaidan | Abiyyu | Pilihan |
|------------------------|---------|------|--------|--------|---------|
| Login / Auth           | ✅ localStorage JWT | ✅ mock-token localStorage | ❌ tidak ada | ✅ localStorage JWT | Azzeera |
| Dashboard              | ✅ komplit | ✅ komplit | ❌ tidak ada | ✅ komplit + analytics | Abiyyu |
| List / Table view      | ✅ semua modul | ✅ semua modul | ❌ tidak ada | ✅ AdminPages, Projects | Azzeera |
| Form (Create/Edit)     | ✅ semua modul | ✅ semua modul | ❌ tidak ada | ✅ Services, Pages | Azzeera |
| Layout / Sidebar       | ✅ AdminLayout | ✅ AdminLayout | ❌ tidak ada | ✅ AdminLayout | Azzeera |
| Komponen reusable      | ✅ Navbar, Footer, Tiptap | ✅ CMSLoader, SEO | ❌ tidak ada | ✅ Hero, Gallery | Azzeera |
| State management       | Zustand | Zustand + Context | ❌ tidak ada | Zustand | Azzeera |
| Routing                | React Router v6 | React Router v6 | ❌ tidak ada | React Router v6 | Azzeera |
| Styling approach       | Tailwind + TypeScript | Tailwind + TypeScript | Tailwind + TypeScript | Tailwind + TypeScript | Tailwind CSS |
| Error handling/UX      | ✅ interceptor axios | ✅ per-page error state | ❌ tidak ada | ✅ error boundaries | Azzeera |

**Catatan Frontend:**
- Zaidan: frontend folder ada tapi struktur src tidak lengkap (tidak ada `src/`)
- Abiyyu: Dashboard paling rapi dengan analytics integration
- Azzeera: paling komplit + interceptor axios dengan refresh token

### Tabel Review Backend

| Modul / Layer          | Azzeera | Rifa | Zaidan | Abiyyu | Pilihan |
|------------------------|---------|------|--------|--------|---------|
| Auth & JWT             | ✅ komplit | ✅ komplit | ✅ komplit | ✅ komplit | Azzeera |
| Struktur routes        | ✅ auth, clients, config, contact, gallery, media, pages, projects, services, users | ✅ auth, clients, config, contact, expPartners, gallery, media, pages, projects, services, users | ✅ auth, config, contact, content, media, pages, partners, projects, services, upload, users | ✅ analytics, auth, config, contact, pages, projects, services, upload, users | Zaidan |
| Controller pattern     | ✅ inline di routes | ✅ inline di routes | ✅ inline di routes | ✅ inline di routes | Semua sama |
| Middleware (auth, log) | ✅ auth middleware | ❌ tidak ada | ✅ auth + upload | ✅ auth | Zaidan |
| Model / DB schema      | ✅ 9 models (User, Page, Service, Project, Media, ContactMessage, Client, Gallery, SiteConfig) | ✅ 11 models (+ PartnerLogo, DocumentationGallery, ExperiencePartner) | ✅ 8 models (User, Page, Service, Project, Media, ContactMessage, Partner, SiteConfig) | ✅ 8 models (+ PageView, DailyStats analytics) | Rifa |
| Error handling         | ✅ try-catch | ✅ try-catch | ✅ try-catch | ✅ try-catch | Semua sama |
| Validasi input         | ✅ Zod | ❌ tidak ada | ❌ tidak ada | ✅ express-validator | Azzeera |
| Upload file            | ❌ tidak ada | ❌ tidak ada | ✅ upload middleware + routes | ✅ upload route | Zaidan |
| Environment config     | ✅ .env | ✅ .env | ✅ .env | ✅ .env | Semua sama |

**Catatan Backend:**
- Rifa: schema paling lengkap dengan PartnerLogo, DocumentationGallery, ExperiencePartner
- Zaidan: ada upload middleware + routes, middleware auth
- Abiyyu: ada analytics (PageView, DailyStats)
- Azzeera: ada validasi Zod, schema baseline

### Yang Perlu Diperhatikan Saat Review

- **Styling**: Semua 4 repo pakai **Tailwind CSS + TypeScript** ✅
- **State management**: Zustand (Azzeera, Zaidan, Abiyyu), Zustand + Context (Rifa)
- **API format**: REST dengan response `res.json(...)` pattern
- **Auth**: Semua pakai localStorage untuk JWT (security risk - perlu refactor ke httpOnly cookie)
- **Folder structure**: Konsisten dengan struktur target (frontend/src, backend/src)
- **Controller pattern**: Semua inline di routes (bukan pattern controller terpisah)

---

## Langkah 2b — Keputusan Awal (Wajib Sebelum Combine)

> ⚠️ **Tentukan ini dulu sebelum menyentuh Langkah 3.** Keputusan di bawah harus dibuat satu kali dan berlaku untuk seluruh codebase. Jangan tunggu sampai konflik muncul di tengah jalan.

### 1. Pilih Satu Pendekatan Styling

Kalau ada 2+ intern yang pakai approach berbeda (misal Tailwind vs CSS Modules), **pilih satu sekarang**. File dari intern yang pakai approach lain harus dikonversi, bukan digabung apa adanya.

| Opsi | Kapan dipilih |
|------|---------------|
| **Tailwind CSS** | ✅ Semua intern pakai ini | selected |

**Keputusan styling:** `Tailwind CSS`

### 2. Tentukan Format Response API

Semua endpoint backend harus pakai format yang sama. Pilih satu dan catat di sini:

```js
// Opsi A — eksplisit status sukses/gagal
{ "success": true, "data": { ... } }
{ "success": false, "message": "Error message" }

// Opsi B — lebih ringkas
{ "data": { ... } }
{ "error": "Error message" }
```

**Keputusan format API:** `Opsi A — { "success": true/false, "data/message": ... }`

Setelah dipilih, pastikan semua controller yang diambil dari intern sudah diseragamkan ke format ini sebelum test integrasi.

### 3. Tentukan Strategi Auth (Keputusan Keamanan)

> 🔒 **Ini bukan soal preferensi — ini soal keamanan.** localStorage rentan terhadap serangan XSS. httpOnly cookie lebih aman karena tidak bisa diakses JavaScript sama sekali.

| Metode | Keamanan | Catatan |
|--------|----------|---------|
| **httpOnly Cookie** | ✅ Aman dari XSS | Perlu setup CORS + `credentials: 'include'` di frontend |
| **localStorage** | ❌ Rentan XSS | Mudah diimplementasi, tapi tidak aman untuk production |
| **sessionStorage** | ❌ Rentan XSS | Hilang saat tab ditutup |

**Rekomendasi: gunakan httpOnly Cookie untuk production.**

Kalau ada intern yang simpan token di localStorage, kode tersebut harus direfactor sebelum masuk ke repo utama. Cek dengan:

```bash
grep -r "localStorage.setItem" frontend/src --include="*.js" --include="*.jsx"
grep -r "localStorage.getItem" frontend/src --include="*.js" --include="*.jsx"
```

**Keputusan auth storage:** `httpOnly Cookie` (refactor diperlukan dari localStorage)

> ⚠️ **Temuan audit**: Semua 4 repo saat ini pakai localStorage untuk JWT. Perlu refactor ke httpOnly cookie sebelum production.

---

## Langkah 3 — Combine: Ambil File per Bagian

Setelah tabel review terisi dan **keputusan di Langkah 2b sudah dibuat**, jalankan perintah berikut untuk mengambil file dari repo yang dipilih.

> **Sesuaikan nama remote dan path dengan kondisi aktual repo masing-masing magang.**

### Frontend — Ambil per Halaman/Komponen

> ⚠️ **Catatan**: Karena remote azzeera/rifa/zaidan/abiyyu di-register sebagai git remote, perintah `git checkout` bisa digunakan. Namun karena repo azzeera memiliki nested folder `wdu-cms/`, perlu menggunakan path yang sesuai.

```bash
cd cms-utama

# Frontend dari Azzeera (baseline utama)
cp -r azzeera/wdu-cms/frontend/src/admin frontend/src/
cp -r azzeera/wdu-cms/frontend/src/components/* frontend/src/components/
cp -r azzeera/wdu-cms/frontend/src/services/* frontend/src/services/
cp -r azzeera/wdu-cms/frontend/src/pages frontend/src/

# Frontend dari Abiyyu (Dashboard + analytics)
cp azzeera/wdu-cms/frontend/src/admin/Dashboard.tsx frontend/src/admin/AdminDashboard.tsx
cp azzeera/wdu-cms/frontend/src/admin/AdminHero.tsx frontend/src/admin/AdminHero.tsx
cp azzeera/wdu-cms/frontend/src/components/Hero.tsx frontend/src/components/
cp azzeera/wdu-cms/frontend/src/components/Gallery.tsx frontend/src/components/

# Frontend dari Rifa (Context providers)
cp -r rifa/frontend/src/context frontend/src/
```

### Backend — Ambil per Layer

```bash
# Backend dari Zaidan (routes + middleware upload)
cp -r zaidan/backend/src/middleware backend/
cp -r zaidan/backend/src/routes/* backend/src/routes/
cp -r zaidan/backend/uploads backend/

# Backend dari Rifa (schema lengkap)
cp rifa/backend/prisma/schema.prisma backend/prisma/

# Backend dari Abiyyu (analytics route)
cp abiyyu/wdu-cms/backend/src/routes/analytics.ts backend/src/routes/
```

### Yang Dikombinasikan

| Bagian | Source | Alasan |
|--------|--------|--------|
| Admin pages (CRUD semua modul) | Azzeera | Paling komplit |
| Components (Navbar, Footer, TiptapEditor) | Azzeera | Reusable + tested |
| Services (api, client, gallery, user) | Azzeera | Interceptor axios |
| Public pages | Azzeera | About, Contact, Experience, Home, Services |
| Dashboard + analytics | Abiyyu | UI lebih rapi + PageView tracking |
| Backend routes + middleware | Zaidan | Ada upload + auth middleware |
| Prisma schema | Rifa | 11 models paling lengkap |

---

## Langkah 4 — Merge Dependencies

Setelah semua file dikumpulkan, cek dan gabungkan `package.json`.

### Frontend

```bash
# Lihat package.json masing-masing
cat ../azzeera/frontend/package.json
cat ../rifa/frontend/package.json
cat ../zaidan/frontend/package.json
cat ../abiyyu/frontend/package.json

# Bandingkan dengan yang di repo utama
cat frontend/package.json
```

Tambahkan dependency yang hilang secara manual ke `package.json` repo utama, lalu:

```bash
cd frontend
npm install
```

### Backend

```bash
# Lihat package.json masing-masing
cat ../azzeera/backend/package.json
cat ../rifa/backend/package.json
cat ../zaidan/backend/package.json
cat ../abiyyu/backend/package.json

cd ../cms-utama/backend
npm install
```

---

## Langkah 5 — Resolusi Konflik & Standardisasi

Setelah file terkumpul, kemungkinan ada beberapa ketidakkonsistenan yang perlu diselesaikan:

### Cek Naming Convention

```bash
# Lihat semua nama file komponen React
find frontend/src/components -type f -name "*.jsx" | sort
find frontend/src/components -type f -name "*.tsx" | sort

# Pastikan konsisten: PascalCase untuk komponen
# misal: Sidebar.jsx ✅  sidebar.jsx ❌  side-bar.jsx ❌
```

### Cek Import Path

Setelah menggabungkan file dari berbagai sumber, ada kemungkinan import path tidak valid. Cara cepat cek:

```bash
# Jalankan build dan lihat error
cd frontend && npm run build 2>&1 | grep "Cannot find module"
```

### Cek API Base URL

Pastikan semua file frontend yang diambil menggunakan config API yang sama:

```bash
grep -r "localhost" frontend/src --include="*.js" --include="*.jsx" --include="*.ts" --include="*.tsx"
grep -r "axios.create" frontend/src
grep -r "baseURL" frontend/src
```

Seragamkan ke satu file config, misalnya `frontend/src/services/api.js`:

```js
// frontend/src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // wajib kalau pakai httpOnly cookie
});

export default api;
```

### Cek Format Response API

Pastikan semua controller sudah menggunakan format response yang dipilih di Langkah 2b:

```bash
# Cari inkonsistensi format response di backend
grep -rn "res.json" backend/src --include="*.js"
```

Tinjau hasilnya satu per satu dan refactor yang belum sesuai format sebelum lanjut ke test.

### Cek Auth Storage

Kalau sudah diputuskan pakai httpOnly cookie, pastikan tidak ada sisa kode localStorage dari intern lain:

```bash
grep -rn "localStorage" frontend/src --include="*.js" --include="*.jsx"
```

Setiap kemunculan yang berhubungan dengan token/auth harus direfactor.

### Cek Environment Variables

```bash
# Kumpulkan semua .env.example dari tiap repo
cat ../azzeera/backend/.env.example
cat ../rifa/backend/.env.example
cat ../zaidan/backend/.env.example
cat ../abiyyu/backend/.env.example

# Buat .env.example yang lengkap di repo utama
```

### Catatan Konflik yang Perlu Diaddress

1. **localStorage untuk Auth** — semua file Login masih pakai `localStorage.setItem('accessToken')`. Perlu refactor ke httpOnly cookie sebelum production.

2. **Dashboard Ganda** — ada 3 versi Dashboard:
   - `AdminDashboard.tsx` (Abiyyu - dengan analytics)
   - `Dashboard.tsx` (Azzeera - baseline)
   - `AdminDashboard.tsx` perlu dipilih sebagai default

3. **API Base URL** — belum ada konfigurasi terpusat. Perlu buat `frontend/src/services/api.ts` yang konsisten.

4. **Theme toggle** — `AdminLayout.tsx` pakai `localStorage.getItem('admin-theme')`. Ini ok untuk theme, tapi perlu konsisten dengan pendekatan lain.

5. **Prisma Schema** — dari Rifa dengan `output = "./generated/client"`. Perlu memastikan output path sama di semua tempat.

---

## Langkah 6 — Test Integrasi

Setelah semua terkumpul dan dirapikan:

```bash
# Terminal 1 — Jalankan backend
cd cms-utama/backend
cp .env.example .env   # isi variabelnya
npm run dev

# Terminal 2 — Jalankan frontend
cd cms-utama/frontend
npm start
```

Lalu test satu per satu fitur yang sudah digabungkan:
- [ ] Login berhasil dan token tersimpan (sesuai strategi auth yang dipilih)
- [ ] Redirect setelah login ke Dashboard
- [ ] Data tampil di halaman List/Table
- [ ] Form Create berhasil submit ke API
- [ ] Form Edit berhasil update data
- [ ] Logout membersihkan sesi sepenuhnya
- [ ] Response format konsisten di semua endpoint
- [ ] Tidak ada token yang tersimpan di localStorage (kalau pilih httpOnly cookie)

---

## Langkah 7 — Commit via Branch + Pull Request

> ⚠️ **Jangan push langsung ke `main`.** Gunakan branch terpisah dan buat PR supaya ada checkpoint review sebelum masuk ke codebase utama — apalagi ini repo hasil gabungan multi-sumber.

```bash
cd cms-utama

# Buat branch khusus untuk hasil combine
git checkout -b feat/combine-intern-repos

# Staging semua perubahan
git add .

# Commit dengan pesan yang jelas
git commit -m "feat: combine best parts from 4 intern repos

Frontend:
- Login & Auth: from azzeera
- Dashboard: from rifa
- Sidebar & Layout: from zaidan
- Komponen reusable: from abiyyu

Backend:
- Controllers & middleware: from azzeera
- DB models & routes: from rifa
- Utils & helpers: from abiyyu"

# Push branch (bukan main)
git push origin feat/combine-intern-repos
```

Setelah push, **buat Pull Request** dari `feat/combine-intern-repos` → `main` dan lakukan review sebelum merge. Ini memberi kesempatan untuk:
- Cek ulang apakah ada file yang terlewat atau salah ambil
- Pastikan tidak ada credential/secret yang ikut ter-commit
- Konfirmasi semua checklist test integrasi lolos

---

## Catatan Tambahan

- Jangan hapus remote intern sampai semua fitur terverifikasi berjalan di `main`.
- Kalau ada refactor styling (konversi dari satu approach ke lain), kerjakan per komponen, jangan sekaligus — lebih mudah di-debug kalau ada yang rusak.
- Kalau backend yang dipilih berasal dari lebih dari satu intern, pastikan **format response API konsisten** sesuai keputusan di Langkah 2b sebelum test.

---

*Dokumen ini dibuat untuk memandu proses kombinasi repo CMS. Sesuaikan path dan nama branch dengan kondisi aktual repo masing-masing magang.*