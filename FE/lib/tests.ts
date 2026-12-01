// Test tanımları BE/src/tests/definitions.js'den API ile gelir; burada yalnızca tipler ve küçük yardımcılar var.

export type TestKey = "daily" | "genetic" | "health";

export const TEST_KEYS: TestKey[] = ["daily", "genetic", "health"];

export const TEST_INFO: Record<TestKey, { title: string; short: string }> = {
  daily: { title: "Günlük Yaşantı Testi", short: "Günün nasıl geçti? Sana özel öneriler al." },
  genetic: { title: "Genetik Bağlam Testi", short: "Kalıtsal özelliklerinin bilimsel bağlamını öğren." },
  health: { title: "Sağlık Kapsam Testi", short: "Sağlık geçmişini tek yerde topla ve özetle." },
};

export function isTestKey(value: string): value is TestKey {
  return (TEST_KEYS as string[]).includes(value);
}

export type Option = { value: string; label: string; exclusive?: boolean };

export type ListField =
  | { id: string; type: "text"; label: string }
  | { id: string; type: "number"; label: string; min: number; maxIsCurrentYear?: boolean }
  | { id: string; type: "single"; label: string; options: Option[] };

type Base = { id: string; label: string; hint?: string };

export type Question =
  | (Base & { type: "single"; options: Option[] })
  | (Base & { type: "multi"; options: Option[] })
  | (Base & { type: "number"; min: number; max: number; step?: number; unit?: string })
  | (Base & { type: "scale"; lowLabel: string; highLabel: string })
  | (Base & { type: "list"; maxItems: number; addLabel: string; itemFields: ListField[] });

export type TestDef = { title: string; description: string; questions: Question[] };

export type Answers = Record<string, unknown>;

// ---- API yanıtları

export type DailyInsights = {
  score: number | null;
  summary: string;
  tips: { tone: "tip" | "good"; text: string }[];
};

export type DailyResponse = {
  today: { day: string; answers: Answers; insights: DailyInsights } | null;
  history: { day: string; mood: number | null; energy: number | null; stress: number | null; sleepHours: number | null }[];
  daysLast7: number;
};

export type Evidence = "strong" | "moderate" | "weak" | "none";

export type GeneticInsights = {
  items: { id: string; title: string; answer: string; evidence: Evidence; text: string }[];
  note: string;
};

export type HealthInsights = {
  summary: {
    chronicCount: number | null;
    surgeryCount: number | null;
    medicationCount: number | null;
    hospitalizations: number | null;
    antibioticsYear: number | null;
    antibioticsLifetime: number | null;
  };
  chronic: string[];
  allergies: string[];
  surgeries: { name: string; year: number }[];
  medications: { name: string; duration: string | null }[];
  notes: { text: string }[];
};

export type SingleResponse<I> =
  | { answers: Answers; updatedAt: string; insights: I }
  | { answers: null; updatedAt: null; insights: null };

export type Completion = {
  percent: number;
  level: "starting" | "growing" | "strong";
  parts: { id: string; label: string; weight: number; percent: number; detail: string; href: string }[];
  next: { id: string; label: string; href: string } | null;
};

export type DashboardResponse = {
  completion: Completion;
  tests: {
    daily: { doneToday: boolean; daysLast7: number };
    genetic: { answered: number; total: number };
    health: { answered: number; total: number };
  };
};

export type OriginLevel = "high" | "medium" | "low" | "unknown";

// Geçici, kaba "özellik uyumu" (gerçek model değil). percent: null → hesaplanamadı.
export type Origin = {
  enough: boolean;
  signalCount: number;
  needed: number;
  regions: { id: string; label: string; percent: number | null; level: OriginLevel }[];
  traits: { id: string; title: string; answer: string; text: string }[];
  neutral: string[];
  note: string;
};

export type ResultsResponse = {
  origin: Origin | null;
  findings: { test: TestKey; title: string; text: string }[];
  recommendations: { test: TestKey; tone: "tip" | "good"; text: string }[];
  missing: TestKey[];
};

// "2026-11-29" → "29 Kasım 2026"
export function formatDay(day: string) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
