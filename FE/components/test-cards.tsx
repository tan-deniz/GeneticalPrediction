import Link from "next/link";
import { Card, buttonClass, secondaryButtonClass } from "@/components/ui";
import { TEST_INFO, type DashboardResponse, type TestKey } from "@/lib/tests";

function TestCard({ testKey, status, action, primary }: { testKey: TestKey; status: string; action: string; primary: boolean }) {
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

// Ana sayfa ve Testler sayfası aynı üç kartı gösterir.
export function TestCards({ tests }: { tests: DashboardResponse["tests"] }) {
  return (
    <>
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
