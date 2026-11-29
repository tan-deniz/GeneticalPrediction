import type { Metadata } from "next";
import Link from "next/link";
import { ConsentRequired } from "@/components/consent-required";
import { Card, ProgressBar, buttonClass, linkClass, secondaryButtonClass } from "@/components/ui";
import type { AccountDetails } from "@/lib/account";
import { apiGetData, requireUser } from "@/lib/session";
import { TEST_INFO, type Completion, type DashboardResponse, type TestKey } from "@/lib/tests";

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
      <ul className="mt-5 space-y-1">
        {completion.parts.map((part) => {
          const done = part.percent === 100;
          return (
            <li key={part.id} className="flex items-center gap-3 text-sm">
              <span
                aria-hidden
                className={`flex size-5 shrink-0 items-center justify-center rounded-md border-2 ${
                  done ? "border-lime bg-lime text-ink" : "border-white/35"
                }`}
              >
                {done && (
                  <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                )}
              </span>
              <span className="sr-only">{done ? "Tamamlandı: " : "Tamamlanmadı: "}</span>
              {done ? (
                <span className="flex-1 py-1.5 text-white/60 line-through decoration-white/30">{part.label}</span>
              ) : (
                <Link href={part.href} className="flex min-h-9 flex-1 items-center hover:underline">
                  {part.label}
                </Link>
              )}
              {!done && <span className="text-white/60">{part.detail}</span>}
            </li>
          );
        })}
      </ul>

      {completion.next && (
        <p className="mt-6 text-sm">
          Sıradaki adım:{" "}
          <Link href={completion.next.href} className={linkClass}>
            {completion.next.label}
          </Link>
        </p>
      )}
    </Card>
  );
}

function TestCard({
  testKey,
  status,
  action,
  primary,
}: {
  testKey: TestKey;
  status: string;
  action: string;
  primary: boolean;
}) {
  const { title, short } = TEST_INFO[testKey];
  return (
    <Card title={title}>
      <p className="text-white/80">{short}</p>
      <p className="mt-3 text-sm text-white/60">{status}</p>
      <Link href={`/tests/${testKey}`} className={`${primary ? buttonClass : secondaryButtonClass} mt-5`}>
        {action}
      </Link>
    </Card>
  );
}

function progressAction({ answered, total }: { answered: number; total: number }) {
  return answered === 0 ? "Teste başla" : answered < total ? "Devam et" : "Cevapları gör";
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

  const data = await apiGetData<DashboardResponse>("/dashboard");
  if (!data) throw new Error("Dashboard unavailable");
  const { completion, tests } = data;

  return (
    <>
      <Greeting name={firstName} />
      <CompletionCard completion={completion} />

      <h2 className="pt-2 text-xl font-bold">Testler</h2>
      <TestCard
        testKey="daily"
        status={`${tests.daily.doneToday ? "Bugün tamamlandı ✓" : "Bugün henüz çözmediniz"} · Son 7 günde ${tests.daily.daysLast7} gün`}
        action={tests.daily.doneToday ? "Bugünü güncelle" : "Bugünü çöz"}
        primary={!tests.daily.doneToday}
      />
      <TestCard
        testKey="genetic"
        status={`${tests.genetic.answered}/${tests.genetic.total} soru yanıtlandı`}
        action={progressAction(tests.genetic)}
        primary={tests.genetic.answered < tests.genetic.total}
      />
      <TestCard
        testKey="health"
        status={`${tests.health.answered}/${tests.health.total} soru yanıtlandı`}
        action={progressAction(tests.health)}
        primary={tests.health.answered < tests.health.total}
      />
    </>
  );
}
