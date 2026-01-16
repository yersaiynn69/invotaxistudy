import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { answers, startedAt } = await request.json();
    const userId = (session.user as any).id;

    // Получаем вопросы с правильными ответами
    const questionIds = Object.keys(answers);
    const questions = await prisma.question.findMany({
      where: {
        id: {
          in: questionIds,
        },
      },
    });

    // Подсчитываем правильные ответы
    let correctCount = 0;
    const questionMap = new Map(questions.map((q) => [q.id, q]));

    for (const [questionId, userAnswer] of Object.entries(answers)) {
      const question = questionMap.get(questionId);
      if (question && question.correctOption === userAnswer) {
        correctCount++;
      }
    }

    const totalQuestions = questions.length;
    const scorePercent = (correctCount / totalQuestions) * 100;
    const passed = scorePercent >= 80;

    const finishedAt = new Date();

    // Сохраняем попытку
    const attempt = await prisma.attempt.create({
      data: {
        userId,
        scorePercent,
        passed,
        startedAt: new Date(startedAt),
        finishedAt,
      },
    });

    // Если тест пройден, создаем сертификат
    if (passed) {
      const { generateCertNumber } = await import("@/lib/utils");
      const certNumber = await generateCertNumber(prisma);

      // Генерируем PDF (будет создан в отдельном API)
      const certificate = await prisma.certificate.create({
        data: {
          userId,
          certNumber,
          programTitle: "Обучение водителей для перевозки лиц с инвалидностью",
          hours: 4,
          scorePercent,
          status: "VALID",
          pdfPath: "", // Будет заполнено после генерации PDF
        },
      });

      // Логируем событие
      await prisma.auditLog.create({
        data: {
          actorUserId: userId,
          action: "certificate_issued",
          meta: JSON.stringify({
            certificateId: certificate.id,
            certNumber,
            scorePercent,
          }),
        },
      });

      // Генерируем PDF в фоне
      fetch(`${process.env.APP_BASE_URL || "http://localhost:3000"}/api/certificates/generate-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificateId: certificate.id }),
      }).catch(console.error);
    }

    return NextResponse.json({
      attemptId: attempt.id,
      scorePercent,
      passed,
      correctCount,
      totalQuestions,
    });
  } catch (error) {
    console.error("Error submitting test:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
