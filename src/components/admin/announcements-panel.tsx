"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Megaphone,
  Pencil,
  Pin,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  announcementCategories,
  type Announcement,
  type AnnouncementCategory,
} from "@/data/announcements";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/content-utils";
import { cn, formatDate } from "@/lib/utils";
import type { PanelProps } from "./types";
import {
  ConfirmDialog,
  Field,
  Select,
  Spinner,
  TextArea,
  TextInput,
  Toggle,
  cardClass,
} from "./ui";

interface AnnouncementDraft {
  title: string;
  date: string;
  category: AnnouncementCategory;
  body: string;
  pinned: boolean;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function blankDraft(): AnnouncementDraft {
  return {
    title: "",
    date: todayISO(),
    category: "Church-wide",
    body: "",
    pinned: false,
  };
}

function draftFrom(item: Announcement): AnnouncementDraft {
  return {
    title: item.title,
    date: item.date,
    category: item.category,
    body: item.body,
    pinned: Boolean(item.pinned),
  };
}

function ordered(items: Announcement[]) {
  return [...items].sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      b.date.localeCompare(a.date),
  );
}

export function AnnouncementsPanel({
  content,
  saving,
  onSave,
  onDirtyChange,
  notify,
}: PanelProps) {
  const [view, setView] = useState<"list" | "edit">("list");
  const [originalId, setOriginalId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AnnouncementDraft | null>(null);
  const [baseline, setBaseline] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);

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

  const openNew = () => {
    const next = blankDraft();
    setDraft(next);
    setOriginalId(null);
    setBaseline(JSON.stringify(next));
    setErrors({});
    setView("edit");
    window.scrollTo({ top: 0 });
  };

  const openEdit = (item: Announcement) => {
    const next = draftFrom(item);
    setDraft(next);
    setOriginalId(item.id);
    setBaseline(JSON.stringify(next));
    setErrors({});
    setView("edit");
    window.scrollTo({ top: 0 });
  };

  const update = (patch: Partial<AnnouncementDraft>) => {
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

  const saveDraft = async () => {
    if (!draft) return;
    const nextErrors: Record<string, string> = {};
    const title = draft.title.trim();
    if (!title) nextErrors.title = "Give this announcement a title.";
    if (!draft.date) nextErrors.date = "Choose a date.";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      notify("Please fix the highlighted fields.", "error");
      return;
    }

    let id = originalId;
    if (!id) {
      const base = slugify(title) || "announcement";
      id = base;
      let n = 2;
      while (content.announcements.some((item) => item.id === id)) {
        id = `${base}-${n++}`;
      }
    }

    const item: Announcement = {
      id,
      title,
      date: draft.date,
      category: draft.category,
      body: draft.body.trim(),
      ...(draft.pinned ? { pinned: true } : {}),
    };

    const next = originalId
      ? content.announcements.map((existing) =>
          existing.id === originalId ? item : existing,
        )
      : [item, ...content.announcements];

    const ok = await onSave(
      { ...content, announcements: next },
      originalId ? "Announcement updated." : "Announcement published.",
    );
    if (ok) {
      setOriginalId(id);
      const nextDraft = { ...draft, title };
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
        announcements: content.announcements.filter(
          (item) => item.id !== deleteTarget.id,
        ),
      },
      "Announcement deleted.",
    );
    setBusyDelete(false);
    if (ok) setDeleteTarget(null);
  };

  /* ---------------------------------------------------------- Editor */
  if (view === "edit" && draft) {
    const preview: Announcement = {
      id: "preview",
      title: draft.title.trim() || "Announcement title",
      date: draft.date || todayISO(),
      category: draft.category,
      body: draft.body.trim() || "The announcement text will appear here.",
      ...(draft.pinned ? { pinned: true } : {}),
    };

    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeEditor}
            className="-ml-2 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All announcements
          </button>
          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="md" onClick={closeEditor}>
              Cancel
            </Button>
            <Button size="md" onClick={saveDraft} disabled={saving || !dirty}>
              {saving ? (
                <>
                  <Spinner /> Saving…
                </>
              ) : (
                <>
                  <Save aria-hidden="true" className="size-4" />
                  {originalId ? "Save changes" : "Publish announcement"}
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <h1 className="mt-1.5 text-balance text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-foreground md:text-[2rem]">
            {draft.title.trim() || "Untitled announcement"}
          </h1>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          <section className={cn(cardClass, "p-5 sm:p-6 lg:col-span-7")}>
            <h2 className="text-[15px] font-semibold text-foreground">
              Announcement
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="Title"
                htmlFor="a-title"
                error={errors.title}
                className="sm:col-span-2"
              >
                <TextInput
                  id="a-title"
                  value={draft.title}
                  onChange={(event) => update({ title: event.target.value })}
                  placeholder="e.g. Christmas Eve Carol Service, 24 December"
                  invalid={Boolean(errors.title)}
                />
              </Field>
              <Field label="Date posted" htmlFor="a-date" error={errors.date}>
                <TextInput
                  id="a-date"
                  type="date"
                  value={draft.date}
                  onChange={(event) => update({ date: event.target.value })}
                  invalid={Boolean(errors.date)}
                />
              </Field>
              <Field label="Category" htmlFor="a-category">
                <Select
                  id="a-category"
                  value={draft.category}
                  onChange={(event) =>
                    update({
                      category: event.target.value as AnnouncementCategory,
                    })
                  }
                >
                  {announcementCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Message"
                htmlFor="a-body"
                hint="Two or three warm sentences work best."
                className="sm:col-span-2"
              >
                <TextArea
                  id="a-body"
                  rows={6}
                  value={draft.body}
                  onChange={(event) => update({ body: event.target.value })}
                  placeholder="What would you like the church family to know?"
                />
              </Field>
              <div className="rounded-2xl bg-surface-muted p-4 sm:col-span-2">
                <Toggle
                  checked={draft.pinned}
                  onChange={(value) => update({ pinned: value })}
                  label="Pin to the top"
                  description="Pinned announcements stay first on the announcements page and in the community hub."
                />
              </div>
            </div>
          </section>

          <div className="lg:col-span-5">
            <div className="space-y-4 lg:sticky lg:top-24">
              <div className={cn(cardClass, "p-5")}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[15px] font-semibold text-foreground">
                    Card preview
                  </h2>
                  <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.1em] text-muted">
                    Public site
                  </span>
                </div>
                <article className="mt-3 rounded-2xl border border-border bg-surface p-5 shadow-soft">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    {preview.pinned ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-accent">
                        <Pin aria-hidden="true" className="size-3" />
                        Pinned
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        "text-[11px] font-medium",
                        preview.pinned ? "text-muted" : "text-accent",
                      )}
                    >
                      {preview.category}
                    </span>
                    <time className="ml-auto text-[13px] text-subtle">
                      {formatDate(preview.date)}
                    </time>
                  </div>
                  <h3 className="mt-3 text-balance text-[1.1875rem] font-semibold leading-snug tracking-[-0.02em] text-foreground">
                    {preview.title}
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-pretty text-[15px] leading-[1.75] text-muted">
                    {preview.body}
                  </p>
                </article>
              </div>
            </div>
          </div>
        </div>

        <ConfirmDialog
          open={discardOpen}
          title="Discard this draft?"
          description="Your unsaved edits to this announcement will be lost."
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

  /* ------------------------------------------------------------ List */
  const items = ordered(content.announcements);

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.25rem]">
            Announcements
          </h1>
          <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
            Notices for the week ahead. Pinned announcements appear first;
            everything else sorts newest first.
          </p>
        </div>
        <div className="flex shrink-0">
          <Button size="md" onClick={openNew}>
            <Plus aria-hidden="true" className="size-4" />
            New announcement
          </Button>
        </div>
      </div>

      {items.length > 0 ? (
        <ul className={cn(cardClass, "mt-7 divide-y divide-border overflow-hidden")}>
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-surface-muted/40 sm:flex-row sm:items-start sm:gap-4 sm:px-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  {item.pinned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.1em] text-accent">
                      <Pin aria-hidden="true" className="size-3" />
                      Pinned
                    </span>
                  ) : null}
                  <span className="text-[10.5px] font-medium text-muted">
                    {item.category}
                  </span>
                  <span className="text-[12.5px] text-subtle">
                    {formatDate(item.date)}
                  </span>
                </div>
                <p className="mt-1.5 text-pretty text-[15px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-2 text-pretty text-[13px] leading-relaxed text-muted">
                  {item.body}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${item.title}`}
                >
                  <Pencil aria-hidden="true" className="size-3.5" />
                  Edit
                </Button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete ${item.title}`}
                  className="inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className={cn(cardClass, "mt-7 px-6 py-14 text-center")}>
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted">
            <Megaphone aria-hidden="true" className="size-5" />
          </span>
          <p className="mt-4 text-[15px] font-medium text-foreground">
            No announcements yet
          </p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted">
            Share a notice with the church family — it appears on the
            announcements page and the community hub right away.
          </p>
          <div className="mt-5 flex justify-center">
            <Button size="md" onClick={openNew}>
              <Plus aria-hidden="true" className="size-4" />
              New announcement
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete “${deleteTarget?.title ?? ""}”?`}
        description="This announcement will be removed from the public site."
        confirmLabel="Delete announcement"
        busy={busyDelete}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
