"use client";

import { useId, useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { send } from "@/lib/api";
import type { Answers, ListField, Option, Question, TestDef, TestKey } from "@/lib/tests";
import { Band, ErrorMessage, buttonClass, secondaryButtonClass } from "./ui";

// Soru tanımından (BE/src/tests/definitions.js) çizilen genel test formu.
// Lavanta <Band> içinde kullanılır; her soru beyaz bir kartta durur.

const choiceClass = "size-5 shrink-0 accent-lavender-deep [color-scheme:light]";
const inputClass =
  "block min-h-12 w-full rounded-2xl border-2 border-lavender bg-white px-4 text-ink [color-scheme:light] placeholder:text-slate-500 focus:border-ink focus:outline-none";

type Row = Record<string, string | number | undefined>;

function SingleField({ q, value, onChange }: { q: Extract<Question, { type: "single" }>; value: unknown; onChange: (v: unknown) => void }) {
  return (
    <div className="space-y-1">
      {q.options.map((o) => (
        <label key={o.value} className="flex min-h-11 items-center gap-3 rounded-xl px-2 hover:bg-lavender/25">
          <input
            type="radio"
            name={q.id}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className={choiceClass}
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function MultiField({ q, value, onChange }: { q: Extract<Question, { type: "multi" }>; value: unknown; onChange: (v: unknown) => void }) {
  const selected = (value as string[] | undefined) ?? [];
  const exclusive = q.options.filter((o) => o.exclusive).map((o) => o.value);

  function toggle(option: Option) {
    let next: string[];
    if (selected.includes(option.value)) next = selected.filter((v) => v !== option.value);
    else if (option.exclusive) next = [option.value];
    else next = [...selected.filter((v) => !exclusive.includes(v)), option.value];
    onChange(next.length ? next : undefined);
  }

  return (
    <div className="space-y-1">
      {q.options.map((o) => (
        <label key={o.value} className="flex min-h-11 items-center gap-3 rounded-xl px-2 hover:bg-lavender/25">
          <input type="checkbox" checked={selected.includes(o.value)} onChange={() => toggle(o)} className={choiceClass} />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function ScaleField({ q, value, onChange }: { q: Extract<Question, { type: "scale" }>; value: unknown; onChange: (v: unknown) => void }) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer">
            <input type="radio" name={q.id} value={n} checked={value === n} onChange={() => onChange(n)} className="peer sr-only" />
            <span className="flex min-h-12 items-center justify-center rounded-xl border-2 border-lavender font-semibold peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
              {n}
            </span>
          </label>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-ink/70">
        <span>{q.lowLabel}</span>
        <span>{q.highLabel}</span>
      </div>
    </div>
  );
}

function NumberField({ q, value, onChange, labelId }: { q: Extract<Question, { type: "number" }>; value: unknown; onChange: (v: unknown) => void; labelId: string }) {
  const step = q.step ?? 1;
  return (
    <div className="flex items-center gap-3">
      <input
        type="number"
        aria-labelledby={labelId}
        inputMode={step < 1 ? "decimal" : "numeric"}
        min={q.min}
        max={q.max}
        step={step}
        defaultValue={typeof value === "number" ? value : ""}
        onChange={(event) => onChange(event.target.value === "" ? undefined : Number(event.target.value))}
        className={`${inputClass} max-w-32`}
      />
      {q.unit && <span className="text-sm text-ink/80">{q.unit}</span>}
    </div>
  );
}

function RowInput({ field, value, onChange }: { field: ListField; value: string | number | undefined; onChange: (v: string | number | undefined) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink/80">
        {field.label}
      </label>
      {field.type === "single" ? (
        <select id={id} required value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || undefined)} className={inputClass}>
          <option value="">Seçin</option>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : field.type === "number" ? (
        <input
          id={id}
          type="number"
          required
          inputMode="numeric"
          min={field.min}
          max={field.maxIsCurrentYear ? new Date().getFullYear() : undefined}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
          className={inputClass}
        />
      ) : (
        <input id={id} type="text" required maxLength={80} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
    </div>
  );
}

// Liste soruları: "Yok" (boş liste) ve "Var" (satırlar) ayrımı korunur; atlanan soru hiç gönderilmez.
function ListQuestion({ q, value, onChange }: { q: Extract<Question, { type: "list" }>; value: unknown; onChange: (v: unknown) => void }) {
  const initial = value as Row[] | undefined;
  const [mode, setMode] = useState<"none" | "some" | null>(initial === undefined ? null : initial.length === 0 ? "none" : "some");
  const [rows, setRows] = useState<Row[]>(initial ?? []);

  function commit(nextMode: "none" | "some", nextRows: Row[]) {
    setMode(nextMode);
    setRows(nextRows);
    // Eksik doldurulmuş satırlar gönderilmez; satırlardaki `required` alanları formun gönderilmesini zaten engeller.
    const complete = nextRows.filter((row) => q.itemFields.every((f) => row[f.id] !== undefined && row[f.id] !== ""));
    onChange(nextMode === "none" ? [] : complete.length ? complete : undefined);
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {(
          [
            ["none", "Yok"],
            ["some", "Var"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="cursor-pointer">
            <input
              type="radio"
              name={q.id}
              checked={mode === key}
              onChange={() => commit(key, key === "some" && rows.length === 0 ? [{}] : key === "none" ? [] : rows)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center rounded-full border-2 border-lavender px-6 font-semibold peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
              {label}
            </span>
          </label>
        ))}
      </div>

      {mode === "some" && (
        <>
          {rows.map((row, index) => (
            <div key={index} className="space-y-3 rounded-xl bg-lavender/20 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                {q.itemFields.map((field) => (
                  <RowInput
                    key={field.id}
                    field={field}
                    value={row[field.id]}
                    onChange={(v) => commit("some", rows.map((r, i) => (i === index ? { ...r, [field.id]: v } : r)))}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => commit(rows.length === 1 ? "none" : "some", rows.filter((_, i) => i !== index))}
                className="min-h-11 text-sm underline underline-offset-4"
              >
                Satırı sil
              </button>
            </div>
          ))}
          {rows.length < q.maxItems && (
            <button
              type="button"
              onClick={() => commit("some", [...rows, {}])}
              className="min-h-11 rounded-full border-2 border-ink px-5 text-sm font-semibold hover:bg-ink hover:text-white"
            >
              + {q.addLabel}
            </button>
          )}
        </>
      )}
    </div>
  );
}

function QuestionCard({ q, value, onChange }: { q: Question; value: unknown; onChange: (v: unknown) => void }) {
  const labelId = useId();
  const skippable = q.type === "single" || q.type === "multi" || q.type === "scale";
  return (
    <div role="group" aria-labelledby={labelId} className="rounded-2xl bg-white p-4 text-ink">
      <p id={labelId} className="font-semibold">
        {q.label}
      </p>
      {q.hint && <p className="mt-1 text-xs text-ink/70">{q.hint}</p>}
      <div className="mt-3">
        {q.type === "single" && <SingleField q={q} value={value} onChange={onChange} />}
        {q.type === "multi" && <MultiField q={q} value={value} onChange={onChange} />}
        {q.type === "scale" && <ScaleField q={q} value={value} onChange={onChange} />}
        {q.type === "number" && <NumberField q={q} value={value} onChange={onChange} labelId={labelId} />}
        {q.type === "list" && <ListQuestion q={q} value={value} onChange={onChange} />}
      </div>
      {skippable && value !== undefined && (
        <button type="button" onClick={() => onChange(undefined)} className="mt-2 min-h-11 text-xs underline underline-offset-4">
          Bu soruyu atla
        </button>
      )}
    </div>
  );
}

export function TestForm({
  testKey,
  def,
  initial,
  editLabel,
  submitLabel,
}: {
  testKey: TestKey;
  def: TestDef;
  initial: Answers | null;
  editLabel: string;
  submitLabel: string;
}) {
  const router = useRouter();
  const hasAnswers = initial !== null;
  const [editing, setEditing] = useState(!hasAnswers);
  const [answers, setAnswers] = useState<Answers>(initial ?? {});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function setAnswer(id: string, value: unknown) {
    setAnswers((previous) => {
      const next = { ...previous };
      if (value === undefined) delete next[id];
      else next[id] = value;
      return next;
    });
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const message = await send("PUT", `/tests/${testKey}`, { answers });
    setPending(false);
    if (message) {
      setError(message);
      return;
    }
    setEditing(false);
    router.refresh();
    window.scrollTo({ top: 0 });
  }

  if (!editing) {
    return (
      <button type="button" onClick={() => setEditing(true)} className={secondaryButtonClass}>
        {editLabel}
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="text-sm text-white/75">Bilmediğiniz veya yanıtlamak istemediğiniz soruları boş bırakabilirsiniz.</p>
      <Band>
        {def.questions.map((q) => (
          <QuestionCard key={q.id} q={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />
        ))}
      </Band>
      <ErrorMessage message={error} />
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className={buttonClass}>
          {pending ? "Kaydediliyor..." : submitLabel}
        </button>
        {hasAnswers && (
          <button
            type="button"
            onClick={() => {
              setAnswers(initial);
              setError(null);
              setEditing(false);
            }}
            className={secondaryButtonClass}
          >
            Vazgeç
          </button>
        )}
      </div>
    </form>
  );
}
