const test = require("node:test");
const assert = require("node:assert");
const { predict } = require("../src/prediction/rules");

function bloodType(mother, father, self = {}) {
  const output = predict({ self, mother, father, ancestry: [], familyHistory: [] });
  const { payload } = output.results.find((r) => r.trait === "blood_type");
  const byValue = Object.fromEntries(payload.distribution.map((d) => [d.value, d.probability]));
  return { ...payload, byValue };
}

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);

test("O− × O− yalnızca O− verir", () => {
  const { byValue, basis } = bloodType({ abo: "O", rh: "negative" }, { abo: "O", rh: "negative" });
  assert.deepStrictEqual(Object.keys(byValue), ["O|negative"]);
  assert.equal(basis, "parents");
});

test("AB × O: yarı A, yarı B; AB ve O imkânsız", () => {
  const { byValue } = bloodType({ abo: "AB", rh: "negative" }, { abo: "O", rh: "negative" });
  close(byValue["A|negative"], 0.5);
  close(byValue["B|negative"], 0.5);
});

test("olasılıklar her durumda 1'e toplanır", () => {
  for (const [m, f] of [
    [{}, {}],
    [{ abo: "A" }, { abo: "B" }],
    [{ abo: "A", rh: "positive" }, { rh: "negative" }],
  ]) {
    const { distribution } = bloodType(m, f);
    close(distribution.reduce((sum, d) => sum + d.probability, 0), 1);
  }
});

test("ebeveynle uyuşmayan beyan uyarı üretir", () => {
  const parents = [{ abo: "AB" }, { abo: "O" }];
  assert.equal(bloodType(...parents, { abo: "O" }).notes.length, 1);
  assert.equal(bloodType(...parents, { abo: "A" }).notes.length, 0);
});
