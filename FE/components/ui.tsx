import type { ComponentProps, ReactNode } from "react";

export const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-cyan-500 px-5 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60";
export const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-600 px-5 font-semibold hover:bg-slate-800 disabled:opacity-60";
export const linkClass = "text-cyan-300 underline underline-offset-4 hover:text-cyan-200";

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Field({ label, hint, ...input }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-300">{label}</span>
      <input
        {...input}
        className="mt-1 block min-h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3"
      />
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

export function ErrorMessage({ message }: { message: string | null }) {
  return (
    <p role="alert" className="text-sm text-red-300 empty:hidden">
      {message}
    </p>
  );
}
