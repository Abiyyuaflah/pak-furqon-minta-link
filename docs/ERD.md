# Entity Relationship Diagram (ERD) - WDU CMS

## Overview

WDU CMS menggunakan **PostgreSQL** sebagai database dengan **Prisma ORM** sebagai query builder. Berikut adalah dokumentasi ERD dari seluruh model yang ada di dalam sistem.

---

## ERD Diagram

```mermaid
erDiagram
    User {
        string id PK
        string email UK
        string passwordHash
        string name
        enum role
        datetime createdAt
        datetime updatedAt
        string avatarUrl
    }

    Page {
        string id PK
        string slug UK
        string title
        string metaTitle
        string metaDesc
        boolean isPublished
        json sections
        datetime createdAt
        datetime updatedAt
        string updatedBy
        string address
        string content
        string email
        string mapsUrl
        string phone
    }

    Service {
        string id PK
        string title
        string icon
        int order
        boolean isActive
        datetime createdAt
        datetime updatedAt
        string slug UK
        string shortDescription
        string fullDescription
        string[] features
        string[] benefits
        json process
        json technologies
        json pricing
        string[] gallery
        json faqs
    }

    Project {
        string id PK
        string title
        string client
        string category
        int year
        string description
        string imageUrl
        boolean isHighlight
        int order
        datetime createdAt
        datetime updatedAt
    }

    Media {
        string id PK
        string filename
        string url
        string mimeType
        int size
        string altText
        string uploadedBy
        datetime createdAt
    }

    ContactMessage {
        string id PK
        string name
        string email
        string phone
        string subject
        string message
        boolean isRead
        datetime createdAt
        boolean isReplied
    }

    SiteConfig {
        string key PK
        string value
        datetime updatedAt
    }

    Partner {
        string id PK
        string name
        string category
        string logo
        string image
        string website
        boolean isActive
        string year
        int order
        datetime createdAt
        datetime updatedAt
    }

    DocumentationGallery {
        string id PK
        string title
        string url
        boolean isActive
        int order
        datetime createdAt
        string category
        string description
        datetime updatedAt
    }

    ExperiencePartner {
        string id PK
        string year
        string category
        string logoUrl
        int order
        datetime createdAt
    }

    PageView {
        string id PK
        string path
        string page
        string sessionId
        string referrer
        string userAgent
        string ipAddress
        string country
        string city
        string device
        string browser
        string os
        boolean isUnique
        datetime createdAt
    }

    DailyStats {
        string id PK
        datetime date UK
        int pageViews
        int visitors
        json topPages
        datetime createdAt
        datetime updatedAt
    }

    Category {
        string id PK
        string name
        string slug UK
        datetime createdAt
    }

    Article {
        string id PK
        string slug UK
        string title
        string summary
        string content
        string featuredImage
        string category
        string author
        string[] tags
        datetime publishedAt
        int views
        boolean isFeatured
        boolean isPublished
        string categoryId FK
        datetime createdAt
        datetime updatedAt
    }

    Category ||--o{ Article : "has"
    User ||--o{ Page : "updates"
    User ||--o{ Media : "uploads"
```

---

## Relationships

### Foreign Key Relationships

```mermaid
erDiagram
    Category ||--o{ Article : "has"
    Category {
        string id PK
        string name
        string slug UK
    }
    Article {
        string id PK
        string slug UK
        string title
        string categoryId FK
    }
```

### Logical Relationships (via code)

| Source Model     | Target Model      | Relationship        | Field            |
|-----------------|-------------------|---------------------|------------------|
| Page            | User              | updatedBy → User.id | Logical          |
| Media           | User              | uploadedBy → User.id| Logical          |
| Article         | Category          | categoryId → Category.id | Foreign Key |
| PageView        | -                 | Analytics tracking  | Independent      |
| DailyStats      | -                 | Analytics aggregate | Independent      |

---

## Models Detail

### 1. User

| Field        | Type     | Constraint      | Description                    |
|-------------|----------|-----------------|--------------------------------|
| id          | String   | PK, CUID        | Unique identifier              |
| email       | String   | UNIQUE          | Email user (login credential)  |
| passwordHash| String   | -               | Hashed password                |
| name        | String   | -               | Nama lengkap user              |
| role        | Enum     | DEFAULT EDITOR  | Role: SUPER_ADMIN atau EDITOR  |
| createdAt   | DateTime | DEFAULT now()   | Waktu pembuatan akun           |
| updatedAt   | DateTime | Auto-update     | Waktu update terakhir          |
| avatarUrl   | String?  | NULLABLE        | URL avatar user                |

