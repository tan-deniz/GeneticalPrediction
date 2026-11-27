"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { send } from "@/lib/api";
import { ErrorMessage, Field, buttonClass, linkClass } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const registering = mode === "register";

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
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
    router.replace(registering ? "/account/details" : "/account");
    router.refresh();
  }

  return (
    // method="post": JS yüklenmeden gönderilirse şifre URL'ye yazılmasın.
    <form method="post" onSubmit={submit} className="space-y-5">
      <Field label="E-posta" name="email" type="email" autoComplete="email" required />
      <Field
        label="Şifre"
        name="password"
        type="password"
        autoComplete={registering ? "new-password" : "current-password"}
        minLength={registering ? 10 : undefined}
        hint={registering ? "En az 10 karakter." : undefined}
        required
      />
      {registering && (
        <div className="space-y-3 text-sm text-slate-300">
          <label className="flex gap-3">
            <input type="checkbox" name="privacyNotice" required className="mt-1 size-4 shrink-0" />
            <span>
              <Link href="/privacy" target="_blank" className={linkClass}>
                Aydınlatma metnini
              </Link>{" "}
              okudum. (zorunlu)
            </span>
          </label>
          <label className="flex gap-3">
            <input type="checkbox" name="explicitConsent" className="mt-1 size-4 shrink-0" />
            <span>
              Genetik ve sağlık verilerimin işlenmesine{" "}
              <Link href="/consent" target="_blank" className={linkClass}>
                açık rıza
              </Link>{" "}
              veriyorum. (isteğe bağlı; tahmin için gerekir, sonradan da verilip geri çekilebilir)
            </span>
          </label>
        </div>
      )}
      <ErrorMessage message={error} />
      <button disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? "Bekleyin..." : registering ? "Kayıt ol" : "Giriş yap"}
      </button>
      <p className="text-sm text-slate-300">
        {registering ? "Hesabınız var mı? " : "Hesabınız yok mu? "}
        <Link href={registering ? "/login" : "/register"} className={linkClass}>
          {registering ? "Giriş yapın" : "Kayıt olun"}
        </Link>
      </p>
    </form>
  );
}
