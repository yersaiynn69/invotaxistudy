"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function VerifyCertificatePage() {
  const params = useParams();
  const certNumber = params.certNumber as string;
  const [certificate, setCertificate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (certNumber) {
      loadCertificate();
    }
  }, [certNumber]);

  const loadCertificate = async () => {
    try {
      const res = await fetch(`/api/verify/${certNumber}`);
      if (res.ok) {
        const data = await res.json();
        setCertificate(data.certificate);
      } else {
        const data = await res.json();
        setError(data.error || "Сертификат не найден");
      }
    } catch (error) {
      console.error("Error loading certificate:", error);
      setError("Ошибка загрузки данных");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto px-4 py-12">
          <div className="text-center">Загрузка...</div>
        </main>
      </>
    );
  }

  if (error || !certificate) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto px-4 py-12">
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error || "Сертификат не найден"}
            </div>
            <Link
              href="/verify"
              className="text-blue-600 hover:underline block text-center"
            >
              Проверить другой сертификат
            </Link>
          </div>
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
              Результат проверки сертификата
            </h1>

            <div className="space-y-4 mb-6">
              <div className="border-b pb-4">
                <div className="text-sm text-gray-600 mb-1">Номер сертификата</div>
                <div className="text-lg font-semibold">{certificate.certNumber}</div>
              </div>

              <div className="border-b pb-4">
                <div className="text-sm text-gray-600 mb-1">ФИО</div>
                <div className="text-lg">{certificate.user.fullName}</div>
              </div>

              <div className="border-b pb-4">
                <div className="text-sm text-gray-600 mb-1">Программа</div>
                <div className="text-lg">{certificate.programTitle}</div>
              </div>

              <div className="border-b pb-4">
                <div className="text-sm text-gray-600 mb-1">Продолжительность</div>
                <div className="text-lg">{certificate.hours} часов</div>
              </div>

              <div className="border-b pb-4">
                <div className="text-sm text-gray-600 mb-1">Результат теста</div>
                <div className="text-lg">{certificate.scorePercent.toFixed(1)}%</div>
              </div>

              <div className="border-b pb-4">
                <div className="text-sm text-gray-600 mb-1">Дата выдачи</div>
                <div className="text-lg">
                  {new Date(certificate.issuedAt).toLocaleDateString("ru-RU")}
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-1">Статус</div>
                <div
                  className={`text-lg font-semibold ${
                    certificate.status === "VALID"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {certificate.status === "VALID" ? "Действителен" : "Аннулирован"}
                </div>
              </div>
            </div>

            <div className="text-center">
              <Link
                href="/verify"
                className="text-blue-600 hover:underline"
              >
                Проверить другой сертификат
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
