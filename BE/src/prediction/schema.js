const { z } = require("zod");

// Anahtarlar FE/lib/traits.ts ile aynı olmalı (etiketler orada).
const EYE_COLORS = ["brown", "hazel", "green", "blue", "gray"];
const HAIR_COLORS = ["black", "brown", "blonde", "red"];
const ABO_GROUPS = ["A", "B", "AB", "O"];
const RH_FACTORS = ["positive", "negative"];
const ANCESTRIES = [
  "mediterranean",
  "black_sea",
  "caucasus",
  "middle_east",
  "balkans",
  "central_asia",
  "northern_europe",
  "western_europe",
  "eastern_europe",
  "north_africa",
  "west_africa",
  "east_africa",
  "south_asia",
  "east_asia",
  "americas",
  "other",
];
const CONDITIONS = [
  "type2_diabetes",
  "heart_disease",
  "hypertension",
  "breast_cancer",
  "colorectal_cancer",
  "alzheimers",
  "asthma",
  "celiac",
];
const RELATIVES = ["mother", "father", "sibling", "grandparent"];

// Tüm alanlar isteğe bağlı: kullanıcı bilmediğini boş bırakır.
const person = z
  .object({
    eyeColor: z.enum(EYE_COLORS).optional(),
    hairColor: z.enum(HAIR_COLORS).optional(),
    abo: z.enum(ABO_GROUPS).optional(),
    rh: z.enum(RH_FACTORS).optional(),
  })
  .strict();

const ancestry = z.array(z.enum(ANCESTRIES)).max(ANCESTRIES.length).refine(unique, "Tekrarlanan köken.");

const profileSchema = z.object({ self: person, ancestry }).strict();

const predictionInputSchema = z
  .object({
    self: person,
    mother: person,
    father: person,
    ancestry,
    familyHistory: z
      .array(
        z
          .object({
            condition: z.enum(CONDITIONS),
            relatives: z.array(z.enum(RELATIVES)).min(1).max(RELATIVES.length).refine(unique),
          })
          .strict(),
      )
      .max(CONDITIONS.length)
      .refine((items) => unique(items.map((item) => item.condition)), "Tekrarlanan hastalık."),
  })
  .strict();

function unique(values) {
  return new Set(values).size === values.length;
}

module.exports = { profileSchema, predictionInputSchema };
