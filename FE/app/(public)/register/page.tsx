import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthScreen } from "@/components/auth-ui";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Hesap oluştur | GeneticalPrediction" };

export default async function RegisterPage() {
  if (await getUser()) redirect("/dashboard");
  return (
    <AuthScreen title="Hesap oluştur">
      <AuthForm mode="register" />
    </AuthScreen>
  );
}
