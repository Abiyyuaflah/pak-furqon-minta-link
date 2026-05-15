# Deployment Plan: WDU CMS (React + Node.js)

## 1. Overview
Rencana deployment CMS baru untuk Wahanadata dengan pendekatan **Staging-First** untuk menjamin keamanan sistem produksi yang sedang berjalan.

## 2. Target Domain & URL
- **Production (Current)**: wahanadata.co.id (WordPress - ACTIVE)
- **Production (SIS)**: sis.wahanadata.co.id (Laravel - ACTIVE/NO TOUCH)
- **Staging (New CMS)**: home.wahanadata.co.id (PREPARATION)

## 3. Arsitektur Teknis
- **Project Path**: /var/www/cms-wdu (Terisolasi dari project lain)
- **Stack**: React (Frontend) + Node.js (Backend)
- **Containerization**: Docker Compose
- **Port Mapping**:
    - Frontend: 8083 (Host) -> 80 (Container)
    - Backend: 3000 (Container)
- **Database**: PostgreSQL (Menyambung ke container sis-db melalui sis-network eksternal)
- **Routing**: cPanel Reverse Proxy via .htaccess di Document Root subdomain.

## 4. Keamanan & Isolasi (Golden Rules)
1. **Dilarang keras** mengubah atau menghentikan service yang berkaitan dengan sis-wdu (sis-app, sis-nginx, sis-db, dll).
2. Semua service baru wajib memiliki prefix cms- (misal: cms-api, cms-frontend).
3. Penggunaan network eksternal sis-network hanya untuk akses database, tidak boleh mengubah konfigurasi network tersebut.

## 5. Progress Tracker
- [x] Desain Arsitektur (Opsi B - Terpisah)
- [x] Aktivasi Subdomain home.wahanadata.co.id
- [x] Pembuatan Folder Project /var/www/cms-wdu
- [x] Clone Repository
- [x] Konfigurasi docker-compose.yml & Dockerfile
- [x] Setup Database Baru di Postgres
- [x] Konfigurasi .htaccess untuk Staging
- [x] Final Testing & Launching
- [x] Konfigurasi GitHub Actions (CI/CD Automation)

---
*Terakhir diupdate: 15 Mei 2026*
# Deployment verification trigger
