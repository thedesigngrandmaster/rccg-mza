"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Film,
  Layers,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Sermon } from "@/types";
import { SermonVisual } from "@/components/sermons/sermon-visual";
import { Button } from "@/components/ui/button";
import { FacebookIcon, YouTubeIcon } from "@/components/ui/social-icons";
import { slugify, sortSermons } from "@/lib/content-utils";
import { cn, formatDate } from "@/lib/utils";
import type { PanelProps, SermonIntent } from "./types";
import {
  ConfirmDialog,
  Field,
  Select,
  Spinner,
  TextArea,
  TextInput,
  cardClass,
} from "./ui";

const NEW_SERIES = "__new";

interface SermonDraft {
  title: string;
  slug: string;
  slugTouched: boolean;
  speakerName: string;
  speakerRole: string;
  date: string;
  durationMinutes: string;
  series: string;
  newSeriesName: string;
  newSeriesStart: string;
  newSeriesDescription: string;
  topic: string;
  scripture: string;
  description: string;
  videoSrc: string;
  youtubeUrl: string;
  facebookUrl: string;
  coverImage: string;
  featured: boolean;
}

interface SeriesRow {
  orig: string | null;
  name: string;
  startDate: string;
  description: string;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function blankDraft(defaultSeries: string): SermonDraft {
  return {
    title: "",
    slug: "",
    slugTouched: false,
    speakerName: "Pastor Adeoye Destiny",
    speakerRole: "Lead Pastor",
    date: todayISO(),
    durationMinutes: "30",
    series: defaultSeries,
    newSeriesName: "",
    newSeriesStart: todayISO(),
    newSeriesDescription: "",
    topic: "",
    scripture: "",
    description: "",
    videoSrc: "",
    youtubeUrl: "",
    facebookUrl: "",
    coverImage: "",
    featured: false,
  };
}

function draftFromSermon(sermon: Sermon): SermonDraft {
  return {
    title: sermon.title,
    slug: sermon.slug,
    slugTouched: true,
    speakerName: sermon.speaker.name,
    speakerRole: sermon.speaker.role,
    date: sermon.date,
    durationMinutes: String(sermon.durationMinutes),
    series: sermon.series,
    newSeriesName: "",
    newSeriesStart: todayISO(),
    newSeriesDescription: "",
    topic: sermon.topic,
    scripture: sermon.scripture,
    description: sermon.description,
    videoSrc: sermon.videoSrc ?? "",
    youtubeUrl: sermon.youtubeUrl ?? "",
    facebookUrl: sermon.facebookUrl ?? "",
    coverImage: sermon.coverImage ?? "",
    featured: Boolean(sermon.featured),
  };
}

function mediaBadge(sermon: Sermon) {
  if (sermon.videoSrc)
    return {
      label: "Video",
      icon: <Film aria-hidden="true" className="size-3.5" />,
      tone: "bg-green-soft text-green",
    };
  if (sermon.youtubeUrl)
    return {
      label: "YouTube",
      icon: <YouTubeIcon className="size-3.5" />,
      tone: "bg-accent-soft text-accent",
    };
  if (sermon.facebookUrl)
    return {
      label: "Facebook",
      icon: <FacebookIcon className="size-3.5" />,
      tone: "bg-brand-soft text-brand",
    };
  return {
    label: "No media yet",
    icon: <AlertCircle aria-hidden="true" className="size-3.5" />,
    tone: "bg-surface-muted text-muted",
  };
}

export function SermonsPanel({
  content,
  saving,
  onSave,
  onDirtyChange,
  notify,
  uploadFile,
  intent,
  onIntentHandled,
}: PanelProps & {
  intent: SermonIntent;
  onIntentHandled: () => void;
}) {
  const [view, setView] = useState<"list" | "edit">("list");
  const [originalSlug, setOriginalSlug] = useState<string | null>(null);
  const [draft, setDraft] = useState<SermonDraft | null>(null);
  const [baseline, setBaseline] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Sermon | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [seriesDraft, setSeriesDraft] = useState<SeriesRow[] | null>(null);
  const [savingSeries, setSavingSeries] = useState(false);

  const dirty =
    view === "edit" &&
    draft !== null &&
    baseline !== "" &&
    JSON.stringify(draft) !== baseline;

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    return () => onDirtyChange(false);
  }, [onDirtyChange]);

  const openNew = useCallback(() => {
    const next = blankDraft(content.series[0]?.name ?? NEW_SERIES);
    setDraft(next);
    setOriginalSlug(null);
    setBaseline(JSON.stringify(next));
    setErrors({});
    setView("edit");
    window.scrollTo({ top: 0 });
  }, [content.series]);

  const openEdit = useCallback((sermon: Sermon) => {
    const next = draftFromSermon(sermon);
    setDraft(next);
    setOriginalSlug(sermon.slug);
    setBaseline(JSON.stringify(next));
    setErrors({});
    setView("edit");
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (!intent) return;
    if (intent.type === "new") openNew();
    else {
      const target = content.sermons.find((s) => s.slug === intent.slug);
      if (target) openEdit(target);
      else openNew();
    }
    onIntentHandled();
    // Intents are consumed once; content intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intent]);

  const update = (patch: Partial<SermonDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setErrors((prev) => {
      if (!Object.keys(prev).length) return prev;
      const next = { ...prev };
      for (const key of Object.keys(patch)) delete next[key];
      return next;
    });
  };

  const closeEditor = () => {
    if (dirty) {
      setDiscardOpen(true);
      return;
    }
    setView("list");
    setDraft(null);
    setErrors({});
  };

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    const result = await uploadFile(file);
    setUploading(false);
    if (result?.url) update({ coverImage: result.url });
  };

  const saveDraft = async () => {
    if (!draft) return;
    const nextErrors: Record<string, string> = {};
    const title = draft.title.trim();
    if (!title) nextErrors.title = "Give this sermon a title.";
    const slug = slugify(draft.slug || title);
    if (!slug)
      nextErrors.slug = "Add a URL slug using letters, numbers and dashes.";
    else if (
      content.sermons.some((s) => s.slug === slug && s.slug !== originalSlug)
    )
      nextErrors.slug = "Another sermon already uses this link.";
    if (!draft.date) nextErrors.date = "Choose a date.";
    const minutes = Number(draft.durationMinutes);
    if (!Number.isFinite(minutes) || minutes < 1)
      nextErrors.durationMinutes = "Enter the length in minutes.";
    if (draft.series === NEW_SERIES && !draft.newSeriesName.trim())
      nextErrors.newSeriesName = "Name the new series.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      notify("Please fix the highlighted fields.", "error");
      return;
    }

    let series = content.series;
    let seriesName = draft.series;
    if (draft.series === NEW_SERIES) {
      const name = draft.newSeriesName.trim();
      const existing = content.series.find(
        (s) => s.name.toLowerCase() === name.toLowerCase(),
      );
      if (existing) {
        seriesName = existing.name;
      } else {
        seriesName = name;
        series = [
          {
            name,
            startDate: draft.newSeriesStart || draft.date,
            description: draft.newSeriesDescription.trim(),
          },
          ...series,
        ];
      }
    }
    if (!series.some((s) => s.name === seriesName)) {
      series = [
        ...series,
        { name: seriesName, startDate: draft.date, description: "" },
      ];
    }

    const sermon: Sermon = {
      slug,
      title,
      speaker: {
        name: draft.speakerName.trim() || "Mount Zion Assembly",
        role: draft.speakerRole.trim(),
      },
      series: seriesName,
      topic: draft.topic.trim(),
      date: draft.date,
      durationMinutes: Math.round(minutes),
      scripture: draft.scripture.trim(),
      description: draft.description.trim(),
      ...(draft.videoSrc.trim() ? { videoSrc: draft.videoSrc.trim() } : {}),
      ...(draft.youtubeUrl.trim() ? { youtubeUrl: draft.youtubeUrl.trim() } : {}),
      ...(draft.facebookUrl.trim() ? { facebookUrl: draft.facebookUrl.trim() } : {}),
      ...(draft.coverImage.trim() ? { coverImage: draft.coverImage.trim() } : {}),
      ...(draft.featured ? { featured: true } : {}),
    };

    const nextSermons = originalSlug
      ? content.sermons.map((s) => (s.slug === originalSlug ? sermon : s))
      : [sermon, ...content.sermons];

    const ok = await onSave(
      { ...content, sermons: nextSermons, series },
      originalSlug ? "Sermon updated." : "Sermon published.",
    );
    if (ok) {
      setOriginalSlug(slug);
      const nextDraft: SermonDraft = {
        ...draft,
        slug,
        slugTouched: true,
        series: seriesName,
        newSeriesName: "",
        newSeriesDescription: "",
      };
      setDraft(nextDraft);
      setBaseline(JSON.stringify(nextDraft));
      setErrors({});
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyDelete(true);
    const ok = await onSave(
      {
        ...content,
        sermons: content.sermons.filter((s) => s.slug !== deleteTarget.slug),
      },
      `“${deleteTarget.title}” was deleted.`,
    );
    setBusyDelete(false);
    if (ok) setDeleteTarget(null);
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sortSermons(content.sermons).filter((sermon) =>
      query
        ? [sermon.title, sermon.speaker.name, sermon.series, sermon.topic, sermon.scripture]
            .join(" ")
            .toLowerCase()
            .includes(query)
        : true,
    );
  }, [content.sermons, search]);

  /* ------------------------------------------------ Series manager */
  const openSeries = () => {
    setSeriesDraft(
      content.series.map((series) => ({
        orig: series.name,
        name: series.name,
        startDate: series.startDate,
        description: series.description,
      })),
    );
  };

  const saveSeries = async () => {
    if (!seriesDraft) return;
    const rows = seriesDraft
      .map((row) => ({
        orig: row.orig,
        name: row.name.trim(),
        startDate: row.startDate || todayISO(),
        description: row.description.trim(),
      }))
      .filter((row) => row.name);
    const seen = new Set<string>();
    for (const row of rows) {
      const key = row.name.toLowerCase();
      if (seen.has(key)) {
        notify(`Two series are named “${row.name}”. Names must be unique.`, "error");
        return;
      }
      seen.add(key);
    }
    // Removing a series that still has sermons would orphan them.
    const keptOrig = new Set(rows.map((row) => row.orig).filter(Boolean));
    const orphaned = content.series.find(
      (series) =>
        !keptOrig.has(series.name) &&
        content.sermons.some((sermon) => sermon.series === series.name),
    );
    if (orphaned) {
      notify(
        `“${orphaned.name}” still has sermons. Move them to another series first.`,
        "error",
      );
      return;
    }
    // Renames cascade to sermons so nothing is left pointing at an old name.
    const renames = new Map<string, string>();
    for (const row of rows) {
      if (row.orig && row.orig !== row.name) renames.set(row.orig, row.name);
    }
    const nextSermons = content.sermons.map((sermon) =>
      renames.has(sermon.series)
        ? { ...sermon, series: renames.get(sermon.series)! }
        : sermon,
    );
    setSavingSeries(true);
    const ok = await onSave(
      {
        ...content,
        series: rows.map(({ name, startDate, description }) => ({
          name,
          startDate,
          description,
        })),
        sermons: nextSermons,
      },
      "Series updated.",
    );
    setSavingSeries(false);
    if (ok) setSeriesDraft(null);
  };

  /* ============================================================
     EDITOR VIEW
  ============================================================ */
  if (view === "edit" && draft) {
    const previewSermon: Sermon = {
      slug: slugify(draft.slug) || "preview",
      title: draft.title.trim() || "Untitled sermon",
      speaker: {
        name: draft.speakerName.trim() || "Preacher name",
        role: draft.speakerRole.trim(),
      },
      series:
        draft.series === NEW_SERIES
          ? draft.newSeriesName.trim() || "New series"
          : draft.series,
      topic: draft.topic.trim(),
      date: draft.date || todayISO(),
      durationMinutes: Number(draft.durationMinutes) || 30,
      scripture: draft.scripture.trim(),
      description: draft.description.trim(),
      ...(draft.coverImage.trim() ? { coverImage: draft.coverImage.trim() } : {}),
    };

    return (
      <div>
        {/* Sticky action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeEditor}
            className="-ml-2 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All sermons
          </button>
          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="md" onClick={closeEditor}>
              Cancel
            </Button>
            <Button
              size="md"
              onClick={saveDraft}
              disabled={saving || uploading || !dirty}
            >
              {saving ? (
                <>
                  <Spinner /> Saving…
                </>
              ) : (
                <>
                  <Save aria-hidden="true" className="size-4" />
                  {originalSlug ? "Save changes" : "Publish sermon"}
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <h1 className="mt-1.5 text-balance text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-foreground md:text-[2rem]">
            {draft.title.trim() || "Untitled sermon"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {originalSlug ? (
              <>
                Public link:{" "}
                <Link
                  href={`/sermons/${originalSlug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  /sermons/{originalSlug}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
              </>
            ) : (
              "Fill in the details — the cover preview updates as you type."
            )}
          </p>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          {/* Form */}
          <div className="space-y-5 lg:col-span-7">
            <section className={cn(cardClass, "p-5 sm:p-6")}>
              <h2 className="text-[15px] font-semibold text-foreground">
                Message details
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label="Title"
                  htmlFor="s-title"
                  error={errors.title}
                  className="sm:col-span-2"
                >
                  <TextInput
                    id="s-title"
                    value={draft.title}
                    onChange={(event) =>
                      update({
                        title: event.target.value,
                        ...(draft.slugTouched
                          ? {}
                          : { slug: slugify(event.target.value) }),
                      })
                    }
                    placeholder="e.g. Rooted in Grace"
                    invalid={Boolean(errors.title)}
                    autoComplete="off"
                  />
                </Field>

                <Field
                  label="Preacher"
                  htmlFor="s-speaker"
                  hint="Shown on the cover and message details."
                >
                  <TextInput
                    id="s-speaker"
                    value={draft.speakerName}
                    onChange={(event) => update({ speakerName: event.target.value })}
                    placeholder="Pastor Adeoye Destiny"
                  />
                </Field>
                <Field label="Role / title" htmlFor="s-role" optional>
                  <TextInput
                    id="s-role"
                    value={draft.speakerRole}
                    onChange={(event) => update({ speakerRole: event.target.value })}
                    placeholder="Lead Pastor"
                  />
                </Field>

                <Field label="Date" htmlFor="s-date" error={errors.date}>
                  <TextInput
                    id="s-date"
                    type="date"
                    value={draft.date}
                    onChange={(event) => update({ date: event.target.value })}
                    invalid={Boolean(errors.date)}
                  />
                </Field>
                <Field
                  label="Length (minutes)"
                  htmlFor="s-duration"
                  error={errors.durationMinutes}
                >
                  <TextInput
                    id="s-duration"
                    type="number"
                    min={1}
                    max={600}
                    inputMode="numeric"
                    value={draft.durationMinutes}
                    onChange={(event) =>
                      update({ durationMinutes: event.target.value })
                    }
                    invalid={Boolean(errors.durationMinutes)}
                  />
                </Field>

                <Field label="Series" htmlFor="s-series">
                  <Select
                    id="s-series"
                    value={draft.series}
                    onChange={(event) => update({ series: event.target.value })}
                  >
                    {content.series.map((series) => (
                      <option key={series.name} value={series.name}>
                        {series.name}
                      </option>
                    ))}
                    <option value={NEW_SERIES}>＋ New series…</option>
                  </Select>
                </Field>
                <Field label="Topic" htmlFor="s-topic" optional>
                  <TextInput
                    id="s-topic"
                    value={draft.topic}
                    onChange={(event) => update({ topic: event.target.value })}
                    placeholder="Grace"
                  />
                </Field>

                {draft.series === NEW_SERIES ? (
                  <div className="grid gap-4 rounded-2xl bg-surface-muted p-4 sm:col-span-2 sm:grid-cols-2">
                    <Field
                      label="New series name"
                      htmlFor="s-newseries"
                      error={errors.newSeriesName}
                    >
                      <TextInput
                        id="s-newseries"
                        value={draft.newSeriesName}
                        onChange={(event) =>
                          update({ newSeriesName: event.target.value })
                        }
                        placeholder="e.g. Kingdom Life"
                        invalid={Boolean(errors.newSeriesName)}
                      />
                    </Field>
                    <Field
                      label="Series starts"
                      htmlFor="s-newseries-date"
                      hint="May be a future date — the series then shows as “Soon” in the archive."
                    >
                      <TextInput
                        id="s-newseries-date"
                        type="date"
                        value={draft.newSeriesStart}
                        onChange={(event) =>
                          update({ newSeriesStart: event.target.value })
                        }
                      />
                    </Field>
                    <Field
                      label="Series description"
                      htmlFor="s-newseries-desc"
                      optional
                      className="sm:col-span-2"
                    >
                      <TextInput
                        id="s-newseries-desc"
                        value={draft.newSeriesDescription}
                        onChange={(event) =>
                          update({ newSeriesDescription: event.target.value })
                        }
                        placeholder="One sentence shown when the series is selected."
                      />
                    </Field>
                  </div>
                ) : null}

                <Field label="Scripture" htmlFor="s-scripture" optional>
                  <TextInput
                    id="s-scripture"
                    value={draft.scripture}
                    onChange={(event) => update({ scripture: event.target.value })}
                    placeholder="Colossians 2:6–7"
                  />
                </Field>

                <Field
                  label="URL slug"
                  htmlFor="s-slug"
                  error={errors.slug}
                  hint={`Public link: /sermons/${slugify(draft.slug) || "…"}`}
                  className="sm:col-span-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="hidden shrink-0 text-sm text-subtle sm:inline">
                      /sermons/
                    </span>
                    <TextInput
                      id="s-slug"
                      value={draft.slug}
                      onChange={(event) =>
                        update({ slug: event.target.value, slugTouched: true })
                      }
                      placeholder="rooted-in-grace"
                      invalid={Boolean(errors.slug)}
                      className="font-mono text-[13.5px]"
                    />
                  </div>
                </Field>

                <Field
                  label="Description"
                  htmlFor="s-desc"
                  hint="Becomes the cover excerpt, page summary and search text."
                  className="sm:col-span-2"
                >
                  <TextArea
                    id="s-desc"
                    rows={4}
                    value={draft.description}
                    onChange={(event) => update({ description: event.target.value })}
                    placeholder="A sentence or two about this message…"
                  />
                </Field>
              </div>
            </section>

            <section className={cn(cardClass, "p-5 sm:p-6")}>
              <h2 className="text-[15px] font-semibold text-foreground">Media</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                Add at least one source. The player uses the first available in
                this order: MP4 → YouTube → Facebook.
              </p>
              <div className="mt-4 space-y-4">
                <Field
                  label="Video file (MP4 URL)"
                  htmlFor="s-video"
                  optional
                  hint="Self-hosted recording — plays in the built-in player."
                >
                  <TextInput
                    id="s-video"
                    value={draft.videoSrc}
                    onChange={(event) => update({ videoSrc: event.target.value })}
                    placeholder="/media/sermon.mp4 or https://…mp4"
                    inputMode="url"
                  />
                </Field>
                <Field
                  label="YouTube link"
                  htmlFor="s-youtube"
                  optional
                  hint="Watch, youtu.be and live links all work — embedded automatically."
                >
                  <TextInput
                    id="s-youtube"
                    value={draft.youtubeUrl}
                    onChange={(event) => update({ youtubeUrl: event.target.value })}
                    placeholder="https://www.youtube.com/watch?v=…"
                    inputMode="url"
                  />
                </Field>
                <Field
                  label="Facebook video link"
                  htmlFor="s-facebook"
                  optional
                  hint="Used only when no MP4 or YouTube link is set."
                >
                  <TextInput
                    id="s-facebook"
                    value={draft.facebookUrl}
                    onChange={(event) =>
                      update({ facebookUrl: event.target.value })
                    }
                    placeholder="https://www.facebook.com/…/videos/…"
                    inputMode="url"
                  />
                </Field>
              </div>
            </section>

            <section className={cn(cardClass, "p-5 sm:p-6")}>
              <h2 className="text-[15px] font-semibold text-foreground">
                Cover image
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                Optional. Without an uploaded image, the editorial cover is
                generated automatically — title, preacher, reading time, and
                the YouTube &amp; Facebook icons in the rail.
              </p>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="relative aspect-[16/10] w-full max-w-[220px] shrink-0 overflow-hidden rounded-xl border border-border bg-white shadow-sm">
                  <SermonVisual sermon={previewSermon} />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <label
                      className={cn(
                        "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-surface",
                        uploading && "pointer-events-none opacity-60",
                      )}
                    >
                      {uploading ? <Spinner /> : <Upload aria-hidden="true" className="size-4" />}
                      {uploading
                        ? "Uploading…"
                        : draft.coverImage
                          ? "Replace image"
                          : "Upload image"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          event.currentTarget.value = "";
                          void handleFile(file);
                        }}
                      />
                    </label>
                    {draft.coverImage ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-10 text-muted"
                        onClick={() => update({ coverImage: "" })}
                      >
                        <X aria-hidden="true" className="size-4" />
                        Remove
                      </Button>
                    ) : null}
                  </div>
                  <Field
                    label="Or paste an image URL"
                    htmlFor="s-cover-url"
                    optional
                  >
                    <TextInput
                      id="s-cover-url"
                      value={draft.coverImage}
                      onChange={(event) =>
                        update({ coverImage: event.target.value })
                      }
                      placeholder="/uploads/cover.jpg or https://…"
                    />
                  </Field>
                  <p className="text-[12px] leading-relaxed text-subtle">
                    PNG, JPG, WebP, GIF or AVIF, up to 4 MB. Landscape (16:10)
                    fills the card best.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Preview */}
          <div className="lg:col-span-5">
            <div className="space-y-5 lg:sticky lg:top-24">
              <section className={cn(cardClass, "p-5")}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[15px] font-semibold text-foreground">
                    Cover preview
                  </h2>
                  <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.1em] text-muted">
                    {draft.coverImage.trim() ? "Uploaded image" : "Editorial cover"}
                  </span>
                </div>
                <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-white shadow-soft">
                  <SermonVisual sermon={previewSermon} eager />
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-subtle">
                  This is what visitors see on the homepage, sermon archive,
                  related list and as the player poster.
                </p>
              </section>

              <section className={cn(cardClass, "p-5")}>
                <h2 className="text-[15px] font-semibold text-foreground">
                  Publishing notes
                </h2>
                <ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-muted">
                  <li className="flex gap-2.5">
                    <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-success" />
                    Changes go live on the public site the moment you save.
                  </li>
                  <li className="flex gap-2.5">
                    <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-success" />
                    The newest sermon by date is featured on the homepage
                    automatically.
                  </li>
                  <li className="flex gap-2.5">
                    <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-success" />
                    Empty media and scripture fields stay hidden — nothing
                    broken is shown.
                  </li>
                  <li className="flex gap-2.5">
                    <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-success" />
                    The cover updates live as you type.
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </div>

        <ConfirmDialog
          open={discardOpen}
          title="Discard this draft?"
          description="Your unsaved edits to this sermon will be lost."
          confirmLabel="Discard changes"
          onCancel={() => setDiscardOpen(false)}
          onConfirm={() => {
            setDiscardOpen(false);
            setView("list");
            setDraft(null);
            setErrors({});
          }}
        />
      </div>
    );
  }

  /* ============================================================
     LIST VIEW
  ============================================================ */
  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.25rem]">
            Sermons
          </h1>
          <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
            {content.sermons.length}{" "}
            {content.sermons.length === 1 ? "message" : "messages"} in the
            archive. New sermons appear on the homepage and archive as soon as
            you publish them.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="md" onClick={openSeries}>
            <Layers aria-hidden="true" className="size-4" />
            Series ({content.series.length})
          </Button>
          <Button size="md" onClick={openNew}>
            <Plus aria-hidden="true" className="size-4" />
            New sermon
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search sermons…"
            aria-label="Search sermons"
            className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-9 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-subtle focus:border-[color:var(--brand)] focus:ring-4 focus:ring-brand/10 [&::-webkit-search-cancel-button]:hidden"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
        </div>
        {search ? (
          <p className="text-[13px] text-muted" role="status" aria-live="polite">
            {filtered.length} of {content.sermons.length} shown
          </p>
        ) : null}
      </div>

      {/* List */}
      <div className={cn(cardClass, "mt-4 overflow-hidden")}>
        {filtered.length > 0 ? (
          <ul className="divide-y divide-border">
            {filtered.map((sermon) => {
              const media = mediaBadge(sermon);
              return (
                <li
                  key={sermon.slug}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 transition-colors hover:bg-surface-muted/40 sm:px-5"
                >
                  <div className="relative aspect-[16/10] w-[92px] shrink-0 overflow-hidden rounded-lg border border-border bg-white shadow-sm sm:w-[108px]">
                    <SermonVisual sermon={sermon} />
                  </div>

                  <div className="min-w-0 flex-[1_1_200px]">
                    <p className="truncate text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                      {sermon.title}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-muted">
                      {sermon.speaker.name}, {formatDate(sermon.date)},{" "}
                      {sermon.durationMinutes} min
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-full bg-surface-muted px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.1em] text-muted">
                        {sermon.series}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.08em]",
                          media.tone,
                        )}
                      >
                        {media.icon}
                        {media.label}
                      </span>
                      <span
                        className={cn(
                          "hidden items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium sm:inline-flex",
                          sermon.coverImage
                            ? "bg-brand-soft text-brand"
                            : "text-subtle",
                        )}
                      >
                        {sermon.coverImage ? "Custom cover" : "Editorial cover"}
                      </span>
                    </div>
                  </div>

                  <div className="ml-auto flex shrink-0 items-center gap-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openEdit(sermon)}
                      aria-label={`Edit ${sermon.title}`}
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                      Edit
                    </Button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(sermon)}
                      aria-label={`Delete ${sermon.title}`}
                      className="inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted">
              <Search aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-4 text-[15px] font-medium text-foreground">
              {content.sermons.length === 0
                ? "No sermons yet"
                : "No sermons match your search"}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted">
              {content.sermons.length === 0
                ? "Publish your first message — it will appear on the homepage, the archive, and its own page."
                : "Try a different title, preacher, or series."}
            </p>
            <div className="mt-5 flex justify-center">
              {content.sermons.length === 0 ? (
                <Button size="md" onClick={openNew}>
                  <Plus aria-hidden="true" className="size-4" />
                  New sermon
                </Button>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-relaxed text-subtle">
        <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-success" />
        Sermons without an uploaded cover automatically use the editorial cover
        — title, preacher, reading time, and the YouTube &amp; Facebook icons.
      </p>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete “${deleteTarget?.title ?? ""}”?`}
        description="This removes the sermon and its public page. This can’t be undone."
        confirmLabel="Delete sermon"
        busy={busyDelete}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      {/* Series manager */}
      {seriesDraft ? (
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSeriesDraft(null);
          }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-[#0b0b1a]/45 p-4 backdrop-blur-[2px] sm:items-center"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="series-dialog-title"
            className="animate-rise flex max-h-[86dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-lift"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="series-dialog-title"
                  className="text-lg font-semibold tracking-[-0.02em] text-foreground"
                >
                  Series
                </h2>
                <p className="mt-0.5 text-[13px] leading-relaxed text-muted">
                  Renaming a series updates its sermons. A future start date
                  shows the series as “Soon” in the archive.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSeriesDraft(null)}
                aria-label="Close series manager"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4 sm:px-6">
              {seriesDraft.map((row, index) => {
                const used = row.orig
                  ? content.sermons.filter((s) => s.series === row.orig).length
                  : 0;
                return (
                  <div
                    key={`${row.orig ?? "new"}-${index}`}
                    className="rounded-2xl border border-border bg-surface p-4"
                  >
                    <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
                      <Field label="Name" htmlFor={`series-name-${index}`}>
                        <TextInput
                          id={`series-name-${index}`}
                          value={row.name}
                          onChange={(event) =>
                            setSeriesDraft((prev) =>
                              prev
                                ? prev.map((item, i) =>
                                    i === index
                                      ? { ...item, name: event.target.value }
                                      : item,
                                  )
                                : prev,
                            )
                          }
                          placeholder="Series name"
                        />
                      </Field>
                      <Field label="Starts" htmlFor={`series-date-${index}`}>
                        <TextInput
                          id={`series-date-${index}`}
                          type="date"
                          value={row.startDate}
                          onChange={(event) =>
                            setSeriesDraft((prev) =>
                              prev
                                ? prev.map((item, i) =>
                                    i === index
                                      ? { ...item, startDate: event.target.value }
                                      : item,
                                  )
                                : prev,
                            )
                          }
                        />
                      </Field>
                    </div>
                    <div className="mt-3 flex items-end gap-2">
                      <Field
                        label="Description"
                        htmlFor={`series-desc-${index}`}
                        optional
                        className="flex-1"
                      >
                        <TextInput
                          id={`series-desc-${index}`}
                          value={row.description}
                          onChange={(event) =>
                            setSeriesDraft((prev) =>
                              prev
                                ? prev.map((item, i) =>
                                    i === index
                                      ? { ...item, description: event.target.value }
                                      : item,
                                  )
                                : prev,
                            )
                          }
                          placeholder="One sentence shown in the archive."
                        />
                      </Field>
                      <button
                        type="button"
                        onClick={() =>
                          setSeriesDraft((prev) =>
                            prev ? prev.filter((_, i) => i !== index) : prev,
                          )
                        }
                        disabled={used > 0}
                        aria-label={`Remove series ${row.name || "row"}`}
                        title={
                          used > 0
                            ? `${used} sermon${used === 1 ? "" : "s"} still use this series`
                            : "Remove series"
                        }
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-accent-soft hover:text-accent disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                    {used > 0 ? (
                      <p className="mt-2 text-[12px] text-subtle">
                        In use by {used} sermon{used === 1 ? "" : "s"} — rename
                        it freely; it can be removed once empty.
                      </p>
                    ) : null}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  setSeriesDraft((prev) =>
                    prev
                      ? [
                          ...prev,
                          {
                            orig: null,
                            name: "",
                            startDate: todayISO(),
                            description: "",
                          },
                        ]
                      : prev,
                  )
                }
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong px-4 py-3 text-sm font-medium text-muted transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus aria-hidden="true" className="size-4" />
                Add series
              </button>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-border px-5 py-4 sm:px-6">
              <Button variant="secondary" size="md" onClick={() => setSeriesDraft(null)}>
                Cancel
              </Button>
              <Button size="md" onClick={saveSeries} disabled={savingSeries}>
                {savingSeries ? (
                  <>
                    <Spinner /> Saving…
                  </>
                ) : (
                  <>
                    <Save aria-hidden="true" className="size-4" />
                    Save series
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
