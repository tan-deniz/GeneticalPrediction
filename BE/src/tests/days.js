// Günlük test "gün" kavramı Türkiye saatine göre işler (sunucu saat diliminden bağımsız).
const FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Istanbul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// "2026-11-29"
function dayKey(date = new Date()) {
  return FORMAT.format(date);
}

function addDays(key, delta) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + delta)).toISOString().slice(0, 10);
}

module.exports = { dayKey, addDays };
