import type { Metadata } from "next";
import Link from "next/link";
import { ConsentRequired } from "@/components/consent-required";
import { OriginSection } from "@/components/origin-section";
import { TestCards } from "@/components/test-cards";
import { Card, ProgressBar, linkClass } from "@/components/ui";
import type { AccountDetails } from "@/lib/account";
import { apiGetData, requireUser } from "@/lib/session";
import { type Completion, type DashboardResponse, type ResultsResponse } from "@/lib/tests";

export const metadata: Metadata = { title: "Ana sayfa | GeneticalPrediction" };

const LEVEL: Record<Completion["level"], string> = {
  starting: "Başlangıç",
  growing: "Gelişiyor",
  strong: "Güçlü",
};

function Greeting({ name }: { name: string }) {
  return <h1 className="text-3xl font-bold tracking-tight">Merhaba{name && `, ${name}`}</h1>;
}

function CompletionCard({ completion }: { completion: Completion }) {
  return (
    <Card title="Profil doluluğu">
      <div className="flex items-end justify-between gap-4">
        <p className="text-5xl font-bold tabular-nums text-lime">%{completion.percent}</p>
        <p className="mb-1 rounded-full bg-white/10 px-3 py-1 text-sm font-medium">{LEVEL[completion.level]}</p>
      </div>
      <ProgressBar value={completion.percent} label="Profil doluluğu" className="mt-4 h-3" />
      <p className="mt-4 text-sm text-white/70">
        Girdiğiniz bilgilere ve tamamladığınız testlere göre hesaplanır. Ne kadar çok veri paylaşırsanız yorumlar o kadar
        sağlam olur.
      </p>

      {/* Salt okunur onay kutuları: bölüm tamamlandıysa işaretli; kısmi ilerleme sağda yazılı. */}
      <ul className="mt-4 space-y-0.5">
        {completion.parts.map((part) => {
          const done = part.percent === 100;
          return (
            <li key={part.id} className="flex items-center gap-2.5 text-[13px]">
              <span
                aria-hidden
                className={`flex size-4 shrink-0 items-center justify-center rounded border-2 ${
                  done ? "border-lime bg-lime text-ink" : "border-white/35"
                }`}
              >
                {done && (
                  <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                )}
              </span>
              <span className="sr-only">{done ? "Tamamlandı: " : "Tamamlanmadı: "}</span>
              {done ? (
                <span className="flex-1 py-1 text-white/60 line-through decoration-white/30">{part.label}</span>
              ) : (
                <Link href={part.href} className="flex min-h-7 flex-1 items-center hover:underline">
                  {part.label}
                </Link>
              )}
              {!done && <span className="text-white/60">{part.detail}</span>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function ResultsCard({ results }: { results: ResultsResponse }) {
  return (
    <Card title="Sonuçlar">
      <OriginSection origin={results.origin} compact />
      {results.origin?.enough && (
        <Link href="/results" className={`${linkClass} mt-4 inline-block text-sm`}>
          Özellikler ve diğer bulgular
        </Link>
      )}
    </Card>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();
  const details = (await apiGetData<{ details: AccountDetails | null }>("/auth/details"))?.details;
  const firstName = details?.fullName.split(" ")[0] ?? "";

  if (!user.explicitConsent) {
    return (
      <>
        <Greeting name={firstName} />
        <ConsentRequired />
      </>
    );
  }

  const [data, results] = await Promise.all([
    apiGetData<DashboardResponse>("/dashboard"),
    apiGetData<ResultsResponse>("/results"),
  ]);
  if (!data || !results) throw new Error("Dashboard unavailable");
  const { completion, tests } = data;

  return (
    <>
      <Greeting name={firstName} />
      <CompletionCard completion={completion} />

      <ResultsCard results={results} />

      <h2 className="pt-2 text-xl font-bold">Testler</h2>
      <TestCards tests={tests} />
    </>
  );
}
