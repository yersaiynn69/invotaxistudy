"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Car } from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="glass-effect border-b border-blue-500/20 sticky top-0 z-50 bg-white/80">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent flex items-center gap-2">
            <Car className="w-6 h-6 text-blue-600" />
            <span>ОБУЧЕНИЕ ВОДИТЕЛЕЙ</span>
          </Link>
          <div className="flex gap-6 items-center">
            {session ? (
              <>
                {(session.user as any)?.role === "ADMIN" ? (
                  <Link href="/admin" className="text-slate-700 hover:text-blue-600 transition-colors">
                    Админ-панель
                  </Link>
                ) : (
                  <>
                    <Link href="/course" className="text-slate-700 hover:text-blue-600 transition-colors">
                      Курс
                    </Link>
                    <Link href="/certificates" className="text-slate-700 hover:text-blue-600 transition-colors">
                      Мои сертификаты
                    </Link>
                  </>
                )}
                <span className="text-sm text-slate-600">{session.user?.name}</span>
                <button
                  onClick={() => signOut()}
                  className="metallic-gradient px-6 py-2 rounded-lg hover:opacity-90 transition-opacity glow-soft text-white font-medium"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-slate-700 hover:text-blue-600 transition-colors">
                  Войти
                </Link>
                <Link
                  href="/register"
                  className="metallic-gradient px-6 py-2 rounded-lg hover:opacity-90 transition-opacity glow-soft text-white font-medium"
                >
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
