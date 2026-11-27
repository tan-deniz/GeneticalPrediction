"use client";

import {
  ABO_GROUPS,
  ANCESTRIES,
  CONDITIONS,
  EYE_COLORS,
  HAIR_COLORS,
  RELATIVES,
  RH_FACTORS,
  type Ancestry,
  type Condition,
  type FamilyHistoryItem,
  type Person,
  type Relative,
} from "@/lib/traits";

const selectClass = "mt-1 block min-h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3";

function Select<K extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<K, string>;
  value: K | undefined;
  onChange: (value: K | undefined) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm text-slate-300">{label}</span>
      <select
        value={value ?? ""}
        onChange={(event) => onChange((event.target.value || undefined) as K | undefined)}
        className={selectClass}
      >
        <option value="">Bilmiyorum</option>
        {(Object.entries(options) as [K, string][]).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export function PersonFields({ value, onChange }: { value: Person; onChange: (value: Person) => void }) {
  function set<K extends keyof Person>(key: K, next: Person[K]) {
    const copy = { ...value, [key]: next };
    if (next === undefined) delete copy[key];
    onChange(copy);
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select label="Göz rengi" options={EYE_COLORS} value={value.eyeColor} onChange={(v) => set("eyeColor", v)} />
      <Select label="Doğal saç rengi" options={HAIR_COLORS} value={value.hairColor} onChange={(v) => set("hairColor", v)} />
      <Select label="Kan grubu (ABO)" options={ABO_GROUPS} value={value.abo} onChange={(v) => set("abo", v)} />
      <Select label="Rh faktörü" options={RH_FACTORS} value={value.rh} onChange={(v) => set("rh", v)} />
    </div>
  );
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function AncestryFields({ value, onChange }: { value: Ancestry[]; onChange: (value: Ancestry[]) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-slate-300">
        Ailenizin geldiği bölgeler (kendi beyanınız; birden fazla seçebilirsiniz)
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.entries(ANCESTRIES) as [Ancestry, string][]).map(([key, text]) => (
          <label key={key} className="flex min-h-11 items-center gap-3 rounded-lg border border-slate-800 px-3">
            <input
              type="checkbox"
              checked={value.includes(key)}
              onChange={() => onChange(toggle(value, key))}
              className="size-4"
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FamilyHistoryFields({
  value,
  onChange,
}: {
  value: FamilyHistoryItem[];
  onChange: (value: FamilyHistoryItem[]) => void;
}) {
  function setRelatives(condition: Condition, relatives: Relative[]) {
    const rest = value.filter((item) => item.condition !== condition);
    onChange(relatives.length ? [...rest, { condition, relatives }] : rest);
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-300">
        Ailenizde tanı konmuş hastalıkları ve kimde olduğunu işaretleyin. Bilmiyorsanız boş bırakın.
      </p>
      {(Object.entries(CONDITIONS) as [Condition, string][]).map(([condition, text]) => {
        const selected = value.find((item) => item.condition === condition)?.relatives ?? [];
        return (
          <fieldset key={condition} className="rounded-lg border border-slate-800 p-3">
            <legend className="px-1 font-medium">{text}</legend>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              {(Object.entries(RELATIVES) as [Relative, string][]).map(([relative, label]) => (
                <label key={relative} className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.includes(relative)}
                    onChange={() => setRelatives(condition, toggle(selected, relative))}
                    className="size-4"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
