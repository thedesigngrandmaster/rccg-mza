import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, CloudOff } from "lucide-react";
import logo from "../../../public/rccg-mza-logo.png";

/**
 * Split-card frame shared by the Parish Studio login and first-run setup
 * screens.
 */
export function AdminAuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden bg-background">
      <div className="mx-auto flex min-h-dvh max-w-5xl items-center justify-center px-4 py-10 sm:px-6 md:py-16">
        <div className="grid w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-lift md:grid-cols-2">
          {/* Brand panel */}
          <div className="relative isolate hidden overflow-hidden bg-[#171160] p-9 text-white md:flex md:flex-col md:justify-between lg:p-11">
            <div className="flex items-center gap-3">
              <Image
                src={logo}
                alt=""
                width={48}
                height={48}
                className="size-11 object-contain"
              />
              <div>
                <p className="text-[15px] font-semibold leading-tight tracking-[-0.02em]">
                  Mount Zion Assembly
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-white/60">
                  Parish Studio
                </p>
              </div>
            </div>

            <div>
              <p className="text-balance text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[2.25rem]">
                Everything the church publishes, in one place.
              </p>
              <p className="mt-3 max-w-sm text-pretty text-[15px] leading-relaxed text-white/70">
                Sermons, events, announcements, the live links, giving details
                and the youth reading list, all managed by church staff.
              </p>
            </div>

            <ul className="space-y-2.5 text-[13px] text-white/70">
              {[
                "Publish sermons with covers and media links",
                "Share events and announcements right away",
                "Manage live links, giving details and books",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <Check
                    aria-hidden="true"
                    className="size-4 shrink-0 text-white/55"
                  />
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* Form panel */}
          <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-11">
            <div className="flex items-center gap-2.5 md:hidden">
              <Image
                src={logo}
                alt=""
                width={40}
                height={40}
                className="size-9 object-contain"
              />
              <div>
                <p className="text-sm font-semibold leading-tight tracking-[-0.02em] text-foreground">
                  Mount Zion Assembly
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-subtle">
                  Parish Studio
                </p>
              </div>
            </div>

            {children}

            <Link
              href="/"
              className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-full text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back to the website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StorageWarning() {
  return (
    <div
      role="alert"
      className="mt-5 rounded-xl bg-accent-soft px-4 py-3 text-[13px] leading-relaxed text-foreground"
    >
      <span className="font-semibold">Storage isn’t connected yet.</span> This
      deployment needs Vercel Blob (BLOB_STORE_ID) or Postgres (DATABASE_URL) in
      its hosting environment before Parish Studio can save anything. Connect
      one, redeploy, then reload this page.
    </div>
  );
}

/** Shown when /adb is signed in but storage cannot be reached right now. */
export function AdminStorageDown() {
  return (
    <AdminAuthShell>
      <span className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-accent-soft px-3 py-1.5 text-[12px] font-medium text-accent md:mt-0">
        <CloudOff aria-hidden="true" className="size-3.5" />
        Storage unreachable
      </span>
      <h1 className="mt-4 text-balance text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-foreground">
        Parish Studio can’t reach its storage
      </h1>
      <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-muted">
        The public website is still online. Your content has not been changed.
        Reload this page in a moment; if this keeps happening, check the
        storage connection in the hosting dashboard.
      </p>
    </AdminAuthShell>
  );
}
