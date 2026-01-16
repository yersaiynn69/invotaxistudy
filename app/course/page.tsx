"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function CoursePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [canStartTest, setCanStartTest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [videoUrl, setVideoUrl] = useState("/sample-video.mp4");
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSavedProgress = useRef(0);
  const lastSavedTime = useRef(0);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      loadProgress();
      // Загружаем URL видео
      fetch("/api/video/url")
        .then((res) => res.json())
        .then((data) => {
          if (data.url) {
            setVideoUrl(data.url);
          }
        })
        .catch(() => {
          // Используем дефолтный URL
        });
    }
  }, [status, router]);

  const loadProgress = async () => {
    try {
      const res = await fetch("/api/video/progress");
      if (res.ok) {
        const data = await res.json();
        setProgress(data.percent || 0);
        setCanStartTest((data.percent || 0) >= 95);
      }
    } catch (error) {
      console.error("Error loading progress:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTimeUpdate = async () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const currentTime = video.currentTime;
    const duration = video.duration;

    if (!duration || duration === 0) return;

    // Проверка на перемотку вперед
    if (currentTime < lastSavedProgress.current) {
      // Перемотка назад - разрешена
      lastSavedProgress.current = currentTime;
    } else if (currentTime > lastSavedProgress.current + 5) {
      // Перемотка вперед более чем на 5 секунд - не засчитываем
      video.currentTime = lastSavedProgress.current;
      return;
    }

    const percent = (currentTime / duration) * 100;

    // Сохраняем прогресс только если прошло достаточно времени (throttle)
    const now = Date.now();
    if (now - lastSavedTime.current > 2000) {
      // Сохраняем каждые 2 секунды
      lastSavedProgress.current = currentTime;
      lastSavedTime.current = now;

      try {
        await fetch("/api/video/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            watchedSeconds: currentTime,
            percent: Math.min(percent, 100),
          }),
        });

        setProgress(Math.min(percent, 100));
        setCanStartTest(Math.min(percent, 100) >= 95);
      } catch (error) {
        console.error("Error saving progress:", error);
      }
    }
  };

  if (loading || status === "loading") {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
          <div className="text-center text-slate-600">Загрузка...</div>
        </main>
      </>
    );
  }


  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/30 to-slate-50 py-12">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">
              Курс обучения
            </h1>

            <div className="glass-effect rounded-2xl p-8 border border-blue-500/20 bg-white/80">
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-slate-700 font-medium">Прогресс просмотра</span>
                  <span className="text-blue-600 font-bold">{progress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-slate-200/50 rounded-full h-3 overflow-hidden">
                  <div
                    className="metallic-gradient h-3 rounded-full transition-all glow-soft"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              <div className="mb-6">
                <video
                  ref={videoRef}
                  src={videoUrl}
                  controls
                  className="w-full rounded-xl border border-blue-500/20 shadow-lg"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={() => {
                    if (videoRef.current) {
                      lastSavedProgress.current = videoRef.current.currentTime;
                    }
                  }}
                >
                  Ваш браузер не поддерживает видео.
                </video>
              </div>

              <div className="text-center">
                {canStartTest ? (
                  <Link
                    href="/test"
                    className="inline-block metallic-gradient px-10 py-4 rounded-xl hover:opacity-90 transition-all glow-blue text-white font-semibold text-lg"
                  >
                    Начать тест
                  </Link>
                ) : (
                  <div className="glass-effect border border-blue-500/20 rounded-xl p-4 text-slate-600 bg-white/50">
                    Для начала теста необходимо просмотреть не менее 95% видео
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
