const { z } = require("zod");
const { TESTS } = require("./definitions");

function unique(values) {
  return new Set(values).size === values.length;
}

const onStep = (step) => (value) => Math.abs(value / step - Math.round(value / step)) < 1e-9;

function numberSchema({ min, max, step = 1, maxIsCurrentYear }) {
  let schema = z.number("Sayı girin.").min(min, `En az ${min} olmalı.`);
  if (max !== undefined) schema = schema.max(max, `En fazla ${max} olabilir.`);
  return schema
    .refine(onStep(step), "Geçersiz değer.")
    .refine((value) => !maxIsCurrentYear || value <= new Date().getFullYear(), "Gelecekte bir yıl olamaz.");
}

function fieldSchema(field) {
  switch (field.type) {
    case "text":
      return z.string().trim().min(1, "Boş bırakılamaz.").max(80, "Çok uzun.");
    case "number":
      return numberSchema(field);
    case "single":
      return z.enum(field.options.map((o) => o.value));
    default:
      throw new Error(`Bilinmeyen alan tipi: ${field.type}`);
  }
}

function questionSchema(question) {
  switch (question.type) {
    case "single":
      return z.enum(question.options.map((o) => o.value));
    case "multi": {
      const values = question.options.map((o) => o.value);
      const exclusive = question.options.filter((o) => o.exclusive).map((o) => o.value);
      return z
        .array(z.enum(values))
        .min(1)
        .max(values.length)
        .refine(unique, "Tekrarlanan seçenek.")
        .refine((list) => list.length === 1 || !list.some((v) => exclusive.includes(v)), "Çelişkili seçim.");
    }
    case "number":
      return numberSchema(question);
    case "scale":
      return z.number().int().min(1).max(5);
    case "list": {
      const shape = Object.fromEntries(question.itemFields.map((f) => [f.id, fieldSchema(f)]));
      // Boş dizi "yok" demektir (yanıtlandı); soru atlanırsa anahtar hiç gönderilmez.
      return z.array(z.object(shape).strict()).max(question.maxItems);
    }
    default:
      throw new Error(`Bilinmeyen soru tipi: ${question.type}`);
  }
}

function answersSchema(test) {
  const shape = Object.fromEntries(test.questions.map((q) => [q.id, questionSchema(q).optional()]));
  return z
    .object(shape)
    .strict()
    .refine((answers) => Object.keys(answers).length > 0, "En az bir soruyu yanıtlayın.");
}

const SCHEMAS = Object.fromEntries(Object.entries(TESTS).map(([key, test]) => [key, answersSchema(test)]));

// Yanıtlanan soru sayısı (profil doluluğu hesabı için).
function answeredCount(testKey, answers) {
  return TESTS[testKey].questions.filter((q) => answers?.[q.id] !== undefined).length;
}

module.exports = { SCHEMAS, answeredCount };
