const test = require("node:test");
const assert = require("node:assert");

process.env.DATA_ENCRYPTION_KEY ??= Buffer.alloc(32, 7).toString("base64");
process.env.JWT_SECRET ??= "x".repeat(32);
process.env.DATABASE_URL ??= "postgresql://unused";
const { SCHEMAS, answeredCount } = require("../src/tests/schema");
const { dailyInsights, geneticInsights, healthInsights } = require("../src/tests/insights");
const { computeCompletion } = require("../src/dashboard");
const { dayKey, addDays } = require("../src/tests/days");
const { TESTS } = require("../src/tests/definitions");

const ok = (key, answers) => SCHEMAS[key].safeParse(answers).success;

test("günlük test şeması", () => {
  assert.ok(ok("daily", { mood: 4, sleepHours: 6.5, activity: "light" }));
  assert.ok(!ok("daily", {}), "boş cevap reddedilir");
  assert.ok(!ok("daily", { mood: 6 }));
  assert.ok(!ok("daily", { mood: 3.5 }));
  assert.ok(!ok("daily", { sleepHours: 6.3 }), "0.5 adımına uymayan değer");
  assert.ok(!ok("daily", { sleepHours: 25 }));
  assert.ok(!ok("daily", { activity: "flying" }));
  assert.ok(!ok("daily", { mood: 3, bilinmeyen: 1 }), "bilinmeyen alan");
});

test("sağlık testi şeması: liste, çoklu seçim ve gelecek yıl", () => {
  const year = new Date().getFullYear();
  assert.ok(ok("health", { surgeries: [] }), "boş liste = yok");
  assert.ok(ok("health", { surgeries: [{ name: "Apandisit", year: 2010 }] }));
  assert.ok(!ok("health", { surgeries: [{ name: "Apandisit", year: year + 1 }] }));
  assert.ok(!ok("health", { surgeries: [{ name: "  ", year: 2010 }] }));
  assert.ok(!ok("health", { surgeries: Array(11).fill({ name: "x", year: 2000 }) }));
  assert.ok(ok("health", { chronic: ["none"] }));
  assert.ok(!ok("health", { chronic: ["none", "diabetes"] }), "çelişkili seçim");
  assert.ok(!ok("health", { chronic: ["diabetes", "diabetes"] }));
  assert.ok(!ok("health", { chronic: [] }), "boş çoklu seçim anlamsız");
  assert.ok(ok("health", { medications: [{ name: "Metformin", duration: "long" }] }));
  assert.ok(!ok("health", { medications: [{ name: "Metformin", duration: "forever" }] }));
});

test("yanıtlanan soru sayısı", () => {
  assert.equal(answeredCount("genetic", null), 0);
  assert.equal(answeredCount("health", { antibioticsYear: 0, surgeries: [] }), 2, "0 ve [] yanıt sayılır");
});

test("günlük öneriler", () => {
  const poor = dailyInsights({ mood: 2, sleepHours: 5, water: 3, activity: "none", stress: 5 });
  assert.equal(poor.score, 1.5, "ruh hali 2 ve stres 5 (ters: 1) ortalaması");
  assert.match(poor.summary, /zorlamış/);
  assert.ok(poor.tips.length <= 6);
  assert.equal(poor.tips[0].tone, "tip");
  assert.match(poor.tips[0].text, /sağlık profesyoneline/);

  const good = dailyInsights({ mood: 5, energy: 4, stress: 1, sleepQuality: 5, sleepHours: 8, water: 9, activity: "intense" });
  assert.match(good.summary, /Güçlü/);
  assert.ok(good.tips.every((t) => t.tone === "good"));

  assert.equal(dailyInsights({ water: 2 }).score, null);
});

test("genetik bağlam: etnik köken tahmini üretilmez, kanıt düzeyi dürüstçe belirtilir", () => {
  const { items, note } = geneticInsights({ earwax: "dry", sweetSalty: "sweet", earHair: "yes" });
  assert.equal(items.length, 3);
  assert.equal(items.find((i) => i.id === "earwax").evidence, "strong");
  assert.equal(items.find((i) => i.id === "sweetSalty").evidence, "none");
  assert.equal(items.find((i) => i.id === "earHair").evidence, "none");
  assert.match(note, /köken tahmini değildir/);
  const serialized = JSON.stringify(items);
  assert.ok(!/%\d/.test(serialized), "yüzde / olasılık üretilmemeli");
  // Her sorunun her seçeneği için metin tanımlı olmalı.
  for (const q of TESTS.genetic.questions) {
    for (const o of q.options) {
      const [item] = geneticInsights({ [q.id]: o.value }).items;
      assert.ok(item.text && item.text.length > 20, `${q.id}/${o.value}`);
    }
  }
});

test("sağlık özeti ve uyarıları", () => {
  const result = healthInsights({
    chronic: ["none"],
    allergies: ["drug", "food"],
    surgeries: [{ name: "Apandisit", year: 2010 }],
    medications: Array.from({ length: 5 }, (_, i) => ({ name: `İlaç ${i}`, duration: "long" })),
    antibioticsYear: 4,
    antibioticsLifetime: 35,
    smoking: "current",
  });
  assert.equal(result.summary.chronicCount, 0);
  assert.equal(result.summary.medicationCount, 5);
  assert.deepStrictEqual(result.allergies, ["İlaç", "Gıda"]);
  assert.equal(result.medications[0].duration, "6 aydan uzun / sürekli");
  assert.equal(result.notes.length, 5);
  assert.equal(healthInsights({}).notes.length, 0);
  assert.equal(healthInsights({}).summary.surgeryCount, null, "yanıtlanmayan soru 0 sayılmaz");
});

test("profil doluluğu", () => {
  const empty = computeCompletion({ genetic: { answered: 0, total: 10 }, health: { answered: 0, total: 9 }, daysLast7: 0 });
  assert.equal(empty.percent, 15, "yalnızca kişisel bilgiler");
  assert.equal(empty.level, "starting");
  assert.equal(empty.next.id, "genetic", "eşit puanlıda ilk sıradaki");

  const half = computeCompletion({ genetic: { answered: 5, total: 10 }, health: { answered: 0, total: 9 }, daysLast7: 3 });
  assert.equal(half.percent, Math.round(15 + 15 + 25 * (3 / 7)));
  assert.equal(half.parts.find((p) => p.id === "genetic").percent, 50);
  assert.equal(half.next.id, "health", "en çok puan kazandıran eksik bölüm");

  const full = computeCompletion({ genetic: { answered: 10, total: 10 }, health: { answered: 9, total: 9 }, daysLast7: 7 });
  assert.equal(full.percent, 100);
  assert.equal(full.level, "strong");
  assert.equal(full.next, null);

  assert.equal(computeCompletion({ genetic: { answered: 10, total: 10 }, health: { answered: 9, total: 9 }, daysLast7: 12 }).percent, 100, "7 günden fazlası taşmaz");
});

test("gün anahtarı Türkiye saatine göre", () => {
  assert.equal(dayKey(new Date("2026-11-29T21:30:00Z")), "2026-11-30", "UTC+3: gece yarısını geçmiş");
  assert.equal(dayKey(new Date("2026-11-29T20:59:00Z")), "2026-11-29");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});
