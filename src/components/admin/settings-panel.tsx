"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  MapPin,
  Plus,
  Radio,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import type { ServiceTime } from "@/types";
import type {
  AnnouncementSettings,
  LiveSettings,
  SiteAddress,
  SiteSettings,
} from "@/lib/content-types";
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/live/watch-live-buttons";
import { slugify } from "@/lib/content-utils";
import {
  LIVE_PLATFORMS,
  livePlatformInfo,
  validateLiveUrl,
  type LivePlatform,
} from "@/lib/live-platforms";
import { getLiveStatus } from "@/lib/live";
import { cn } from "@/lib/utils";
import type { PanelProps } from "./types";
import { Field, Select, Spinner, TextArea, TextInput, Toggle, cardClass } from "./ui";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function cloneSettings(settings: SiteSettings): SiteSettings {
  return JSON.parse(JSON.stringify(settings)) as SiteSettings;
}

function blankService(): ServiceTime {
  return {
    day: "Sunday",
    name: "",
    time: "",
    startLocal: "09:00",
    endLocal: "11:00",
    weekday: 0,
    note: "",
  };
}

function LivePreview({
  services,
  forceLive,
}: {
  services: ServiceTime[];
  forceLive: boolean;
}) {
  const [live, setLive] = useState<boolean | null>(null);
  useEffect(() => {
    const tick = () =>
      setLive(getLiveStatus(new Date(), services, forceLive).live);
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, [services, forceLive]);

  if (live === null) return null;
  return live ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-live px-2.5 py-1 text-[10.5px] font-medium text-live-foreground">
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-white"
      />
      Live right now
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-[10.5px] font-medium text-muted">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-subtle" />
      Offline right now
    </span>
  );
}

