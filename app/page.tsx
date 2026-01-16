import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { BookOpen, CheckCircle2, GraduationCap } from "lucide-react";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-50">
        <div className="container mx-auto px-6 py-20">
          <div className="max-w-5xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-20">
              <h1 className="text-6xl md:text-7xl font-bold mb-8 leading-tight">
                <span className="block text-slate-800">Инновации.</span>
                <span className="block bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">Трансформация.</span>
                <span className="block text-slate-800">Развитие.</span>
              </h1>
              <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                Профессиональная платформа обучения водителей для перевозки лиц с инвалидностью. 
                Современные технологии, качественное обучение, признанные сертификаты.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link
                  href="/register"
                  className="metallic-gradient px-10 py-4 rounded-xl hover:opacity-90 transition-all glow-blue text-white font-semibold text-lg"
                >
                  Начать обучение
                </Link>
                <Link
                  href="/verify"
                  className="glass-effect px-10 py-4 rounded-xl hover:bg-blue-500/10 transition-all border border-blue-500/30 text-slate-700 font-semibold text-lg"
                >
                  Проверить сертификат
                </Link>
              </div>
            </div>

            {/* Services Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
              <div className="glass-effect p-8 rounded-2xl hover:bg-blue-500/5 transition-all border border-blue-500/20">
                <div className="mb-4">
                  <BookOpen className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">Видео-курс</h3>
                <p className="text-slate-600">
                  Интерактивное обучение с отслеживанием прогресса
                </p>
              </div>
              <div className="glass-effect p-8 rounded-2xl hover:bg-blue-500/5 transition-all border border-blue-500/20">
                <div className="mb-4">
                  <CheckCircle2 className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">Тестирование</h3>
                <p className="text-slate-600">
                  Проверка знаний с автоматической оценкой
                </p>
              </div>
              <div className="glass-effect p-8 rounded-2xl hover:bg-blue-500/5 transition-all border border-blue-500/20">
                <div className="mb-4">
                  <GraduationCap className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">Сертификат</h3>
                <p className="text-slate-600">
                  Официальный сертификат с QR-кодом для проверки
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
