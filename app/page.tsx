import Link from "next/link";
import { GraduationCap, ArrowRight, BookOpen, Video, Award, ShieldAlert, Globe, MessageSquare, Mail, HelpCircle } from "lucide-react";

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

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col relative overflow-hidden selection:bg-blue-100 selection:text-blue-900">
      {/* Background soft blue grids/circles */}
      <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[50%] rounded-full bg-blue-100/30 blur-[130px] -z-10" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[50%] rounded-full bg-indigo-100/20 blur-[130px] -z-10" />

      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/10">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">
              No Mind English Speaking
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-xs font-bold px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md active:scale-[0.98] transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-4xl mx-auto z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-semibold mb-6">
          <Award className="w-4 h-4 text-blue-600" />
          Start your journey to fluent English speaking
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
          How to Learn <br />
          <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
            English Speaking
          </span>
        </h1>

        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mb-10 leading-relaxed">
          Think less, speak more. No Mind English Speaking helps you develop natural communication, real-life conversation fluency, and active pronunciation through structured video lessons.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/10 active:scale-[0.98] transition-all text-sm"
          >
            Go to Student Dashboard
            <ArrowRight className="w-4 h-4 text-white" />
          </Link>
          <Link
            href="/admin"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-2xl active:scale-[0.98] transition-all text-sm shadow-sm"
          >
            <ShieldAlert className="w-4 h-4 text-slate-600" />
            Admin Panel
          </Link>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-24">
          <div className="p-6 bg-white border border-slate-200/80 rounded-2xl text-left shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2 text-sm uppercase tracking-wider">Fluent Curriculum</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Courses are designed in logical progression from basics to advanced English conversation skills.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200/80 rounded-2xl text-left shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <Video className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2 text-sm uppercase tracking-wider">Interactive Lessons</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Watch speaking instructions and mock conversations. Accumulate 60 seconds of study to complete a lesson.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200/80 rounded-2xl text-left shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <Award className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2 text-sm uppercase tracking-wider">Completion Awards</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Earn a verified speaking certificate upon completing 70% or more of the course content.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12 px-6 mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-left">
          {/* Logo & About */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-sm text-slate-950">No Mind English</span>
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
        <div className="max-w-7xl mx-auto mt-10 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-455 gap-4">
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
