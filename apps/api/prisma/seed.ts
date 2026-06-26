import "dotenv/config";

import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, UserRole } from "@prisma/client";
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });
const seedUsers = [
  {
    name: "Admin One",
    email: "admin1@grooming-crm.local",
    role: UserRole.ADMIN,
  },
  {
    name: "Admin Two",
    email: "admin2@grooming-crm.local",
    role: UserRole.ADMIN,
  },
  {
    name: "Groomer One",
    email: "groomer1@grooming-crm.local",
    role: UserRole.GROOMER,
  },
  {
    name: "Groomer Two",
    email: "groomer2@grooming-crm.local",
    role: UserRole.GROOMER,
  },
];

function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required.`);
  }

  return value;
}

function getSaltRounds() {
  const value = process.env.BCRYPT_SALT_ROUNDS ?? "10";
  const saltRounds = Number(value);

  if (!Number.isInteger(saltRounds) || saltRounds < 1) {
    throw new Error("BCRYPT_SALT_ROUNDS must be a positive integer.");
  }

  return saltRounds;
}

async function main() {
  const password = getRequiredEnv("SEED_USER_PASSWORD");
  const passwordHash = await bcrypt.hash(password, getSaltRounds());

  for (const user of seedUsers) {
    await prisma.user.upsert({
      where: {
        email: user.email,
      },
      update: {
        name: user.name,
        passwordHash,
        role: user.role,
        isActive: true,
      },
      create: {
        name: user.name,
        email: user.email,
        passwordHash,
        role: user.role,
        isActive: true,
      },
    });
  }

  console.log(`Seeded ${seedUsers.length} users.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
