import type { Metadata } from "next";
import { VpsOverview } from "@/components/panel/VpsOverview";

export const metadata: Metadata = {
  title: "Overview — VPS Hostinger",
  description: "Overview server VPS: pemakaian, spesifikasi, backup, dan pengaturan.",
};

export default async function VpsOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VpsOverview id={id} />;
}
