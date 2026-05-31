import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.config.upsert({
    where: { id: "singleton" },
    create: { id: "singleton" },
    update: {},
  });
  console.log("Seeded singleton Config (edit it in Settings or via PUT /api/config).");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
