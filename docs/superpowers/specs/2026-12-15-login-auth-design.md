# Login & proteksi backend — desain singkat

## Tujuan
Panel `/vps` dan seluruh API dilindungi login yang dicek backend Go, dengan halaman login yang jelas dan alur masuk/keluar yang benar.

## Pendekatan
1. **Auth di backend Go, cookie session (dipilih).** Semua `/api/*` (kecuali `GET /api/health` dan `POST /api/login`) wajib punya cookie session valid; tanpa itu 401 JSON. Kredensial dari env `AUTH_EMAIL` / `AUTH_PASSWORD` dengan default demo `demo@namahost.test` / `namahost123`. Token session acak 32 byte disimpan in-memory dengan expiry 24 jam; restart API = login ulang. Cookie `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` kalau request HTTPS (`X-Forwarded-Proto: https`).
2. Auth di Next saja (ditolak): API tetap terbuka, jadi proteksi bisa dilewati lewat `/api/*` langsung.
3. Akun di database (ditolak): proyek demo tanpa DB; env cukup.

## Perubahan
- **Backend (`backend/main.go`)**
  - `POST /api/login` `{email,password}` → 200 `{email}` + Set-Cookie; 401 kalau salah. Perbandingan constant-time; delay kecil saat gagal.
  - `POST /api/logout` → hapus session + clear cookie.
  - `GET /api/me` → `{email}` atau 401.
  - Middleware membungkus semua route lain; CORS `*` diganti same-origin (tidak perlu header CORS karena Next mem-proxy `/api`).
- **Next**
  - `src/middleware.ts`: `/vps*` tanpa cookie → redirect `/login?next=...`; `/login` dengan cookie → redirect `/vps` (verifikasi tetap di backend).
  - `src/app/login/page.tsx` + `LoginForm.tsx`: email, password (show/hide), error bahasa Indonesia, tombol disabled saat loading, autofocus, redirect ke `next` relatif yang aman. Kalau sudah login (`/api/me`) langsung `/vps`.
  - `Navbar` "Masuk" → `/login`; `Topbar` "Sign out" → `POST /api/logout` lalu `/login`.
  - `panel-api.ts`: respons 401 → arahkan ke `/login?next=...`.
- **UX panel**
  - Loading state saat fetch daftar VPS.
  - Create/status gagal ditampilkan sebagai toast error (tidak lagi diam-diam membuat data palsu lokal saat API gagal).
- **Tes**
  - Playwright: login di `beforeEach` tes panel; tes baru: `/vps` tanpa login redirect ke `/login`, API tanpa cookie 401, login salah menampilkan error, login benar masuk panel, logout mengunci lagi.
  - Tes landing yang mengklik "Masuk" disesuaikan (`/login`).

## Non-goal
- Tidak ada registrasi, reset password, multi-user, atau remember-me.
- Tidak mengubah `kazoku-proxy` atau container lain; deploy hanya rebuild `namahost-api` dan `namahost-web`.
