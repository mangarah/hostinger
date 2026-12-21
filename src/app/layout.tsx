import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hostinger — Hosting cepat untuk ide kecil",
  description:
    "Domain, hosting, VPS, dan email dalam satu tempat. Aktif cepat dengan harga terjangkau.",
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
