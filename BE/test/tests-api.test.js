// Gerçek PostgreSQL ister: TEST_DATABASE_URL migration'ları uygulanmış ayrı bir test DB'si olmalı.
const test = require("node:test");
const assert = require("node:assert");

const url = process.env.TEST_DATABASE_URL;

test("testler ve ana sayfa özeti", { skip: !url && "TEST_DATABASE_URL tanımlı değil" }, async (t) => {
  process.env.DATABASE_URL = url;
  process.env.DATA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
  process.env.JWT_SECRET = "test-secret-test-secret-test-secret!";
  process.env.CORS_ORIGINS = "http://localhost:3000";
  const prisma = require("../src/db");
  const { createApp } = require("../src/app");
  const { dayKey } = require("../src/tests/days");

  const server = createApp().listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  const emails = [];
  t.after(async () => {
    await prisma.user.deleteMany({ where: { email: { in: emails } } });
    await prisma.$disconnect();
    server.close();
    server.closeAllConnections();
  });

  async function call(method, path, { body, cookie } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) },
      body: body && JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  }

  const details = { fullName: "Test Kişi", birthDate: "1990-05-17", sex: "female", country: "Türkiye", city: "Rize", phone: "0532 123 45 67" };
  async function newUser({ consent = true, onboarded = true } = {}) {
    emails.push(`t${emails.length}-${Date.now()}@example.com`);
    const res = await call("POST", "/auth/register", {
      body: { email: emails.at(-1), password: "dogru-sifre-123", privacyNotice: true, explicitConsent: consent },
    });
    if (onboarded) await call("PUT", "/auth/details", { cookie: res.cookie, body: details });
    return { cookie: res.cookie, id: res.body.user.id };
  }

  await t.test("açık rıza ve tamamlanmış hesap olmadan kapalı", async () => {
    const noConsent = await newUser({ consent: false });
    for (const path of ["/tests/definitions", "/tests/daily", "/tests/genetic", "/tests/health", "/dashboard"]) {
      assert.equal((await call("GET", path, { cookie: noConsent.cookie })).status, 403, path);
    }
    const incomplete = await newUser({ onboarded: false });
    assert.equal((await call("GET", "/dashboard", { cookie: incomplete.cookie })).status, 403);
    assert.equal((await call("GET", "/dashboard")).status, 401);
  });

  await t.test("tanımlar", async () => {
    const { cookie } = await newUser();
    const { tests } = (await call("GET", "/tests/definitions", { cookie })).body;
    assert.deepStrictEqual(Object.keys(tests), ["daily", "genetic", "health"]);
    assert.ok(tests.daily.questions.length > 5);
  });

  await t.test("günlük test: günde bir kayıt, aynı gün güncellenir, şifreli saklanır", async () => {
    const { cookie, id } = await newUser();
    const first = await call("GET", "/tests/daily", { cookie });
    assert.equal(first.body.today, null);
    assert.equal(first.body.daysLast7, 0);

    const saved = await call("PUT", "/tests/daily", { cookie, body: { answers: { mood: 2, sleepHours: 5, water: 3 } } });
    assert.equal(saved.status, 200);
    assert.equal(saved.body.today.day, dayKey());
    assert.ok(saved.body.today.insights.tips.length > 0);
    assert.equal(saved.body.daysLast7, 1);

    const updated = await call("PUT", "/tests/daily", { cookie, body: { answers: { mood: 5, sleepHours: 8 } } });
    assert.equal(updated.body.history.length, 1, "aynı gün ikinci kayıt oluşmaz");
    assert.equal(updated.body.today.answers.mood, 5);
    assert.equal(updated.body.today.answers.water, undefined, "güncelleme önceki cevapların yerine geçer");

    const rows = await prisma.testResponse.findMany({ where: { userId: id } });
    assert.equal(rows.length, 1);
    assert.ok(!rows[0].dataEncrypted.includes("sleepHours"));

    assert.equal((await call("PUT", "/tests/daily", { cookie, body: { answers: {} } })).status, 400);
    assert.equal((await call("PUT", "/tests/daily", { cookie, body: { answers: { mood: 9 } } })).status, 400);
    assert.equal((await call("PUT", "/tests/daily", { cookie, body: { answers: { mood: 3 }, day: "2020-01-01" } })).status, 400, "istemci gün belirleyemez");
  });

  await t.test("günlük geçmiş: önceki günler listelenir, 14 günden eskisi gelmez", async () => {
    const { cookie, id } = await newUser();
    const { encryptJson } = require("../src/crypto");
    const { addDays } = require("../src/tests/days");
    const today = dayKey();
    for (const [offset, mood] of [[-1, 3], [-5, 4], [-10, 2], [-20, 1]]) {
      await prisma.testResponse.create({
        data: { userId: id, type: "DAILY", day: addDays(today, offset), dataEncrypted: encryptJson({ mood }) },
      });
    }
    const { body } = await call("GET", "/tests/daily", { cookie });
    assert.deepStrictEqual(body.history.map((h) => h.mood), [3, 4, 2], "yeniden eskiye, 20 gün önceki yok");
    assert.equal(body.daysLast7, 2);
    assert.equal(body.today, null);
  });

  await t.test("genetik bağlam testi", async () => {
    const { cookie } = await newUser();
    assert.equal((await call("GET", "/tests/genetic", { cookie })).body.answers, null);
    const saved = await call("PUT", "/tests/genetic", { cookie, body: { answers: { earwax: "dry", sweetSalty: "sweet" } } });
    assert.equal(saved.status, 200);
    assert.equal(saved.body.insights.items.length, 2);
    assert.match(saved.body.insights.note, /köken tahmini değildir/);
    assert.equal((await call("PUT", "/tests/genetic", { cookie, body: { answers: { earwax: "purple" } } })).status, 400);
    const again = await call("PUT", "/tests/genetic", { cookie, body: { answers: { earwax: "wet" } } });
    assert.equal(again.body.insights.items.length, 1, "güncelleme tek kayıt üzerine yazar");
  });

  await t.test("sağlık kapsam testi", async () => {
    const { cookie } = await newUser();
    const answers = {
      chronic: ["none"],
      surgeries: [{ name: "Apandisit", year: 2010 }],
      medications: [],
      antibioticsYear: 4,
    };
    const saved = await call("PUT", "/tests/health", { cookie, body: { answers } });
    assert.equal(saved.status, 200);
    assert.equal(saved.body.insights.summary.surgeryCount, 1);
    assert.equal(saved.body.insights.summary.medicationCount, 0);
    assert.equal(saved.body.insights.notes.length, 1);
    assert.deepStrictEqual((await call("GET", "/tests/health", { cookie })).body.answers, answers);
  });

  await t.test("ana sayfa özeti profil doluluğunu hesaplar", async () => {
    const { cookie } = await newUser();
    const empty = (await call("GET", "/dashboard", { cookie })).body;
    assert.equal(empty.completion.percent, 15);
    assert.equal(empty.tests.daily.doneToday, false);

    await call("PUT", "/tests/genetic", { cookie, body: { answers: { earwax: "dry", lactose: "tolerant", cilantro: "fine", bitter: "mild", sweetSalty: "both" } } });
    await call("PUT", "/tests/daily", { cookie, body: { answers: { mood: 4 } } });
    const after = (await call("GET", "/dashboard", { cookie })).body;
    assert.equal(after.tests.genetic.answered, 5);
    assert.equal(after.tests.genetic.total, 10);
    assert.equal(after.tests.daily.doneToday, true);
    assert.equal(after.completion.percent, Math.round(15 + 15 + 25 / 7));
    assert.equal(after.completion.next.id, "health");
  });

  await t.test("kullanıcılar birbirinin cevaplarını göremez", async () => {
    const a = await newUser();
    const b = await newUser();
    await call("PUT", "/tests/genetic", { cookie: a.cookie, body: { answers: { earwax: "dry" } } });
    assert.equal((await call("GET", "/tests/genetic", { cookie: b.cookie })).body.answers, null);
    assert.equal((await call("GET", "/dashboard", { cookie: b.cookie })).body.tests.genetic.answered, 0);
  });

  await t.test("veri sıfırlama ve rıza geri çekme test cevaplarını siler", async () => {
    const u = await newUser();
    const fill = () => call("PUT", "/tests/genetic", { cookie: u.cookie, body: { answers: { earwax: "dry" } } });
    await fill();
    assert.equal((await call("DELETE", "/data", { cookie: u.cookie })).status, 204);
    assert.equal(await prisma.testResponse.count({ where: { userId: u.id } }), 0);

    await fill();
    await call("PUT", "/tests/daily", { cookie: u.cookie, body: { answers: { mood: 3 } } });
    assert.equal(await prisma.testResponse.count({ where: { userId: u.id } }), 2);
    await call("PUT", "/auth/consent", { cookie: u.cookie, body: { granted: false } });
    assert.equal(await prisma.testResponse.count({ where: { userId: u.id } }), 0);
  });

  await t.test("hesap silme test cevaplarını da siler", async () => {
    const u = await newUser();
    await call("PUT", "/tests/genetic", { cookie: u.cookie, body: { answers: { earwax: "dry" } } });
    const del = await call("POST", "/auth/delete-account", { cookie: u.cookie, body: { password: "dogru-sifre-123" } });
    assert.equal(del.status, 204);
    assert.equal(await prisma.testResponse.count({ where: { userId: u.id } }), 0);
  });
});
