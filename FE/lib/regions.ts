// world-atlas (110m) ülke adı → bölge kimliği. BE/src/tests/origin.js'teki REGIONS ile aynı kimlikler.
// Listede olmayan ülkeler (Amerika, Okyanusya...) bu özelliklerle değerlendirilemez ve nötr gri çizilir.
const lists: Record<string, string[]> = {
  eur: ["Norway", "Sweden", "Finland", "Denmark", "Iceland", "United Kingdom", "Ireland", "Germany", "France", "Belgium", "Netherlands", "Luxembourg", "Switzerland", "Austria", "Poland", "Czechia", "Slovakia", "Hungary", "Lithuania", "Latvia", "Estonia", "Belarus", "Ukraine", "Russia", "Moldova", "Romania", "Slovenia"],
  med: ["Italy", "Spain", "Portugal", "Greece", "Albania", "Macedonia", "Montenegro", "Kosovo", "Bosnia and Herz.", "Croatia", "Serbia", "Bulgaria", "Cyprus", "N. Cyprus", "Turkey", "Georgia", "Armenia", "Azerbaijan", "Syria", "Lebanon", "Israel", "Palestine", "Jordan", "Iraq", "Iran", "Saudi Arabia", "Yemen", "Oman", "United Arab Emirates", "Qatar", "Kuwait", "Egypt", "Libya", "Tunisia", "Algeria", "Morocco", "W. Sahara"],
  ssa: ["Tanzania", "Dem. Rep. Congo", "Somalia", "Kenya", "Sudan", "S. Sudan", "Chad", "South Africa", "Lesotho", "Zimbabwe", "Botswana", "Namibia", "Senegal", "Mali", "Mauritania", "Benin", "Niger", "Nigeria", "Cameroon", "Togo", "Ghana", "Côte d'Ivoire", "Guinea", "Guinea-Bissau", "Liberia", "Sierra Leone", "Burkina Faso", "Central African Rep.", "Congo", "Gabon", "Eq. Guinea", "Zambia", "Malawi", "Mozambique", "eSwatini", "Angola", "Burundi", "Madagascar", "Gambia", "Eritrea", "Ethiopia", "Djibouti", "Somaliland", "Uganda", "Rwanda"],
  sasia: ["India", "Pakistan", "Bangladesh", "Sri Lanka", "Nepal", "Bhutan", "Afghanistan", "Tajikistan", "Turkmenistan", "Uzbekistan", "Kyrgyzstan", "Kazakhstan"],
  easia: ["China", "Mongolia", "Taiwan", "Japan", "North Korea", "South Korea", "Myanmar", "Thailand", "Laos", "Cambodia", "Vietnam", "Malaysia", "Brunei", "Indonesia", "Philippines", "Timor-Leste"],
};

export const REGION_OF: Record<string, string> = Object.fromEntries(
  Object.entries(lists).flatMap(([region, countries]) => countries.map((country) => [country, region])),
);
