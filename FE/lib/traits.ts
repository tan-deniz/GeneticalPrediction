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

export type Person = {
  eyeColor?: keyof typeof EYE_COLORS;
  hairColor?: keyof typeof HAIR_COLORS;
  abo?: keyof typeof ABO_GROUPS;
  rh?: keyof typeof RH_FACTORS;
};

export type Ancestry = keyof typeof ANCESTRIES;
export type Profile = { self: Person; ancestry: Ancestry[] };
