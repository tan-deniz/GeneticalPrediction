import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { DnaArt } from "./brand";

export const pillButtonClass =
  "mx-auto flex min-h-12 w-full max-w-60 items-center justify-center rounded-full border border-white/25 bg-ink-raised px-8 font-semibold text-white outline-offset-4 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-lime disabled:opacity-60";

export const limeLinkClass =
  "font-medium text-lime underline-offset-4 hover:underline focus-visible:underline";

// Mobilde tam ekran; masaüstünde aynı yapı (başlık çubuğu, lavanta form bandı, alt alan)
// ortalanmış bir kart olarak gösterilir ve iki yanda sarmal çizimi görünür.
export function AuthScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-ink">
      <DnaArt className="pointer-events-none absolute inset-y-0 -left-10 hidden h-full w-1/3 opacity-20 md:block" />
      <DnaArt className="pointer-events-none absolute inset-y-0 -right-10 hidden h-full w-1/3 -scale-x-100 opacity-20 md:block" />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-md items-stretch md:items-center md:py-10">
        <div className="flex w-full flex-1 flex-col bg-ink md:flex-none md:overflow-hidden md:rounded-3xl md:border md:border-white/10 md:shadow-2xl md:shadow-black/50">
          <header className="grid grid-cols-[3rem_1fr_3rem] items-center px-3 pt-4">
            <Link
              href="/"
              aria-label="Kapak sayfasına dön"
              className="inline-flex size-11 items-center justify-center rounded-full text-lime hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </Link>
            <p className="text-center text-lg font-semibold text-lime">{title}</p>
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}

// Lavanta bandın üzerindeki beyaz, yuvarlak köşeli alan.
export function AuthField({ label, hint, id, ...input }: ComponentProps<"input"> & { label: string; hint?: string }) {
  const fieldId = id ?? input.name;
  return (
    <div>
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={fieldId}
        {...input}
        className="block min-h-12 w-full rounded-2xl border-2 border-transparent bg-white px-4 text-ink placeholder:text-slate-500 focus:border-ink focus:outline-none"
      />
      {hint && <p className="mt-1.5 text-xs text-ink/75">{hint}</p>}
    </div>
  );
}
