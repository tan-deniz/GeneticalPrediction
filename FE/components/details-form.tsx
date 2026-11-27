"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/api";
import { SEXES, TR_CITIES, formatPhone, type AccountDetails } from "@/lib/account";
import { ErrorMessage, Field, buttonClass } from "./ui";

const selectClass = "mt-1 block min-h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3";

export function DetailsForm({ initial, onboarding }: { initial: AccountDetails | null; onboarding: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [country, setCountry] = useState(initial?.country ?? "Türkiye");

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    const message = await send("PUT", "/auth/details", {
      fullName: form.get("fullName"),
      birthDate: form.get("birthDate"),
      sex: form.get("sex"),
      country: form.get("country"),
      city: form.get("city"),
      phone: form.get("phone"),
    });
    if (message) {
      setError(message);
      setPending(false);
      return;
    }
    router.replace("/account");
    router.refresh();
  }

  return (
    <form method="post" onSubmit={submit} className="space-y-5">
      <Field label="Ad soyad" name="fullName" autoComplete="name" defaultValue={initial?.fullName} required />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Doğum tarihi"
          name="birthDate"
          type="date"
          autoComplete="bday"
          defaultValue={initial?.birthDate}
          max={new Date().toISOString().slice(0, 10)}
          hint="En az 18 yaşında olmalısınız."
          required
        />
        <label className="block">
          <span className="text-sm text-slate-300">Biyolojik cinsiyet</span>
          <select name="sex" defaultValue={initial?.sex ?? ""} required className={selectClass}>
            <option value="" disabled>
              Seçin
            </option>
            {Object.entries(SEXES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-slate-400">Bazı genetik özellikler buna bağlıdır.</span>
        </label>
        <Field
          label="Ülke"
          name="country"
          autoComplete="country-name"
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          required
        />
        <Field
          label="İl / şehir"
          name="city"
          autoComplete="address-level1"
          list={country.trim().toLocaleLowerCase("tr") === "türkiye" ? "tr-cities" : undefined}
          defaultValue={initial?.city}
          required
        />
      </div>
      <datalist id="tr-cities">
        {TR_CITIES.map((city) => (
          <option key={city} value={city} />
        ))}
      </datalist>
      <Field
        label="Telefon"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="0532 123 45 67"
        defaultValue={initial ? formatPhone(initial.phone) : undefined}
        hint="Yurt dışı numaraları + ve ülke koduyla yazın."
        required
      />
      <p className="text-xs text-slate-400">
        Bilgileriniz şifrelenerek saklanır. T.C. kimlik numaranız istenmez.
      </p>
      <ErrorMessage message={error} />
      <button disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? "Kaydediliyor..." : onboarding ? "Devam et" : "Kaydet"}
      </button>
    </form>
  );
}
