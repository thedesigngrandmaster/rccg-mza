"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Pencil,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { DatedEvent, EventCategory, RegularEvent } from "@/data/events";
import { eventCategories } from "@/data/events";
import { EventCard } from "@/components/events/event-card";
import { Button } from "@/components/ui/button";
import { slugify, sortEvents } from "@/lib/content-utils";
import { cn, getDateParts } from "@/lib/utils";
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

interface EventDraft {
  title: string;
  date: string;
  time: string;
  category: EventCategory;
  location: string;
  description: string;
  featured: boolean;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function blankEvent(): EventDraft {
  return {
    title: "",
    date: todayISO(),
    time: "",
    category: "Gathering",
    location: "Main Sanctuary",
    description: "",
    featured: false,
  };
}

function eventToDraft(event: DatedEvent): EventDraft {
  return {
    title: event.title,
    date: event.date,
    time: event.time,
    category: event.category,
    location: event.location,
    description: event.description,
    featured: Boolean(event.featured),
  };
}

export function EventsPanel({
  content,
  saving,
  onSave,
  onDirtyChange,
  notify,
}: PanelProps) {
  const [view, setView] = useState<"list" | "edit">("list");
  const [originalId, setOriginalId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EventDraft | null>(null);
  const [baseline, setBaseline] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<DatedEvent | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [regularDraft, setRegularDraft] = useState<RegularEvent[]>(
    content.events.regular,
  );

  useEffect(() => {
    setRegularDraft(content.events.regular);
  }, [content.events.regular]);

  const editorDirty =
    view === "edit" &&
    draft !== null &&
    baseline !== "" &&
    JSON.stringify(draft) !== baseline;
  const regularDirty = useMemo(
    () => JSON.stringify(regularDraft) !== JSON.stringify(content.events.regular),
    [regularDraft, content.events.regular],
  );

  useEffect(() => {
    onDirtyChange(editorDirty || regularDirty);
  }, [editorDirty, regularDirty, onDirtyChange]);
  useEffect(() => {
    return () => onDirtyChange(false);
  }, [onDirtyChange]);

  const openNew = () => {
    const next = blankEvent();
    setDraft(next);
    setOriginalId(null);
    setBaseline(JSON.stringify(next));
    setErrors({});
    setView("edit");
    window.scrollTo({ top: 0 });
  };

  const openEdit = (event: DatedEvent) => {
    const next = eventToDraft(event);
    setDraft(next);
    setOriginalId(event.id);
    setBaseline(JSON.stringify(next));
    setErrors({});
    setView("edit");
    window.scrollTo({ top: 0 });
  };

  const update = (patch: Partial<EventDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setErrors((prev) => {
      if (!Object.keys(prev).length) return prev;
      const next = { ...prev };
      for (const key of Object.keys(patch)) delete next[key];
      return next;
    });
  };

  const closeEditor = () => {
    if (editorDirty) {
      setDiscardOpen(true);
      return;
    }
    setView("list");
    setDraft(null);
    setErrors({});
  };

  const saveEvent = async () => {
    if (!draft) return;
    const nextErrors: Record<string, string> = {};
    const title = draft.title.trim();
    if (!title) nextErrors.title = "Give this event a title.";
    if (!draft.date) nextErrors.date = "Choose a date.";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      notify("Please fix the highlighted fields.", "error");
      return;
    }

    let id = originalId;
    if (!id) {
      const base = slugify(title) || "event";
      id = base;
      let n = 2;
      while (content.events.dated.some((event) => event.id === id)) {
        id = `${base}-${n++}`;
      }
    }

    const event: DatedEvent = {
      id,
      title,
      date: draft.date,
      time: draft.time.trim(),
      category: draft.category,
      location: draft.location.trim(),
      description: draft.description.trim(),
      ...(draft.featured ? { featured: true } : {}),
    };

    const dated = originalId
      ? content.events.dated.map((item) => (item.id === originalId ? event : item))
      : [...content.events.dated, event];

    const ok = await onSave(
      { ...content, events: { ...content.events, dated } },
      originalId ? "Event updated." : "Event added.",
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
        events: {
          ...content.events,
          dated: content.events.dated.filter((item) => item.id !== deleteTarget.id),
        },
      },
      `“${deleteTarget.title}” was removed.`,
    );
    setBusyDelete(false);
    if (ok) setDeleteTarget(null);
  };

  const saveRegular = async () => {
    const cleaned = regularDraft
      .map((item) => ({
        name: item.name.trim(),
        cadence: item.cadence.trim(),
        description: item.description.trim(),
      }))
      .filter((item) => item.name);
    await onSave(
      { ...content, events: { ...content.events, regular: cleaned } },
      "Regular gatherings saved.",
    );
  };

