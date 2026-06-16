# Changelog — WDU CMS Combine

## v1.0.14 — Upload Persistence & Dynamic Gallery (2026-06-16)

### Added
- **Multiple File Uploads**
  - Admin: Media & Gallery page now supports multiple file selection and upload (up to 20 files at once).
  - Backend: Updated upload endpoint to handle file arrays and batch database creation.
- **Dynamic Experience Years**
  - Experience Page now automatically detects and generates year tabs based on project data in the database.
  - Added smart merging logic that combines admin-entered projects with legacy fallback data while preventing duplicates.

### Changed
- **Gallery Persistence & Infrastructure**
  - Added Docker Volumes for the `uploads/` directory to ensure files persist across container builds and updates.
  - Updated `.gitignore` to exclude user-uploaded content while maintaining directory structure via `.gitkeep`.
  - Removed 'Portfolio' from public Navbar navigation (hidden but accessible via slug).

### Fixed
- **Deployment File Loss**
  - Resolved issue where gallery uploads disappeared after builds due to `git clean -fd` and lack of volume mounting.

## v1.0.13 — Homepage Client Logo Carousel Highlight (2026-06-16)

### Changed
- **Homepage Clients Section**
  - Added white background card (`bg-white rounded-2xl shadow-xl`) to client logo carousel container for better visibility against dark section background.
  - Logo images now start in grayscale and transition to full color on hover (`grayscale hover:grayscale-0`).
  - Added scale-up hover effect on individual logo items (`hover:scale-110`).
  - Updated empty state placeholder colors to match white background.

## v1.0.12 — Admin Analytics Dashboard (2026-06-16)

### Added
- **Analytics Page (`/admin/analytics`)**
  - Area chart pengunjung per jam/hari dengan filter (Hari Ini, Kemarin, 7/30/90 Hari, Custom).
  - Donut chart breakdown perangkat & browser.
  - Bar chart halaman terpopuler & progress bar negara.
  - Tabel detail pengunjung (IP, negara, device, browser, OS, waktu) dengan pagination.
- **Dashboard Ringkasan**
  - Replaced static SVG chart with real area chart (7 hari) menggunakan Recharts.
  - Added visitor stats summary (page views & unique visitors).

### Changed
- **Backend Analytics API**
  - Enhanced `/stats` endpoint with flexible range filtering & hourly/daily breakdown.
  - Added `/visitors` endpoint for paginated detail table.
  - Added `verifyAdmin` auth middleware to analytics endpoints.
- **Database**
  - Added `ipAddress` field (anonymized) & indexes (`createdAt`, `path`, `sessionId`) to `PageView` model.

## v1.0.11 — Admin UI Rebuild & Image Overhaul (2026-06-16)

### Changed
- **Admin UI Rebuild**
  - Rebuilt entire admin panel for more consistent styling and component hierarchy.
  - Unified spacing, typography, and color tokens across all admin pages.
  - Improved dark mode support and responsive layout behavior.
- **Halaman Admin**
  - Improved section management and page editor UX.
- **Homepage**
  - Minor refinements to layout and content display.

### Fixed
- **Hero Images**
  - Migrated hero images from external URLs to local assets (`public/img/hero/`).
  - Fixed broken hero images on homepage and experience page.
- **Direksi Images**
  - Localized all director board images to `public/img/direksi/`.
  - Resolved broken image links in about page.

## v1.0.10 — Admin Panel Styling Normalization (2026-06-15)

### Fixed
- **CSS Foundation**
  - Removed conflicting `body { font-family: system-ui }` — Inter font (`font-body`) now loads correctly.
  - Added `@layer components` for `custom-scrollbar` (thin emerald-themed scrollbar) and `emerald-glow` (hover shadow effect).
- **Backend CORS**
  - Fixed trailing `d` character in `CLIENT_URL` environment variable causing CORS rejection.

### Changed
- **Admin Toast Notifications (All Pages)**
  - Normalized all toast styles to `bg-emerald-900 rounded-xl shadow-xl border border-emerald-700` across Dashboard, UsersPage, ConfigPage, ProfilePage, ServicesPage, HalamanPage, MediaPage, MessagesPage, ExperiencePage, and NewsPageAdmin.
- **UsersPage**
  - Complete styling overhaul: page wrapper `max-w-6xl`, cards `rounded-2xl shadow-sm`, table headers normalized, modal `rounded-[2rem]`, form inputs `bg-slate-50 dark:bg-zinc-800`.
  - Removed undefined `emerald-glow` class, fixed duplicate profile button.
- **ConfigPage**
  - Complete styling overhaul: consistent with UsersPage pattern — cards, form inputs, labels, and buttons normalized.
- **ProfilePage**
  - Fixed focus states from `focus:border-green-500 dark:focus:border-primary` to `focus:border-emerald-500`.

## v1.0.9 — Admin Profile Avatar Upload (2026-06-15)

### Added
- **Frontend: Profile Avatar Upload**
  - Camera button on Profile Page now triggers file upload for profile picture.
  - Supports JPEG, PNG, GIF, and WebP formats (max 2MB).
  - Displays uploaded avatar image with fallback to initial letter.
  - Added `uploadAvatar()` and `updateAvatar()` methods to `userService`.
  - Added `updateUser()` action to `authStore` for real-time avatar state sync.