export function SettingsPanel({
  content,
  saving,
  onSave,
  onDirtyChange,
  notify,
}: PanelProps) {
  const [draft, setDraft] = useState<SiteSettings>(() =>
    cloneSettings(content.settings),
  );
  const [baseline, setBaseline] = useState(JSON.stringify(content.settings));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newPlatform, setNewPlatform] = useState<LivePlatform>("youtube");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const [liveError, setLiveError] = useState("");

  useEffect(() => {
    setDraft(cloneSettings(content.settings));
    setBaseline(JSON.stringify(content.settings));
  }, [content.settings]);

  const dirty = JSON.stringify(draft) !== baseline;

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    return () => onDirtyChange(false);
  }, [onDirtyChange]);

  const update = (patch: Partial<SiteSettings>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setErrors({});
  };

  const updateLive = (patch: Partial<LiveSettings>) =>
    update({ live: { ...draft.live, ...patch } });
  const updateAnnouncement = (patch: Partial<AnnouncementSettings>) =>
    update({ announcement: { ...draft.announcement, ...patch } });
  const updateAddress = (patch: Partial<SiteAddress>) =>
    update({ address: { ...draft.address, ...patch } });
  const updateService = (index: number, patch: Partial<ServiceTime>) =>
    update({
      services: draft.services.map((service, i) =>
        i === index ? { ...service, ...patch } : service,
      ),
    });

  const addLiveLink = () => {
    const check = validateLiveUrl(newPlatform, newLinkUrl);
    if (!check.ok) {
      setLiveError(check.error);
      return;
    }
    const duplicate = draft.live.links.some(
      (link) => link.platform === newPlatform && link.url === check.url,
    );
    if (duplicate) {
      setLiveError(
        `That ${livePlatformInfo(newPlatform).label} link is already in the list.`,
      );
      return;
    }
    let id = `${newPlatform}-live`;
    let n = 2;
    while (draft.live.links.some((link) => link.id === id)) {
      id = `${newPlatform}-live-${n++}`;
    }
    updateLive({
      links: [...draft.live.links, { id, platform: newPlatform, url: check.url }],
    });
    setNewLinkUrl("");
    setLiveError("");
    notify(`${livePlatformInfo(newPlatform).label} link confirmed and added.`);
  };

  const removeLiveLink = (id: string) => {
    updateLive({ links: draft.live.links.filter((link) => link.id !== id) });
    setLiveError("");
  };

  const regenerateAnnouncementId = () => {
    const base = slugify(draft.announcement.text).slice(0, 22) || "notice";
    updateAnnouncement({
      id: `${base}-${Math.random().toString(36).slice(2, 6)}`,
    });
  };

  const save = async () => {
    const nextErrors: Record<string, string> = {};
    draft.live.links.forEach((link, index) => {
      const check = validateLiveUrl(link.platform, link.url);
      if (!check.ok)
        nextErrors[`live-${index}`] =
          `${livePlatformInfo(link.platform).label}: ${check.error}`;
    });
    if (!draft.whatsapp.url.trim())
      nextErrors.whatsapp = "Add the WhatsApp community link.";
    if (!draft.address.street.trim())
      nextErrors.street = "Add the street address.";
    if (
      draft.announcement.text.trim() &&
      !draft.announcement.href.trim()
    )
      nextErrors.annHref = "Add where the announcement link should go.";
    draft.services.forEach((service, index) => {
      if (!service.name.trim())
        nextErrors[`svc-${index}-name`] = "Name this service.";
      if (!service.time.trim())
        nextErrors[`svc-${index}-time`] = "Add the display time.";
      if (service.startLocal >= service.endLocal)
        nextErrors[`svc-${index}-window`] =
          "The end time must be after the start time.";
    });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      notify("Please fix the highlighted fields.", "error");
      return;
    }

    const settings: SiteSettings = {
      services: draft.services.map((service) => ({
        ...service,
        day: service.day.trim() || "Sunday",
        name: service.name.trim(),
        time: service.time.trim(),
        note: service.note.trim(),
      })),
      live: {
        links: draft.live.links,
        forceLive: draft.live.forceLive,
      },
      announcement: {
        id: draft.announcement.id.trim() || slugify(draft.announcement.text) || "notice",
        text: draft.announcement.text.trim(),
        href: draft.announcement.href.trim(),
        linkLabel: draft.announcement.linkLabel.trim() || "Details",
      },
      whatsapp: { url: draft.whatsapp.url.trim() },
      address: {
        street: draft.address.street.trim(),
        area: draft.address.area.trim(),
        city: draft.address.city.trim(),
        country: draft.address.country.trim(),
      },
    };

    await onSave({ ...content, settings }, "Site settings saved.");
  };

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.25rem]">
            Site &amp; Live
          </h1>
          <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
            Streaming links, the live banner, service times, the homepage
            announcement, address and WhatsApp community — everything that
            isn’t a sermon, event or announcement.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {dirty ? (
            <span className="text-[12px] font-medium text-accent">
              Unsaved changes
            </span>
          ) : null}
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

      <div className="mt-7 space-y-5">
        {/* ------------------------------------------------ Live streaming */}
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent"
              >
                <Radio className="size-[18px]" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-foreground">
                  Live streaming links
                </h2>
                <p className="text-[12.5px] text-muted">
                  YouTube, Facebook and Mixlr buttons across the site.
                </p>
              </div>
            </div>
            <LivePreview
              services={draft.services}
              forceLive={draft.live.forceLive}
            />
          </div>

          {/* Existing links */}
          <ul className="mt-4 border-t border-border">
            {draft.live.links.map((link, index) => {
              const info = livePlatformInfo(link.platform);
              return (
                <li
                  key={link.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border py-3"
                >
                  <span className="inline-flex w-[122px] shrink-0 items-center gap-2 text-sm font-medium text-foreground">
                    <PlatformIcon
                      platform={link.platform}
                      className="size-4 shrink-0 text-muted"
                    />
                    {info.label}
                  </span>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 flex-1 truncate rounded text-[13px] text-muted underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.url.replace(/^https?:\/\//, "")}
                  </a>
                  <button
                    type="button"
                    onClick={() => removeLiveLink(link.id)}
                    aria-label={`Remove ${info.label} link`}
                    title="Remove link"
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                  {errors[`live-${index}`] ? (
                    <p className="w-full text-[12.5px] text-danger">
                      {errors[`live-${index}`]}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {draft.live.links.length === 0 ? (
            <p className="mt-3 text-[13px] text-muted">
              No live links yet. Add one below and its button will appear on the
              homepage and in the live banner.
            </p>
          ) : null}

          {/* Add a link: choose the platform first, then a URL that matches it */}
          <div className="mt-5 rounded-2xl bg-surface-muted p-4">
            <p className="text-sm font-medium text-foreground">Add a live link</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
              First choose the platform, then paste its link. Each link is
              checked against the platform you selected before it can be added.
            </p>
            <div className="mt-3">
              <p
                id="live-platform-label"
                className="mb-1.5 text-[13px] font-medium text-foreground"
              >
                Platform
              </p>
              <div
                role="radiogroup"
                aria-labelledby="live-platform-label"
                className="flex flex-wrap gap-2"
              >
                {LIVE_PLATFORMS.map((platform) => {
                  const active = newPlatform === platform.id;
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setNewPlatform(platform.id);
                        setLiveError("");
                      }}
                      className={cn(
                        "inline-flex h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                        active
                          ? "border-[color:var(--brand)] bg-brand-soft text-brand shadow-soft"
                          : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
                      )}
                    >
                      <PlatformIcon
                        platform={platform.id}
                        className="size-4 shrink-0"
                      />
                      {platform.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
              <Field
                label={`${livePlatformInfo(newPlatform).label} link`}
                htmlFor="live-url"
                error={liveError || undefined}
                hint={
                  liveError
                    ? undefined
                    : `Expected: ${livePlatformInfo(newPlatform).hostHint}`
                }
              >
                <TextInput
                  id="live-url"
                  value={newLinkUrl}
                  onChange={(event) => {
                    setNewLinkUrl(event.target.value);
                    if (liveError) setLiveError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addLiveLink();
                    }
                  }}
                  placeholder={livePlatformInfo(newPlatform).placeholder}
                  inputMode="url"
                  invalid={Boolean(liveError)}
                />
              </Field>
              <div className="sm:pt-[25px]">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  className="h-11 w-full sm:w-auto"
                  onClick={addLiveLink}
                >
                  <Plus aria-hidden="true" className="size-4" />
                  Add link
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-surface-muted p-4">
            <Toggle
              checked={draft.live.forceLive}
              onChange={(value) => updateLive({ forceLive: value })}
              label="Force the live banner on"
              description="Shows “We're live now” on every visit regardless of the schedule, useful for special services. Remember to switch it off afterwards."
            />
          </div>

          <p className="mt-3 text-[12.5px] leading-relaxed text-subtle">
            Otherwise the banner appears automatically during each service
            window below (Lagos time). Tip: add{" "}
            <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[11.5px] text-foreground">
              ?live=1
            </code>{" "}
            to any page URL to preview the live state without changing
            settings.
          </p>
        </section>

        {/* ------------------------------------------------ Service times */}
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand"
              >
                <Clock className="size-[18px]" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-foreground">
                  Service times
                </h2>
                <p className="text-[12.5px] text-muted">
                  Shown on the homepage, visit, contact, events and footer.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {draft.services.map((service, index) => (
              <div
                key={index}
                className="rounded-2xl border border-border p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-medium text-subtle">
                    Service {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      update({
                        services: draft.services.filter(
                          (_, i) => i !== index,
                        ),
                      })
                    }
                    disabled={draft.services.length <= 1}
                    aria-label={`Remove ${service.name || `service ${index + 1}`}`}
                    title={
                      draft.services.length <= 1
                        ? "Keep at least one service"
                        : "Remove service"
                    }
                    className="inline-flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </div>

                <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <Field
                    label="Name"
                    htmlFor={`svc-${index}-name`}
                    error={errors[`svc-${index}-name`]}
                    className="sm:col-span-2 lg:col-span-1"
                  >
                    <TextInput
                      id={`svc-${index}-name`}
                      value={service.name}
                      onChange={(event) =>
                        updateService(index, { name: event.target.value })
                      }
                      placeholder="Sunday Worship"
                      invalid={Boolean(errors[`svc-${index}-name`])}
                    />
                  </Field>
                  <Field label="Day label" htmlFor={`svc-${index}-day`}>
                    <TextInput
                      id={`svc-${index}-day`}
                      value={service.day}
                      onChange={(event) =>
                        updateService(index, { day: event.target.value })
                      }
                      placeholder="Sunday"
                    />
                  </Field>
                  <Field
                    label="Display time"
                    htmlFor={`svc-${index}-time`}
                    error={errors[`svc-${index}-time`]}
                  >
                    <TextInput
                      id={`svc-${index}-time`}
                      value={service.time}
                      onChange={(event) =>
                        updateService(index, { time: event.target.value })
                      }
                      placeholder="9:00am – 11:00am"
                      invalid={Boolean(errors[`svc-${index}-time`])}
                    />
                  </Field>
                  <Field
                    label="Starts (Lagos)"
                    htmlFor={`svc-${index}-start`}
                  >
                    <TextInput
                      id={`svc-${index}-start`}
                      type="time"
                      value={service.startLocal}
                      onChange={(event) =>
                        updateService(index, { startLocal: event.target.value })
                      }
                    />
                  </Field>
                  <Field label="Ends (Lagos)" htmlFor={`svc-${index}-end`}>
                    <TextInput
                      id={`svc-${index}-end`}
                      type="time"
                      value={service.endLocal}
                      onChange={(event) =>
                        updateService(index, { endLocal: event.target.value })
                      }
                    />
                  </Field>
                  <Field label="Weekday" htmlFor={`svc-${index}-weekday`}>
                    <Select
                      id={`svc-${index}-weekday`}
                      value={String(service.weekday)}
                      onChange={(event) =>
                        updateService(index, {
                          weekday: Number(event.target.value),
                        })
                      }
                    >
                      {WEEKDAYS.map((day, value) => (
                        <option key={day} value={value}>
                          {day}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    label="Short note"
                    htmlFor={`svc-${index}-note`}
                    optional
                    className="sm:col-span-2 lg:col-span-3"
                  >
                    <TextInput
                      id={`svc-${index}-note`}
                      value={service.note}
                      onChange={(event) =>
                        updateService(index, { note: event.target.value })
                      }
                      placeholder="Worship, the Word, and fellowship"
                    />
                  </Field>
                </div>

                {errors[`svc-${index}-window`] ? (
                  <p className="mt-2 text-[12.5px] text-danger">
                    {errors[`svc-${index}-window`]}
                  </p>
                ) : null}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              update({ services: [...draft.services, blankService()] })
            }
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong px-4 py-3 text-sm font-medium text-muted transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus aria-hidden="true" className="size-4" />
            Add service
          </button>

          <p className="mt-3 text-[12.5px] leading-relaxed text-subtle">
            Start, end and weekday drive the automatic live indicator (Lagos
            time, UTC+1). The display time is what visitors read.
          </p>
        </section>

        {/* ------------------------------------------------ Address & WhatsApp */}
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand"
            >
              <MapPin className="size-[18px]" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">
                Address &amp; WhatsApp
              </h2>
              <p className="text-[12.5px] text-muted">
                Used on contact, visit, directions and the footer.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field
              label="Street"
              htmlFor="addr-street"
              error={errors.street}
              className="sm:col-span-2 lg:col-span-1"
            >
              <TextInput
                id="addr-street"
                value={draft.address.street}
                onChange={(event) =>
                  updateAddress({ street: event.target.value })
                }
                placeholder="38 Ehi Street"
                invalid={Boolean(errors.street)}
              />
            </Field>
            <Field label="Area" htmlFor="addr-area">
              <TextInput
                id="addr-area"
                value={draft.address.area}
                onChange={(event) =>
                  updateAddress({ area: event.target.value })
                }
                placeholder="Ijeshatedo, Surulere"
              />
            </Field>
            <Field label="City / postal" htmlFor="addr-city">
              <TextInput
                id="addr-city"
                value={draft.address.city}
                onChange={(event) =>
                  updateAddress({ city: event.target.value })
                }
                placeholder="Lagos 101282"
              />
            </Field>
            <Field label="Country" htmlFor="addr-country">
              <TextInput
                id="addr-country"
                value={draft.address.country}
                onChange={(event) =>
                  updateAddress({ country: event.target.value })
                }
                placeholder="Nigeria"
              />
            </Field>
            <Field
              label="WhatsApp community link"
              htmlFor="whatsapp-url"
              error={errors.whatsapp}
              hint="Invite link for the parish WhatsApp community."
              className="sm:col-span-2"
            >
              <TextInput
                id="whatsapp-url"
                value={draft.whatsapp.url}
                onChange={(event) =>
                  update({ whatsapp: { url: event.target.value } })
                }
                placeholder="https://chat.whatsapp.com/…"
                inputMode="url"
                invalid={Boolean(errors.whatsapp)}
              />
            </Field>
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-subtle">
            The directions button is generated automatically from the address
            above. No email address is displayed anywhere on the site.
          </p>
        </section>

        {/* ------------------------------------------------ Announcement bar */}
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent"
              >
                <RefreshCw className="size-[18px]" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-foreground">
                  Homepage announcement bar
                </h2>
                <p className="text-[12.5px] text-muted">
                  The slim strip at the very top of the homepage.
                </p>
              </div>
            </div>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[10.5px] font-medium",
                draft.announcement.text.trim()
                  ? "bg-green-soft text-green"
                  : "bg-surface-muted text-muted",
              )}
            >
              {draft.announcement.text.trim() ? "Visible" : "Hidden"}
            </span>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
            <Field
              label="Message"
              htmlFor="ann-text"
              hint="Leave empty to hide the bar completely."
              className="sm:col-span-2 lg:col-span-12"
            >
              <TextArea
                id="ann-text"
                rows={2}
                value={draft.announcement.text}
                onChange={(event) =>
                  updateAnnouncement({ text: event.target.value })
                }
                placeholder="Christmas Eve Carol Service, Thursday 24 December, 6:00 pm"
                className="min-h-[72px]"
              />
            </Field>
            <Field
              label="Link path"
              htmlFor="ann-href"
              error={errors.annHref}
              hint="Usually an event or page, e.g. /community/events#christmas-eve-carols"
              className="sm:col-span-2 lg:col-span-6"
            >
              <TextInput
                id="ann-href"
                value={draft.announcement.href}
                onChange={(event) =>
                  updateAnnouncement({ href: event.target.value })
                }
                placeholder="/community/events"
                invalid={Boolean(errors.annHref)}
              />
            </Field>
            <Field
              label="Link label"
              htmlFor="ann-label"
              className="lg:col-span-3"
            >
              <TextInput
                id="ann-label"
                value={draft.announcement.linkLabel}
                onChange={(event) =>
                  updateAnnouncement({ linkLabel: event.target.value })
                }
                placeholder="Details"
              />
            </Field>
            <Field
              label="Message ID"
              htmlFor="ann-id"
              hint="Change when publishing new news to re-show the bar."
              className="sm:col-span-2 lg:col-span-3"
            >
              <div className="flex gap-2">
                <TextInput
                  id="ann-id"
                  value={draft.announcement.id}
                  onChange={(event) =>
                    updateAnnouncement({
                      id: slugify(event.target.value) || event.target.value,
                    })
                  }
                  placeholder="carols-2026"
                  className="font-mono text-[13px]"
                />
                <button
                  type="button"
                  onClick={regenerateAnnouncementId}
                  aria-label="Generate a new message ID"
                  title="Generate a new message ID"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-muted transition-colors hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RefreshCw aria-hidden="true" className="size-4" />
                </button>
              </div>
            </Field>
          </div>

          {draft.announcement.text.trim() ? (
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-medium text-subtle">
                Preview
              </p>
              <div className="rounded-xl bg-[#171160] px-4 py-3 text-center text-[13px] leading-snug text-white">
                <span>{draft.announcement.text}</span>
                <span className="ml-2 whitespace-nowrap font-semibold underline decoration-white/45 underline-offset-4">
                  {draft.announcement.linkLabel || "Details"} →
                </span>
                <span className="ml-3 text-white/50">×</span>
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {/* Bottom save */}
      <div className="mt-6 flex flex-col-reverse items-start justify-between gap-3 sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 text-[12.5px] text-subtle">
          <Check aria-hidden="true" className="size-3.5 text-success" />
          Changes go live immediately after saving.
        </p>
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
  );
}
