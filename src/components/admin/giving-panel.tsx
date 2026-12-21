"use client";

import { useEffect, useState } from "react";
import { Check, Landmark, Save } from "lucide-react";
import type { GivingDetails } from "@/lib/content-types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PanelProps } from "./types";
import { Field, Spinner, TextInput, Toggle, cardClass } from "./ui";

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="shrink-0 text-[12px] text-subtle">{label}</span>
      <span className="min-w-0 truncate text-[13px] font-medium text-foreground">
        {value}
      </span>
    </div>
  );
}

export function GivingPanel({
  content,
  saving,
  onSave,
  onDirtyChange,
  notify,
}: PanelProps) {
  const [draft, setDraft] = useState<GivingDetails>(content.giving);
  const [baseline, setBaseline] = useState(JSON.stringify(content.giving));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setDraft(content.giving);
    setBaseline(JSON.stringify(content.giving));
  }, [content.giving]);

  const dirty = JSON.stringify(draft) !== baseline;

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    return () => onDirtyChange(false);
  }, [onDirtyChange]);

  const update = (patch: Partial<GivingDetails>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      if (!Object.keys(prev).length) return prev;
      const next = { ...prev };
      for (const key of Object.keys(patch)) delete next[key];
      return next;
    });
  };

  const save = async () => {
    const nextErrors: Record<string, string> = {};
    if (draft.configured) {
      if (!draft.bankName.trim()) nextErrors.bankName = "Enter the bank name.";
      if (!draft.accountName.trim())
        nextErrors.accountName = "Enter the account name.";
      if (!draft.accountNumber.trim())
        nextErrors.accountNumber = "Enter the account number.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      notify("Complete the highlighted fields before publishing.", "error");
      return;
    }
    await onSave(
      {
        ...content,
        giving: {
          configured: draft.configured,
          bankName: draft.bankName.trim(),
          accountName: draft.accountName.trim(),
          accountNumber: draft.accountNumber.trim(),
          referenceNote: draft.referenceNote.trim(),
        },
      },
      draft.configured
        ? "Giving details are live on /give."
        : "Giving details saved as pending.",
    );
  };

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.25rem]">
            Giving
          </h1>
          <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
            Bank transfer details for the public{" "}
            <span className="font-medium text-foreground">/give</span> page.
            While publishing is off, givers see a calm “details coming soon”
            notice.
          </p>
        </div>
        <div className="flex shrink-0">
          <Button size="md" onClick={save} disabled={!dirty || saving}>
            {saving ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              <>
                <Save aria-hidden="true" className="size-4" />
                Save changes
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-12">
        {/* Form */}
        <section className={cn(cardClass, "p-5 sm:p-6 lg:col-span-7")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-foreground">
              Bank transfer
            </h2>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-medium",
                draft.configured
                  ? "bg-green-soft text-green"
                  : "bg-accent-soft text-accent",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  draft.configured ? "bg-green" : "bg-accent",
                )}
              />
              {draft.configured ? "Live on /give" : "Pending"}
            </span>
          </div>

          <div className="mt-4 rounded-2xl bg-surface-muted p-4">
            <Toggle
              checked={draft.configured}
              onChange={(value) => update({ configured: value })}
              label="Publish these bank details"
              description="Turn on once the account is confirmed. Givers will then see and copy the details on /give."
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field
              label="Bank name"
              htmlFor="g-bank"
              error={errors.bankName}
              className="sm:col-span-2"
            >
              <TextInput
                id="g-bank"
                value={draft.bankName}
                onChange={(event) => update({ bankName: event.target.value })}
                placeholder="e.g. First Bank of Nigeria"
                invalid={Boolean(errors.bankName)}
                autoComplete="off"
              />
            </Field>
            <Field
              label="Account name"
              htmlFor="g-account-name"
              error={errors.accountName}
            >
              <TextInput
                id="g-account-name"
                value={draft.accountName}
                onChange={(event) => update({ accountName: event.target.value })}
                placeholder="Mount Zion Assembly (RCCG)"
                invalid={Boolean(errors.accountName)}
                autoComplete="off"
              />
            </Field>
            <Field
              label="Account number"
              htmlFor="g-account-number"
              error={errors.accountNumber}
            >
              <TextInput
                id="g-account-number"
                value={draft.accountNumber}
                onChange={(event) =>
                  update({ accountNumber: event.target.value })
                }
                placeholder="0123456789"
                inputMode="numeric"
                invalid={Boolean(errors.accountNumber)}
                autoComplete="off"
              />
            </Field>
            <Field
              label="Reference note"
              htmlFor="g-note"
              optional
              hint="Shown under the account details — for example how to write a transfer description."
              className="sm:col-span-2"
            >
              <TextInput
                id="g-note"
                value={draft.referenceNote}
                onChange={(event) =>
                  update({ referenceNote: event.target.value })
                }
                placeholder="Please use your name as the transfer reference."
              />
            </Field>
          </div>

          <p className="mt-5 flex items-start gap-2 text-[12.5px] leading-relaxed text-subtle">
            <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-success" />
            Card details are never collected on the website — giving stays a
            simple, trustworthy bank transfer.
          </p>
        </section>

        {/* Preview */}
        <aside className="lg:col-span-5">
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className={cn(cardClass, "p-5")}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[15px] font-semibold text-foreground">
                  What givers see
                </h2>
                <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.1em] text-muted">
                  /give
                </span>
              </div>

              <div className="mt-3 rounded-2xl border border-border bg-surface p-4 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10.5px] font-medium text-accent">
                      Bank transfer
                    </p>
                    <p className="mt-1 text-[1.0625rem] font-semibold tracking-[-0.02em] text-foreground">
                      Give by bank transfer
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"
                  >
                    <Landmark className="size-4" />
                  </span>
                </div>

                {!draft.configured ? (
                  <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2.5 text-[12.5px] leading-relaxed text-foreground">
                    <span className="font-semibold">
                      Bank details coming soon.
                    </span>{" "}
                    Our account details are being confirmed and will be
                    published on this page shortly.
                  </p>
                ) : null}

                <div className="mt-3 divide-y divide-border rounded-xl border border-border px-3">
                  <PreviewRow
                    label="Bank"
                    value={
                      draft.configured
                        ? draft.bankName.trim() || "To be confirmed"
                        : "Coming soon"
                    }
                  />
                  <PreviewRow
                    label="Account name"
                    value={
                      draft.accountName.trim() ||
                      (draft.configured ? "To be confirmed" : "Coming soon")
                    }
                  />
                  <PreviewRow
                    label="Account number"
                    value={
                      draft.configured
                        ? draft.accountNumber.trim() || "To be confirmed"
                        : "Coming soon"
                    }
                  />
                </div>

                {draft.referenceNote.trim() ? (
                  <p className="mt-3 text-[12px] leading-relaxed text-muted">
                    {draft.referenceNote.trim()}
                  </p>
                ) : null}
              </div>

              <p className="mt-3 text-[12.5px] leading-relaxed text-subtle">
                Givers can copy the bank, account name and account number with
                one tap.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
