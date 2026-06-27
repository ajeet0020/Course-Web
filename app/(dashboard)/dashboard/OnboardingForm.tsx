"use client";

import { useState } from "react";
import { GraduationCap, Shield, User, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface OnboardingFormProps {
  userId: string;
  email: string;
  defaultName: string;
}

export function OnboardingForm({ userId, email, defaultName }: OnboardingFormProps) {
  const [role, setRole] = useState<"student" | "admin">("student");
  const [name, setName] = useState(defaultName);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          name,
          email,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      toast.success("Profile completed successfully!");
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Mesh glow effects */}
      <div className="absolute top-[-30%] left-[-20%] w-[70%] h-[70%] rounded-full bg-blue-100/20 blur-[150px] -z-10" />
      <div className="absolute bottom-[-30%] right-[-20%] w-[70%] h-[70%] rounded-full bg-blue-100/20 blur-[150px] -z-10" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        <div className="flex items-center justify-center gap-2.5 mb-2">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/10">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            No Mind English Speaking
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl relative space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Complete Your Profile
            </h2>
            <p className="text-slate-500 text-sm">
              Please choose your name and account role to get started.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Input */}
            <div className="space-y-1.5">
              <label className="text-slate-600 font-semibold text-xs uppercase tracking-wider block">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
                className="w-full border border-slate-200 focus:border-blue-500 focus:ring-0 bg-white rounded-2xl py-3 px-4 text-slate-950 placeholder-slate-400 transition-all text-sm shadow-sm"
              />
            </div>

            {/* Email (Readonly) */}
            <div className="space-y-1.5">
              <label className="text-slate-450 font-semibold text-xs uppercase tracking-wider block">
                Email Address (Verified)
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full border border-slate-100 bg-slate-50 rounded-2xl py-3 px-4 text-slate-400 cursor-not-allowed text-sm"
              />
            </div>

            {/* Role Card Selectors */}
            <div className="space-y-2">
              <label className="text-slate-600 font-semibold text-xs uppercase tracking-wider block">
                Choose Your Role
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole("student")}
                  className={`flex flex-col items-center gap-3 p-4 rounded-2xl border text-center transition-all ${
                    role === "student"
                      ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-500/10"
                      : "border-slate-200 bg-white hover:border-slate-350 text-slate-500"
                  }`}
                >
                  <User className="w-6 h-6" />
                  <div className="text-xs font-bold uppercase tracking-wider">
                    Student
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("admin")}
                  className={`flex flex-col items-center gap-3 p-4 rounded-2xl border text-center transition-all ${
                    role === "admin"
                      ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-500/10"
                      : "border-slate-200 bg-white hover:border-slate-350 text-slate-500"
                  }`}
                >
                  <Shield className="w-6 h-6" />
                  <div className="text-xs font-bold uppercase tracking-wider">
                    Admin
                  </div>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl py-3 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-6 text-sm shadow-md shadow-blue-500/10"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Setting up...
                </>
              ) : (
                "Complete Setup"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
