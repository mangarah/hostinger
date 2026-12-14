// Semua konten halaman (F1). Merek, teks, dan harga fiktif.

export const brand = { name: "NamaHost" };

export const promo = {
  text: "Diskon 60% paket Plus",
  linkLabel: "Lihat harga",
  href: "#harga",
  endsAt: "2026-12-31T23:59:59+07:00",
};

export type NavItem = { title: string; desc: string; badge?: string };
export type NavGroup = { id: string; label: string; items: NavItem[] };

export const navGroups: NavGroup[] = [
  {
    id: "produk",
    label: "Produk",
    items: [
      { title: "Hosting", desc: "Website cepat dengan LiteSpeed", badge: "Populer" },
      { title: "VPS", desc: "Server sendiri, kontrol penuh" },
      { title: "Domain", desc: "Cari dan amankan nama domain" },
      { title: "Website Builder", desc: "Bangun situs tanpa coding" },
      { title: "Email Bisnis", desc: "Alamat email dengan domain sendiri" },
      { title: "Aplikasi AI", desc: "Otomasi konten dan layanan", badge: "Baru" },
    ],
  },
  {
    id: "solusi",
    label: "Solusi",
    items: [
      { title: "UMKM", desc: "Toko online dan katalog" },
      { title: "Freelancer", desc: "Portofolio dan klien" },
      { title: "Agensi", desc: "Kelola banyak klien" },
      { title: "Pendidikan", desc: "Kelas dan komunitas" },
    ],
  },
  {
    id: "developer",
    label: "Developer",
    items: [
      { title: "Node.js Hosting", desc: "Deploy aplikasi JavaScript" },
      { title: "API & Cron", desc: "Endpoint dan tugas terjadwal" },
      { title: "Git Deploy", desc: "Push untuk rilis" },
      { title: "Dokumentasi", desc: "Panduan teknis lengkap" },
    ],
  },
  {
    id: "informasi",
    label: "Informasi",
    items: [
      { title: "Blog", desc: "Tips web dan bisnis" },
      { title: "Pusat Bantuan", desc: "Jawaban pertanyaan umum" },
      { title: "Status Layanan", desc: "Uptime dan insiden" },
      { title: "Tentang Kami", desc: "Cerita dan tim" },
    ],
  },
];

export const hero = {
  badge: "Diskon 60%",
  title: "Hosting cepat untuk ide yang tidak mau menunggu",
  text: "Domain, hosting, dan email dalam satu tempat. Aktif dalam 60 detik, garansi 30 hari uang kembali.",
  primary: { label: "Mulai dari Rp29.900", href: "#harga" },
  secondary: { label: "Bandingkan paket", href: "#bandingkan" },
  note: "Garansi 30 hari uang kembali. Tanpa biaya setup.",
};

export const domain = {
  placeholder: "namadomain",
  button: "Cari",
  invalid: "Masukkan nama domain (huruf, angka, strip).",
  dummyLabel: "Hasil contoh (dummy)",
  loading: "Mencari…",
  tlds: [
    { tld: ".com", price: "Rp179.000/tahun" },
    { tld: ".id", price: "Rp249.000/tahun" },
    { tld: ".net", price: "Rp199.000/tahun" },
    { tld: ".my.id", price: "Rp29.000/tahun" },
    { tld: ".store", price: "Rp219.000/tahun" },
  ],
};

export type FeatureGroupData = { title: string; items: string[] };
export type PricingCard = {
  id: string;
  name: string;
  desc: string;
  oldPrice: string;
  price: string;
  period: string;
  cta: string;
  featured?: boolean;
  discount: string;
  promo: string;
  terms: string;
  groups: FeatureGroupData[];
};

