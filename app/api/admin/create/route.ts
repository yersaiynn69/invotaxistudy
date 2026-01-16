import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const { email, password, fullName } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email и пароль обязательны" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const admin = await prisma.user.upsert({
      where: { email },
      update: {
        passwordHash,
        role: "ADMIN",
        fullName: fullName || "Администратор",
      },
      create: {
        email,
        passwordHash,
        fullName: fullName || "Администратор",
        role: "ADMIN",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Администратор создан",
      email: admin.email,
      role: admin.role,
    });
  } catch (error: any) {
    console.error("Error creating admin:", error);
    
    if (error.code === "P1001") {
      return NextResponse.json(
        { error: "База данных не подключена. Проверьте DATABASE_URL в .env" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Ошибка создания администратора" },
      { status: 500 }
    );
  }
}
