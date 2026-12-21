import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk — Hostinger",
  description: "Masuk ke panel Hostinger untuk mengelola VPS, pesanan, dan pembayaran.",
};

export default function LoginPage() {
  return <LoginForm />;
}
