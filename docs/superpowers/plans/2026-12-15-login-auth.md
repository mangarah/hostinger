# Login & Proteksi Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Panel `/vps` dan semua API dilindungi login backend Go berbasis cookie session, dengan halaman `/login` dan UX masuk/keluar yang benar.

**Architecture:** Backend Go menambah session in-memory + middleware cookie pada semua `/api/*` kecuali health & login. Next menambah middleware redirect `/vps*` tanpa cookie, halaman `/login`, dan meneruskan 401 API ke `/login`.

**Tech Stack:** Go stdlib (`net/http`, `crypto/rand`, `crypto/subtle`), Next.js 15 App Router, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-15-login-auth-design.md`

## Global Constraints

- Kredensial default: `demo@namahost.test` / `namahost123`, bisa dioverride env `AUTH_EMAIL` / `AUTH_PASSWORD`.
- Cookie: nama `namahost_session`, `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` bila `X-Forwarded-Proto: https`; expiry 24 jam, session in-memory.
- Tanpa dependensi baru. Jangan sentuh `kazoku-proxy` atau container lain.

## Review Focus

- `next` redirect hanya path relatif internal (`/...`, bukan `//...`) — cegah open redirect.
- Cookie stale setelah API restart: `/vps` → API 401 → `/login`, tanpa loop redirect.
- `/api/login`, `/api/logout`, `/api/health`, `/api/me` tetap bisa diakses tanpa session; semua route lain 401.
- Session expired (>24 jam) ditolak dan cookie dianggap tidak valid.
- API gagal saat create/ubah status: tampilkan error, jangan tambah data palsu.

---

### Task 1: Auth backend Go

**Files:**
- Create: `backend/auth.go`
- Modify: `backend/main.go` (pisahkan pembuatan handler ke `newHandler(store, auth)`)
- Test: `backend/auth_test.go`

**Interfaces:**
- Consumes: `Store` yang sudah ada di `backend/main.go`.
- Produces: `newAuth(email, password string) *Auth`, `(*Auth).newHandler(store *Store) http.Handler` (atau `newHandler(store *Store, auth *Auth) http.Handler`), cookie `namahost_session`, endpoint `POST /api/login`, `POST /api/logout`, `GET /api/me`.

- [ ] **Step 1: Tulis tes gagal** di `backend/auth_test.go`: `httptest` terhadap `newHandler(newStore(tempFile), newAuth("demo@namahost.test","namahost123"))`:
  - `GET /api/vps` tanpa cookie → 401
  - `GET /api/health` tanpa cookie → 200
  - `POST /api/login` password salah → 401
  - `POST /api/login` benar → 200 + Set-Cookie `namahost_session` HttpOnly
  - dengan cookie tersebut `GET /api/me` → 200 `{"email":"demo@namahost.test"}` dan `GET /api/vps` → 200
  - `POST /api/logout` lalu `GET /api/vps` dengan cookie lama → 401
  - `Auth` dengan session expired (set expiry lampau) → `valid` false
- [ ] **Step 2:** Jalankan `go test ./backend -v` → FAIL (belum ada `newAuth`/`newHandler`).
- [ ] **Step 3:** Implementasi `backend/auth.go`: `Auth` dengan `sync.Mutex`, `sessions map[string]time.Time`, `newAuth`, `createSession() (string, error)` (32 byte `crypto/rand`, hex), `valid(token) bool` (hapus jika lewat 24 jam), `revoke(token)`, `loginHandler`, `logoutHandler`, `meHandler`, `requireAuth(next http.Handler) http.Handler` (kembalikan 401 JSON `{"error":"unauthorized"}`). Perbandingan email/password pakai `subtle.ConstantTimeCompare`; gagal login `time.Sleep(200 * time.Millisecond)` lalu 401 `{"error":"Email atau password salah."}`. Cookie Secure jika `r.Header.Get("X-Forwarded-Proto") == "https"`.
- [ ] **Step 4:** Ubah `backend/main.go`: ekstrak registrasi route ke `newHandler(store *Store, auth *Auth) http.Handler`; `main()` membaca `AUTH_EMAIL`/`AUTH_PASSWORD` dengan default di Global Constraints dan meneruskan ke `newHandler`. Middleware melindungi semua route kecuali `GET /api/health`, `POST /api/login`, `POST /api/logout`. Hapus header CORS `*` (same-origin via Next proxy).
- [ ] **Step 5:** Jalankan `go test ./backend -v` dan `go vet ./backend` → PASS.
- [ ] **Step 6:** Commit `feat: protect panel API with session auth`.

