# PRD & Plan — Landing Page Hosting "Hostinger" (spec final)

Dokumen ini menggantikan semua versi dan revisi sebelumnya. Detail visual ada di `design.md`; keduanya satu-satunya acuan (tidak ada dokumen atau prototype lain).

## 1. Ringkasan
Landing page hosting berbahasa Indonesia, tema gelap, dibangun sebagai tugas latihan magang dan dijalankan lokal. Strukturnya mengikuti pola landing page hosting modern, tetapi merek, teks, dan aset sepenuhnya buatan sendiri.

## 2. Keputusan final
| # | Keputusan |
|---|-----------|
| 1 | Stack dikunci: **Next.js (App Router) + Tailwind + TypeScript**. Tanpa backend dan database. |
| 2 | **14 section** (tabel di bagian 4). |
| 3 | Kartu harga: **3 kolom** (Starter / Plus / Pro). Tidak ada tab Hosting/VPS di kartu harga. |
| 4 | Pindah kategori Hosting/Domain/VPS/Aplikasi AI = **chip di section 5** yang mengganti tabel di section 6. |
| 5 | FAQ: **8 pertanyaan**. |
| 6 | Mega-menu **sederhana masuk scope** (dropdown daftar item). Yang dilarang: mega-menu kompleks (gambar, banyak kolom bertingkat, animasi). |
| 7 | Hanya **navbar yang sticky**. Promo bar ikut scroll. |
| 8 | AI agent 24/7 memakai **mock UI buatan sendiri** (bukan screenshot produk). |
| 9 | Merek `Hostinger`, semua teks dan harga fiktif, dibaca dari `content.ts`. |
| 10 | Versi dipin: Next **15.5.x**, React 19, Tailwind **3.4.x**, TypeScript. |

## 3. Scope
**Masuk:** beranda 14 section, kartu harga berfitur berkelompok, dropdown navbar, pencarian domain dummy, FAQ, countdown, footer.
**Tidak masuk:** halaman lain, checkout, login, dashboard, AI/cek domain sungguhan, video/animasi 3D, pemilih bahasa fungsional, modal cookie, backend.

Catatan: rute `/vps` adalah latihan terpisah — clone shell hPanel (logo Hostinger atas permintaan pemilik proyek, data fiktif). Backend demo Go di `backend/` menyimpan VPS dan settings ke JSON; jalankan `npm run api` bersama `npm run dev`/`start`. Bukan bagian landing page, tidak dipublikasikan.

## 4. Section final
| # | Section | Komponen | Latar |
|---|---------|----------|-------|
| 1 | Promo bar + countdown | `PromoBar`, `Countdown` | koral |
| 2 | Navbar + dropdown | `Navbar`, `MegaMenu` | hitam |
| 3 | Hero + pencarian domain | `Hero`, `DomainSearch` | hitam + glow |
| 4 | Kartu harga (3) | `Pricing`, `FeatureGroup` | hitam |
| 5 | Banner promo terbaik + chip kategori | `PromoBanner` | hitam |
| 6 | Perbandingan harga (tabel) | `Comparison` | hitam |
| 7 | Tool showcase (3 tab) | `ToolShowcase` | hitam |
| 8 | Feature rows (2 blok) | `FeatureRows` | hitam |
| 9 | Asisten AI (5 kartu) | `AiAssistants` | hitam |
| 10 | Agen AI 24/7 (mock chat) | `AiAgent` | hitam |
| 11 | Kreasi pelanggan (4 kartu fiktif) | `CustomerGallery` | hitam |
| 12 | FAQ (8 tanya-jawab) | `Faq` | putih |
| 13 | CTA penutup | `ClosingCta` | hitam |
| 14 | Footer 6 kolom | `Footer` | hitam |

`Comparison` (section 6): 4 kategori (Hosting, Domain, VPS, AI), tiap kategori 4 baris = nama paket, harga/bulan, kuota, fitur utama. Di bawah 980 px tabel `overflow-x-auto`, min-width 720 px, kolom pertama sticky.

## 5. Kebutuhan fungsional
- **F1** Semua konten dari `data/content.ts`.
- **F2** Chip di section 5 mengganti isi tabel section 6 tanpa reload.
- **F3** Section 7: tab Bangun / Kembangkan / Kelola mengganti judul, teks, dan gambar.
- **F4** FAQ accordion, bisa dengan keyboard (`aria-expanded`).
- **F5** Countdown dihitung **di client** (`useEffect`), bukan saat SSR, supaya tidak hydration mismatch. SSR menampilkan placeholder `--`. Tanggal akhir dan zona waktu (WIB, +07:00) ada di config. Jika tanggal sudah lewat, bar menampilkan teks "Promo berakhir" tanpa angka.
- **F6** Dropdown navbar: klik membuka/menutup, `Esc` dan klik di luar menutup, `aria-expanded`, `Tab` berpindah antar item, hanya satu dropdown terbuka.
- **F7** Pencarian domain, state di bagian 6.
- **F8** Menu mobile: tombol hamburger membuka/menutup panel, `aria-expanded`. Panel berisi 4 grup navbar sebagai accordion (judul + daftar item) dan tombol Masuk.
- **F9** Semua link mengarah ke anchor internal atau `#`.

