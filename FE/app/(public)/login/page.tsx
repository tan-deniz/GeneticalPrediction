import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthScreen } from "@/components/auth-ui";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Giriş yap | GeneticalPrediction" };

export default async function LoginPage() {
  if (await getUser()) redirect("/dashboard");
  return (
    <AuthScreen title="Giriş yap">
      <AuthForm mode="login" />
    </AuthScreen>
  );
}
