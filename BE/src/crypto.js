const { createCipheriv, createDecipheriv, randomBytes } = require("node:crypto");
const { encryptionKey } = require("./config");

// AES-256-GCM. Biçim: sürüm (1) | iv (12) | tag (16) | şifreli metin
const VERSION = 1;
const HEADER_LENGTH = 1 + 12 + 16;

function encryptJson(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey, iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([Buffer.from([VERSION]), iv, cipher.getAuthTag(), body]);
}

function decryptJson(bytes) {
  const data = Buffer.from(bytes);
  if (data.length < HEADER_LENGTH || data[0] !== VERSION) {
    throw new Error("Bilinmeyen şifreli veri biçimi");
  }
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey, data.subarray(1, 13), {
    authTagLength: 16,
  });
  decipher.setAuthTag(data.subarray(13, HEADER_LENGTH));
  const body = Buffer.concat([decipher.update(data.subarray(HEADER_LENGTH)), decipher.final()]);
  return JSON.parse(body.toString("utf8"));
}

module.exports = { encryptJson, decryptJson };
