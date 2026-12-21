# AGENTS.md — panduan kerja proyek Hostinger

## Ringkasan
Repo ini berisi landing page Hostinger (`/`), panel VPS (`/vps`, `/vps/[id]/overview`),
login/register (`/login`, `/register`), dan alur order QRIS (`/bayar/[id]`).
Backend demo Go ada di `backend/` (API `:8090`, data JSON).

## Perintah lokal
```bash
npm run api          # API Go :8090
npm run dev          # Next.js :3000
go test ./backend/...
npx tsc --noEmit
npm run build
npx playwright test  # 31 tes; butuh Chromium Playwright
```

## Deploy ke VPS
- Target: `root@srv1926845.hstgr.cloud`, folder `/opt/namahost` (key `~/.ssh/id_ed25519`).
- **`/opt/namahost` di VPS bukan repo git.** Jangan inisialisasi/paksa git di sana.
  Deploy dilakukan dengan rsync dari working tree lokal, lalu rebuild Docker.
- Jangan pernah menyalin atau menampilkan `.env`, `backend/data/`, atau secret lain.
  Data produksi ada di Docker volume `store` (`STORE_PATH=/data/store.json`).

### Langkah deploy
```bash
# 1. Pastikan commit lokal sudah benar dan tes lolos
git status --short && git log --oneline -1

# 2. Backup source di VPS
ssh root@srv1926845.hstgr.cloud 'tar -czf /opt/namahost-backups/namahost-$(date +%Y%m%d-%H%M%S).tgz --exclude=node_modules --exclude=.next -C /opt namahost'

# 3. Sync source (kecualikan secret, data, artefak build)
rsync -rltz --chmod=Du=rwx,Dg=rx,Do=,Fu=rw,Fg=r,Fo= \
  --exclude='.git/' --exclude='.env' --exclude='.env.*' \
  --exclude='node_modules/' --exclude='.next/' --exclude='test-results/' \
  --exclude='backend/data/' --exclude='secrets/' --exclude='tsconfig.tsbuildinfo' --exclude='*.log' \
  ./ root@srv1926845.hstgr.cloud:/opt/namahost/

# 4. Rebuild & restart container yang berubah (tunnel tidak perlu di-rebuild)
ssh root@srv1926845.hstgr.cloud 'cd /opt/namahost && docker compose up -d --build web api'

# 5. Verifikasi
ssh root@srv1926845.hstgr.cloud 'cd /opt/namahost && docker compose ps && docker compose logs --tail=10 api web'
```
Verifikasi endpoint dari dalam container `namahost-web-1`:
`/api/health` → 200, `/` → 200, `/login` → 200, `/api/me` tanpa cookie → 401,
`/api/login` demo → 200, `/api/vps` dengan cookie → 200, `/vps` tanpa cookie → 307 ke `/login`.

## Aturan keamanan
- Jangan tampilkan isi `.env`, token, password, atau secret di output.
- Jangan `git push --force` atau `git reset --hard` di repo lokal maupun VPS.
- Jangan hapus data/volume tanpa konfirmasi pemilik.
