# Changelog — WDU CMS Combine

## v1.0.1 — UI Enhancements (2026-05-10)

### Added
- **Footer Redesign**
  - Refreshed footer style with modern gradient background
  - Added subtle blur effects and decorative elements
  - Improved layout with grid structure
  - Added contact info with hover animations
  - Added social media buttons with interactive effects

- **Animations (Framer Motion)**
  - Staggered fade-in animation on footer load
  - Slide animation on contact item hover
  - Scale animation on social buttons hover
  - Button tap feedback on download action

### Modified
- Global favicon now uses local WDU-Icon.png

### Fixed
- Services API: Auto-generate slug from title if not provided
- Services API: Added default values for shortDescription and fullDescription
- Page title now shows proper "Wahana Data Utama" in browser tab

---

## v1.0.0 — Initial Combine (2026-05-09)

### Added
- **4 Intern Repositories Combined**
  - Frontend from Azzeera (baseline, CRUD all modules)
  - Frontend from Abiyyu (Dashboard + analytics UI)
  - Backend routes from Zaidan (auth, pages, services, upload, etc.)
  - Prisma schema from Rifa (11 models)
  
- **Backend Routes (13 total)**
  - `/api/v1/auth` — authentication (login, register, refresh, logout)
  - `/api/v1/pages` — CMS pages management
  - `/api/v1/services` — services management
  - `/api/v1/projects` — projects portfolio
  - `/api/v1/contact` — contact messages
  - `/api/v1/config` — site configuration
  - `/api/v1/users` — user management
  - `/api/v1/upload` — file upload (avatar, document, partner logo)
  - `/api/v1/media` — media library
  - `/api/v1/partners` — partner/client logos
  - `/api/v1/content` — latest content aggregation
  - `/api/v1/analytics` — page view analytics

- **Frontend Pages**
  - Admin: Login, Dashboard, Clients, Config, Experience, Gallery, Pages, Media, Messages, Profile, Services, Users
  - Public: Home, About, Services, Experience, Contact

- **Middleware**
  - `auth.ts` — JWT verification (verifyAuth, verifyAdmin, verifySuperAdmin)
  - `upload.ts` — multer file upload handlers

- **Prisma Models (11)**
  - User, Page, Service, Project, Media, ContactMessage, Partner, SiteConfig, DocumentationGallery, ExperiencePartner, PageView, DailyStats

- **Documentation**
  - `COMBINE_AUTOMATION.md` — automation guide
  - `docs/SECURITY_HARDENING_PLAN.md` — httpOnly cookie implementation plan

### Modified
- `backend/src/server.ts` — updated with all routes
- `frontend/vite.config.ts` — proxy to backend port 3001
- `frontend/src/utils/api.ts` — centralized axios with interceptors

### Fixed
- Prisma schema alignment with routes
- TypeScript compilation errors
- Port configuration issues
- CORS settings

### Known Issues
- Auth still uses localStorage (security risk)
- See `docs/SECURITY_HARDENING_PLAN.md` for fix

### Test Credentials
```
Email:    admin@wdu.com
Password: admin123
Role:     SUPER_ADMIN
```

## Ports
- Backend: `http://localhost:3001`
- Frontend: `http://localhost:5173`