---

### 2. Page

| Field      | Type     | Constraint      | Description                          |
|-----------|----------|-----------------|--------------------------------------|
| id        | String   | PK, CUID        | Unique identifier                    |
| slug      | String   | UNIQUE          | URL slug halaman                     |
| title     | String   | -               | Judul halaman                        |
| metaTitle | String?  | NULLABLE        | Meta title untuk SEO                 |
| metaDesc  | String?  | NULLABLE        | Meta description untuk SEO           |
| isPublished| Boolean | DEFAULT false   | Status publikasi                     |
| sections  | Json?    | NULLABLE        | Data sections halaman (JSON)         |
| createdAt | DateTime | DEFAULT now()   | Waktu pembuatan                      |
| updatedAt | DateTime | Auto-update     | Waktu update terakhir                |
| updatedBy | String?  | NULLABLE        | ID user yang terakhir update         |
| address   | String?  | NULLABLE        | Alamat (untuk halaman kontak)        |
| content   | String?  | NULLABLE        | Konten utama halaman                 |
| email     | String?  | NULLABLE        | Email kontak                         |
| mapsUrl   | String?  | NULLABLE        | URL Google Maps                      |
| phone     | String?  | NULLABLE        | Nomor telepon                        |

---

### 3. Service

| Field           | Type     | Constraint      | Description                        |
|----------------|----------|-----------------|------------------------------------|
| id             | String   | PK, CUID        | Unique identifier                  |
| title          | String   | -               | Judul service                      |
| icon           | String?  | NULLABLE        | Icon service (Material Icons)      |
| order          | Int      | DEFAULT 0       | Urutan tampilan                    |
| isActive       | Boolean  | DEFAULT true    | Status aktif                       |
| createdAt      | DateTime | DEFAULT now()   | Waktu pembuatan                    |
| updatedAt      | DateTime | Auto-update     | Waktu update terakhir              |
| slug           | String   | UNIQUE          | URL slug service                   |
| shortDescription| String  | -               | Deskripsi singkat                  |
| fullDescription| String?  | NULLABLE        | Deskripsi lengkap                  |
| features       | String[] | ARRAY           | Fitur-fitur service                |
| benefits       | String[] | ARRAY           | Manfaat service                    |
| process        | Json?    | NULLABLE        | Proses kerja (JSON)                |
| technologies   | Json?    | NULLABLE        | Teknologi yang digunakan (JSON)    |
| pricing        | Json?    | NULLABLE        | Informasi pricing (JSON)           |
| gallery        | String[] | ARRAY           | URL gambar gallery                 |
| faqs           | Json?    | NULLABLE        | FAQ service (JSON)                 |

---

### 4. Project

| Field       | Type     | Constraint      | Description                    |
|------------|----------|-----------------|--------------------------------|
| id         | String   | PK, CUID        | Unique identifier              |
| title      | String   | -               | Judul project                  |
| client     | String   | -               | Nama client                    |
| category   | String   | -               | Kategori project               |
| year       | Int      | -               | Tahun pengerjaan               |
| description| String?  | NULLABLE        | Deskripsi project              |
| imageUrl   | String?  | NULLABLE        | URL gambar project             |
| isHighlight| Boolean  | DEFAULT false   | Status highlight               |
| order      | Int      | DEFAULT 0       | Urutan tampilan                |
| createdAt  | DateTime | DEFAULT now()   | Waktu pembuatan                |
| updatedAt  | DateTime | Auto-update     | Waktu update terakhir          |

---

### 5. Media

| Field      | Type     | Constraint      | Description                    |
|-----------|----------|-----------------|--------------------------------|
| id        | String   | PK, CUID        | Unique identifier              |
| filename  | String   | -               | Nama file                      |
| url       | String   | -               | URL akses file                 |
| mimeType  | String   | -               | Tipe MIME file                 |
| size      | Int      | -               | Ukuran file (bytes)            |
| altText   | String?  | NULLABLE        | Alt text untuk aksesibilitas   |
| uploadedBy| String   | -               | ID user yang upload            |
| createdAt | DateTime | DEFAULT now()   | Waktu upload                   |

---

### 6. ContactMessage

