import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { SiteFooter } from "@/components/layout/site-footer";
import { getContent } from "@/lib/content";

/** Public website chrome. The hidden /adb admin lives outside this group. */
// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { settings } = await getContent();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-cta focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-cta-foreground focus:shadow-lift"
      >
        Skip to content
      </a>
      <SiteChrome announcement={settings.announcement} />
      <main id="main">{children}</main>
      <SiteFooter />
      <MobileTabBar />
    </>
  );
}
