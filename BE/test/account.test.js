const test = require("node:test");
const assert = require("node:assert");

process.env.DATA_ENCRYPTION_KEY ??= Buffer.alloc(32, 7).toString("base64");
process.env.JWT_SECRET ??= "x".repeat(32);
process.env.DATABASE_URL ??= "postgresql://unused";
const { accountDetailsSchema, normalizePhone, ageOn } = require("../src/account");

test("telefon numarası normalize edilir", () => {
  for (const raw of ["0532 123 45 67", "05321234567", "5321234567", "+90 (532) 123-45-67"]) {
    assert.equal(normalizePhone(raw), "+905321234567", raw);
  }
  assert.equal(normalizePhone("+49 151 23456789"), "+4915123456789");
  for (const raw of ["123", "0212 123 45 67", "+90 532 123", "abc", "+0123456789"]) {
    assert.equal(normalizePhone(raw), null, raw);
  }
});

test("yaş doğum gününe göre hesaplanır", () => {
  const today = new Date("2026-11-28T00:00:00Z");
  assert.equal(ageOn("2008-11-28", today), 18);
  assert.equal(ageOn("2008-11-29", today), 17);
  assert.equal(ageOn("2008-12-01", today), 17);
});

test("kişisel bilgi şeması", () => {
  const valid = {
    fullName: "  Ayşe Yılmaz ",
    birthDate: "1990-02-28",
    sex: "female",
    country: "Türkiye",
    city: "İzmir",
    phone: "0532 123 45 67",
  };
  const parsed = accountDetailsSchema.parse(valid);
  assert.equal(parsed.fullName, "Ayşe Yılmaz");
  assert.equal(parsed.phone, "+905321234567");

  for (const bad of [
    { birthDate: "2020-01-01" },
    { birthDate: "1990-02-30" },
    { birthDate: "1890-01-01" },
    { sex: "x" },
    { phone: "" },
    { fullName: "A" },
    { tcKimlik: "12345678901" },
  ]) {
    assert.equal(accountDetailsSchema.safeParse({ ...valid, ...bad }).success, false, JSON.stringify(bad));
  }
  const { phone, ...withoutPhone } = valid;
  assert.ok(phone);
  assert.equal(accountDetailsSchema.safeParse(withoutPhone).success, false);
});
