"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";

interface Question {
  id: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
  originalCorrectOption?: string;
  optionMapping?: Record<string, string>;
}

export default function TestPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [canStart, setCanStart] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      checkCanStart();
    }
  }, [status, router]);

  const checkCanStart = async () => {
    try {
      const res = await fetch("/api/test/check");
      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        setLoading(false);
        return;
      }

      setCanStart(data.canStart);
      if (data.canStart) {
        loadQuestions();
      } else {
        setError(data.message || "Вы не можете начать тест сейчас");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error checking test availability:", error);
      setError("Ошибка проверки доступности теста");
      setLoading(false);
    }
  };

  const loadQuestions = async () => {
    try {
      const res = await fetch("/api/test/questions");
      if (!res.ok) {
        throw new Error("Failed to load questions");
      }

      const data = await res.json();
      setQuestions(data.questions);
      setStartedAt(new Date());
      setLoading(false);
    } catch (error) {
      console.error("Error loading questions:", error);
      setError("Ошибка загрузки вопросов");
      setLoading(false);
    }
  };

  const handleAnswer = (questionId: string, option: string) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      if (
        !confirm(
          "Вы ответили не на все вопросы. Вы уверены, что хотите завершить тест?"
        )
      ) {
        return;
      }
    }

    // Конвертируем ответы обратно в оригинальные варианты используя mapping
    const convertedAnswers: Record<string, string> = {};
    questions.forEach((q) => {
      const userAnswer = answers[q.id];
      if (userAnswer && q.optionMapping) {
        // Конвертируем новый вариант в оригинальный
        convertedAnswers[q.id] = q.optionMapping[userAnswer] || userAnswer;
      } else if (userAnswer) {
        convertedAnswers[q.id] = userAnswer;
      }
    });

    try {
      const res = await fetch("/api/test/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: convertedAnswers,
          startedAt: startedAt?.toISOString(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Ошибка отправки теста");
        return;
      }

      router.push(`/result?attemptId=${data.attemptId}`);
    } catch (error) {
      console.error("Error submitting test:", error);
      setError("Ошибка отправки теста");
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
          <div className="text-center text-slate-600">Загрузка...</div>
        </main>
      </>
    );
  }

  if (error && !canStart) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center py-12">
          <div className="max-w-2xl mx-auto glass-effect rounded-2xl p-8 border border-blue-500/20 bg-white/80">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
            <a
              href="/course"
              className="text-blue-600 hover:text-blue-700 transition-colors"
            >
              Вернуться к курсу
            </a>
          </div>
        </main>
      </>
    );
  }

  if (questions.length === 0) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
          <div className="text-center text-slate-600">Нет вопросов для теста</div>
        </main>
      </>
    );
  }

  const question = questions[currentQuestion];
  const selectedAnswer = answers[question.id];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-50 py-12">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="glass-effect rounded-2xl p-6 mb-6 border border-blue-500/20 bg-white/80">
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-slate-700 font-medium">
                    Вопрос {currentQuestion + 1} из {questions.length}
                  </span>
                  <span className="text-blue-600 font-bold">{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-slate-200/50 rounded-full h-3 overflow-hidden">
                  <div
                    className="metallic-gradient h-3 rounded-full transition-all glow-soft"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="glass-effect rounded-2xl p-8 border border-blue-500/20 bg-white/80">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                  {error}
                </div>
              )}

              <h2 className="text-2xl md:text-3xl font-bold mb-8 text-slate-800">{question.text}</h2>

              <div className="space-y-4 mb-8">
                {["A", "B", "C", "D"].map((option) => {
                  const optionText = question[`option${option}` as keyof Question] as string;
                  return (
                    <label
                      key={option}
                      className={`block p-5 rounded-xl cursor-pointer transition-all ${
                        selectedAnswer === option
                          ? "bg-blue-50 border-2 border-blue-500 glow-soft"
                          : "bg-white/50 border border-blue-500/20 hover:border-blue-500/40 hover:bg-blue-50/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={option}
                        checked={selectedAnswer === option}
                        onChange={() => handleAnswer(question.id, option)}
                        className="mr-4 accent-blue-500"
                      />
                      <span className="font-semibold text-blue-600">{option}.</span> 
                      <span className="text-slate-800 ml-2">{optionText}</span>
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={handlePrev}
                  disabled={currentQuestion === 0}
                  className="px-8 py-3 bg-white/50 border border-blue-500/20 rounded-xl hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 transition-all"
                >
                  Назад
                </button>
                {currentQuestion < questions.length - 1 ? (
                  <button
                    onClick={handleNext}
                    className="px-8 py-3 metallic-gradient rounded-xl hover:opacity-90 transition-all glow-soft text-white font-semibold"
                  >
                    Далее
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="px-8 py-3 metallic-gradient rounded-xl hover:opacity-90 transition-all glow-blue text-white font-semibold"
                  >
                    Завершить тест
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