- **Frontend: AdminLayout Header**
  - Header profile button now displays uploaded avatar image when available.

## v1.0.8 — Admin-Public Sync & Critical Bug Fixes (2026-06-15)

### Fixed
- **Backend: Pages API**
  - Public `GET /pages/public/:slug` now returns proper `404` when a page is not found, instead of a `200` with empty fake data.
  - Admin `PUT /pages/:slug` now merges `sections` instead of replacing them, consistent with the public endpoint.
- **Backend: Users API**
  - `POST /users/:id/reset-password` now accepts both `password` and `newPassword` as body keys.
  - Removed invalid `ADMIN` role from user creation validation (only `SUPER_ADMIN` and `EDITOR` allowed).
- **Backend: Database Seed**
  - Added 9 missing `SiteConfig` entries (site_name, company_email, company_phone, company_address, footer copyright, social links, etc.) to `prisma/seed.ts`.
  - Fixed seed error handling to exit with code `1` on failure instead of silently swallowing errors.
- **Frontend: HalamanPage (Admin)**
  - Removed phantom page generation when the API returns an empty list — now shows an empty state with instructions to run the seed.
- **Frontend: NewsPage (Public)**
  - Removed hardcoded `DUMMY_ARTICLES` fallback that masked real API issues.
  - Categories are now fetched dynamically from the API instead of being hardcoded.
- **Frontend: HomePage**
  - `cms()` helper now uses nullish coalescing (`??`) instead of `||` so empty strings can be intentionally set from the admin panel.
  - Fixed broken HTML-stripping regex in hero title processing.
  - Removed redundant `isActive` filter on services (already filtered server-side by `/services/public`).
- **Frontend: Navbar & Footer**
  - Replaced raw `axios` calls with the shared `api` instance for consistent base URL and interceptors.
- **Server & Infrastructure**
  - Increased Nginx `client_max_body_size` and Express body-parser limits to 20MB to resolve `413 Request Entity Too Large` during PDF uploads.
  - Added Nginx proxy routing for `/uploads` in the frontend container to resolve blank page issues when accessing uploaded files.

## v1.0.7 — Admin Panel Overhaul & UI Consolidation (2026-05-25)

### Added
- **Admin UI/UX Overhaul**
  - Modernized design language with Rounded 3xl components and Emerald theme.
  - Unified aesthetic across all modules, including **Profil Saya**, **Halaman**, **Layanan**, and **Pesan**.
  - Replaced default person avatar with dynamic name initials for a cleaner look.
- **Menu Consolidation**
  - Merged **Clients** into **Portofolio & Klien** using a tabbed interface.
  - Merged **Gallery** into **Media & Galeri** to centralize asset and carousel management.

### Fixed
- **Navigation & Routing**
  - Fixed "Kontak" navbar visibility on certain public routes.
  - Resolved "Berita" loading issues caused by incorrect API endpoint mapping.
- **Code Cleanup**
  - Removed unused/duplicate files: `AdminDashboard.tsx` and `AdminHero.tsx`.
  - Optimized sidebar navigation and quick action buttons for the new structure.

## v1.0.6 — UI Enhancements & Layout Improvements (2026-05-24)

### Changed
- **Homepage Layout Refactoring**
  - Converted "Services" and "Latest News" horizontal sliders into static grids for better visibility and faster content access.
  - Implemented auto-scrolling for "Clients" and "Gallery" sections to enhance aesthetics and interactivity.
  - Removed manual navigation buttons from auto-scrolling sections for a cleaner, modern look.
- **Global Styles**
  - Added `hide-scrollbar` utility class to suppress scrollbars while maintaining native scrolling functionality across the application.

### Fixed
- **Homepage Code Integrity**
  - Resolved code duplication and structural issues in `HomePage.tsx` introduced during UI refactoring.

## v1.0.5 — Stability & News Module Fixes (2026-05-23)

### Changed
- **Homepage Loading Screen Restriction**
  - Restricted the WDU cinematic loading icon to appear only on the main homepage (`/`).
  - Implemented immediate hiding of the loading screen on all other routes (login, articles, etc.) via `index.html` script and `App.tsx` logic to improve navigation speed.

### Fixed
- **Frontend Code Cleanup**
  - Resolved multiple "Identifier has already been declared" errors caused by duplicate imports and variable declarations in `App.tsx`, `HalamanPage.tsx`, `AdminLayout.tsx`, and `NewsPage.tsx`.
  - Removed redundant route definitions in `App.tsx`.
  - Cleaned up duplicate UI components (Logout Modal) in `AdminLayout.tsx`.
- **News Module Stability**
  - Fixed `ReferenceError: DUMMY_ARTICLES is not defined` in `NewsPage.tsx`.
  - Implemented a robust fallback mechanism in `NewsPage.tsx` that displays dummy data if the API is unreachable or empty, ensuring the UI remains populated.
  - Resolved "Article not found" error on the `ArticlePage` by correctly registering the public articles route in the backend and synchronizing API paths between frontend and backend.
