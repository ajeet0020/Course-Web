"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { 
  GraduationCap, Play, CheckCircle2, ChevronRight, 
  ArrowLeft, Award, Loader2, Sparkles, AlertCircle
} from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  videoUrl: string | null;
  order: number;
}

interface Course {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

interface ProgressItem {
  lessonId: string;
  watchedSeconds: number;
  isCompleted: boolean;
}

interface CoursePlayerClientProps {
  course: Course;
  initialProgress: ProgressItem[];
  initialCertificate: { pdfUrl: string } | null;
  userRole: string;
}

export default function CoursePlayerClient({
  course,
  initialProgress,
  initialCertificate,
  userRole
}: CoursePlayerClientProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // 1. Progress Map State
  const [progressMap, setProgressMap] = useState<Record<string, { watchedSeconds: number; isCompleted: boolean }>>(() => {
    const map: Record<string, { watchedSeconds: number; isCompleted: boolean }> = {};
    course.lessons.forEach((l) => {
      map[l.id] = { watchedSeconds: 0, isCompleted: false };
    });
    initialProgress.forEach((p) => {
      map[p.lessonId] = { watchedSeconds: p.watchedSeconds, isCompleted: p.isCompleted };
    });
    return map;
  });

  // 2. Active Lesson State
  const [activeLesson, setActiveLesson] = useState<Lesson>(() => {
    const firstUncompleted = course.lessons.find((l) => !progressMap[l.id]?.isCompleted);
    return firstUncompleted || course.lessons[0];
  });

  // 3. Realtime Watch Tracking States
  const [activeWatchedSeconds, setActiveWatchedSeconds] = useState(
    progressMap[activeLesson?.id]?.watchedSeconds || 0
  );
  const lastSavedSeconds = useRef(progressMap[activeLesson?.id]?.watchedSeconds || 0);

  // 4. Certificate States
  const [certificate, setCertificate] = useState<{ pdfUrl: string } | null>(initialCertificate);
  const [isGeneratingCert, setIsGeneratingCert] = useState(false);

  // 5. Overall Progress percentage calculation
  const totalLessons = course.lessons.length;
  const completedLessonsCount = Object.values(progressMap).filter((p) => p.isCompleted).length;
  const progressPercent = totalLessons > 0 ? Math.round((completedLessonsCount / totalLessons) * 100) : 0;

  // Sync active lesson changes
  useEffect(() => {
    if (activeLesson) {
      saveProgressDirectly(activeLesson.id, activeWatchedSeconds);
    }
  }, [activeLesson]);

  // Load new active lesson details
  useEffect(() => {
    const currentProgress = progressMap[activeLesson.id];
    const watched = currentProgress?.watchedSeconds || 0;
    setActiveWatchedSeconds(watched);
    lastSavedSeconds.current = watched;
    
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.currentTime = watched;
    }
  }, [activeLesson.id]);

