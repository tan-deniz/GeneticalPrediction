const test = require("node:test");
const assert = require("node:assert");

process.env.DATA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
process.env.JWT_SECRET = "x".repeat(32);
process.env.DATABASE_URL = "postgresql://unused";
const { encryptJson, decryptJson } = require("../src/crypto");

test("şifrele / çöz gidiş-dönüş", () => {
  const input = { gozRengi: "yeşil", koken: ["Karadeniz"] };
  const encrypted = encryptJson(input);
  assert.ok(!encrypted.includes("Karadeniz"));
  assert.deepStrictEqual(decryptJson(encrypted), input);
});

test("aynı girdi farklı çıktı üretir", () => {
  assert.notDeepStrictEqual(encryptJson({ a: 1 }), encryptJson({ a: 1 }));
});

test("değiştirilmiş veri reddedilir", () => {
  const encrypted = encryptJson({ a: 1 });
  encrypted[encrypted.length - 1] ^= 1;
  assert.throws(() => decryptJson(encrypted));
});
