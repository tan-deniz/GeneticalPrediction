import { Suspense } from "react";
import { AppHeader, AppHeaderFallback } from "@/components/app-header";

// Üst çubuklu, içerik sütunlu düzen: giriş yapmış kullanıcının sayfaları ve yasal metinler.
export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Suspense fallback={<AppHeaderFallback />}>
        <AppHeader />
      </Suspense>
      <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">{children}</main>
    </>
  );
}
