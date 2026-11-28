import type { ComponentProps, ReactNode } from "react";

// İç sayfaların ortak parçaları. Görünüm kapak/giriş ekranlarıyla aynı dildedir:
// koyu zemin, limon vurgu, lavanta form bandı, hap düğmeler (renkler globals.css @theme'de).

const buttonBase =
  "inline-flex min-h-12 items-center justify-center rounded-full px-8 font-semibold outline-offset-4 focus-visible:outline-2 disabled:opacity-60";

export const buttonClass = `${buttonBase} bg-lime text-ink hover:brightness-110 focus-visible:outline-white`;
export const secondaryButtonClass = `${buttonBase} border border-white/25 bg-ink-raised text-white hover:bg-white/15 focus-visible:outline-lime`;
export const dangerButtonClass = `${buttonBase} bg-red-600 text-white hover:bg-red-500 focus-visible:outline-white`;
export const linkClass = "text-lime underline underline-offset-4 hover:brightness-110";

// Lavanta bandın içindeki beyaz alanlar (açık renk şeması: tarih seçici simgesi koyu kalsın).
export const selectClass =
  "block min-h-12 w-full rounded-2xl border-2 border-transparent bg-white px-4 text-ink [color-scheme:light] focus:border-ink focus:outline-none";

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-white/10 bg-ink-raised p-6">
      <h2 className="mb-4 text-lg font-semibold text-lime">{title}</h2>
      {children}
    </section>
  );
}

// Kartın kenarlarına taşan lavanta form bandı. Yalnızca <Card> içinde kullanılır.
export function Band({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`-mx-6 space-y-4 bg-lavender px-6 py-6 ${className}`}>{children}</div>;
}

export function Field({
  label,
  hint,
  id,
  ...input
}: ComponentProps<"input"> & { label: string; hint?: string }) {
  const fieldId = id ?? input.name;
  return (
    <div>
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <input id={fieldId} {...input} className={`${selectClass} placeholder:text-slate-500`} />
      {hint && <p className="mt-1.5 text-xs text-ink/75">{hint}</p>}
    </div>
  );
}

export function ProgressBar({ value, label, className = "" }: { value: number; label: string; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`h-2 overflow-hidden rounded-full bg-white/10 ${className}`}
    >
      <div className="h-full rounded-full bg-lime" style={{ width: `${value}%` }} />
    </div>
  );
}

export function ErrorMessage({ message }: { message: string | null }) {
  return (
    <p role="alert" className="text-sm text-red-300 empty:hidden">
      {message}
    </p>
  );
}
