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

    const userId = (session.user as any).id;

    // Проверка прогресса видео
    const videoProgress = await prisma.videoProgress.findUnique({
      where: { userId },
    });

    if (!videoProgress || videoProgress.percent < 95) {
      return NextResponse.json({
        canStart: false,
        message: "Необходимо просмотреть не менее 95% видео",
      });
    }

    // Проверка попыток за последние 24 часа
    const oneDayAgo = new Date();
    oneDayAgo.setHours(oneDayAgo.getHours() - 24);

    const recentAttempts = await prisma.attempt.findMany({
      where: {
        userId,
        createdAt: {
          gte: oneDayAgo,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const failedAttempts = recentAttempts.filter((a) => !a.passed);
    const successfulAttempts = recentAttempts.filter((a) => a.passed);

    // Если есть успешная попытка, можно пройти снова (для повторного получения сертификата)
    if (successfulAttempts.length > 0) {
      return NextResponse.json({ canStart: true });
    }

    // Если 2 неудачные попытки за 24 часа - блокировка
    if (failedAttempts.length >= 2) {
      const lastAttempt = failedAttempts[0];
      const hoursSinceLastAttempt =
        (Date.now() - lastAttempt.createdAt.getTime()) / (1000 * 60 * 60);

      if (hoursSinceLastAttempt < 24) {
        const hoursLeft = Math.ceil(24 - hoursSinceLastAttempt);
        return NextResponse.json({
          canStart: false,
          message: `Вы исчерпали попытки. Повторная попытка будет доступна через ${hoursLeft} часов`,
        });
      }
    }

    return NextResponse.json({ canStart: true });
  } catch (error) {
    console.error("Error checking test availability:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
