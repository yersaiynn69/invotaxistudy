import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import fs from "fs";
import path from "path";

interface CertificateData {
  certNumber: string;
  fullName: string;
  issuedAt: Date;
  programTitle: string;
  hours: number;
  scorePercent: number;
}

export async function generateCertificatePDF(
  data: CertificateData
): Promise<string> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4 размер

  const { width, height } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Заголовок
  page.drawText("СЕРТИФИКАТ", {
    x: width / 2 - 60,
    y: height - 100,
    size: 24,
    font: boldFont,
    color: rgb(0, 0, 0.8),
  });

  // Текст сертификата
  const textY = height - 180;
  page.drawText("Настоящим удостоверяется, что", {
    x: width / 2 - 120,
    y: textY,
    size: 12,
    font: font,
  });

  page.drawText(data.fullName, {
    x: width / 2 - 100,
    y: textY - 40,
    size: 16,
    font: boldFont,
  });

  page.drawText(`успешно прошел(а) программу обучения:`, {
    x: width / 2 - 130,
    y: textY - 80,
    size: 12,
    font: font,
  });

  page.drawText(data.programTitle, {
    x: width / 2 - 150,
    y: textY - 120,
    size: 14,
    font: boldFont,
  });

  page.drawText(`Продолжительность: ${data.hours} часов`, {
    x: width / 2 - 100,
    y: textY - 160,
    size: 12,
    font: font,
  });

  page.drawText(`Результат тестирования: ${data.scorePercent.toFixed(1)}%`, {
    x: width / 2 - 120,
    y: textY - 200,
    size: 12,
    font: font,
  });

  page.drawText(
    `Дата выдачи: ${data.issuedAt.toLocaleDateString("ru-RU")}`,
    {
      x: width / 2 - 100,
      y: textY - 240,
      size: 12,
      font: font,
    }
  );

  page.drawText(`Номер сертификата: ${data.certNumber}`, {
    x: width / 2 - 120,
    y: textY - 280,
    size: 12,
    font: font,
  });

  // Генерируем QR-код
  const baseUrl = process.env.APP_BASE_URL || "http://localhost:3000";
  const verifyUrl = `${baseUrl}/verify/${data.certNumber}`;
  
  let qrImage;
  try {
    const qrCodeBuffer = await QRCode.toBuffer(verifyUrl, {
      width: 200,
      margin: 1,
      type: "png",
    });
    qrImage = await pdfDoc.embedPng(qrCodeBuffer);
  } catch (error) {
    console.error("Error generating QR code:", error);
    // Если не удалось создать QR, просто пропускаем
  }

  // Добавляем QR-код в правый нижний угол
  if (qrImage) {
    const qrSize = 100;
    page.drawImage(qrImage, {
      x: width - qrSize - 50,
      y: 50,
      width: qrSize,
      height: qrSize,
    });
  }

  // Сохраняем PDF
  const pdfBytes = await pdfDoc.save();
  const uploadsDir = path.join(process.cwd(), "public", "certificates");
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const fileName = `${data.certNumber}.pdf`;
  const filePath = path.join(uploadsDir, fileName);
  fs.writeFileSync(filePath, pdfBytes);

  return `/certificates/${fileName}`;
}