export const pricing: {
  heading: string;
  text: string;
  cards: PricingCard[];
} = {
  heading: "Pilih paket yang pas",
  text: "Semua paket termasuk SSL, domain gratis tahun pertama, dan agen AI dasar.",
  cards: [
    {
      id: "starter",
      name: "Starter",
      desc: "Untuk portofolio dan situs pertama.",
      oldPrice: "Rp74.900",
      price: "Rp29.900",
      period: "/bulan",
      cta: "Pilih Starter",
      discount: "Hemat 60%",
      promo: "Promo: 2x kredit AI — 500, bukan 250",
      terms:
        "Hari ini kamu bayar Rp358.800 untuk 12 bulan. Perpanjangan Rp74.900/bulan. Batal kapan saja.",
      groups: [
        { title: "Agen AI", items: ["1 agen dasar", "50 percakapan/bulan"] },
        { title: "Situs web", items: ["1 website", "50 GB penyimpanan"] },
        { title: "Domain gratis", items: ["1 domain .my.id"] },
        { title: "Email", items: ["1 kotak email"] },
      ],
    },
    {
      id: "plus",
      name: "Plus",
      desc: "Untuk toko online yang sedang tumbuh.",
      oldPrice: "Rp124.900",
      price: "Rp49.900",
      period: "/bulan",
      cta: "Pilih Plus",
      featured: true,
      discount: "Penawaran khusus • 60%",
      promo: "Promo: 2x kredit AI — 1.000, bukan 500",
      terms:
        "Hari ini kamu bayar Rp598.800 untuk 12 bulan. Perpanjangan Rp124.900/bulan. Batal kapan saja.",
      groups: [
        { title: "Agen AI", items: ["5 agen", "1.000 percakapan/bulan", "Balasan otomatis"] },
        { title: "Situs web", items: ["10 website", "100 GB penyimpanan", "CDN global"] },
        { title: "Domain gratis", items: ["1 domain .com"] },
        { title: "Email", items: ["10 kotak email", "Email marketing dasar"] },
      ],
    },
    {
      id: "pro",
      name: "Pro",
      desc: "Untuk bisnis dengan trafik tinggi.",
      oldPrice: "Rp224.900",
      price: "Rp89.900",
      period: "/bulan",
      cta: "Pilih Pro",
      discount: "Hemat 60%",
      promo: "Promo: 2x kredit AI — 2.000, bukan 1.000",
      terms:
        "Hari ini kamu bayar Rp1.078.800 untuk 12 bulan. Perpanjangan Rp224.900/bulan. Batal kapan saja.",
      groups: [
        { title: "Agen AI", items: ["Agen tak terbatas", "10.000 percakapan/bulan"] },
        { title: "Situs web", items: ["Website tak terbatas", "200 GB penyimpanan", "Staging"] },
        { title: "Domain gratis", items: ["2 domain .com"] },
        { title: "Email", items: ["Kotak email tak terbatas", "Email marketing lanjutan"] },
      ],
    },
  ],
};

export type CompareRow = { name: string; price: string; quota: string; feature: string };
export type CompareCategory = { id: string; label: string; rows: CompareRow[] };

export const comparison: CompareCategory[] = [
  {
    id: "hosting",
    label: "Hosting",
    rows: [
      { name: "Starter", price: "Rp29.900", quota: "50 GB", feature: "1 situs, SSL, agen AI dasar" },
      { name: "Plus", price: "Rp49.900", quota: "100 GB", feature: "10 situs, CDN, email marketing" },
      { name: "Pro", price: "Rp89.900", quota: "200 GB", feature: "Situs tak terbatas, staging" },
      { name: "Bisnis", price: "Rp149.900", quota: "400 GB", feature: "Dukungan prioritas, backup harian" },
    ],
  },
  {
    id: "domain",
    label: "Domain",
    rows: [
      { name: ".com", price: "Rp179.000", quota: "1 tahun", feature: "WHOIS privat gratis" },
      { name: ".id", price: "Rp249.000", quota: "1 tahun", feature: "Verifikasi instan" },
      { name: ".my.id", price: "Rp29.000", quota: "1 tahun", feature: "Cocok untuk portofolio" },
      { name: ".store", price: "Rp219.000", quota: "1 tahun", feature: "Termasuk sertifikat SSL" },
    ],
  },
  {
    id: "vps",
    label: "VPS",
    rows: [
      { name: "VPS-1", price: "Rp99.000", quota: "2 vCPU · 2 GB", feature: "NVMe 40 GB" },
      { name: "VPS-2", price: "Rp179.000", quota: "4 vCPU · 4 GB", feature: "NVMe 80 GB" },
      { name: "VPS-3", price: "Rp329.000", quota: "6 vCPU · 8 GB", feature: "NVMe 160 GB" },
      { name: "VPS-4", price: "Rp599.000", quota: "8 vCPU · 16 GB", feature: "NVMe 320 GB" },
    ],
  },
  {
    id: "ai",
    label: "Aplikasi AI",
    rows: [
      { name: "AI Basic", price: "Rp39.000", quota: "1 agen", feature: "500 percakapan/bulan" },
      { name: "AI Pro", price: "Rp99.000", quota: "5 agen", feature: "5.000 percakapan/bulan" },
      { name: "AI Scale", price: "Rp249.000", quota: "20 agen", feature: "25.000 percakapan/bulan" },
      { name: "AI Enterprise", price: "Rp499.000", quota: "Agen kustom", feature: "SLA prioritas" },
    ],
  },
];

export const promoBanner = {
  heading: "Promo terbaik bulan ini",
  text: "Harga kategori lain, dengan garansi yang sama. Pilih kategori untuk melihat detail.",
};

export type ToolItem = { id: string; label: string; title: string; text: string; cta: string };

