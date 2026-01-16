"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function ResultPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const attemptId = searchParams.get("attemptId");

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [certificate, setCertificate] = useState<any>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (attemptId && status === "authenticated") {
      loadResult();
    }
  }, [attemptId, status, router]);

  const loadResult = async () => {
    try {
      const res = await fetch(`/api/test/result?attemptId=${attemptId}`);
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        if (data.passed && data.certificate) {
          setCertificate(data.certificate);
        }
      }
    } catch (error) {
      console.error("Error loading result:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || status === "loading") {
    return (
      <>
        <Navbar />
        <main className="container mx-auto px-4 py-12">
          <div className="text-center">Загрузка...</div>
        </main>
      </>
    );
  }

  if (!result) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto px-4 py-12">
          <div className="text-center">Результат не найден</div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold mb-6 text-center">
              Результаты теста
            </h1>

            <div className="text-center mb-6">
              <div
                className={`text-6xl font-bold mb-4 ${
                  result.passed ? "text-green-600" : "text-red-600"
                }`}
              >
                {result.scorePercent.toFixed(1)}%
              </div>
              <div
                className={`text-2xl font-semibold mb-2 ${
                  result.passed ? "text-green-600" : "text-red-600"
                }`}
              >
                {result.passed ? "Тест пройден!" : "Тест не пройден"}
              </div>
              <div className="text-gray-600">
                Правильных ответов: {result.correctCount} из {result.totalQuestions}
              </div>
              <div className="text-gray-600 mt-2">
                Проходной балл: 80%
              </div>
            </div>

            {result.passed && certificate ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold mb-4 text-center">
                  Поздравляем! Сертификат выдан
                </h2>
                <div className="space-y-2 mb-4">
                  <div>
                    <strong>Номер сертификата:</strong> {certificate.certNumber}
                  </div>
                  <div>
                    <strong>Дата выдачи:</strong>{" "}
                    {new Date(certificate.issuedAt).toLocaleDateString("ru-RU")}
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href={`/certificates/${certificate.id}`}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition text-center"
                  >
                    Скачать сертификат
                  </Link>
                  <Link
                    href={`/verify/${certificate.certNumber}`}
                    className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition text-center"
                  >
                    Проверить сертификат
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                <p className="text-center mb-4">
                  Для получения сертификата необходимо набрать не менее 80%
                </p>
                <div className="text-center">
                  <Link
                    href="/course"
                    className="text-blue-600 hover:underline"
                  >
                    Вернуться к курсу
                  </Link>
                </div>
              </div>
            )}

            <div className="text-center mt-6">
              <Link
                href="/certificates"
                className="text-blue-600 hover:underline"
              >
                Мои сертификаты
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
