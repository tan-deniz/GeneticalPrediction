import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader, AppHeaderFallback } from "@/components/app-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeneticalPrediction",
  description: "Genetik özellik ve yatkınlık tahmini",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body className="bg-slate-950 text-white">
        <Suspense fallback={<AppHeaderFallback />}>
          <AppHeader />
        </Suspense>
        <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
