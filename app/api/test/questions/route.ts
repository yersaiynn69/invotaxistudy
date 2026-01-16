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

    // Получаем все вопросы
    const allQuestions = await prisma.question.findMany();

    if (allQuestions.length === 0) {
      return NextResponse.json(
        { error: "Нет вопросов в базе данных" },
        { status: 404 }
      );
    }

    // Выбираем случайные 20 вопросов (или все, если меньше 20)
    const questionsToUse =
      allQuestions.length > 20
        ? allQuestions.sort(() => Math.random() - 0.5).slice(0, 20)
        : allQuestions;

    // Перемешиваем варианты ответов для каждого вопроса
    const questionsWithShuffledOptions = questionsToUse.map((q) => {
      const options = [
        { key: "A", value: q.optionA },
        { key: "B", value: q.optionB },
        { key: "C", value: q.optionC },
        { key: "D", value: q.optionD },
      ];

      // Перемешиваем варианты
      const shuffled = options.sort(() => Math.random() - 0.5);

      // Находим правильный ответ в перемешанном порядке
      const correctIndex = shuffled.findIndex(
        (opt) => opt.key === q.correctOption
      );
      const newCorrectOption = ["A", "B", "C", "D"][correctIndex];

      // Создаем маппинг: новый вариант -> оригинальный вариант
      const optionMapping: Record<string, string> = {};
      ["A", "B", "C", "D"].forEach((newOpt, idx) => {
        optionMapping[newOpt] = shuffled[idx].key;
      });

      return {
        id: q.id,
        text: q.text,
        optionA: shuffled[0].value,
        optionB: shuffled[1].value,
        optionC: shuffled[2].value,
        optionD: shuffled[3].value,
        correctOption: newCorrectOption,
        originalCorrectOption: q.correctOption,
        optionMapping, // Маппинг для конвертации ответа обратно
      };
    });

    return NextResponse.json({ questions: questionsWithShuffledOptions });
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
