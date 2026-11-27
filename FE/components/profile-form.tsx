"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/api";
import type { Profile } from "@/lib/traits";
import { AncestryFields, PersonFields } from "./trait-fields";
import { Band, ErrorMessage, buttonClass } from "./ui";

export function ProfileForm({ initial }: { initial: Profile }) {
  const router = useRouter();
  const [profile, setProfile] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  function update(next: Profile) {
    setProfile(next);
    setSaved(false);
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const message = await send("PUT", "/profile", profile);
    setError(message);
    setSaved(!message);
    setPending(false);
    if (!message) router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <Band className="space-y-6">
        <PersonFields value={profile.self} onChange={(self) => update({ ...profile, self })} />
        <AncestryFields value={profile.ancestry} onChange={(ancestry) => update({ ...profile, ancestry })} />
      </Band>
      <ErrorMessage message={error} />
      <div className="flex items-center gap-4">
        <button disabled={pending} className={buttonClass}>
          {pending ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <p role="status" className="text-sm text-lime">
          {saved && "Kaydedildi."}
        </p>
      </div>
    </form>
  );
}
