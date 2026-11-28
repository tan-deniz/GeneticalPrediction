"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { send } from "@/lib/api";
import { AuthField, limeLinkClass, pillButtonClass } from "./auth-ui";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const registering = mode === "register";

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    if (registering && form.get("password") !== form.get("confirmPassword")) {
      setError("Şifreler eşleşmiyor.");
      return;
    }
    setPending(true);
    const message = await send("POST", `/auth/${mode}`, {
      email: form.get("email"),
      password: form.get("password"),
      ...(registering && {
        privacyNotice: form.has("privacyNotice"),
        explicitConsent: form.has("explicitConsent"),
      }),
    });
    if (message) {
      setError(message);
      setPending(false);
      return;
    }
    router.replace(registering ? "/account/details" : "/dashboard");
    router.refresh();
  }

  return (
    <>
      <div className="px-8 pb-8 pt-8 text-center">
        <h1 className="text-2xl font-bold">{registering ? "Başlayalım!" : "Hoş geldiniz"}</h1>
        <p className="mx-auto mt-3 max-w-xs text-sm text-white/75">
          {registering
            ? "Hesabınızı oluşturun; ardından kısa bir formla bilgilerinizi tamamlayın."
            : "Hesabınıza giriş yaparak genetik özellik ve yatkınlık tahminlerinize ulaşın."}
        </p>
      </div>

      {/* method="post": JS yüklenmeden gönderilirse şifre URL'ye yazılmasın. */}
      <form method="post" onSubmit={submit} className="flex flex-1 flex-col">
        <div className="space-y-4 bg-lavender px-6 py-6">
          <AuthField label="E-posta" name="email" type="email" autoComplete="email" placeholder="ornek@eposta.com" required />
          <AuthField
            label="Şifre"
            name="password"
            type="password"
            autoComplete={registering ? "new-password" : "current-password"}
            minLength={registering ? 10 : undefined}
            hint={registering ? "En az 10 karakter." : undefined}
            required
          />
          {registering && (
            <AuthField label="Şifre tekrar" name="confirmPassword" type="password" autoComplete="new-password" required />
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-6 px-6 pb-8 pt-6">
          <div className="space-y-5">
            {registering && (
              <div className="space-y-3 text-sm text-white/80">
                <label className="flex gap-3">
                  <input type="checkbox" name="privacyNotice" required className="mt-1 size-4 shrink-0 accent-lime [color-scheme:light]" />
                  <span>
                    <Link href="/privacy" target="_blank" className={limeLinkClass}>
                      Aydınlatma metnini
                    </Link>{" "}
                    okudum. (zorunlu)
                  </span>
                </label>
                <label className="flex gap-3">
                  <input type="checkbox" name="explicitConsent" className="mt-1 size-4 shrink-0 accent-lime [color-scheme:light]" />
                  <span>
                    Genetik ve sağlık verilerimin işlenmesine{" "}
                    <Link href="/consent" target="_blank" className={limeLinkClass}>
                      açık rıza
                    </Link>{" "}
                    veriyorum. (isteğe bağlı; tahmin için gerekir, sonradan da verilip geri çekilebilir)
                  </span>
                </label>
              </div>
            )}
            <p role="alert" className="text-center text-sm text-red-300 empty:hidden">
              {error}
            </p>
            <button disabled={pending} className={pillButtonClass}>
              {pending ? "Bekleyin..." : registering ? "Kayıt ol" : "Giriş yap"}
            </button>
          </div>

          <p className="text-center text-sm text-white/75">
            {registering ? "Zaten hesabınız var mı? " : "Hesabınız yok mu? "}
            <Link href={registering ? "/login" : "/register"} className={limeLinkClass}>
              {registering ? "Giriş yapın" : "Kayıt olun"}
            </Link>
          </p>
        </div>
      </form>
    </>
  );
}
