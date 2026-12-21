import { Brand } from "@/components/ui/brand";
import { DesktopNav } from "./desktop-nav";
import { HeaderPill } from "./header-pill";
import { ThemeToggle } from "./theme-toggle";

/**
 * Floating pill navigation. The header wrapper stays transparent; the pill
 * itself is solid white at the top and turns glassy with a blur once the
 * visitor scrolls past the hero (see HeaderPill).
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <HeaderPill>
        <Brand size="sm" className="min-w-0 pl-0.5" />
        <div className="flex shrink-0 items-center gap-1">
          <DesktopNav />
          <ThemeToggle className="size-10" />
        </div>
      </HeaderPill>
    </header>
  );
}
