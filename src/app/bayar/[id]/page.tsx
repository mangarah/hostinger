import type { Metadata } from "next";
import { BayarView } from "@/components/BayarView";

export const metadata: Metadata = {
  title: "Pembayaran — Hostinger",
  description: "Pembayaran QRIS untuk order VPS Hostinger.",
};

export default async function BayarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BayarView id={id} />;
}