### Task 2: Halaman login & wiring Next

**Files:**
- Create: `src/middleware.ts`, `src/app/login/page.tsx`, `src/components/LoginForm.tsx`
- Modify: `src/components/Navbar.tsx`, `src/components/panel/Topbar.tsx`, `src/lib/panel-api.ts`

**Interfaces:**
- Consumes: endpoint Task 1 (`/api/login`, `/api/logout`, `/api/me`, cookie `namahost_session`).
- Produces: route `/login`; `logout()` di `panel-api.ts`.

- [ ] **Step 1:** `src/middleware.ts`: matcher `["/vps/:path*"]`; jika cookie `namahost_session` tidak ada → redirect `/login?next=${encodeURIComponent(pathname + search)}`. Jangan redirect `/login` berdasarkan cookie (hindari loop cookie stale).
- [ ] **Step 2:** `src/app/login/page.tsx` (metadata title "Masuk — Hostinger") merender `<LoginForm />`.
- [ ] **Step 3:** `src/components/LoginForm.tsx` (client): form email + password, tombol show/hide (`aria-label`), submit disabled saat loading dengan teks "Memuat…", error `role="alert"` dari JSON `error` atau "Email atau password salah.". Saat mount `GET /api/me` → jika ok redirect `next`; `next` hanya dipakai jika diawali `/` dan bukan `//`, fallback `/vps`. Submit sukses → `window.location.assign(nextAman)`.
- [ ] **Step 4:** `panel-api.ts`: di `request`, jika `response.status === 401` dan `typeof window !== "undefined"` → `window.location.href = "/login?next=" + encodeURIComponent(location.pathname + location.search)`; tambah `export function logout()` → `request("/api/logout", { method: "POST" })`.
- [ ] **Step 5:** `Navbar.tsx`: dua tombol `Masuk` href `/login`. `Topbar.tsx`: tombol Sign out (ganti `<a href="/">` jadi `<button type="button">` pemanggil `logout()` lalu `window.location.href = "/login"`).
- [ ] **Step 6:** Commit `feat: add login page and auth redirects`.

### Task 3: Perbaikan UX panel

**Files:**
- Modify: `src/components/panel/VpsDashboard.tsx`

- [ ] **Step 1:** Tambah state `loading` (awal `true`, `false` di `finally` fetch daftar VPS). Selama loading tampilkan teks "Memuat VPS…" menggantikan daftar; jika `fetchVpsList` null tampilkan toast "Gagal memuat data VPS.".
- [ ] **Step 2:** `create`: jika `apiCreateVps` null → `showToast("Gagal membuat VPS. Coba lagi.")` dan jangan tambah VPS lokal palsu. Hapus fallback palsu.
- [ ] **Step 3:** `setStatus`: jadikan async, simpan status lama, update optimistis, `const updated = await apiSetStatus(...)`; jika null kembalikan status lama dan `showToast("Gagal mengubah status VPS.")`.
- [ ] **Step 4:** Commit `fix: show panel loading and API error feedback`.

### Task 4: Tes Playwright

**Files:**
- Modify: `tests/panel.spec.ts`
- Create: `tests/auth.spec.ts`

- [ ] **Step 1:** `tests/panel.spec.ts` `beforeEach`: `POST /api/login` dengan kredensial demo dulu, baru `POST /api/reset`.
- [ ] **Step 2:** `tests/auth.spec.ts` (pakai `request.newContext()` terpisah untuk request tanpa cookie):
  - `GET /api/vps` tanpa cookie → 401
  - buka `/vps` tanpa cookie → URL `/login?next=%2Fvps`
  - login password salah → terlihat error, tetap di `/login`
  - login benar → masuk `/vps` dan heading VPS terlihat
  - klik Account → Sign out → di `/login`; buka `/vps` → redirect `/login`
  - `next=//evil.example` → setelah login tetap ke `/vps`
- [ ] **Step 3:** Jalankan `npm run build` lalu `npx playwright test` → semua tes lulus.
- [ ] **Step 4:** Commit `test: cover login flow and protected panel`.

### Task 5: Deploy ke VPS

- [ ] Salin file yang berubah ke `/opt/namahost` (di luar `.git`; edit langsung via scp/base64), lalu di VPS `cd /opt/namahost && docker compose up -d --build api web`. Jangan menyentuh project/container lain.
- [ ] Verifikasi: `curl https://hostingger.online/vps` → redirect `/login`; `curl https://hostingger.online/api/vps` → 401; login lewat curl dapat cookie lalu `/api/vps` → 200; halaman `/` dan `/login` → 200.
