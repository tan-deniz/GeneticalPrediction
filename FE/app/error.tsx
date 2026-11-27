"use client";

import { buttonClass } from "@/components/ui";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <h1 className="text-2xl font-semibold">Bir şeyler ters gitti</h1>
      <p className="text-slate-300">Sunucuya şu anda ulaşılamıyor olabilir.</p>
      <button onClick={() => retry()} className={buttonClass}>Tekrar dene</button>
    </>
  );
}
