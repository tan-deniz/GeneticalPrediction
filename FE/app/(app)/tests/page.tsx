import type { Metadata } from "next";
import { ConsentRequired } from "@/components/consent-required";
import { TestCards } from "@/components/test-cards";
import { apiGetData, requireConsentedUser } from "@/lib/session";
import type { DashboardResponse } from "@/lib/tests";

export const metadata: Metadata = { title: "Testler | GeneticalPrediction" };

export default async function TestsPage() {
  if (!(await requireConsentedUser())) return <ConsentRequired />;
  const data = await apiGetData<DashboardResponse>("/dashboard");
  if (!data) throw new Error("Dashboard unavailable");
  return (
    <>
      <h1 className="text-2xl font-bold">Testler</h1>
      <TestCards tests={data.tests} />
    </>
  );
}
