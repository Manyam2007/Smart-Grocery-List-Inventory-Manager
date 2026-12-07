const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const household = await prisma.household.create({
    data: {
      name: "My Smart Grocery Home",
    },
  });

  console.log("HOUSEHOLD CREATED:");
  console.log(household);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
