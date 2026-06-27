"use client";

import { ReactNode } from "react";
import { Toaster } from "react-hot-toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      <Toaster 
        position="top-center" 
        toastOptions={{
          className: 'bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-xl font-medium text-sm px-4 py-3',
          duration: 4000,
        }}
      />
      {children}
    </>
  );
}
