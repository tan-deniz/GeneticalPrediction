"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sendJson } from "@/lib/api";
import {
  ABO_GROUPS,
  ANCESTRIES,
  CONDITIONS,
  EYE_COLORS,
  HAIR_COLORS,
  RELATIVES,
  RH_FACTORS,
  type Person,
  type PredictionInput,
} from "@/lib/traits";
import { AncestryFields, FamilyHistoryFields, PersonFields } from "./trait-fields";
import { Band, ErrorMessage, buttonClass, secondaryButtonClass } from "./ui";

const STEPS = ["Siz", "Anne", "Baba", "Aile geçmişi", "Köken ve özet"] as const;

function describePerson(person: Person) {
  const parts = [
    person.eyeColor && `Göz: ${EYE_COLORS[person.eyeColor]}`,
    person.hairColor && `Saç: ${HAIR_COLORS[person.hairColor]}`,
    (person.abo || person.rh) &&
      `Kan: ${person.abo ? ABO_GROUPS[person.abo] : "?"} ${person.rh ? RH_FACTORS[person.rh] : ""}`.trim(),
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Bilgi girilmedi";
}

export function PredictionWizard({ initial }: { initial: PredictionInput }) {
  const router = useRouter();
  const [input, setInput] = useState(initial);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = step === STEPS.length - 1;

  function go(next: number) {
    setStep(next);
    // Ekran okuyucu ve mobilde kullanıcıyı yeni adımın başına taşı.
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function submit() {
    setPending(true);
    setError(null);
    const { error, data } = await sendJson<{ id: string }>("POST", "/predictions", input);
    if (error || !data) {
      setError(error);
      setPending(false);
      return;
    }
    router.push(`/predictions/${data.id}`);
  }

  return (
    <div className="space-y-5">
      <ol className="flex flex-wrap gap-2 text-xs" aria-label="Adımlar">
        {STEPS.map((name, i) => (
          <li
            key={name}
            aria-current={i === step ? "step" : undefined}
            className={`rounded-full px-3 py-1.5 font-medium ${
              i === step ? "bg-lime text-ink" : i < step ? "bg-white/25 text-white" : "bg-white/10 text-white/60"
            }`}
          >
            {i + 1}. {name}
          </li>
        ))}
      </ol>

      <h3 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
        {STEPS[step]}
      </h3>

      <Band>
        {step === 0 && <PersonFields value={input.self} onChange={(self) => setInput({ ...input, self })} />}
        {step === 1 && <PersonFields value={input.mother} onChange={(mother) => setInput({ ...input, mother })} />}
        {step === 2 && <PersonFields value={input.father} onChange={(father) => setInput({ ...input, father })} />}
        {step === 3 && (
          <FamilyHistoryFields
            value={input.familyHistory}
            onChange={(familyHistory) => setInput({ ...input, familyHistory })}
          />
        )}
        {step === 4 && (
          <AncestryFields value={input.ancestry} onChange={(ancestry) => setInput({ ...input, ancestry })} />
        )}
      </Band>

      {last && (
        <dl className="space-y-3 rounded-2xl border border-white/10 p-4 text-sm">
          {(
            [
              ["Siz", describePerson(input.self)],
              ["Anne", describePerson(input.mother)],
              ["Baba", describePerson(input.father)],
              [
                "Aile geçmişi",
                input.familyHistory
                  .map((h) => `${CONDITIONS[h.condition]} (${h.relatives.map((r) => RELATIVES[r]).join(", ")})`)
                  .join("; ") || "Bilgi girilmedi",
              ],
              ["Köken", input.ancestry.map((a) => ANCESTRIES[a]).join(", ") || "Bilgi girilmedi"],
            ] as const
          ).map(([term, text]) => (
            <div key={term} className="sm:flex sm:gap-3">
              <dt className="shrink-0 text-white/60 sm:w-28">{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}

      <ErrorMessage message={error} />
      <div className="flex justify-between gap-3">
        <button
          type="button"
          onClick={() => go(step - 1)}
          disabled={step === 0}
          className={`${secondaryButtonClass} disabled:invisible`}
        >
          Geri
        </button>
        {last ? (
          <button type="button" onClick={submit} disabled={pending} className={buttonClass}>
            {pending ? "Hesaplanıyor..." : "Tahmini oluştur"}
          </button>
        ) : (
          <button type="button" onClick={() => go(step + 1)} className={buttonClass}>
            İleri
          </button>
        )}
      </div>
    </div>
  );
}
