import { SignUp } from "@clerk/nextjs";
import { GraduationCap } from "lucide-react";

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle blue mesh background glows */}
      <div className="absolute top-[-30%] right-[-20%] w-[70%] h-[70%] rounded-full bg-blue-100/30 blur-[150px] -z-10" />
      <div className="absolute bottom-[-30%] left-[-20%] w-[70%] h-[70%] rounded-full bg-blue-100/30 blur-[150px] -z-10" />

      {/* Logo */}
      <div className="flex items-center justify-center gap-2.5 mb-8">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/10">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900">
          No Mind English Speaking
        </span>
      </div>

      {/* Card containing SignUp */}
      <div className="w-full max-w-[420px] bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 relative z-10">
        <SignUp 
          routing="path"
          path="/signup"
          signInUrl="/login"
          appearance={{
            variables: {
              colorPrimary: '#2563eb',
              colorBackground: '#ffffff',
              colorInputBackground: '#ffffff',
              colorInputText: '#0f172a',
              colorText: '#0f172a',
              colorTextSecondary: '#475569',
              colorDanger: '#ef4444',
            },
            elements: {
              rootBox: 'w-full',
              cardBox: 'w-full shadow-none',
              card: 'shadow-none bg-transparent p-0 border-0 m-0 w-full',
              headerTitle: 'text-xl font-bold tracking-tight text-slate-900',
              headerSubtitle: 'text-slate-500 text-sm',
              socialButtonsBlockButton: 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl transition-all',
              formButtonPrimary: 'bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl py-3 transition-all shadow-md shadow-blue-500/10',
              formFieldInput: 'border-slate-200 focus:border-blue-500 focus:ring-0 bg-white rounded-xl py-2.5 text-slate-900 placeholder-slate-400 transition-all text-sm',
              footerActionLink: 'text-blue-600 hover:text-blue-500 font-semibold',
              footer: 'text-center',
              dividerLine: 'bg-slate-200',
              dividerText: 'text-slate-400 text-xs uppercase tracking-wider',
              formFieldLabel: 'text-slate-600 font-medium text-xs',
              identityPreviewText: 'text-slate-800',
              identityPreviewEditButtonIcon: 'text-blue-600',
            }
          }}
        />
      </div>
    </div>
  );
}