| Field     | Type     | Constraint      | Description                    |
|----------|----------|-----------------|--------------------------------|
| id       | String   | PK, CUID        | Unique identifier              |
| name     | String   | -               | Nama pengirim                  |
| email    | String   | -               | Email pengirim                 |
| phone    | String?  | NULLABLE        | Nomor telepon                  |
| subject  | String?  | NULLABLE        | Subjek pesan                   |
| message  | String   | -               | Isi pesan                      |
| isRead   | Boolean  | DEFAULT false   | Status sudah dibaca            |
| createdAt| DateTime | DEFAULT now()   | Waktu pengiriman               |
| isReplied| Boolean  | DEFAULT false   | Status sudah dibalas           |

---

### 7. SiteConfig

| Field     | Type     | Constraint      | Description                    |
|----------|----------|-----------------|--------------------------------|
| key      | String   | PK              | Nama konfigurasi               |
| value    | String   | -               | Nilai konfigurasi              |
| updatedAt| DateTime | Auto-update     | Waktu update terakhir          |

---

### 8. Partner

| Field     | Type     | Constraint      | Description                    |
|----------|----------|-----------------|--------------------------------|
| id       | String   | PK, CUID        | Unique identifier              |
| name     | String   | -               | Nama partner                   |
| category | String   | -               | Kategori partner               |
| logo     | String?  | NULLABLE        | URL logo partner               |
| image    | String?  | NULLABLE        | URL gambar partner             |
| website  | String?  | NULLABLE        | URL website partner            |
| isActive | Boolean  | DEFAULT true    | Status aktif                   |
| year     | String?  | NULLABLE        | Tahun kerjasama                |
| order    | Int      | DEFAULT 0       | Urutan tampilan                |
| createdAt| DateTime | DEFAULT now()   | Waktu pembuatan                |
| updatedAt| DateTime | Auto-update     | Waktu update terakhir          |

---

### 9. DocumentationGallery

| Field       | Type     | Constraint      | Description                    |
|------------|----------|-----------------|--------------------------------|
| id         | String   | PK, CUID        | Unique identifier              |
| title      | String   | -               | Judul gallery                  |
| url        | String   | -               | URL file                       |
| isActive   | Boolean  | DEFAULT true    | Status aktif                   |
| order      | Int      | DEFAULT 0       | Urutan tampilan                |
| createdAt  | DateTime | DEFAULT now()   | Waktu pembuatan                |
| category   | String?  | NULLABLE        | Kategori gallery               |
| description| String?  | NULLABLE        | Deskripsi gallery              |
| updatedAt  | DateTime | Auto-update     | Waktu update terakhir          |

---

### 10. ExperiencePartner

| Field    | Type     | Constraint      | Description                    |
|---------|----------|-----------------|--------------------------------|
| id      | String   | PK, CUID        | Unique identifier              |
| year    | String   | -               | Tahun pengalaman               |
| category| String   | -               | Kategori pengalaman            |
| logoUrl | String   | -               | URL logo                       |
| order   | Int      | DEFAULT 0       | Urutan tampilan                |
| createdAt| DateTime | DEFAULT now()   | Waktu pembuatan                |

---

### 11. PageView (Analytics)

| Field     | Type     | Constraint      | Description                    |
|----------|----------|-----------------|--------------------------------|
| id       | String   | PK, CUID        | Unique identifier              |
| path     | String   | INDEX           | URL path yang diakses          |
| page     | String   | -               | Nama halaman                   |
| sessionId| String?  | INDEX           | ID sesi user                   |
| referrer | String?  | NULLABLE        | URL referrer                   |
| userAgent| String?  | NULLABLE        | User agent browser             |
| ipAddress| String?  | NULLABLE        | IP address                     |
| country  | String?  | NULLABLE        | Negara                         |
| city     | String?  | NULLABLE        | Kota                           |
| device   | String   | DEFAULT desktop | Tipe device                    |
| browser  | String?  | NULLABLE        | Nama browser                   |
| os       | String?  | NULLABLE        | Operating system               |
| isUnique | Boolean  | DEFAULT false   | Status unique visitor          |
| createdAt| DateTime | INDEX           | Waktu akses                    |

---

### 12. DailyStats (Analytics)

| Field     | Type     | Constraint      | Description                    |
|----------|----------|-----------------|--------------------------------|
| id       | String   | PK, CUID        | Unique identifier              |
| date     | DateTime | UNIQUE          | Tanggal statistik              |
| pageViews| Int      | DEFAULT 0       | Total page views               |
| visitors | Int      | DEFAULT 0       | Total unique visitors          |
| topPages | Json     | DEFAULT "[]"    | Top pages (JSON array)         |
| createdAt| DateTime | DEFAULT now()   | Waktu pembuatan record         |
| updatedAt| DateTime | Auto-update     | Waktu update terakhir          |

