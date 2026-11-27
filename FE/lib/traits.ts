// Anahtarlar BE/src/prediction/schema.js ile aynı olmalı.

export const EYE_COLORS = {
  brown: "Kahverengi",
  hazel: "Ela",
  green: "Yeşil",
  blue: "Mavi",
  gray: "Gri",
} as const;

export const HAIR_COLORS = {
  black: "Siyah",
  brown: "Kahverengi",
  blonde: "Sarı",
  red: "Kızıl",
} as const;

export const ABO_GROUPS = { A: "A", B: "B", AB: "AB", O: "0" } as const;

export const RH_FACTORS = { positive: "Rh+", negative: "Rh−" } as const;

export const ANCESTRIES = {
  mediterranean: "Akdeniz",
  black_sea: "Karadeniz",
  caucasus: "Kafkasya",
  middle_east: "Orta Doğu",
  balkans: "Balkanlar",
  central_asia: "Orta Asya",
  northern_europe: "Kuzey Avrupa",
  western_europe: "Batı Avrupa",
  eastern_europe: "Doğu Avrupa",
  north_africa: "Kuzey Afrika",
  west_africa: "Batı Afrika",
  east_africa: "Doğu Afrika",
  south_asia: "Güney Asya",
  east_asia: "Doğu Asya",
  americas: "Amerika kıtası",
  other: "Diğer",
} as const;

export const CONDITIONS = {
  type2_diabetes: "Tip 2 diyabet",
  heart_disease: "Kalp hastalığı",
  hypertension: "Yüksek tansiyon",
  breast_cancer: "Meme kanseri",
  colorectal_cancer: "Kolorektal kanser",
  alzheimers: "Alzheimer",
  asthma: "Astım",
  celiac: "Çölyak",
} as const;

export const RELATIVES = {
  mother: "Anne",
  father: "Baba",
  sibling: "Kardeş",
  grandparent: "Büyükanne/büyükbaba",
} as const;

export type Person = {
  eyeColor?: keyof typeof EYE_COLORS;
  hairColor?: keyof typeof HAIR_COLORS;
  abo?: keyof typeof ABO_GROUPS;
  rh?: keyof typeof RH_FACTORS;
};

export type Ancestry = keyof typeof ANCESTRIES;
export type Condition = keyof typeof CONDITIONS;
export type Relative = keyof typeof RELATIVES;

export type FamilyHistoryItem = { condition: Condition; relatives: Relative[] };

export type Profile = { self: Person; ancestry: Ancestry[] };

export type PredictionInput = {
  self: Person;
  mother: Person;
  father: Person;
  ancestry: Ancestry[];
  familyHistory: FamilyHistoryItem[];
};

export type BloodTypeResult = {
  category: "TRAIT";
  trait: "blood_type";
  distribution: { value: string; probability: number }[];
  basis: "parents" | "partial" | "population";
  notes: string[];
};

export type PredictionResult = BloodTypeResult;

export type PredictionSummary = {
  id: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  modelVersion: string;
  createdAt: string;
};

export type Prediction = PredictionSummary & {
  input: PredictionInput;
  results: PredictionResult[];
};

export function bloodTypeLabel(value: string) {
  const [abo, rh] = value.split("|") as [keyof typeof ABO_GROUPS, keyof typeof RH_FACTORS];
  return `${ABO_GROUPS[abo]} ${RH_FACTORS[rh]}`;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  });
}
