# Security Hardening — Auth Refactor to httpOnly Cookie

## Context

Saat ini sistem otentikasi menggunakan localStorage untuk menyimpan JWT token:

```typescript
// Frontend - AdminLogin.tsx
localStorage.setItem('accessToken', res.data.accessToken);
localStorage.setItem('refreshToken', res.data.refreshToken);
```

**Problem:** localStorage rentan terhadap XSS attack. Attacker bisa inject script untuk mencuri token.

## Goal

Implementasi httpOnly cookie untuk menyimpan JWT, immune terhadap XSS, dengan CSRF protection.

---

## Current Architecture

### Backend Routes
- `/api/v1/auth/login` → returns `{ accessToken, refreshToken, user }`
- `/api/v1/auth/refresh` → refresh token
- Middleware `verifyAdmin`, `verifySuperAdmin` → validates Bearer token

### Frontend
- AdminLogin: simpan token ke localStorage
- API interceptor: baca token dari localStorage, attach ke header

---

## Target Architecture

### Backend Changes

1. **Modify `/api/v1/auth/login`**
   ```typescript
   res.cookie('accessToken', token, {
     httpOnly: true,
     secure: process.env.NODE_ENV === 'production',
     sameSite: 'strict',
     maxAge: 15 * 60 * 1000, // 15 minutes
   });
   res.cookie('refreshToken', refreshToken, {
     httpOnly: true,
     secure: process.env.NODE_ENV === 'production',
     sameSite: 'strict',
     maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
   });
   ```

2. **Modify `/api/v1/auth/refresh`**
   - Baca refreshToken dari cookie
   - Set ulang cookies baru

3. **Modify middleware `verifyAdmin`**
   ```typescript
   // Baca token dari cookie, bukan header
   const accessToken = req.cookies?.accessToken;
   ```

4. **Install cookie-parser**
   ```bash
   npm install cookie-parser
   @types/cookie-parser
   ```

5. **Modify CORS config**
   ```typescript
   app.use(cors({
     origin: allowedOrigins,
     credentials: true, // allow cookies
   }));
   ```

### Frontend Changes

1. **AdminLogin.tsx**
   - Hapus `localStorage.setItem('accessToken')`
   - Hapus `localStorage.setItem('refreshToken')`
   - Backend sudah set cookie otomatis

2. **API interceptor (`utils/api.ts`)**
   - Hapus logic baca token dari localStorage
   - Pastikan `withCredentials: true` ada di config

3. **Auth store (`store/authStore.ts`)**
   - Simpan user info (bukan token)
   - Token sudah ada di cookie, nggak perlu di-store

4. **Logout handler**
   ```typescript
   api.post('/auth/logout'); // backend clear cookies
   ```

---

## Files to Modify

### Backend
| File | Change |
|------|--------|
| `src/server.ts` | Add cookie-parser middleware |
| `src/routes/auth.ts` | Set httpOnly cookies on login/refresh |
| `src/middleware/auth.ts` | Read token from cookie |
| `package.json` | Add cookie-parser |

### Frontend
| File | Change |
|------|--------|
| `src/admin/AdminLogin.tsx` | Remove localStorage for tokens |
| `src/utils/api.ts` | Remove localStorage read, ensure credentials |
| `src/store/authStore.ts` | Simplify (only store user) |
| `src/components/AdminLayout.tsx` | Update auth check logic |

---

## Testing Checklist

- [ ] Login berhasil → cookie ter-set
- [ ] Fetch data tanpa manual attach token
- [ ] Token expires → auto refresh
- [ ] Logout → cookie ter-hapus
- [ ] XSS script tidak bisa baca token
- [ ] CSRF attempt ditolak (sameSite strict)

---

## Rollback Plan

Jika ada issue, revert:
1. Hapus cookie-parser dari server.ts
2. Ubah middleware auth baca dari header
3. Restore localStorage code di frontend

---

## Priority

**Medium-High** — Security issue tapi belum production. Schedule sebelum deploy.

## Status

`[ ]` Pending implementation
