import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const attemptId = searchParams.get("attemptId");

    if (!attemptId) {
      return NextResponse.json(
        { error: "attemptId is required" },
        { status: 400 }
      );
    }

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        user: true,
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: "Attempt not found" },
        { status: 404 }
      );
    }

    // Проверяем, что попытка принадлежит текущему пользователю
    if (attempt.userId !== (session.user as any).id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Ищем сертификат, если тест пройден
    let certificate = null;
    if (attempt.passed) {
      certificate = await prisma.certificate.findFirst({
        where: {
          userId: attempt.userId,
          issuedAt: {
            gte: attempt.finishedAt,
            lte: new Date(attempt.finishedAt.getTime() + 60000), // В пределах минуты
          },
        },
        orderBy: {
          issuedAt: "desc",
        },
      });
    }

    // Подсчитываем правильные ответы (приблизительно)
    const totalQuestions = 20; // Стандартное количество
    const correctCount = Math.round(
      (attempt.scorePercent / 100) * totalQuestions
    );

    return NextResponse.json({
      scorePercent: attempt.scorePercent,
      passed: attempt.passed,
      correctCount,
      totalQuestions,
      finishedAt: attempt.finishedAt,
      certificate,
    });
  } catch (error) {
    console.error("Error fetching result:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
