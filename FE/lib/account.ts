// BE/src/account.js ile uyumlu olmalı.

export const SEXES = { female: "Kadın", male: "Erkek", other: "Diğer" } as const;

export type AccountDetails = {
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  sex: keyof typeof SEXES;
  country: string;
  city: string;
  phone: string; // +905321234567
};

export const TR_CITIES = [
  "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Aksaray", "Amasya", "Ankara", "Antalya", "Ardahan",
  "Artvin", "Aydın", "Balıkesir", "Bartın", "Batman", "Bayburt", "Bilecik", "Bingöl", "Bitlis", "Bolu",
  "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Düzce", "Edirne",
  "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkari", "Hatay",
  "Iğdır", "Isparta", "İstanbul", "İzmir", "Kahramanmaraş", "Karabük", "Karaman", "Kars", "Kastamonu",
  "Kayseri", "Kilis", "Kırıkkale", "Kırklareli", "Kırşehir", "Kocaeli", "Konya", "Kütahya", "Malatya",
  "Manisa", "Mardin", "Mersin", "Muğla", "Muş", "Nevşehir", "Niğde", "Ordu", "Osmaniye", "Rize",
  "Sakarya", "Samsun", "Şanlıurfa", "Siirt", "Sinop", "Şırnak", "Sivas", "Tekirdağ", "Tokat", "Trabzon",
  "Tunceli", "Uşak", "Van", "Yalova", "Yozgat", "Zonguldak",
];

export function formatPhone(phone: string) {
  const tr = phone.match(/^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/);
  return tr ? `0${tr[1]} ${tr[2]} ${tr[3]} ${tr[4]}` : phone;
}

export function formatBirthDate(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}
