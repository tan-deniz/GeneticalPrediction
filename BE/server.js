const { port } = require("./src/config");
const prisma = require("./src/db");
const { createApp } = require("./src/app");

const server = createApp().listen(port, (error) => {
  if (error) throw error;
  console.log(`Backend running on http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
    server.closeIdleConnections();
  });
}
