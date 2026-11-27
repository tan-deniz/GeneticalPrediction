const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { databaseUrl } = require("./config");

const adapter = new PrismaPg({
  connectionString: databaseUrl,
  connectionTimeoutMillis: 5000,
});

module.exports = new PrismaClient({ adapter });
