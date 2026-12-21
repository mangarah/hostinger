import type { Metadata } from "next";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar — Hostinger",
  description: "Buat akun Hostinger untuk memesan VPS.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