- **Database & Backend Sync**
  - Fixed "Table public.Article does not exist" error by syncing Prisma schema with the database.
  - Seeded initial articles and categories into the database to ensure the News module has real content for testing.
  - Registered missing `publicArticlesRoutes` in `backend/src/server.ts`.

## v1.0.4 — UI Layout Improvement (2026-05-17)

### Modified
- **Homepage Services Display Layout**
  - Replaced the horizontal scrollable slider with a responsive grid layout (1 col mobile, 2 cols tablet, 3 cols desktop).
  - Ensured all services are visible at once without requiring manual scrolling.
  - Removed service-specific scroll buttons and infinite loop mapping logic for a cleaner UI.
  - Cleaned up unused `servicesSliderRef` and `scrollServices` function in `HomePage.tsx`.

## v1.0.3 — Stability, UI Fixes & PR #7/#8/#10/#11/#12 Merge (2026-05-16)

### Added
- **Dark Mode UI Refinement (PR #12)**
  - Fixed heading visibility and styling in Dark Mode for `ConfigPage` and `MessagesPage`.
- **Activity Logging System (PR #11)**
  - Integrated activity logging across Admin management pages (Clients, Experience, Halaman, Services) to track administrative actions.
  - Added activity log feed to the Dashboard for real-time monitoring.
  - Implemented empty state placeholders in the Dashboard for better UX.
- **UI Redesign & Consistency (PR #10)**
  - Redesigned button headers across multiple Admin pages (Clients, Experience, Gallery, Media, Messages, Profile, Users).
  - Updated admin panel aesthetic with modernized rounded backgrounds in Dashboard, HalamanPage, and ServicesPage.
- **Loading Screen Animation**
  - Added a global animated loading screen in `index.html` and `App.tsx` for better user experience during initial load.
  - Implemented smooth transitions and logo animations.
- **Admin CMS Enhancements (HalamanPage)**
  - Added delete functionality for pages.
  - Added publish/unpublish toggle for page visibility.
  - Improved page listing logic with better state management.
- **Database Seeding & Recovery**
  - Added comprehensive seeding logic for default pages (Home, About, Services, etc.) to prevent 404 errors.
  - Added SQL utility scripts (`fix_db.sql`, `check_cols.sql`) for database schema recovery.
  - Updated `backend/init-db.ts` for more robust database initialization.

### Fixed
- **Auth & API Stability**
  - Resolved `401 Unauthorized` errors by consolidating API services.
  - Refactored `authStore.ts` for more reliable token handling.
  - Consolidated `frontend/src/utils/api.ts` into `frontend/src/services/api.ts` to eliminate duplicate logic.
- **Gallery API TypeScript Error**
  - Resolved `TS2353` error where `description` was not recognized in `DocumentationGallery`.
  - Synchronized Prisma Client types.
- **UI & Theme Fixes**
  - Fixed non-responsive buttons in Admin Dashboard.
  - Fixed Dark Mode/Light Mode consistency across all Admin pages.
  - Centered navigation dots in Hero component.
  - Cleaned up `AboutPage` UI by removing redundant shadows/backgrounds.
- **Loading Screen Adjustment**
  - Fixed and adjusted the loading screen icon (Zidan's version) for better visual alignment and clarity.
- **HomePage JSX Syntax Fix**
  - Resolved `Adjacent JSX elements must be wrapped` error in `HomePage.tsx`.
  - Restored missing `scrollServices` logic and `servicesSliderRef`.

### Modified
- **Project Structure**
  - Migrated API interceptors and base configuration to a single source of truth in `services/api.ts`.
  - Updated client logos and default page content sections in `prisma/seed.ts`.
- **Styling**
  - Updated `index.css` with improved global styles and Tailwind configuration.

## v1.0.2 — Automation (2026-05-15)

### Added
- **Sync Script (`sync.sh`)**
  - Added manual synchronization script for production/develop branches
  - Automated commit message generation based on file context
  - Automated merging to main branch and container restart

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

## [1.0.0-staging] - 2026-05-15
### Added
- Initial staging deployment on home.wahanadata.co.id.
- Isolated Docker environment using port 8083.
- New PostgreSQL database `wdu_cms` in existing sis-db container.
- Custom Nginx configuration for React SPA routing (Fallback to index.html).
- Reverse Proxy configuration in Nginx to handle `/api` paths.
- Environment variables for CORS (`CLIENT_URL`) and JWT (`JWT_REFRESH_SECRET`).

### Fixed
- 404 Error: Added Nginx try_files for React Router support.
- 405 Error: Added proxy_pass for backend API communication.
- 500 Error: Resolved CORS "Origin not allowed" by whitelisting staging domain.
- 500 Error: Resolved missing `JWT_REFRESH_SECRET` causing login failure.

### Added (Automation)
- GitHub Actions workflow (`.github/workflows/deploy.yml`) for automated deployment.
- SSH-based deployment script using `appleboy/ssh-action`.
- Automatic Docker rebuild and Prisma migration on push to `production` branch.
