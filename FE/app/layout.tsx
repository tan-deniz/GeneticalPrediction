import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeneticalPrediction",
  description: "Genetik özellik ve yatkınlık tahmini",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body className="bg-slate-950 text-white">
        <header className="border-b border-slate-800 px-4 py-4">
          <Link href="/" className="mx-auto block max-w-2xl font-semibold text-cyan-300">
            GeneticalPrediction
          </Link>
        </header>
        <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
