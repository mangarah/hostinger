import type { Metadata } from "next";
import { VpsDashboard } from "@/components/panel/VpsDashboard";

export const metadata: Metadata = {
  title: "VPS — NamaHost",
  description: "Kelola server VPS, pantau status, dan pesan paket baru dari panel NamaHost.",
};

export default function VpsPage() {
  return <VpsDashboard />;
}