---

### 13. Category

| Field     | Type     | Constraint      | Description                    |
|----------|----------|-----------------|--------------------------------|
| id       | String   | PK, CUID        | Unique identifier              |
| name     | String   | -               | Nama kategori                  |
| slug     | String   | UNIQUE          | URL slug kategori              |
| articles | Article[]| RELATION 1:N    | Relasi ke Article              |
| createdAt| DateTime | DEFAULT now()   | Waktu pembuatan                |

---

### 14. Article

| Field         | Type     | Constraint      | Description                    |
|--------------|----------|-----------------|--------------------------------|
| id           | String   | PK, CUID        | Unique identifier              |
| slug         | String   | UNIQUE          | URL slug article               |
| title        | String   | -               | Judul article                  |
| summary      | String?  | NULLABLE        | Ringkasan article              |
| content      | String?  | NULLABLE        | Konten article (HTML/MD)       |
| featuredImage| String?  | NULLABLE        | URL gambar featured            |
| category     | String?  | NULLABLE        | Nama kategori (legacy)         |
| author       | String?  | NULLABLE        | Nama penulis                   |
| tags         | String[] | ARRAY           | Tags article                   |
| publishedAt  | DateTime | NULLABLE        | Waktu publikasi                |
| views        | Int      | DEFAULT 0       | Jumlah views                   |
| isFeatured   | Boolean  | DEFAULT false   | Status featured                |
| isPublished  | Boolean  | DEFAULT true    | Status publikasi               |
| categoryId   | String?  | FK, NULLABLE    | ID kategori (relasi)           |
| categoryRel  | Category?| RELATION N:1    | Relasi ke Category             |
| createdAt    | DateTime | DEFAULT now()   | Waktu pembuatan                |
| updatedAt    | DateTime | Auto-update     | Waktu update terakhir          |

---

## Enums

### Role

| Value        | Description                           |
|-------------|---------------------------------------|
| SUPER_ADMIN | Akses penuh ke seluruh fitur CMS     |
| EDITOR      | Akses edit konten dan pengelolaan     |

---

## Indexes

| Model     | Field     | Index Type  | Purpose                        |
|----------|-----------|-------------|--------------------------------|
| PageView | createdAt | INDEX       | Query performance by date      |
| PageView | path      | INDEX       | Query performance by path      |
| PageView | sessionId | INDEX       | Query performance by session   |

---

## Notes

1. **ID Format**: Semua ID menggunakan **CUID** (Collision-resistant Unique Identifier)
2. **Timestamps**: Semua model memiliki `createdAt` dan `updatedAt` (kecuali PageView & ExperiencePartner)
3. **JSON Fields**: Beberapa field menggunakan tipe JSON untuk fleksibilitas data:
   - `Page.sections` - Data sections dinamis
   - `Service.process`, `technologies`, `pricing`, `faqs` - Data kompleks
   - `DailyStats.topPages` - Array top pages
4. **Array Fields**: PostgreSQL array digunakan untuk:
   - `Service.features`, `benefits`, `gallery`
   - `Article.tags`
5. **Soft Delete**: Tidak ada soft delete, semua delete adalah hard delete
6. **Audit Trail**: `Page.updatedBy` merekam user terakhir yang melakukan update

---

## Database Statistics

| Model               | Total Fields | Required Fields | Optional Fields |
|--------------------|--------------|-----------------|-----------------|
| User               | 8            | 5               | 3               |
| Page               | 14           | 4               | 10              |
| Service            | 17           | 7               | 10              |
| Project            | 11           | 6               | 5               |
| Media              | 8            | 6               | 2               |
| ContactMessage     | 9            | 5               | 4               |
| SiteConfig         | 3            | 2               | 1               |
| Partner            | 11           | 4               | 7               |
| DocumentationGallery| 9           | 5               | 4               |
| ExperiencePartner  | 6            | 4               | 2               |
| PageView           | 15           | 5               | 10              |
| DailyStats         | 7            | 3               | 4               |
| Category           | 4            | 3               | 1               |
| Article            | 15           | 3               | 12              |

---

*Document generated from Prisma schema at `backend/prisma/schema.prisma`*
*Last updated: June 2026*
