// Kural tabanlı geçici hesaplayıcı. Yalnızca iyi bilinen Mendel kalıtımını kullanır;
// göz rengi gibi çok genli özellikler ve yatkınlıklar Faz 4'teki modele bırakıldı.

const MODEL_VERSION = "rules-0.1";

// Yaklaşık dünya geneli alel sıklıkları (Hardy-Weinberg). Köken bazlı sıklıklar Faz 4'te.
const ABO_ALLELES = { A: 0.21, B: 0.16, O: 0.63 };
const RH_ALLELES = { D: 0.75, d: 0.25 };

const ABO_PHENOTYPE = { AA: "A", AO: "A", BB: "B", BO: "B", AB: "AB", OO: "O" };
const RH_PHENOTYPE = { DD: "positive", Dd: "positive", dd: "negative" };

// Alel sıklıklarından genotip dağılımı; fenotip biliniyorsa ona uymayanlar elenip normalize edilir.
function genotypeDistribution(alleles, phenotypeOf, phenotype) {
  const keys = Object.keys(alleles);
  const genotypes = {};
  keys.forEach((a, i) => {
    keys.slice(i).forEach((b) => {
      const genotype = phenotypeOf[a + b] ? a + b : b + a;
      genotypes[genotype] = (a === b ? 1 : 2) * alleles[a] * alleles[b];
    });
  });
  return normalize(
    Object.fromEntries(
      Object.entries(genotypes).filter(([g]) => !phenotype || phenotypeOf[g] === phenotype),
    ),
  );
}

// İki ebeveyn genotip dağılımından çocuğun fenotip dağılımı.
function childPhenotypes(motherGenotypes, fatherGenotypes, phenotypeOf) {
  const result = {};
  for (const [m, pm] of Object.entries(motherGenotypes)) {
    for (const [f, pf] of Object.entries(fatherGenotypes)) {
      for (const a of m) {
        for (const b of f) {
          const phenotype = phenotypeOf[a + b] ?? phenotypeOf[b + a];
          result[phenotype] = (result[phenotype] ?? 0) + (pm * pf) / 4;
        }
      }
    }
  }
  return normalize(result);
}

function normalize(distribution) {
  const total = Object.values(distribution).reduce((sum, p) => sum + p, 0);
  return Object.fromEntries(Object.entries(distribution).map(([k, p]) => [k, p / total]));
}

function bloodTypeResult(input) {
  const { self, mother, father } = input;
  const abo = childPhenotypes(
    genotypeDistribution(ABO_ALLELES, ABO_PHENOTYPE, mother.abo),
    genotypeDistribution(ABO_ALLELES, ABO_PHENOTYPE, father.abo),
    ABO_PHENOTYPE,
  );
  const rh = childPhenotypes(
    genotypeDistribution(RH_ALLELES, RH_PHENOTYPE, mother.rh),
    genotypeDistribution(RH_ALLELES, RH_PHENOTYPE, father.rh),
    RH_PHENOTYPE,
  );

  const notes = [];
  for (const [key, label] of [
    ["abo", "ABO grubunuz"],
    ["rh", "Rh faktörünüz"],
  ]) {
    const distribution = key === "abo" ? abo : rh;
    if (self[key] && !(distribution[self[key]] > 1e-9)) {
      notes.push(`Beyan ettiğiniz ${label}, ebeveynlerin beyan edilen gruplarıyla uyuşmuyor; bilgileri kontrol edin.`);
    }
  }

  const distribution = [];
  for (const [a, pa] of Object.entries(abo)) {
    for (const [r, pr] of Object.entries(rh)) {
      if (pa * pr > 1e-9) distribution.push({ value: `${a}|${r}`, probability: pa * pr });
    }
  }
  distribution.sort((x, y) => y.probability - x.probability);

  const known = [mother.abo, father.abo, mother.rh, father.rh].filter(Boolean).length;
  return {
    category: "TRAIT",
    trait: "blood_type",
    payload: {
      distribution,
      basis: known === 4 ? "parents" : known === 0 ? "population" : "partial",
      notes,
    },
  };
}

function predict(input) {
  return { modelVersion: MODEL_VERSION, results: [bloodTypeResult(input)] };
}

module.exports = { predict, MODEL_VERSION };
