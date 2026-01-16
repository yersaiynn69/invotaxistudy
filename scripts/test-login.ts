import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@admin.kz";
  const password = "admin123";
  
  console.log("Проверка входа...");
  console.log(`Email: ${email}`);
  console.log(`Пароль: ${password}`);
  console.log("");
  
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    console.log("❌ Пользователь не найден!");
    return;
  }

  console.log("✅ Пользователь найден:");
  console.log(`   ID: ${user.id}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Роль: ${user.role}`);
  console.log(`   ФИО: ${user.fullName}`);
  console.log("");

  const isValid = await bcrypt.compare(password, user.passwordHash);
  
  if (isValid) {
    console.log("✅ Пароль верный! Вход должен работать.");
    console.log("");
    console.log("Если вход не работает, перезапустите сервер Next.js:");
    console.log("   1. Остановите сервер (Ctrl+C)");
    console.log("   2. Запустите снова: npm run dev");
  } else {
    console.log("❌ Пароль неверный!");
    console.log("Обновляю пароль...");
    const newHash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { email },
      data: { passwordHash: newHash },
    });
    console.log("✅ Пароль обновлен. Попробуйте войти снова.");
  }
}

main()
  .catch((e) => {
    console.error("Ошибка:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
