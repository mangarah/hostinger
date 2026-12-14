import type { Metadata } from "next";
import { VpsOverview } from "@/components/panel/VpsOverview";

export const metadata: Metadata = {
  title: "Overview — VPS (clone latihan)",
  description:
    "Clone latihan halaman overview VPS hPanel. Bukan produk Hostinger, semua data fiktif.",
};

export default async function VpsOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VpsOverview id={id} />;
}
