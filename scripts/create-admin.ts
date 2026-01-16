import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@admin.kz";
  const password = "admin123";
  const fullName = "Администратор";

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: "ADMIN",
      fullName,
    },
    create: {
      email,
      passwordHash,
      fullName,
      role: "ADMIN",
    },
  });

  console.log("✅ Администратор создан:");
  console.log(`   Email: ${admin.email}`);
  console.log(`   Пароль: ${password}`);
  console.log(`   Роль: ${admin.role}`);
}

main()
  .catch((e) => {
    console.error("Ошибка:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
