import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  GraduationCap, BookOpen, Play, CheckCircle, Award, 
  Calendar, Flame, LayoutDashboard, Globe, MessageSquare, Mail, HelpCircle
} from "lucide-react";

const InstagramIcon = (props: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const YoutubeIcon = (props: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>
);
import { SignOutButton } from "./SignOutButton";
import { OnboardingForm } from "./OnboardingForm";

export const revalidate = 0; // Disable caching to ensure real-time progress updates

export default async function DashboardPage() {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    redirect("/login");
  }

  // Check if the user is synced in the Prisma database
  const dbUser = await prisma.user.findUnique({
    where: { id: clerkUser.id },
  });

  // If the user does not exist in our database, show the onboarding screen
  if (!dbUser) {
    const defaultName = clerkUser.firstName 
      ? `${clerkUser.firstName} ${clerkUser.lastName || ""}`.trim() 
      : "";
    const email = clerkUser.emailAddresses[0]?.emailAddress || "";
    return (
      <OnboardingForm 
        userId={clerkUser.id} 
        email={email} 
        defaultName={defaultName} 
      />
    );
  }

  // Fetch all courses
  const coursesRaw = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      lessons: {
        orderBy: { order: "asc" },
      },
    },
  });

  // Fetch logged in user's progress
  const progressList = await prisma.progress.findMany({
    where: {
      userId: dbUser.id,
    },
  });

  // Fetch user's certificates
  const certificates = await prisma.certificate.findMany({
    where: {
      userId: dbUser.id,
    },
  });

  // Map courses with progress calculations
  const courses = coursesRaw.map((course) => {
    const totalLessons = course.lessons.length;
    if (totalLessons === 0) {
      return { ...course, progressPercent: 0, completedCount: 0 };
    }

    const lessonIds = course.lessons.map((l) => l.id);
    const completedCount = progressList.filter(
      (p) => lessonIds.includes(p.lessonId) && p.isCompleted
    ).length;

    const progressPercent = Math.round((completedCount / totalLessons) * 100);

    return {
      ...course,
      completedCount,
      progressPercent,
    };
  });

  // Calculate stats
  const totalCompletedLessons = progressList.filter(p => p.isCompleted).length;
  const certificatesEarned = certificates.length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navbar */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-md">
              <GraduationCap className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight text-slate-900">
              No Mind English Speaking
            </span>
          </div>

          <div className="flex items-center gap-4">
            {dbUser.role === "admin" && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl transition-all shadow-sm"
              >
                <LayoutDashboard className="w-4 h-4 text-blue-600" />
                Admin Panel
              </Link>
            )}
            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Welcome,</p>
              <p className="text-sm font-semibold text-slate-850">{dbUser.name || dbUser.email}</p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="max-w-7xl mx-auto px-6 py-10 w-full flex-grow grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Stats and Attendance Info (1 column) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* User Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-full border border-blue-100 bg-blue-50 flex items-center justify-center text-2xl font-bold text-blue-600 mx-auto shadow-sm">
              {(dbUser.name || dbUser.email || "U")[0].toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-slate-900">{dbUser.name || "Student"}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{dbUser.email}</p>
            </div>
            <div className="py-1 px-3 bg-blue-50 border border-blue-100 rounded-full inline-block text-[10px] font-bold text-blue-600 uppercase tracking-widest">
              {dbUser.role}
            </div>
          </div>

          {/* Daily Streak & Attendance Summary */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-blue-600" />
              Attendance & Streak
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-center">
                <Flame className="w-6 h-6 text-orange-500 mx-auto mb-1 animate-pulse" />
                <p className="text-xl font-bold text-slate-900">3 Days</p>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold">Active Streak</p>
              </div>
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-center">
                <CheckCircle className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                <p className="text-xl font-bold text-slate-900">{totalCompletedLessons}</p>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold">Completed</p>
              </div>
            </div>

            {/* Attendance Track visualization */}
            <div className="space-y-2">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Weekly Attendance</p>
              <div className="flex justify-between gap-1.5 pt-1">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, idx) => {
                  const isActive = idx < 3;
                  return (
                    <div key={idx} className="flex flex-col items-center gap-1.5 flex-1">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                        isActive 
                          ? "bg-blue-600 border border-blue-600 text-white font-extrabold shadow-md shadow-blue-500/10" 
                          : "bg-slate-50 border border-slate-200 text-slate-400"
                      }`}>
                        {day}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Attendance is logged automatically when you complete a lesson.</p>
            </div>
          </div>

          {/* Certificates Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-blue-600" />
              Certificates Earned
            </h3>
            
            {certificatesEarned === 0 ? (
              <p className="text-xs text-slate-450 italic">No certificates generated yet. Complete 70% or more of any course to earn a certificate.</p>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500">{certificatesEarned} Certificate(s) Earned</p>
                <div className="space-y-1.5">
                  {certificates.map((cert) => (
                    <a
                      key={cert.id}
                      href={cert.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2.5 rounded-xl text-slate-700 hover:text-blue-600 transition-all truncate font-semibold"
                    >
                      🎓 View Certificate
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Available Courses Grid (3 columns) */}
        <div className="lg:col-span-3 space-y-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">My Courses</h2>

          {courses.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-3xl p-16 text-center bg-white shadow-sm">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold mb-1 text-slate-800">No courses available</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto">
                An administrator has not uploaded any courses yet. Please check back later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-350 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <Link href={`/courses/${course.id}`} className="block">
                    {/* Thumbnail */}
                    <div className="aspect-video w-full bg-slate-100 relative overflow-hidden flex items-center justify-center border-b border-slate-200">
                      {course.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={course.thumbnailUrl}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-all duration-500"
                        />
                      ) : (
                        <BookOpen className="w-10 h-10 text-slate-300" />
                      )}
                      <div className="absolute inset-0 bg-slate-900/5 group-hover:bg-transparent transition-colors" />
                    </div>

                    {/* Course Info */}
                    <div className="p-6 space-y-3">
                      <h3 className="font-bold text-lg text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>
                  </Link>

                  {/* Progress Bar & CTA */}
                  <div className="px-6 pb-6 pt-3 border-t border-slate-100 space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                        <span>{course.progressPercent}% Completed</span>
                        <span>{course.completedCount} / {course.lessons.length} Lessons</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all duration-500"
                          style={{ width: `${course.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      href={`/courses/${course.id}`}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-md shadow-blue-500/5"
                    >
                      <Play className="w-4 h-4 text-white fill-white" />
                      Start Learning
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer inside the Dashboard */}
      <footer className="border-t border-slate-200 bg-white py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-left">
          {/* Logo & About */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-sm text-slate-955">No Mind English</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Designed to help students speak English naturally, confidently, and effortlessly by removing the habit of mental translation.
            </p>
          </div>

          {/* Social Channels Links */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-widest text-slate-900">Social Media</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href="https://chat.whatsapp.com/example"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                  Join WhatsApp Group
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/nomindenglish"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <InstagramIcon className="w-4 h-4 text-blue-500" />
                  Instagram Profile
                </a>
              </li>
              <li>
                <a
                  href="https://youtube.com/c/nomindenglish"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <YoutubeIcon className="w-4 h-4 text-blue-500" />
                  YouTube Channel
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Support */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-widest text-slate-900">Contact & Support</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href="mailto:support@nomindenglish.com"
                  className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <Mail className="w-4 h-4 text-blue-500" />
                  support@nomindenglish.com
                </a>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <Globe className="w-4 h-4 text-blue-500" />
                  Get in Touch (Contact Page)
                </Link>
              </li>
            </ul>
          </div>

          {/* Help Desk */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-widest text-slate-900">Help Desk</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link
                  href="/help"
                  className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-blue-500" />
                  Help & Service Center
                </Link>
              </li>
              <li className="text-[11px] text-slate-400">
                Operating Hours: 9:00 AM - 6:00 PM IST
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto mt-10 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-450 gap-4">
          <p>&copy; {new Date().getFullYear()} No Mind English Speaking. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
