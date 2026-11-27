// Tahmin arayüzü: predict(input) → { modelVersion, results: [{ category, trait, payload }] }.
// Faz 4'te bu dosya ML servisine istek atacak şekilde değişir; çağıranlar etkilenmez.
const rules = require("./rules");

async function predict(input) {
  return rules.predict(input);
}

module.exports = { predict };
