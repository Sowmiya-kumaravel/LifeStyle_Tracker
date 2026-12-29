import type { ReactNode } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { MainNav } from "./MainNav";
import { MoonlightToggle } from "./MoonlightToggle";

export const themeCookie = "lifestyle-theme";

export async function readTheme() {
  const saved = (await cookies()).get(themeCookie)?.value;
  return saved === "light" || saved === "dark" ? saved : "system";
}

export async function AppFrame({ sidebar, children }: { sidebar?: ReactNode; children: ReactNode }) {
  const theme = await readTheme();

  return (
    <div className="app-frame">
      <aside className="app-sidebar" aria-label="App">
        <div className="app-sidebar-top">
          <Link href="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M13.5 2 4 14h6l-.5 8L20 10h-6z" />
              </svg>
            </span>
            Lifestyle <span className="brand-year">2027</span>
          </Link>
          <MoonlightToggle preference={theme} cookieName={themeCookie} />
        </div>
        <MainNav />
        {sidebar && <div className="app-sidebar-extra">{sidebar}</div>}
      </aside>
      <main className="shell" id="content">{children}</main>
    </div>
  );
}
