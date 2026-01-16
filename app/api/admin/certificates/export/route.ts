import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const certificates = await prisma.certificate.findMany({
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        issuedAt: "desc",
      },
    });

    // Формируем CSV
    const headers = [
      "Номер сертификата",
      "ФИО",
      "Email",
      "Программа",
      "Часы",
      "Результат (%)",
      "Статус",
      "Дата выдачи",
    ];

    const rows = certificates.map((cert) => [
      cert.certNumber,
      cert.user.fullName,
      cert.user.email,
      cert.programTitle,
      cert.hours.toString(),
      cert.scorePercent.toFixed(1),
      cert.status === "VALID" ? "Действителен" : "Аннулирован",
      cert.issuedAt.toISOString().split("T")[0],
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    // Добавляем BOM для правильного отображения кириллицы в Excel
    const BOM = "\uFEFF";
    const csvWithBOM = BOM + csvContent;

    return new NextResponse(csvWithBOM, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="certificates_${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting certificates:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
