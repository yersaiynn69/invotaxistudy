"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";

interface Certificate {
  id: string;
  certNumber: string;
  programTitle: string;
  hours: number;
  scorePercent: number;
  status: string;
  issuedAt: string;
}

export default function CertificatesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      loadCertificates();
    }
  }, [status, router]);

  const loadCertificates = async () => {
    try {
      const res = await fetch("/api/certificates");
      if (res.ok) {
        const data = await res.json();
        setCertificates(data.certificates || []);
      }
    } catch (error) {
      console.error("Error loading certificates:", error);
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

  return (
    <>
      <Navbar />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">Мои сертификаты</h1>

          {certificates.length === 0 ? (
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <p className="text-gray-600 mb-4">У вас пока нет сертификатов</p>
              <Link
                href="/course"
                className="text-blue-600 hover:underline"
              >
                Пройти курс
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-bold mb-2">
                        {cert.programTitle}
                      </h2>
                      <div className="space-y-1 text-gray-600">
                        <div>
                          <strong>Номер:</strong> {cert.certNumber}
                        </div>
                        <div>
                          <strong>Дата выдачи:</strong>{" "}
                          {new Date(cert.issuedAt).toLocaleDateString("ru-RU")}
                        </div>
                        <div>
                          <strong>Результат:</strong> {cert.scorePercent.toFixed(1)}%
                        </div>
                        <div>
                          <strong>Статус:</strong>{" "}
                          <span
                            className={
                              cert.status === "VALID"
                                ? "text-green-600"
                                : "text-red-600"
                            }
                          >
                            {cert.status === "VALID" ? "Действителен" : "Аннулирован"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/certificates/${cert.id}`}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-center"
                      >
                        Открыть
                      </Link>
                      <Link
                        href={`/verify/${cert.certNumber}`}
                        className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition text-center"
                      >
                        Проверить
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
