import type { Metadata } from "next";
import {
  HeartHandshake,
  Landmark,
  MessageCircle,
} from "lucide-react";
import { CopyField } from "@/components/give/copy-field";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { givingNotes } from "@/data/give";
import { getContent } from "@/lib/content";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Give",
  description:
    "Give to Mount Zion Assembly (RCCG), Surulere, Lagos. Simple, secure bank transfer details for tithes and offerings.",
  alternates: { canonical: "/give" },
};

const noteIcons = [Landmark, HeartHandshake, MessageCircle];

export default async function GivePage() {
  const { giving, settings } = await getContent();
  const { configured, bankName, accountName, accountNumber, referenceNote } =
    giving;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-12">
      <header className="max-w-2xl">
        <h1 className="text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
          A simple way to give
        </h1>
        <p className="mt-3.5 max-w-xl text-pretty text-[15px] leading-relaxed text-muted md:text-base">
          Thank you for partnering with Mount Zion Assembly. Your tithes and
          offerings help sustain worship, outreach, and care for our community
          in Surulere and beyond.
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Bank transfer details */}
        <section
          aria-labelledby="bank-giving-title"
          className="lg:col-span-7"
        >
          <div className="flex items-start justify-between gap-4">
            <h2
              id="bank-giving-title"
              className="text-[1.5rem] font-semibold leading-tight tracking-[-0.025em] text-foreground md:text-[1.75rem]"
            >
              Give by bank transfer
            </h2>
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"
            >
              <Landmark className="size-5" />
            </span>
          </div>

          {!configured ? (
            <div
              role="note"
              className="mt-5 rounded-xl bg-accent-soft px-4 py-3.5 text-sm leading-relaxed text-foreground"
            >
              <span className="font-semibold">Bank details coming soon.</span>{" "}
              Our account details are being confirmed and will be published on
              this page shortly. Thank you for your patience.
            </div>
          ) : null}

          <div className="mt-5 divide-y divide-border border-y border-border">
            <CopyField
              label="Bank"
              value={configured ? bankName : ""}
              placeholder={configured ? "To be confirmed" : "Coming soon"}
            />
            <CopyField
              label="Account name"
              value={accountName}
              placeholder={configured ? "To be confirmed" : "Coming soon"}
            />
            <CopyField
              label="Account number"
              value={configured ? accountNumber : ""}
              placeholder={configured ? "To be confirmed" : "Coming soon"}
            />
          </div>

          {referenceNote ? (
            <p className="mt-4 text-pretty text-sm leading-relaxed text-muted">
              {referenceNote}
            </p>
          ) : null}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-sm text-[13px] leading-relaxed text-subtle">
              Tithes, offerings, and special seeds are all received through the
              same account.
            </p>
            {!configured ? (
              <Button
                href={settings.whatsapp.url}
                external
                variant="secondary"
                size="sm"
                className="shrink-0 self-start sm:self-auto"
              >
                <WhatsAppIcon className="size-4 text-green" />
                Get updates on WhatsApp
              </Button>
            ) : null}
          </div>
        </section>

        {/* Notes + scripture */}
        <aside className="lg:col-span-5">
          <div className="border-t border-border pt-6">
            <h2 className="text-[15px] font-semibold text-foreground">
              Helpful to know
            </h2>
            <ul className="mt-4 space-y-4">
              {givingNotes.map((note, index) => {
                const Icon = noteIcons[index % noteIcons.length];
                return (
                  <li key={note.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-foreground">
                        {note.title}
                      </span>
                      <span className="mt-0.5 block text-pretty text-[13.5px] leading-relaxed text-muted">
                        {note.detail}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <figure className="mt-8 border-t border-border pt-6">
            <blockquote className="text-pretty text-[1.0625rem] font-medium leading-relaxed text-foreground">
              “Each of you should give what you have decided in your heart to
              give, not reluctantly or under compulsion, for God loves a
              cheerful giver.”
            </blockquote>
            <figcaption className="mt-2 text-[13px] text-muted">
              2 Corinthians 9:7
            </figcaption>
          </figure>
        </aside>
      </div>
    </div>
  );
}
