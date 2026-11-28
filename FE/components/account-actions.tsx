"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/api";
import { Band, ErrorMessage, Field, dangerButtonClass, secondaryButtonClass } from "./ui";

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
      <p>{granted ? "Açık rıza verdiniz." : "Açık rıza vermediniz; testler ve profil kapalı."}</p>
      <button
        disabled={pending}
        onClick={() => {
          const message =
            "Açık rızanızı geri çekerseniz profiliniz ve tüm test cevaplarınız kalıcı olarak silinir. Emin misiniz?";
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
      <p className="text-white/75">
        Profiliniz ve tüm test cevaplarınız silinir. Hesabınız ve kişisel bilgileriniz korunur.
      </p>
      <button
        disabled={pending}
        onClick={() => {
          if (window.confirm("Profiliniz ve tüm test cevaplarınız kalıcı olarak silinecek. Emin misiniz?")) {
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
    <form method="post" onSubmit={submit} className="space-y-5">
      <p className="text-white/75">Hesabınız ve tüm kayıtlarınız kalıcı olarak silinir.</p>
      <Band>
        <Field label="Şifreniz" name="password" type="password" autoComplete="current-password" required />
      </Band>
      <ErrorMessage message={error} />
      <button disabled={pending} className={dangerButtonClass}>
        Hesabımı sil
      </button>
    </form>
  );
}
