"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      const userRole = (session?.user as any)?.role;
      if (userRole !== "ADMIN") {
        router.push("/");
        return;
      }
      loadStats();
    }
  }, [status, session, router]);

  const loadStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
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
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">Админ-панель</h1>

          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-2">Пользователи</h2>
                <p className="text-3xl font-bold text-blue-600">
                  {stats.totalUsers}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-2">Сертификаты</h2>
                <p className="text-3xl font-bold text-green-600">
                  {stats.totalCertificates}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-2">Аннулированные</h2>
                <p className="text-3xl font-bold text-red-600">
                  {stats.revokedCertificates}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              href="/admin/users"
              className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
            >
              <h2 className="text-xl font-semibold mb-2">Управление пользователями</h2>
              <p className="text-gray-600">Просмотр списка пользователей</p>
            </Link>

            <Link
              href="/admin/certificates"
              className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
            >
              <h2 className="text-xl font-semibold mb-2">Управление сертификатами</h2>
              <p className="text-gray-600">
                Просмотр, аннулирование и экспорт сертификатов
              </p>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
