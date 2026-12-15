import type { Metadata } from "next";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar — NamaHost",
  description: "Buat akun NamaHost untuk memesan VPS.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
