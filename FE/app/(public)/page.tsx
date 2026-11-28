import Link from "next/link";
import { redirect } from "next/navigation";
import { DnaArt, LogoMark, Wordmark } from "@/components/brand";
import { limeLinkClass } from "@/components/auth-ui";
import { getUser } from "@/lib/session";

// Kapak sayfası: giriş yapmamış ziyaretçinin ilk gördüğü ekran. Giriş yapmışlar doğrudan hesabına gider.
export default async function CoverPage() {
  if (await getUser()) redirect("/dashboard");

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-ink">
      {/* Mobil: sarmal üstte, alta doğru solar. Masaüstü: iki yanda. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[55%] opacity-70 md:hidden"
        style={{ maskImage: "linear-gradient(to bottom, black 55%, transparent)" }}
      >
        <DnaArt className="size-full" />
      </div>
      <DnaArt className="pointer-events-none absolute inset-y-0 left-0 hidden h-full w-[32%] opacity-60 md:block" />
      <DnaArt className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[32%] -scale-x-100 opacity-60 md:block" />

      <main className="relative mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-end px-8 pb-10 pt-[55dvh] text-center md:justify-center md:pt-10">
        <p className="mb-6 text-xl font-bold text-lime">Hoş geldiniz</p>
        <LogoMark className="mb-5 size-20" />
        <h1>
          <Wordmark className="text-4xl md:text-5xl" />
        </h1>
        <p className="mt-4 max-w-xs text-sm text-white/75">
          Kendi ve ailenizin bilgilerine göre olası genetik özellikleri ve yatkınlıkları keşfedin.
        </p>

        <div className="mt-10 flex w-full flex-col items-center gap-4">
          <Link
            href="/login"
            className="flex min-h-12 w-full max-w-60 items-center justify-center rounded-full bg-lime px-8 font-semibold text-ink outline-offset-4 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white"
          >
            Başla
          </Link>
          <p className="text-sm text-white/75">
            Hesabınız yok mu?{" "}
            <Link href="/register" className={limeLinkClass}>
              Kayıt olun
            </Link>
          </p>
        </div>

        <p className="mt-10 text-xs text-white/50">Sonuçlar istatistiksel tahmindir, tıbbi teşhis değildir.</p>
      </main>
    </div>
  );
}
