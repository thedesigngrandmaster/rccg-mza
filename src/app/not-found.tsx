import { ArrowLeft, Play } from "lucide-react";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center md:px-8 md:py-36">
          <h1 className="text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
            This page has wandered off.
          </h1>
          <p className="mt-3.5 text-pretty text-[15px] leading-relaxed text-muted">
            The link may be old or mistyped — but the latest sermon is always
            one tap away.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button href="/" size="lg">
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back to home
            </Button>
            <Button href="/sermons" variant="secondary" size="lg">
              <Play aria-hidden="true" className="size-4 fill-current" />
              Watch a sermon
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
      <MobileTabBar />
    </>
  );
}
