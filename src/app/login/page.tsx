import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk — NamaHost",
  description: "Masuk ke panel NamaHost untuk mengelola VPS, pesanan, dan pembayaran.",
};

export default function LoginPage() {
  return <LoginForm />;
}
