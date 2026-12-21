# DESIGN — Landing Page Hosting "Hostinger" (spec final)

Tema gelap, latar hitam, heading besar, tombol membulat, aksen biru-tosca. Section FAQ berlatar putih. Merek, teks, dan aset buatan sendiri. Ikuti `prd.md` untuk daftar section.

## 1. Token warna (kontras sudah dihitung)
| Token | Nilai | Pemakaian |
|-------|-------|-----------|
| `--bg` | `#000000` | latar section gelap |
| `--surface` | `#0B0B0E` | dropdown, hasil pencarian |
| `--card` | `rgba(255,255,255,.04)` | kartu |
| `--text` | `#F8F9FA` | teks di latar gelap |
| `--muted` | `rgba(255,255,255,.68)` | teks sekunder **di latar gelap saja** |
| `--bg-light` | `#FFFFFF` | section FAQ |
| `--text-dark` | `#222225` | teks di latar putih |
| `--muted-dark` | `#52525B` | teks sekunder di latar putih (7,7:1) |
| `--ink` | `#18181A` | teks di atas koral dan cyan |
| `--promo` | `#F4645F` | promo bar, badge diskon |
| `--accent` | `#06B6D4` | aksen, tombol utama (gradien `#22D3EE` → `#06B6D4`) |
| `--accent-deep` | `#0E7490` | ring fokus di latar putih (5,4:1) |
| `--line` | `rgba(255,255,255,.14)` | border hiasan |
| `--field` | `rgba(255,255,255,.08)` | fill input pencarian |
| `--field-line` | `rgba(255,255,255,.4)` | border input (3,2:1 vs fill, lolos 1.4.11) |

### Pasangan warna yang boleh dipakai
| Teks | Latar | Rasio | Status |
|------|-------|-------|--------|
| `--ink` | koral `#F4645F` | 5,77 | boleh (promo bar, badge) |
| `--ink` | cyan `#06B6D4` / `#22D3EE` | 7,3 / 9,8 | boleh (tombol utama, badge) |
| putih | koral | 3,07 | **dilarang** untuk teks kecil; hanya teks besar tebal ≥ 24 px |
| putih | cyan | 2,43 | **dilarang** |
| `--ink` | biru `#2563EB` | 3,43 | **dilarang**, jangan pakai gradien ke biru di belakang teks |
| `--muted` di latar putih | | rendah | **dilarang**, pakai `--muted-dark` |

Biru `#2563EB` hanya untuk dekorasi (glow, ikon), tidak pernah di belakang teks.

## 2. Ring fokus
- Latar gelap: ring 3 px `--accent`, offset 2 px.
- Latar putih (FAQ): ring 3 px `--accent-deep`, offset 2 px.
- Latar koral/cyan (promo bar, CTA): ring 3 px `--ink` (cyan di koral hanya 1,3:1).

## 3. Tipografi
Font **DM Sans** (OFL).
| Peran | Desktop / mobile | Berat |
|-------|------------------|-------|
| H1 hero | 68 / 36 px | 600 |
| H2 | 40 / 28 px | 500 |
| H3 kartu | 18 px | 600 |
| Body | 16 px | 400 |
| Fine print | 12–13 px | 400 |

## 4. Bentuk, jarak, target sentuh
- Tombol utama: radius 16 px. Chip dan tombol ghost: radius 999 px.
- **Tinggi minimum semua kontrol (tombol, chip, tautan promo, hamburger): 44 px.**
- Kartu: radius 20 px, border `--line`.
- Padding section: 96 px desktop, 56 px mobile. Lebar konten maks 1200 px.

## 5. Sticky
Hanya **navbar** (64 px) yang sticky. Promo bar (44 px) ikut scroll, agar tidak memakan 17% layar 360×640.

## 6. Komponen
- **Tombol utama**: gradien cyan, teks `--ink`. **Tombol ghost**: transparan, border `--line`.
- **Badge**: latar `#22D3EE` atau koral, teks `--ink`, 12 px tebal.
- **Kartu harga**: 3 kolom, badge diskon di pojok, harga coret + harga, tombol, fine print, fitur dikelompokkan (ikon + judul + daftar centang). Kartu tengah: border `--accent`, badge "Direkomendasikan", tombol cyan.
- **Dropdown navbar**: panel `--surface`, grid 2 kolom item (judul + deskripsi + badge). Perilaku keyboard di `prd.md` F6.
- **Chip kategori**: aktif = latar `--accent`, teks `--ink`; non-aktif = ghost.
- **Pencarian domain**: input pill (fill `--field`, border `--field-line`) + tombol putih "Cari". State di `prd.md` bagian 6; hasil memakai `--surface`, status "Tersedia" hijau `#4ADE80` (11:1 di `--surface`), "Tidak tersedia" merah `#F87171` (7,1:1).
- **Accordion FAQ**: latar putih, `--text-dark`, ikon +/−, `aria-expanded`.
- **AI agent**: mock chat buatan sendiri (gelembung user dan asisten), bukan screenshot produk.

## 7. Tata letak responsif
| Section | Desktop | Mobile |
|---------|---------|--------|
| Navbar | logo, 4 menu, Tanya AI, bahasa, Masuk | logo, Tanya AI, hamburger |
| Hero | pencarian lebar 720 px, judul tengah, dekorasi geometris SVG | 1 kolom, dekorasi disembunyikan |
| Harga | 3 kolom | 1 kolom |
| Asisten AI | 5 kolom | 1–2 kolom |
| Galeri | 4 kolom | 1–2 kolom |
| Footer | 6 kolom | 2 kolom |
Breakpoint: 640 / 980 / 1280. Di 768 px (tablet) harga dan galeri tetap 1 kolom; asisten AI 2–3 kolom; perbandingan sudah scroll horizontal.

## 8. Gerak
Transisi 150 ms. Glow gradien CSS statis. Tanpa video/autoplay. Hormati `prefers-reduced-motion`.

## 9. Aset
Ilustrasi: SVG/CSS buatan sendiri. Ikon: Lucide. Avatar/galeri: gradien dan inisial. Tanpa logo, foto, atau teks pihak lain. Catat di `ASSETS.md`.