  // Periodic watch progress auto-save (every 5 seconds)
  useEffect(() => {
    const isYouTube = activeLesson?.videoUrl && (
      activeLesson.videoUrl.includes("youtube.com") || 
      activeLesson.videoUrl.includes("youtu.be")
    );

    const interval = setInterval(() => {
      if (isYouTube) {
        if (document.hasFocus()) {
          setActiveWatchedSeconds((prev) => {
            const next = prev + 1;
            if (next - lastSavedSeconds.current >= 5) {
              saveProgressToDatabase(activeLesson.id, next);
              lastSavedSeconds.current = next;
            }
            return next;
          });
        }
      } else if (videoRef.current && !videoRef.current.paused) {
        const currentSeconds = Math.floor(videoRef.current.currentTime);
        if (currentSeconds > activeWatchedSeconds) {
          setActiveWatchedSeconds(currentSeconds);
          
          if (currentSeconds - lastSavedSeconds.current >= 5) {
            saveProgressToDatabase(activeLesson.id, currentSeconds);
            lastSavedSeconds.current = currentSeconds;
          }
        }
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      if (activeLesson) {
        saveProgressDirectly(activeLesson.id, activeWatchedSeconds);
      }
    };
  }, [activeLesson.id, activeWatchedSeconds, activeLesson?.videoUrl]);

  // API Call: Save progress in background
  const saveProgressToDatabase = async (lessonId: string, seconds: number) => {
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          watchedSeconds: seconds,
        }),
      });
      if (res.ok) {
        setProgressMap((prev) => ({
          ...prev,
          [lessonId]: {
            ...prev[lessonId],
            watchedSeconds: seconds,
          },
        }));
      }
    } catch (error) {
      console.error("Failed to auto-save progress:", error);
    }
  };

  // Direct save helper (for unmounts and switches)
  const saveProgressDirectly = (lessonId: string, seconds: number) => {
    if (seconds === lastSavedSeconds.current) return;
    
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId,
        watchedSeconds: seconds,
      }),
    }).catch(err => console.error("Error saving progress directly:", err));
  };

  // API Call: Mark Lesson Complete
  const handleMarkComplete = async (lessonId: string) => {
    const seconds = Math.max(activeWatchedSeconds, 60);
    
    toast.loading("Marking lesson complete...", { id: "complete-toast" });
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          watchedSeconds: seconds,
          isCompleted: true,
        }),
      });

      if (!res.ok) throw new Error("Failed to complete lesson");

      setProgressMap((prev) => ({
        ...prev,
        [lessonId]: {
          watchedSeconds: seconds,
          isCompleted: true,
        },
      }));
      
      toast.success("Lesson completed! 🎉", { id: "complete-toast" });
    } catch (error) {
      console.error(error);
      toast.error("Failed to complete lesson.", { id: "complete-toast" });
    }
  };

  // API Call: Generate Certificate
  const handleGenerateCertificate = async () => {
    setIsGeneratingCert(true);
    toast.loading("Creating your certificate...", { id: "cert-toast" });

    try {
      const res = await fetch("/api/certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to generate certificate.", { id: "cert-toast" });
      } else {
        setCertificate({ pdfUrl: data.pdfUrl });
        toast.success("Certificate generated! 🎓", { id: "cert-toast" });
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate certificate.", { id: "cert-toast" });
    } finally {
      setIsGeneratingCert(false);
    }
  };

  const activeLessonProgress = progressMap[activeLesson.id];
  const isMarkCompleteDisabled = activeWatchedSeconds < 60 || activeLessonProgress?.isCompleted;

  const isYouTube = activeLesson?.videoUrl && (
    activeLesson.videoUrl.includes("youtube.com") || 
    activeLesson.videoUrl.includes("youtu.be")
  );

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return "";
    let videoId = "";
    if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1]?.split("?")[0];
    } else if (url.includes("youtube.com/watch")) {
      videoId = url.split("v=")[1]?.split("&")[0];
    } else if (url.includes("youtube.com/embed/")) {
      videoId = url.split("embed/")[1]?.split("?")[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}?enablejsapi=1` : url;
  };

  return (
    <div className="min-h-screen bg-slate-55 text-slate-800 flex flex-col selection:bg-blue-100 selection:text-blue-900">
      {/* Top Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-55">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/dashboard"
              className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 rounded-xl transition-all shrink-0 shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-bold text-base text-slate-900 truncate">{course.title}</h1>
              <p className="text-xs text-slate-500 truncate hidden sm:block">{course.description}</p>
            </div>
          </div>

          {/* Progress Percent Bar */}
          <div className="flex items-center gap-4 shrink-0 max-w-xs w-full justify-end">
            <div className="text-right hidden md:block">
              <span className="text-xs font-bold text-slate-550">{progressPercent}% Course Done</span>
            </div>
            <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200 hidden sm:block">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Column Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left 2 Columns: Video Player */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* HTML5 Video Box */}
          <div className="aspect-video bg-black rounded-3xl border border-slate-200 overflow-hidden shadow-xl relative group">
            {activeLesson.videoUrl ? (
              isYouTube ? (
                <iframe
                  src={getYouTubeEmbedUrl(activeLesson.videoUrl)}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  ref={videoRef}
                  src={activeLesson.videoUrl}
                  controls
                  className="w-full h-full object-contain"
                  onTimeUpdate={() => {
                    if (videoRef.current) {
                      const current = Math.floor(videoRef.current.currentTime);
                      if (current > activeWatchedSeconds) {
                        setActiveWatchedSeconds(current);
                      }
                    }
                  }}
                />
              )
            ) : (
              <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center text-slate-500 p-6 gap-3">
                <AlertCircle className="w-12 h-12 text-slate-600" />
                <p className="text-sm font-semibold text-slate-400">No video uploaded for this lesson yet.</p>
                {userRole === "admin" && (
                  <Link href={`/admin/courses/${course.id}`} className="text-xs text-blue-450 hover:underline font-bold">
                    Go to Admin Portal to upload a video
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Active Lesson Details */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">{activeLesson.title}</h2>
              <p className="text-xs text-slate-500">
                Lesson Order: {activeLesson.order} • Watched: {activeWatchedSeconds}s / 60s required
              </p>
            </div>

            {/* Mark Complete trigger */}
            <button
              onClick={() => handleMarkComplete(activeLesson.id)}
              disabled={isMarkCompleteDisabled}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all active:scale-[0.98] ${
                activeLessonProgress?.isCompleted
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-600 cursor-default"
                  : activeWatchedSeconds >= 60
                  ? "bg-blue-600 hover:bg-blue-500 text-white cursor-pointer shadow-md shadow-blue-500/10"
                  : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              {activeLessonProgress?.isCompleted ? (
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Completed
                </span>
              ) : (
                "Mark as Complete"
              )}
            </button>
          </div>

          {/* Certificate Generation Area */}
          {progressPercent >= 70 && (
            <div className="relative bg-blue-50/40 border border-blue-100 rounded-3xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md overflow-hidden">
              <div className="absolute top-[-20%] left-[-10%] w-[40%] h-[60%] rounded-full bg-blue-100/10 blur-[80px] -z-10" />
              
              <div className="space-y-2 relative z-10">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-bold text-slate-900">Congratulations!</h3>
                </div>
                <p className="text-sm text-slate-600 max-w-md leading-relaxed">
                  You have completed {progressPercent}% of the course. Claim your official completion certificate now!
                </p>
              </div>

              <div className="relative z-10 shrink-0">
                {certificate ? (
                  <a
                    href={certificate.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-[0.98] transition-all"
                  >
                    <Award className="w-4.5 h-4.5" />
                    Download Certificate
                  </a>
                ) : (
                  <button
                    onClick={handleGenerateCertificate}
                    disabled={isGeneratingCert}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-[0.98] transition-all disabled:opacity-55"
                  >
                    {isGeneratingCert ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Award className="w-4.5 h-4.5" />
                        Claim Certificate
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Column: Lessons Sidebar */}
        <div className="lg:col-span-1 space-y-4 sticky top-22">
          <h3 className="font-bold text-sm text-slate-550 uppercase tracking-widest px-1">Course Content</h3>
          
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden max-h-[500px] overflow-y-auto shadow-sm">
            {course.lessons.map((lesson, index) => {
              const isActive = lesson.id === activeLesson.id;
              const isCompleted = progressMap[lesson.id]?.isCompleted;
              
              return (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLesson(lesson)}
                  className={`w-full flex items-center justify-between p-4 text-left transition-all group ${
                    isActive 
                      ? "bg-blue-50/50 border-l-4 border-l-blue-600 text-blue-700 font-bold" 
                      : "hover:bg-slate-50/50 text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 text-[10px] font-bold ${
                        isActive 
                          ? "border-blue-600 text-blue-600" 
                          : "border-slate-200 text-slate-400 group-hover:border-slate-350"
                      }`}>
                        {index + 1}
                      </div>
                    )}
                    <span className="text-sm font-semibold truncate">{lesson.title}</span>
                  </div>
                  
                  <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    isActive ? "translate-x-0.5 text-blue-600 font-bold" : "group-hover:translate-x-0.5"
                  }`} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