## 6. State pencarian domain (dummy)
| State | Tampilan |
|-------|----------|
| idle | placeholder di input, tidak ada hasil |
| invalid / kosong | pesan "Masukkan nama domain (huruf, angka, strip)", tanpa hasil |
| loading | ±400 ms, tombol nonaktif, `aria-busy="true"` |
| hasil | 5 TLD (`.com .id .net .my.id .store`), status Tersedia `#4ADE80` / Tidak tersedia `#F87171` (keduanya ≥7:1 di `--surface`) dihitung deterministik dari nama, harga contoh, label kecil "Hasil contoh (dummy)" |
| error | tidak ada (tidak ada jaringan) |

`isAvailable(name)` = fungsi murni di `src/lib/` (hash nama → boolean), dengan satu `assert` kecil.

## 7. Non-fungsional
- Responsif: 360, 768, 1280+.
- **Aksesibilitas**: kontras teks ≥ 4.5:1 dan ring fokus ≥ 3:1 pada **setiap** latar (aturan di `design.md`), target sentuh ≥ 44 px, semantic HTML, `alt` pada gambar.
- Performa: Lighthouse Performance ≥ 90, Accessibility ≥ 95.
- Jalan lokal: `npm install && npm run dev`.

## 8. Batasan aset dan hukum
Dilarang memakai nama/logo/teks/foto/video/screenshot pihak lain. Semua aset buatan sendiri atau berlisensi bebas (Lucide ISC, DM Sans OFL), dicatat di `ASSETS.md`. Footer: "Proyek latihan, bukan situs komersial". Jika dipublikasikan sebagai demo, halaman memakai `noindex, nofollow` sampai merek dan harga diganti.

## 9. Struktur folder
```
src/app/{layout.tsx,page.tsx,globals.css}
src/components/
  PromoBar Countdown Navbar MegaMenu Hero DomainSearch Pricing FeatureGroup
  PromoBanner Comparison ToolShowcase FeatureRows AiAssistants AiAgent
  CustomerGallery Faq ClosingCta Footer
  ui/{Button,Card,Tabs,Chip,Accordion}.tsx
src/data/content.ts
public/  ASSETS.md
```

## 10. Fase dan estimasi (realistis ±14 jam)
| Fase | Isi | Jam |
|------|-----|-----|
| 0 | Setup Next.js, font DM Sans, token, `content.ts` | 0,5 |
| 1 | `ui/` (Button, Card, Tabs, Chip, Accordion) | 1,5 |
| 2 | PromoBar+Countdown, Navbar+MegaMenu+menu mobile, Hero+DomainSearch | 3,5 |
| 3 | Pricing+FeatureGroup, PromoBanner+Comparison, ToolShowcase, FeatureRows | 3,5 |
| 4 | AiAssistants, AiAgent, CustomerGallery, Faq, ClosingCta, Footer | 2,5 |
| 5 | Responsif, keyboard, kontras, Lighthouse, build, audit aset | 2 |

Urutan kerja: Navbar → Hero → Pricing → FAQ → Footer, sisanya menyusul.
**Jika waktu mepet, buang dulu:** section 5+6 (chip+tabel), lalu section 11, lalu section 10. Estimasi turun ke ±11 jam.

## 11. Kriteria selesai
- [ ] 14 section tampil berurutan di 360/768/1280.
- [ ] F1–F9 berfungsi, termasuk semua state domain.
- [ ] Tidak ada hydration warning di console.
- [ ] Kontras dan ring fokus lolos di latar hitam dan putih, tidak ada target sentuh < 44 px.
- [ ] Lighthouse: Performance ≥ 90, Accessibility ≥ 95.
- [ ] `npm run build` bersih. Tidak ada aset pihak lain.

## 12. Risiko
| Risiko | Mitigasi |
|--------|----------|
| Menyalin teks/aset asli | tulis copy sendiri, aset SVG buatan sendiri |
| Waktu habis di dropdown/animasi | dropdown sederhana, tanpa video, transisi CSS saja |
| Hydration mismatch countdown | hitung di client |
| Sticky ganda memakan layar HP | hanya navbar yang sticky |