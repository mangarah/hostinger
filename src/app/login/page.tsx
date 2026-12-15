import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk — NamaHost",
  description: "Masuk ke panel latihan NamaHost.",
};

export default function LoginPage() {
  return <LoginForm />;
}
