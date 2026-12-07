const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();

db.$connect()
  .then(() => {
    console.log("PRISMA CLIENT CONNECTED SUCCESSFULLY");
    return db.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
