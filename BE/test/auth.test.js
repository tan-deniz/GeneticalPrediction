// Gerçek PostgreSQL ister: TEST_DATABASE_URL migration'ları uygulanmış ayrı bir test DB'si olmalı.
const test = require("node:test");
const assert = require("node:assert");

const url = process.env.TEST_DATABASE_URL;

test("auth", { skip: !url && "TEST_DATABASE_URL tanımlı değil" }, async (t) => {
  process.env.DATABASE_URL = url;
  process.env.DATA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
  process.env.JWT_SECRET = "test-secret-test-secret-test-secret!";
  process.env.CORS_ORIGINS = "http://localhost:3000";
  process.env.COOKIE_SECURE = "true";
  const jwt = require("jsonwebtoken");
  const prisma = require("../src/db");
  const { createApp } = require("../src/app");

  const server = createApp().listen(0);
  const base = `http://localhost:${server.address().port}/api/auth`;
  const emails = [];
  const newEmail = () => {
    emails.push(`t${emails.length}-${Date.now()}@example.com`);
    return emails.at(-1);
  };
  t.after(async () => {
    await prisma.user.deleteMany({ where: { email: { in: emails } } });
    await prisma.$disconnect();
    server.close();
    server.closeAllConnections();
  });

  async function call(method, path, { body, cookie, origin } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(cookie && { Cookie: cookie }),
        ...(origin && { Origin: origin }),
      },
      body: body && JSON.stringify(body),
    });
    const text = await res.text();
    const setCookie = res.headers.get("set-cookie");
    return {
      status: res.status,
      body: text ? JSON.parse(text) : null,
      setCookie,
      cookie: setCookie?.split(";")[0],
    };
  }
  const password = "dogru-sifre-123";
  const register = (email, extra) =>
    call("POST", "/register", { body: { email, password, privacyNotice: true, ...extra } });

  await t.test("kayıt, oturum, giriş", async () => {
    const email = newEmail();
    const reg = await register(`  ${email.toUpperCase()} `);
    assert.equal(reg.status, 201);
    assert.match(reg.setCookie, /HttpOnly/);
    assert.match(reg.setCookie, /Secure/);
    assert.match(reg.setCookie, /SameSite=Lax/);

    const me = await call("GET", "/me", { cookie: reg.cookie });
    assert.equal(me.body.user.email, email);
    assert.equal(me.body.user.explicitConsent, false);
    assert.ok(!JSON.stringify(me.body).includes("passwordHash"));

    assert.equal((await register(email)).status, 409);
    assert.equal((await call("POST", "/login", { body: { email, password } })).status, 200);
    const bad = await call("POST", "/login", { body: { email, password: "yanlis" } });
    const unknown = await call("POST", "/login", {
      body: { email: "yok-" + email, password: "yanlis" },
    });
    assert.equal(bad.status, 401);
    assert.deepEqual(bad.body, unknown.body);
  });

  await t.test("doğrulama hataları", async () => {
    const email = newEmail();
    assert.equal((await register("gecersiz")).status, 400);
    assert.equal((await register(email, { password: "kisa" })).status, 400);
    assert.equal((await register(email, { password: "ğ".repeat(37) })).status, 400);
    assert.equal((await register(email, { privacyNotice: false })).status, 400);
  });

  await t.test("geçersiz token ve yabancı origin reddedilir", async () => {
    assert.equal((await call("GET", "/me")).status, 401);
    const opts = { subject: "x", issuer: "genetical-prediction", audience: "web" };
    for (const token of [
      "bozuk",
      jwt.sign({}, "baska-anahtar-baska-anahtar-baska-anahtar", opts),
      jwt.sign({}, process.env.JWT_SECRET, { ...opts, expiresIn: -1 }),
      jwt.sign({}, null, { ...opts, algorithm: "none" }),
    ]) {
      assert.equal((await call("GET", "/me", { cookie: `session=${token}` })).status, 401);
    }
    const evil = await call("POST", "/logout", { origin: "http://evil.example" });
    assert.equal(evil.status, 403);
    assert.equal((await call("POST", "/logout", { origin: "http://localhost:3000" })).status, 204);
  });

  await t.test("açık rıza verilir, geri çekilir, geçmiş korunur", async () => {
    const reg = await register(newEmail(), { explicitConsent: true });
    const { cookie } = reg;
    const granted = async () => (await call("GET", "/me", { cookie })).body.user.explicitConsent;
    assert.equal(await granted(), true);
    await call("PUT", "/consent", { cookie, body: { granted: false } });
    assert.equal(await granted(), false);
    await call("PUT", "/consent", { cookie, body: { granted: true } });
    assert.equal(await granted(), true);
    const where = { userId: reg.body.user.id, type: "EXPLICIT_CONSENT" };
    assert.equal(await prisma.consent.count({ where }), 2);
  });

  await t.test("hesap silme eski oturumu da geçersiz kılar", async () => {
    const { cookie } = await register(newEmail());
    const del = (pw) => call("POST", "/delete-account", { cookie, body: { password: pw } });
    assert.equal((await del("yanlis")).status, 403);
    assert.equal((await del(password)).status, 204);
    assert.equal((await call("GET", "/me", { cookie })).status, 401);
  });

  await t.test("şifre denemeleri hesap başına sınırlanır", async () => {
    const email = newEmail();
    const attempt = () => call("POST", "/login", { body: { email, password: "x" } });
    for (let i = 0; i < 10; i++) assert.equal((await attempt()).status, 401);
    assert.equal((await attempt()).status, 429);
  });
});
