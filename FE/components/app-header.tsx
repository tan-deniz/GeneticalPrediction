import Link from "next/link";
import { getUser } from "@/lib/session";
import { SidebarNav, type NavItem } from "./sidebar-nav";

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Ana sayfa" },
  { href: "/account", label: "Hesabım" },
  { href: "/predictions/new", label: "Yeni tahmin" },
  { href: "/predictions", label: "Geçmiş tahminler" },
];

const slot = "flex w-24 items-center";

function Brand() {
  return (
    <Link href="/" className="font-semibold text-cyan-300">
      GeneticalPrediction
    </Link>
  );
}

function Bar({ left, right }: { left?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950 px-2">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between">
        <div className={slot}>{left}</div>
        <Brand />
        <div className={`${slot} justify-end`}>{right}</div>
      </div>
    </header>
  );
}

// Yalnızca görünüm içindir; verinin korunması sayfalarda ve backend'dedir.
export async function AppHeader() {
  const user = await getUser();

  if (!user) {
    return (
      <Bar
        right={
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm hover:bg-slate-800">
            Giriş yap
          </Link>
        }
      />
    );
  }
  // Kişisel bilgilerini tamamlamamış kullanıcıya menü gösterilmez (her sayfa onu forma yönlendirir).
  if (!user.onboarded) return <Bar />;

  return (
    <Bar
      left={<SidebarNav items={NAV_ITEMS} />}
      right={
        <Link
          href="/settings"
          aria-label="Ayarlar"
          className="inline-flex size-11 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800"
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
          </svg>
        </Link>
      }
    />
  );
}

export function AppHeaderFallback() {
  return <Bar />;
}
