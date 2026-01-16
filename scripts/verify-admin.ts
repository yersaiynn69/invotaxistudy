import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@admin.kz";
  
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    console.log("❌ Администратор не найден. Создаю...");
    const password = "admin123";
    const passwordHash = await bcrypt.hash(password, 10);
    
    const admin = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName: "Администратор",
        role: "ADMIN",
      },
    });
    
    console.log("✅ Администратор создан:");
    console.log(`   Email: ${admin.email}`);
    console.log(`   Пароль: ${password}`);
    console.log(`   Роль: ${admin.role}`);
  } else {
    console.log("✅ Администратор найден:");
    console.log(`   Email: ${user.email}`);
    console.log(`   Роль: ${user.role}`);
    console.log(`   ID: ${user.id}`);
    
    // Проверяем пароль
    const testPassword = "admin123";
    const isValid = await bcrypt.compare(testPassword, user.passwordHash);
    console.log(`   Пароль проверен: ${isValid ? "✅ Корректный" : "❌ Неверный"}`);
    
    if (!isValid) {
      console.log("\n🔄 Обновляю пароль...");
      const newPasswordHash = await bcrypt.hash(testPassword, 10);
      await prisma.user.update({
        where: { email },
        data: { passwordHash: newPasswordHash },
      });
      console.log("✅ Пароль обновлен на: admin123");
    }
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
