import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NamaHost — Hosting cepat untuk ide kecil",
  description:
    "Landing page latihan: domain, hosting, dan email dalam satu tempat. Proyek latihan, bukan situs komersial.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