export const tools = {
  heading: "Tool untuk setiap tahap proyek",
  text: "Dari halaman pertama sampai ribuan pengunjung per hari.",
  items: [
    {
      id: "bangun",
      label: "Bangun",
      title: "Mulai dari nol tanpa ribet",
      text: "Pilih template, hubungkan domain, dan situs aktif dalam satu menit.",
      cta: "Mulai bangun",
    },
    {
      id: "kembangkan",
      label: "Kembangkan",
      title: "Naikkan kapasitas saat dibutuhkan",
      text: "Tambah RAM dan penyimpanan tanpa pindah server atau downtime.",
      cta: "Lihat paket VPS",
    },
    {
      id: "kelola",
      label: "Kelola",
      title: "Satu dasbor untuk semuanya",
      text: "Domain, email, backup, dan tagihan dalam satu tempat.",
      cta: "Lihat dasbor",
    },
  ] satisfies ToolItem[],
};

export const featureRows = [
  {
    title: "Toko online siap jual",
    text: "Katalog, keranjang, dan pembayaran QRIS aktif tanpa plugin tambahan. Kelola pesanan dari ponsel.",
    cta: "Lihat fitur toko",
    href: "#harga",
  },
  {
    title: "Email marketing yang sopan",
    text: "Kirim promo ke pelanggan sendiri, tanpa iklan pihak lain menempel di kotak masuk mereka.",
    cta: "Lihat fitur email",
    href: "#harga",
  },
];

export type Assistant = {
  id: string;
  label: string;
  icon: "pen" | "search" | "mail" | "chart" | "chat";
};

export const assistants = {
  heading: "Asisten AI untuk tugas harian",
  text: "Lima asisten kecil yang mengerjakan pekerjaan membosankan.",
  items: [
    { id: "copy", label: "Penulis copy", icon: "pen" },
    { id: "keyword", label: "Riset kata kunci", icon: "search" },
    { id: "email", label: "Balas email", icon: "mail" },
    { id: "report", label: "Ringkas laporan", icon: "chart" },
    { id: "support", label: "Chat pelanggan", icon: "chat" },
  ] satisfies Assistant[],
};

export const aiAgent = {
  heading: "Agen AI yang bekerja 24/7",
  text: "Contoh percakapan. Semua nama dan angka fiktif.",
  chat: [
    { from: "user", text: "Toko saya sepi minggu ini. Apa yang bisa dilakukan?" },
    {
      from: "agent",
      text: "Saya cek tiga hal: halaman produk, kecepatan situs, dan email. Kecepatan 1,2 detik — sudah baik.",
    },
    { from: "user", text: "Kalau email?" },
    {
      from: "agent",
      text: "Saya siapkan draf promo untuk 240 pelanggan lama. Kirim sekarang?",
    },
    { from: "user", text: "Kirim." },
    { from: "agent", text: "Terjadwal. Laporan hasilnya masuk besok pagi." },
  ] as { from: "user" | "agent"; text: string }[],
};

export type GalleryItem = { name: string; project: string; initials: string; gradient: string };

export const gallery = {
  heading: "Kreasi pelanggan",
  text: "Empat contoh proyek fiktif yang dibangun dengan tool di atas.",
  items: [
    { name: "Rani", project: "Toko kue kering", initials: "RK", gradient: "from-cyan-500 to-blue-700" },
    { name: "Budi", project: "Studio foto", initials: "BS", gradient: "from-teal-400 to-emerald-700" },
    { name: "Sari", project: "Kelas online", initials: "SK", gradient: "from-sky-400 to-indigo-700" },
    { name: "Dimas", project: "Jasa servis AC", initials: "DA", gradient: "from-cyan-400 to-teal-600" },
  ] satisfies GalleryItem[],
};

export type FaqItem = { id: string; q: string; a: string };

