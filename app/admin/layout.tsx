import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { GraduationCap, LayoutDashboard, ArrowLeft, BookOpen } from "lucide-react";
import { SignOutButton } from "../(dashboard)/dashboard/SignOutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    redirect("/login");
  }

  // Ensure role is admin
  const role = clerkUser.publicMetadata?.role;
  if (role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-800 selection:bg-blue-100 selection:text-blue-900">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 shrink-0 flex flex-col md:h-screen sticky top-0 z-30 shadow-sm">
        {/* Sidebar Header */}
        <div className="h-16 border-b border-slate-200 px-6 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/10">
              <GraduationCap className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-bold text-sm tracking-tight text-slate-900">
              No Mind English
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1.5">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-4 py-3 bg-blue-50 border-l-4 border-l-blue-600 text-blue-700 font-bold rounded-r-xl text-sm transition-all"
          >
            <LayoutDashboard className="w-4.5 h-4.5 text-blue-600" />
            Admin Dashboard
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 hover:text-slate-800 rounded-xl text-sm transition-all font-semibold"
          >
            <ArrowLeft className="w-4.5 h-4.5 text-slate-400" />
            Student View
          </Link>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="min-w-0">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Logged in as,</p>
            <p className="text-xs font-semibold text-slate-700 truncate">
              {clerkUser.firstName || clerkUser.emailAddresses[0]?.emailAddress}
            </p>
          </div>
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto md:h-screen">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
