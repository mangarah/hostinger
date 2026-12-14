import type { Metadata } from "next";
import { VpsDashboard } from "@/components/panel/VpsDashboard";

export const metadata: Metadata = {
  title: "VPS — hPanel clone (latihan)",
  description:
    "Clone latihan halaman VPS hPanel. Bukan produk Hostinger, semua data fiktif.",
};

export default function VpsPage() {
  return <VpsDashboard />;
}