export const faq = {
  heading: "Pertanyaan yang sering diajukan",
  text: "Delapan jawaban singkat sebelum Anda mulai.",
  items: [
    {
      id: "pajak",
      q: "Apakah harga sudah termasuk pajak?",
      a: "Belum. Harga yang tampil belum termasuk PPN. Proyek ini tidak punya checkout, jadi pajak hanya catatan.",
    },
    {
      id: "upgrade",
      q: "Bisa upgrade paket kapan saja?",
      a: "Bisa. Selisih biaya dihitung prorata, dan kapasitas baru aktif langsung.",
    },
    {
      id: "domain",
      q: "Apakah domain benar-benar gratis?",
      a: "Domain gratis tahun pertama untuk paket Starter, Plus, dan Pro sesuai daftar fitur masing-masing.",
    },
    {
      id: "aktivasi",
      q: "Berapa lama aktivasi?",
      a: "Sekitar 60 detik setelah pembayaran. Di proyek latihan ini, aktivasi hanya simulasi.",
    },
    {
      id: "garansi",
      q: "Apakah ada garansi?",
      a: "Ada, 30 hari uang kembali tanpa pertanyaan. Berlaku untuk paket bulanan pertama.",
    },
    {
      id: "wordpress",
      q: "Bisa pasang WordPress?",
      a: "Bisa, satu klik dari dasbor. Tema dan plugin tetap bisa dipasang manual.",
    },
    {
      id: "keamanan",
      q: "Bagaimana keamanan datanya?",
      a: "SSL gratis untuk semua paket, backup harian untuk Pro ke atas, dan isolasi antar akun.",
    },
    {
      id: "ai",
      q: "Apakah data saya dipakai untuk melatih AI?",
      a: "Tidak. Agen AI hanya memakai data situs Anda untuk menjawab pertanyaan pelanggan.",
    },
  ] satisfies FaqItem[],
};

export const closing = {
  title: "Siap mulai? Butuh 60 detik.",
  text: "Pilih paket, hubungkan domain, dan biarkan agen AI bekerja malam ini.",
  cta: "Mulai sekarang",
  href: "#harga",
};

export type FooterLink = { label: string; href: string };
export type FooterGroup = { title: string; links: FooterLink[] };

export const footer = {
  groups: [
    {
      title: "Hosting",
      links: [
        { label: "Shared Hosting", href: "#harga" },
        { label: "Cloud Hosting", href: "#harga" },
        { label: "VPS", href: "#bandingkan" },
        { label: "Dedicated", href: "#bandingkan" },
        { label: "Node.js", href: "#harga" },
        { label: "WordPress", href: "#harga" },
        { label: "Hosting Murah", href: "#harga" },
        { label: "Semua Paket", href: "#harga" },
      ],
    },
    {
      title: "Domain",
      links: [
        { label: "Cari Domain", href: "#domain" },
        { label: "Transfer Domain", href: "#domain" },
        { label: "Domain .id", href: "#domain" },
        { label: "Domain .com", href: "#domain" },
        { label: "Domain .my.id", href: "#domain" },
        { label: "Domain .store", href: "#domain" },
        { label: "WHOIS", href: "#domain" },
        { label: "Semua Ekstensi", href: "#domain" },
      ],
    },
    {
      title: "Tool",
      links: [
        { label: "Website Builder", href: "#tool" },
        { label: "Email Bisnis", href: "#tool" },
        { label: "Agen AI", href: "#agen-ai" },
        { label: "Toko Online", href: "#tool" },
        { label: "Email Marketing", href: "#tool" },
        { label: "Migrasi Situs", href: "#tool" },
        { label: "CDN", href: "#tool" },
        { label: "Semua Tool", href: "#tool" },
      ],
    },
    {
      title: "Informasi",
      links: [
        { label: "Blog", href: "#" },
        { label: "Panduan Pemula", href: "#" },
        { label: "Status Layanan", href: "#" },
        { label: "Keamanan", href: "#" },
        { label: "Pusat Bantuan", href: "#faq" },
        { label: "Kontak", href: "#" },
        { label: "Kebijakan Privasi", href: "#" },
        { label: "Syarat Layanan", href: "#" },
      ],
    },
    {
      title: "Perusahaan",
      links: [
        { label: "Tentang Kami", href: "#" },
        { label: "Karier", href: "#" },
        { label: "Mitra", href: "#" },
        { label: "Afiliasi", href: "#" },
        { label: "Media", href: "#" },
        { label: "Acara", href: "#" },
        { label: "Pers", href: "#" },
        { label: "Investasi", href: "#" },
      ],
    },
    {
      title: "Bantuan",
      links: [
        { label: "Live Chat", href: "#" },
        { label: "Tiket", href: "#" },
        { label: "Panggilan", href: "#" },
        { label: "Basis Pengetahuan", href: "#faq" },
        { label: "Panduan Setup", href: "#" },
        { label: "Komunitas", href: "#" },
        { label: "API Docs", href: "#" },
        { label: "Laporan Insiden", href: "#" },
      ],
    },
  ] satisfies FooterGroup[],
  socials: [
    { label: "Instagram", icon: "instagram" },
    { label: "YouTube", icon: "youtube" },
    { label: "LinkedIn", icon: "linkedin" },
  ] as { label: string; icon: "instagram" | "youtube" | "linkedin" }[],
  payments: "Visa · Mastercard · QRIS · Transfer bank",
  legal: "© 2026 NamaHost. Proyek latihan, bukan situs komersial. Tidak ada transaksi sungguhan.",
  disclaimer: "Semua merek, harga, dan testimoni di halaman ini fiktif.",
};
