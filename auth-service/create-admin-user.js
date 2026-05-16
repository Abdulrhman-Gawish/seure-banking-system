import { PrismaClient } from "@prisma/client";
import { hashPassword } from "./src/utils/hash.js";
import { env } from "./src/config/env.js";

const prisma = new PrismaClient();

const [email, password, ...nameParts] = process.argv.slice(2);
const fullName = nameParts.join(" ") || "Admin User";

if (!email || !password) {
  console.error("Usage: node create-admin-user.js <email> <password> [fullName]");
  process.exit(1);
}

async function main() {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.error(`User with email ${email} already exists.`);
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email,
      fullName,
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("Admin user created successfully:");
  console.log(`  id: ${user.id}`);
  console.log(`  email: ${user.email}`);
  console.log(`  role: ${user.role}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
