"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function VerifyPage() {
  const router = useRouter();
  const [certNumber, setCertNumber] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!certNumber.trim()) {
      setError("Введите номер сертификата");
      return;
    }

    router.push(`/verify/${certNumber.trim()}`);
  };

  return (
    <>
      <Navbar />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-2xl font-bold mb-6 text-center">
              Проверка сертификата
            </h1>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}
              <div>
                <label
                  htmlFor="certNumber"
                  className="block text-sm font-medium mb-1"
                >
                  Номер сертификата
                </label>
                <input
                  id="certNumber"
                  type="text"
                  value={certNumber}
                  onChange={(e) => setCertNumber(e.target.value)}
                  placeholder="SD-2026-000001"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
              >
                Проверить
              </button>
            </form>
            <p className="mt-4 text-center text-sm text-gray-600">
              <Link href="/" className="text-blue-600 hover:underline">
                Вернуться на главную
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
