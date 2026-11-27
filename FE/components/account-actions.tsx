"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/api";
import { ErrorMessage, Field, secondaryButtonClass } from "./ui";

function useAction() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function run(method: string, path: string, body?: unknown, goTo?: string) {
    setPending(true);
    setError(null);
    const message = await send(method, path, body);
    setError(message);
    setPending(false);
    if (message) return;
    if (goTo) router.replace(goTo);
    router.refresh();
  }

  return { error, pending, run };
}

export function LogoutButton() {
  const { error, pending, run } = useAction();
  return (
    <div>
      <button
        disabled={pending}
        onClick={() => run("POST", "/auth/logout", undefined, "/login")}
        className={secondaryButtonClass}
      >
        Çıkış yap
      </button>
      <ErrorMessage message={error} />
    </div>
  );
}

export function ConsentToggle({ granted }: { granted: boolean }) {
  const { error, pending, run } = useAction();
  return (
    <div className="space-y-3">
      <p>{granted ? "Açık rıza verdiniz." : "Açık rıza vermediniz; profil ve tahmin özellikleri kapalı."}</p>
      <button
        disabled={pending}
        onClick={() => {
          const message =
            "Açık rızanızı geri çekerseniz profiliniz ve tüm tahminleriniz kalıcı olarak silinir. Emin misiniz?";
          if (granted && !window.confirm(message)) return;
          run("PUT", "/auth/consent", { granted: !granted });
        }}
        className={secondaryButtonClass}
      >
        {granted ? "Açık rızamı geri çek" : "Açık rıza ver"}
      </button>
      <ErrorMessage message={error} />
    </div>
  );
}

export function ResetDataButton() {
  const { error, pending, run } = useAction();
  return (
    <div className="space-y-3">
      <p className="text-slate-300">
        Profiliniz ve tüm tahminleriniz silinir. Hesabınız ve kişisel bilgileriniz korunur.
      </p>
      <button
        disabled={pending}
        onClick={() => {
          if (window.confirm("Profiliniz ve tüm tahminleriniz kalıcı olarak silinecek. Emin misiniz?")) {
            run("DELETE", "/data");
          }
        }}
        className={secondaryButtonClass}
      >
        Verilerimi sıfırla
      </button>
      <ErrorMessage message={error} />
    </div>
  );
}

export function DeleteAccountForm() {
  const { error, pending, run } = useAction();

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    if (!window.confirm("Hesabınız ve tüm verileriniz kalıcı olarak silinecek. Emin misiniz?")) return;
    run("POST", "/auth/delete-account", { password }, "/");
  }

  return (
    <form method="post" onSubmit={submit} className="space-y-4">
      <p className="text-slate-300">Hesabınız ve tüm kayıtlarınız kalıcı olarak silinir.</p>
      <Field label="Şifreniz" name="password" type="password" autoComplete="current-password" required />
      <ErrorMessage message={error} />
      <button
        disabled={pending}
        className="inline-flex min-h-11 items-center rounded-lg bg-red-600 px-5 font-semibold hover:bg-red-500 disabled:opacity-60"
      >
        Hesabımı sil
      </button>
    </form>
  );
}