  /* ---------------------------------------------------------- Editor */
  if (view === "edit" && draft) {
    const preview: DatedEvent = {
      id: "preview",
      title: draft.title.trim() || "Event title",
      date: draft.date || todayISO(),
      time: draft.time.trim(),
      category: draft.category,
      location: draft.location.trim(),
      description: draft.description.trim(),
      featured: draft.featured,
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
            All events
          </button>
          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="md" onClick={closeEditor}>
              Cancel
            </Button>
            <Button
              size="md"
              onClick={saveEvent}
              disabled={saving || !editorDirty}
            >
              {saving ? (
                <>
                  <Spinner /> Saving…
                </>
              ) : (
                <>
                  <Save aria-hidden="true" className="size-4" />
                  {originalId ? "Save changes" : "Add event"}
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <h1 className="mt-1.5 text-balance text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-foreground md:text-[2rem]">
            {draft.title.trim() || "Untitled event"}
          </h1>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          <section className={cn(cardClass, "p-5 sm:p-6 lg:col-span-7")}>
            <h2 className="text-[15px] font-semibold text-foreground">
              Event details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="Title"
                htmlFor="e-title"
                error={errors.title}
                className="sm:col-span-2"
              >
                <TextInput
                  id="e-title"
                  value={draft.title}
                  onChange={(event) => update({ title: event.target.value })}
                  placeholder="e.g. Christmas Eve Carol Service"
                  invalid={Boolean(errors.title)}
                />
              </Field>
              <Field label="Date" htmlFor="e-date" error={errors.date}>
                <TextInput
                  id="e-date"
                  type="date"
                  value={draft.date}
                  onChange={(event) => update({ date: event.target.value })}
                  invalid={Boolean(errors.date)}
                />
              </Field>
              <Field label="Time" htmlFor="e-time" optional>
                <TextInput
                  id="e-time"
                  value={draft.time}
                  onChange={(event) => update({ time: event.target.value })}
                  placeholder="6:00 pm – 7:15 pm"
                />
              </Field>
              <Field label="Category" htmlFor="e-category">
                <Select
                  id="e-category"
                  value={draft.category}
                  onChange={(event) =>
                    update({ category: event.target.value as EventCategory })
                  }
                >
                  {eventCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Location" htmlFor="e-location" optional>
                <TextInput
                  id="e-location"
                  value={draft.location}
                  onChange={(event) => update({ location: event.target.value })}
                  placeholder="Main Sanctuary"
                />
              </Field>
              <Field
                label="Description"
                htmlFor="e-desc"
                hint="Shown on the event card and the homepage highlights."
                className="sm:col-span-2"
              >
                <TextArea
                  id="e-desc"
                  rows={4}
                  value={draft.description}
                  onChange={(event) =>
                    update({ description: event.target.value })
                  }
                  placeholder="What should people expect?"
                />
              </Field>
              <div className="rounded-2xl bg-surface-muted p-4 sm:col-span-2">
                <Toggle
                  checked={draft.featured}
                  onChange={(value) => update({ featured: value })}
                  label="Feature as “Up next”"
                  description="Highlights this event with the Up next label on cards."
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
                <div className="mt-3">
                  <EventCard event={preview} featured showDescription />
                </div>
              </div>
              <p className={cn(cardClass, "p-4 text-[12.5px] leading-relaxed text-muted")}>
                Events sort by date. On the homepage, the three soonest appear
                under <span className="font-medium text-foreground">This week</span>.
              </p>
            </div>
          </div>
        </div>

        <ConfirmDialog
          open={discardOpen}
          title="Discard this draft?"
          description="Your unsaved edits to this event will be lost."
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
  const dated = sortEvents(content.events.dated);

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.25rem]">
            Events
          </h1>
          <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
            Dated events power the homepage highlights, the events page and the
            community hub. Regular gatherings repeat through the year.
          </p>
        </div>
        <div className="flex shrink-0">
          <Button size="md" onClick={openNew}>
            <Plus aria-hidden="true" className="size-4" />
            New event
          </Button>
        </div>
      </div>

      {/* Dated events */}
      <h2 className="mt-7 text-[15px] font-semibold text-foreground">
        Upcoming events{" "}
        <span className="font-normal text-muted">({dated.length})</span>
      </h2>
      <div className={cn(cardClass, "mt-3 overflow-hidden")}>
        {dated.length > 0 ? (
          <ul className="divide-y divide-border">
            {dated.map((event) => {
              const d = getDateParts(event.date);
              return (
                <li
                  key={event.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 transition-colors hover:bg-surface-muted/40 sm:px-5"
                >
                  <span
                    aria-hidden="true"
                    className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-brand-soft py-2 text-brand"
                  >
                    <span className="text-[9.5px] font-medium opacity-80">
                      {d.month}
                    </span>
                    <span className="text-[1.35rem] font-semibold leading-tight tabular-nums">
                      {d.day}
                    </span>
                    <span className="text-[9px] font-medium tracking-[0.1em] opacity-70">
                      {d.weekday}
                    </span>
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                      {event.title}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-muted">
                      {[event.time, event.location].filter(Boolean).join(", ") ||
                        "No time or location set"}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-full bg-surface-muted px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.1em] text-muted">
                        {event.category}
                      </span>
                      {event.featured ? (
                        <span className="inline-flex items-center rounded-full bg-accent-soft px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.1em] text-accent">
                          Featured
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="ml-auto flex shrink-0 items-center gap-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openEdit(event)}
                      aria-label={`Edit ${event.title}`}
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                      Edit
                    </Button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(event)}
                      aria-label={`Delete ${event.title}`}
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
          <div className="px-6 py-12 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted">
              <CalendarDays aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-4 text-[15px] font-medium text-foreground">
              No upcoming events
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted">
              Add a special service or program and it will show on the homepage
              and events page.
            </p>
            <div className="mt-5 flex justify-center">
              <Button size="md" onClick={openNew}>
                <Plus aria-hidden="true" className="size-4" />
                New event
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Regular gatherings */}
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-foreground">
            Regular gatherings
          </h2>
          <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted">
            The rhythms that repeat through the year — Youth Sunday,
            Food-For-All Sunday, Workers Meeting and more.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {regularDirty ? (
            <span className="text-[12px] font-medium text-accent">
              Unsaved changes
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[12px] text-muted">
              <Check aria-hidden="true" className="size-3.5 text-success" />
              Saved
            </span>
          )}
          <Button
            size="sm"
            onClick={saveRegular}
            disabled={!regularDirty || saving}
          >
            {saving ? <Spinner /> : <Save aria-hidden="true" className="size-4" />}
            Save gatherings
          </Button>
        </div>
      </div>

      <div className={cn(cardClass, "mt-3 p-4 sm:p-5")}>
        <div className="hidden gap-3 px-1 pb-2 text-[11px] font-medium text-subtle md:grid md:grid-cols-[1fr_180px_1.5fr_36px]">
          <span>Name</span>
          <span>Cadence</span>
          <span>Description</span>
          <span className="sr-only">Remove</span>
        </div>
        <div className="space-y-3">
          {regularDraft.map((item, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-2xl border border-border p-3 md:grid-cols-[1fr_180px_1.5fr_36px] md:items-center md:border-0 md:p-0"
            >
              <div>
                <label htmlFor={`reg-name-${index}`} className="sr-only">
                  Gathering {index + 1} name
                </label>
                <TextInput
                  id={`reg-name-${index}`}
                  value={item.name}
                  placeholder="Gathering name"
                  onChange={(event) =>
                    setRegularDraft((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, name: event.target.value } : row,
                      ),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor={`reg-cadence-${index}`} className="sr-only">
                  Gathering {index + 1} cadence
                </label>
                <TextInput
                  id={`reg-cadence-${index}`}
                  value={item.cadence}
                  placeholder="e.g. Every 3rd Sunday"
                  onChange={(event) =>
                    setRegularDraft((prev) =>
                      prev.map((row, i) =>
                        i === index
                          ? { ...row, cadence: event.target.value }
                          : row,
                      ),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor={`reg-desc-${index}`} className="sr-only">
                  Gathering {index + 1} description
                </label>
                <TextInput
                  id={`reg-desc-${index}`}
                  value={item.description}
                  placeholder="One sentence about it"
                  onChange={(event) =>
                    setRegularDraft((prev) =>
                      prev.map((row, i) =>
                        i === index
                          ? { ...row, description: event.target.value }
                          : row,
                      ),
                    )
                  }
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setRegularDraft((prev) => prev.filter((_, i) => i !== index))
                }
                aria-label={`Remove ${item.name || "gathering"}`}
                className="inline-flex size-9 items-center justify-center justify-self-end rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Trash2 aria-hidden="true" className="size-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            setRegularDraft((prev) => [
              ...prev,
              { name: "", cadence: "", description: "" },
            ])
          }
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong px-4 py-3 text-sm font-medium text-muted transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add gathering
        </button>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete “${deleteTarget?.title ?? ""}”?`}
        description="This event will be removed from the homepage, events page and community hub."
        confirmLabel="Delete event"
        busy={busyDelete}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
