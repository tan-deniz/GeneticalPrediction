import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConsentRequired, MedicalDisclaimer } from "@/components/consent-required";
import { TestForm } from "@/components/test-form";
import { DailyHistory, DailyResults, GeneticResults, HealthResults } from "@/components/test-results";
import { Card, linkClass } from "@/components/ui";
import { apiGetData, requireConsentedUser } from "@/lib/session";
import {
  TEST_INFO,
  isTestKey,
  type DailyResponse,
  type GeneticInsights,
  type HealthInsights,
  type SingleResponse,
  type TestDef,
  type TestKey,
} from "@/lib/tests";

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params;
  return { title: `${isTestKey(type) ? TEST_INFO[type].title : "Test"} | GeneticalPrediction` };
}

export default async function TestPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!isTestKey(type)) notFound();
  if (!(await requireConsentedUser())) return <ConsentRequired />;

  const definitions = await apiGetData<{ tests: Record<TestKey, TestDef> }>("/tests/definitions");
  if (!definitions) notFound();
  const def = definitions.tests[type];

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">{def.title}</h1>
        <p className="mt-2 text-white/75">{def.description}</p>
      </div>
      <MedicalDisclaimer />
      {type === "daily" && <DailyContent def={def} />}
      {type === "genetic" && <GeneticContent def={def} />}
      {type === "health" && <HealthContent def={def} />}
      <Link href="/dashboard" className={linkClass}>
        ← Ana sayfa
      </Link>
    </>
  );
}

async function DailyContent({ def }: { def: TestDef }) {
  const data = await apiGetData<DailyResponse>("/tests/daily");
  if (!data) notFound();
  const { today } = data;
  return (
    <>
      {today && <DailyResults day={today.day} insights={today.insights} />}
      <Card title={today ? "Bugünkü cevaplarınız" : "Bugün nasıl geçti?"}>
        {/* key: kayıt değişince form, sunucudaki güncel cevaplarla yeniden kurulur. */}
        <TestForm
          key={JSON.stringify(today?.answers ?? null)}
          testKey="daily"
          def={def}
          initial={today?.answers ?? null}
          editLabel="Bugünkü cevaplarımı güncelle"
          submitLabel="Günü değerlendir"
        />
      </Card>
      <DailyHistory history={data.history} today={today?.day ?? ""} />
    </>
  );
}

async function GeneticContent({ def }: { def: TestDef }) {
  const data = await apiGetData<SingleResponse<GeneticInsights>>("/tests/genetic");
  if (!data) notFound();
  return (
    <>
      {data.insights && <GeneticResults insights={data.insights} />}
      <Card title={data.answers ? "Cevaplarınız" : "Teste başlayın"}>
        <TestForm
          key={JSON.stringify(data.answers)}
          testKey="genetic"
          def={def}
          initial={data.answers}
          editLabel="Cevaplarımı güncelle"
          submitLabel="Sonuçları göster"
        />
      </Card>
    </>
  );
}

async function HealthContent({ def }: { def: TestDef }) {
  const data = await apiGetData<SingleResponse<HealthInsights>>("/tests/health");
  if (!data) notFound();
  return (
    <>
      {data.insights && <HealthResults insights={data.insights} />}
      <Card title={data.answers ? "Cevaplarınız" : "Teste başlayın"}>
        <TestForm
          key={JSON.stringify(data.answers)}
          testKey="health"
          def={def}
          initial={data.answers}
          editLabel="Cevaplarımı güncelle"
          submitLabel="Özeti oluştur"
        />
      </Card>
    </>
  );
}
