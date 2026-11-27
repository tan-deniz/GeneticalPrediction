// Gerçek PostgreSQL ister: TEST_DATABASE_URL migration'ları uygulanmış ayrı bir test DB'si olmalı.
const test = require("node:test");
const assert = require("node:assert");

const url = process.env.TEST_DATABASE_URL;

test("profil ve tahminler", { skip: !url && "TEST_DATABASE_URL tanımlı değil" }, async (t) => {
  process.env.DATABASE_URL = url;
  process.env.DATA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
  process.env.JWT_SECRET = "test-secret-test-secret-test-secret!";
  process.env.CORS_ORIGINS = "http://localhost:3000";
  const prisma = require("../src/db");
  const { createApp } = require("../src/app");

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
    return {
      status: res.status,
      body: text ? JSON.parse(text) : null,
      cookie: res.headers.get("set-cookie")?.split(";")[0],
    };
  }

  const details = {
    fullName: "Test Kişi",
    birthDate: "1990-05-17",
    sex: "female",
    country: "Türkiye",
    city: "Trabzon",
    phone: "0532 123 45 67",
  };

  async function newUser(explicitConsent = true, withDetails = true) {
    emails.push(`d${emails.length}-${Date.now()}@example.com`);
    const res = await call("POST", "/auth/register", {
      body: { email: emails.at(-1), password: "dogru-sifre-123", privacyNotice: true, explicitConsent },
    });
    const cookie = res.cookie;
    if (withDetails) {
      assert.equal((await call("PUT", "/auth/details", { cookie, body: details })).status, 200);
    }
    return { cookie, id: res.body.user.id };
  }

  await t.test("hesap bilgileri tamamlanmadan veri uçları kapalı", async () => {
    const { cookie, id } = await newUser(true, false);
    const me = async () => (await call("GET", "/auth/me", { cookie })).body.user.onboarded;
    assert.equal(await me(), false);
    assert.equal((await call("GET", "/predictions", { cookie })).status, 403);
    assert.equal((await call("GET", "/auth/details", { cookie })).body.details, null);

    const bad = await call("PUT", "/auth/details", { cookie, body: { ...details, phone: "" } });
    assert.equal(bad.status, 400);
    assert.equal(await me(), false);

    assert.equal((await call("PUT", "/auth/details", { cookie, body: details })).status, 200);
    assert.equal(await me(), true);
    const saved = (await call("GET", "/auth/details", { cookie })).body.details;
    assert.equal(saved.phone, "+905321234567");
    assert.equal((await call("GET", "/predictions", { cookie })).status, 200);

    const row = await prisma.accountDetails.findUnique({ where: { userId: id } });
    assert.ok(!row.dataEncrypted.includes("Trabzon"));
    assert.ok(!row.dataEncrypted.includes("905321234567"));
  });

  const input = {
    self: { eyeColor: "green", abo: "A" },
    mother: { abo: "AB", rh: "positive" },
    father: { abo: "O", rh: "negative" },
    ancestry: ["black_sea", "caucasus"],
    familyHistory: [{ condition: "type2_diabetes", relatives: ["mother", "grandparent"] }],
  };

  await t.test("açık rıza olmadan veri uçları kapalı", async () => {
    const { cookie } = await newUser(false);
    assert.equal((await call("GET", "/profile", { cookie })).status, 403);
    assert.equal((await call("POST", "/predictions", { cookie, body: input })).status, 403);
    assert.equal((await call("GET", "/predictions")).status, 401);
  });

  await t.test("profil şifreli kaydedilir ve okunur", async () => {
    const { cookie, id } = await newUser();
    assert.equal((await call("GET", "/profile", { cookie })).body.profile, null);
    const profile = { self: { eyeColor: "brown", rh: "negative" }, ancestry: ["mediterranean"] };
    assert.equal((await call("PUT", "/profile", { cookie, body: profile })).status, 200);
    assert.deepStrictEqual((await call("GET", "/profile", { cookie })).body.profile, profile);
    const row = await prisma.profile.findUnique({ where: { userId: id } });
    assert.ok(!row.dataEncrypted.includes("mediterranean"));
    const bad = await call("PUT", "/profile", { cookie, body: { ...profile, ancestry: ["mars"] } });
    assert.equal(bad.status, 400);
  });

  await t.test("tahmin oluşturulur, listelenir, okunur, silinir", async () => {
    const { cookie, id } = await newUser();
    const created = await call("POST", "/predictions", { cookie, body: input });
    assert.equal(created.status, 201);
    assert.equal(created.body.status, "COMPLETED");

    const list = await call("GET", "/predictions", { cookie });
    assert.deepStrictEqual(list.body.predictions.map((p) => p.id), [created.body.id]);

    const { prediction } = (await call("GET", `/predictions/${created.body.id}`, { cookie })).body;
    assert.deepStrictEqual(prediction.input, input);
    const blood = prediction.results.find((r) => r.trait === "blood_type");
    assert.ok(blood.distribution.every((d) => /^(A|B)\|/.test(d.value)));

    const row = await prisma.prediction.findFirst({ where: { userId: id } });
    assert.ok(!row.inputEncrypted.includes("black_sea"));

    const extra = { ...input, self: { ...input.self, unknown: 1 } };
    assert.equal((await call("POST", "/predictions", { cookie, body: extra })).status, 400);

    assert.equal((await call("DELETE", `/predictions/${created.body.id}`, { cookie })).status, 204);
    assert.equal((await call("GET", `/predictions/${created.body.id}`, { cookie })).status, 404);
  });

  await t.test("başkasının tahmini görülemez ve silinemez", async () => {
    const owner = await newUser();
    const other = await newUser();
    const { id } = (await call("POST", "/predictions", { cookie: owner.cookie, body: input })).body;
    assert.equal((await call("GET", `/predictions/${id}`, { cookie: other.cookie })).status, 404);
    assert.equal((await call("DELETE", `/predictions/${id}`, { cookie: other.cookie })).status, 404);
    assert.equal((await call("GET", "/predictions/abc", { cookie: other.cookie })).status, 404);
    assert.equal((await call("GET", `/predictions/${id}`, { cookie: owner.cookie })).status, 200);
  });

  await t.test("veri sıfırlama profil ve tahminleri siler, hesabı korur", async () => {
    const { cookie, id } = await newUser();
    const other = await newUser();
    await call("PUT", "/profile", { cookie, body: { self: {}, ancestry: [] } });
    await call("POST", "/predictions", { cookie, body: input });
    await call("POST", "/predictions", { cookie: other.cookie, body: input });
    assert.equal((await call("DELETE", "/data", { cookie })).status, 204);
    assert.equal(await prisma.prediction.count({ where: { userId: id } }), 0);
    assert.equal(await prisma.profile.count({ where: { userId: id } }), 0);
    assert.equal(await prisma.accountDetails.count({ where: { userId: id } }), 1);
    assert.equal((await call("GET", "/auth/me", { cookie })).body.user.explicitConsent, true);
    assert.equal(await prisma.prediction.count({ where: { userId: other.id } }), 1);
    assert.equal((await call("DELETE", "/data")).status, 401);
  });

  await t.test("açık rıza geri çekilince profil ve tahminler silinir", async () => {
    const { cookie, id } = await newUser();
    await call("PUT", "/profile", { cookie, body: { self: {}, ancestry: [] } });
    await call("POST", "/predictions", { cookie, body: input });
    await call("PUT", "/auth/consent", { cookie, body: { granted: false } });
    assert.equal(await prisma.prediction.count({ where: { userId: id } }), 0);
    assert.equal(await prisma.profile.count({ where: { userId: id } }), 0);
    assert.equal((await call("GET", "/predictions", { cookie })).status, 403);
  });
});
