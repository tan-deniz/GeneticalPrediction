"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/api";
import { ErrorMessage } from "./ui";

export function DeletePredictionButton({ id, redirectTo }: { id: string; redirectTo?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function remove() {
    if (!window.confirm("Bu tahmin kalıcı olarak silinecek. Emin misiniz?")) return;
    setPending(true);
    const message = await send("DELETE", `/predictions/${id}`);
    setError(message);
    setPending(false);
    if (message) return;
    if (redirectTo) router.replace(redirectTo);
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        className="min-h-11 px-2 text-sm text-red-300 underline underline-offset-4 hover:text-red-200 disabled:opacity-60"
      >
        Sil
      </button>
      <ErrorMessage message={error} />
    </div>
  );
}
