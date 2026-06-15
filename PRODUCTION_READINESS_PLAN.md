# Production Readiness Plan — WDU CMS Launch

Dokumen ini merinci langkah-langkah teknis yang harus diselesaikan di environment staging sebelum migrasi ke domain utama `wahanadata.co.id`.

---

## 1. Security Hardening: Auth Refactor (httpOnly Cookies)
**Tujuan:** Mencegah pencurian token via serangan XSS.

### Langkah Kerja:
- [x] **Backend:** 
    - Install `cookie-parser`.
    - Update `auth.ts` controller untuk mengirim token via `res.cookie` (httpOnly, secure, sameSite).
    - Update `auth.ts` middleware untuk membaca token dari cookie (bukan header).
    - Update konfigurasi CORS untuk mendukung `credentials: true`.
- [x] **Frontend:**
    - Update `api.ts` (Axios) untuk menggunakan `withCredentials: true`.
    - Hapus logika pembacaan/penyimpanan token di `localStorage`.
    - Update `authStore.ts` (Zustand) agar hanya menyimpan data user, bukan token.

---

## 2. Data Persistence: Docker Volume Mapping
**Tujuan:** Menjamin file yang diupload (gambar/PDF) tetap ada meskipun container di-restart atau di-update.

### Langkah Kerja:
- [x] **Docker Compose:**
    - Tambahkan volume mapping pada service `cms-api`:
      ```yaml
      volumes:
        - ./backend/uploads:/app/uploads
      ```
- [x] **Verifikasi:** 
    - Test upload 1 file, hapus/restart container (`docker-compose down && docker-compose up -d`), cek apakah file masih ada.

---

## 3. Analytics & Automation Polish
**Tujuan:** Menghasilkan data analitik yang akurat dan minim "noise" dari bot.

### Langkah Kerja:
- [x] **Bot Filtering:** Implementasi regex filtering pada `track` endpoint untuk mengecualikan crawler/bot.
- [x] **Daily Stats Aggregation:** Buat skrip atau cron job sederhana di dalam container untuk memproses `PageView` menjadi `DailyStats` setiap jam 00:00.
- [x] **Session Duration:** Pastikan mekanisme `heartbeat` (tracking setiap 30 detik saat user aktif) berjalan di frontend dan terekam di backend.

---

## 4. Infrastructure & Domain Sync
**Tujuan:** Optimasi build dan kesiapan konfigurasi untuk domain produksi.

### Langkah Kerja:
- [x] **Docker Optimization:**
    - Implementasikan multi-stage build pada `backend/Dockerfile` untuk mengurangi ukuran image.
- [x] **Environment Variables:**
    - Siapkan file `.env.production` (opsional) atau siapkan variabel yang akan di-update di VPS saat pindah domain:
        - `CLIENT_URL` → `https://wahanadata.co.id`
        - `BASE_URL` → `https://wahanadata.co.id`
- [x] **Secrets Management:** Pindahkan password database dan JWT secret dari `docker-compose.yml` ke file `.env` terpisah.

---

## Timeline Eksekusi
1. **Task 2 (Persistence)** - DONE ✅
2. **Task 4 (Infra & Secrets)** - DONE ✅
3. **Task 1 (Security)** - DONE ✅
4. **Task 3 (Analytics)** - DONE ✅

---
*Status: COMPLETED - READY FOR PRODUCTION LAUNCH*
