import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateCertificatePDF } from "@/lib/pdf-generator";

export async function POST(request: Request) {
  try {
    const { certificateId } = await request.json();

    if (!certificateId) {
      return NextResponse.json(
        { error: "certificateId is required" },
        { status: 400 }
      );
    }

    const certificate = await prisma.certificate.findUnique({
      where: { id: certificateId },
      include: { user: true },
    });

    if (!certificate) {
      return NextResponse.json(
        { error: "Certificate not found" },
        { status: 404 }
      );
    }

    // Если PDF уже сгенерирован, возвращаем существующий путь
    if (certificate.pdfPath) {
      return NextResponse.json({ pdfPath: certificate.pdfPath });
    }

    // Генерируем PDF
    const pdfPath = await generateCertificatePDF({
      certNumber: certificate.certNumber,
      fullName: certificate.user.fullName,
      issuedAt: certificate.issuedAt,
      programTitle: certificate.programTitle,
      hours: certificate.hours,
      scorePercent: certificate.scorePercent,
    });

    // Обновляем путь к PDF в базе данных
    await prisma.certificate.update({
      where: { id: certificateId },
      data: { pdfPath },
    });

    return NextResponse.json({ pdfPath });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
