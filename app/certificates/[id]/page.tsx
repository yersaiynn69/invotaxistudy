"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function CertificateDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const certificateId = params.id as string;

  const [certificate, setCertificate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated" && certificateId) {
      loadCertificate();
    }
  }, [status, router, certificateId]);

  const loadCertificate = async () => {
    try {
      const res = await fetch(`/api/certificates/${certificateId}`);
      if (res.ok) {
        const data = await res.json();
        setCertificate(data.certificate);
      }
    } catch (error) {
      console.error("Error loading certificate:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!certificate) return;

    setDownloading(true);
    try {
      // Убеждаемся, что PDF сгенерирован
      if (!certificate.pdfPath) {
        await fetch("/api/certificates/generate-pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ certificateId: certificate.id }),
        });
        // Перезагружаем данные
        await loadCertificate();
      }

      // Скачиваем PDF
      if (certificate.pdfPath) {
        window.open(certificate.pdfPath, "_blank");
      }
    } catch (error) {
      console.error("Error downloading certificate:", error);
    } finally {
      setDownloading(false);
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

  if (!certificate) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto px-4 py-12">
          <div className="text-center">Сертификат не найден</div>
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
            <h1 className="text-3xl font-bold mb-6 text-center">Сертификат</h1>

            <div className="space-y-4 mb-6">
              <div>
                <strong>Номер сертификата:</strong> {certificate.certNumber}
              </div>
              <div>
                <strong>ФИО:</strong> {certificate.user.fullName}
              </div>
              <div>
                <strong>Программа:</strong> {certificate.programTitle}
              </div>
              <div>
                <strong>Продолжительность:</strong> {certificate.hours} часов
              </div>
              <div>
                <strong>Результат теста:</strong> {certificate.scorePercent.toFixed(1)}%
              </div>
              <div>
                <strong>Дата выдачи:</strong>{" "}
                {new Date(certificate.issuedAt).toLocaleDateString("ru-RU")}
              </div>
              <div>
                <strong>Статус:</strong>{" "}
                <span
                  className={
                    certificate.status === "VALID"
                      ? "text-green-600 font-semibold"
                      : "text-red-600 font-semibold"
                  }
                >
                  {certificate.status === "VALID" ? "Действителен" : "Аннулирован"}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {downloading ? "Генерация..." : "Скачать сертификат (PDF)"}
              </button>
              <Link
                href={`/verify/${certificate.certNumber}`}
                className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition text-center"
              >
                Проверить сертификат
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
