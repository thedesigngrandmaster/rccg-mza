"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Download,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Book } from "@/lib/content-types";
import { BookCover } from "@/components/books/book-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BOOK_MONTHS,
  bookFileLabel,
  isCurrentMonth,
  isLocalBookFile,
  monthLabel,
  parseGoogleDriveLink,
  sortBooks,
} from "@/lib/books";
import { slugify } from "@/lib/content-utils";
import { cn } from "@/lib/utils";
import type { PanelProps } from "./types";
import {
  ConfirmDialog,
  Field,
  Select,
  Spinner,
  TextArea,
  TextInput,
  cardClass,
} from "./ui";

interface BookDraft {
  title: string;
  author: string;
  year: string;
  month: string;
  description: string;
  coverImage: string;
  /** Google Drive share/download link pasted by the admin. */
  driveUrl: string;
  /** Bundled placeholder or legacy upload kept until replaced/removed. */
  localFileUrl: string;
}

function nowLagos() {
  const d = new Date(Date.now() + 60 * 60000);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}

function blankDraft(): BookDraft {
  const { year, month } = nowLagos();
  return {
    title: "",
    author: "",
    year: String(year),
    month: String(month),
    description: "",
    coverImage: "",
    driveUrl: "",
    localFileUrl: "",
  };
}

function draftFrom(book: Book): BookDraft {
  const local = Boolean(book.fileUrl && isLocalBookFile(book.fileUrl));
  return {
    title: book.title,
    author: book.author,
    year: String(book.year),
    month: String(book.month),
    description: book.description,
    coverImage: book.coverImage ?? "",
    driveUrl: book.fileUrl && !local ? book.fileUrl : "",
    localFileUrl: local && book.fileUrl ? book.fileUrl : "",
  };
}

export function BooksPanel({
  content,
  saving,
  onSave,
  onDirtyChange,
  notify,
  uploadFile,
}: PanelProps) {
  const [view, setView] = useState<"list" | "edit">("list");
  const [originalId, setOriginalId] = useState<string | null>(null);
  const [draft, setDraft] = useState<BookDraft | null>(null);
  const [baseline, setBaseline] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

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

  const openEdit = (book: Book) => {
    const next = draftFrom(book);
    setDraft(next);
    setOriginalId(book.id);
    setBaseline(JSON.stringify(next));
    setErrors({});
    setView("edit");
    window.scrollTo({ top: 0 });
  };

  const update = (patch: Partial<BookDraft>) => {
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

  const handleCoverFile = async (file: File | null) => {
    if (!file) return;
    setUploadingCover(true);
    const result = await uploadFile(file);
    setUploadingCover(false);
    if (result?.url) update({ coverImage: result.url });
  };

  const checkDriveUrl = () => {
    if (!draft) return;
    const value = draft.driveUrl.trim();
    if (!value) return;
    const check = parseGoogleDriveLink(value);
    if (!check.ok) {
      setErrors((prev) => ({ ...prev, driveUrl: check.error }));
    }
  };

  const saveDraft = async () => {
    if (!draft) return;
    const nextErrors: Record<string, string> = {};
    const title = draft.title.trim();
    const author = draft.author.trim();
    const year = Math.round(Number(draft.year));
    const month = Math.round(Number(draft.month));
    if (!title) nextErrors.title = "Give this book a title.";
    if (!author) nextErrors.author = "Add the author's name.";
    if (!Number.isInteger(year) || year < 1800 || year > 2200)
      nextErrors.year = "Enter a four-digit year, e.g. 2026.";
    if (!Number.isInteger(month) || month < 1 || month > 12)
      nextErrors.month = "Choose a month.";
    const driveInput = draft.driveUrl.trim();
    const drive = driveInput ? parseGoogleDriveLink(driveInput) : null;
    if (drive && !drive.ok) nextErrors.driveUrl = drive.error;
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      notify("Please fix the highlighted fields.", "error");
      return;
    }

    let id = originalId;
    if (!id) {
      const base =
        slugify(`${title}-${year}-${month}`) || `book-${year}-${month}`;
      id = base;
      let n = 2;
      while (content.books.some((book) => book.id === id)) id = `${base}-${n++}`;
    }

    const existingBook = originalId
      ? content.books.find((item) => item.id === originalId) ?? null
      : null;

    const book: Book = {
      id,
      title,
      author,
      year,
      month,
      description: draft.description.trim(),
      ...(draft.coverImage.trim() ? { coverImage: draft.coverImage.trim() } : {}),
    };
    if (drive && drive.ok) {
      // Google Drive link: stored canonically, downloaded directly from Drive.
      book.fileUrl = drive.viewUrl;
    } else if (
      draft.localFileUrl &&
      isLocalBookFile(draft.localFileUrl) &&
      existingBook &&
      existingBook.fileUrl === draft.localFileUrl
    ) {
      // Keep the bundled placeholder / legacy upload already on the record.
      book.fileUrl = draft.localFileUrl;
      if (existingBook.fileName) book.fileName = existingBook.fileName;
      if (existingBook.fileSize) book.fileSize = existingBook.fileSize;
      if (existingBook.fileType) book.fileType = existingBook.fileType;
    }

    const books = originalId
      ? content.books.map((item) => (item.id === originalId ? book : item))
      : [...content.books, book];

    const ok = await onSave(
      { ...content, books },
      originalId ? "Book updated." : "Book added to the reading list.",
    );
    if (ok) {
      setOriginalId(id);
      const nextDraft: BookDraft = {
        ...draft,
        title,
        author,
        year: String(year),
        month: String(month),
        driveUrl: drive && drive.ok ? drive.viewUrl : "",
        localFileUrl: drive && drive.ok ? "" : draft.localFileUrl,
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
      { ...content, books: content.books.filter((b) => b.id !== deleteTarget.id) },
      `“${deleteTarget.title}” was removed from the reading list.`,
    );
    setBusyDelete(false);
    if (ok) setDeleteTarget(null);
  };

  /* ---------------------------------------------------------- Editor */
  if (view === "edit" && draft) {
    const originalBook = originalId
      ? content.books.find((item) => item.id === originalId) ?? null
      : null;
    const driveCheck = draft.driveUrl.trim()
      ? parseGoogleDriveLink(draft.driveUrl)
      : null;
    const drivePreview = driveCheck && driveCheck.ok ? driveCheck : null;
    const previewFileText = drivePreview
      ? "Google Drive ready"
      : draft.localFileUrl
        ? `${originalBook?.fileType || "File"} ready`
        : "File coming soon";
    const preview: Book = {
      id: originalId ?? "preview",
      title: draft.title.trim() || "Book title",
      author: draft.author.trim() || "Author",
      year: Number(draft.year) || nowLagos().year,
      month: Number(draft.month) || nowLagos().month,
      description: draft.description.trim(),
      ...(draft.coverImage.trim() ? { coverImage: draft.coverImage.trim() } : {}),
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
            All books
          </button>
          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="md" onClick={closeEditor}>
              Cancel
            </Button>
            <Button
              size="md"
              onClick={saveDraft}
              disabled={saving || uploadingCover || !dirty}
            >
              {saving ? (
                <>
                  <Spinner /> Saving…
                </>
              ) : (
                <>
                  <Save aria-hidden="true" className="size-4" />
                  {originalId ? "Save changes" : "Add book"}
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <h1 className="text-balance text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-foreground md:text-[2rem]">
            {draft.title.trim() || "New book"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {originalId
              ? "Update the details, swap the Google Drive link, or change the month it belongs to."
              : "Add a book to the youth reading list. Paste its Google Drive link so visitors can download it from Community → Books."}
          </p>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <section className={cn(cardClass, "p-5 sm:p-6")}>
              <h2 className="text-[15px] font-semibold text-foreground">
                Book details
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label="Title"
                  htmlFor="b-title"
                  error={errors.title}
                  className="sm:col-span-2"
                >
                  <TextInput
                    id="b-title"
                    value={draft.title}
                    onChange={(event) => update({ title: event.target.value })}
                    placeholder="e.g. The 48 Laws of Power"
                    invalid={Boolean(errors.title)}
                  />
                </Field>
                <Field label="Author" htmlFor="b-author" error={errors.author}>
                  <TextInput
                    id="b-author"
                    value={draft.author}
                    onChange={(event) => update({ author: event.target.value })}
                    placeholder="Author's name"
                    invalid={Boolean(errors.author)}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Month" htmlFor="b-month" error={errors.month}>
                    <Select
                      id="b-month"
                      value={draft.month}
                      onChange={(event) => update({ month: event.target.value })}
                    >
                      {BOOK_MONTHS.map((name, index) => (
                        <option key={name} value={String(index + 1)}>
                          {name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Year" htmlFor="b-year" error={errors.year}>
                    <TextInput
                      id="b-year"
                      type="number"
                      min={1800}
                      max={2200}
                      inputMode="numeric"
                      value={draft.year}
                      onChange={(event) => update({ year: event.target.value })}
                      invalid={Boolean(errors.year)}
                    />
                  </Field>
                </div>
                <Field
                  label="Description"
                  htmlFor="b-desc"
                  hint="Why are we reading it? Shown under the title on the Books page."
                  className="sm:col-span-2"
                >
                  <TextArea
                    id="b-desc"
                    rows={3}
                    value={draft.description}
                    onChange={(event) =>
                      update({ description: event.target.value })
                    }
                    placeholder="A sentence or two about this month's pick…"
                  />
                </Field>
              </div>
            </section>

            <section className={cn(cardClass, "p-5 sm:p-6")}>
              <h2 className="text-[15px] font-semibold text-foreground">
                Google Drive link
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                Paste the book&apos;s Google Drive link. Visitors download
                straight from Google Drive, so books never take up storage
                here. In Drive, share the file as{" "}
                <span className="font-medium text-foreground">
                  “Anyone with the link can view”
                </span>
                .
              </p>

              <div className="mt-4">
                <Field
                  label="Google Drive link"
                  htmlFor="b-drive"
                  error={errors.driveUrl}
                  hint={
                    drivePreview
                      ? "Link ready. The public Download button opens this file directly from Google Drive."
                      : "Works with Drive share links like drive.google.com/file/d/…/view. Leave blank to show “File coming soon”."
                  }
                  optional
                >
                  <TextInput
                    id="b-drive"
                    value={draft.driveUrl}
                    onChange={(event) =>
                      update({ driveUrl: event.target.value })
                    }
                    onBlur={checkDriveUrl}
                    placeholder="https://drive.google.com/file/d/…/view?usp=sharing"
                    inputMode="url"
                    invalid={Boolean(errors.driveUrl)}
                  />
                </Field>
              </div>

              {drivePreview ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-muted p-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-green-soft text-green">
                      <Check aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        Google Drive link ready
                      </p>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                        Downloads open from Google Drive in a new tab.
                      </p>
                    </div>
                  </div>
                  <a
                    href={drivePreview.viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-[13px] font-medium text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Open in Drive
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              ) : null}

              {draft.localFileUrl && !drivePreview ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-muted p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {originalBook?.fileName ||
                        draft.localFileUrl.split("/").pop()}
                    </p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                      {draft.localFileUrl.startsWith("/books/")
                        ? "Bundled placeholder file"
                        : "Previously uploaded file"}{" "}
                      in use. Paste a Google Drive link above to replace it.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => update({ localFileUrl: "" })}
                    aria-label="Remove current file"
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </div>
              ) : null}
            </section>

            <section className={cn(cardClass, "p-5 sm:p-6")}>
              <h2 className="text-[15px] font-semibold text-foreground">
                Cover image (optional)
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                Without an uploaded cover, a simple typed cover is shown with
                the book title and author.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <BookCover book={preview} className="w-16 shrink-0" />
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <label
                      className={cn(
                        "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-surface",
                        uploadingCover && "pointer-events-none opacity-60",
                      )}
                    >
                      {uploadingCover ? (
                        <Spinner />
                      ) : (
                        <Upload aria-hidden="true" className="size-4" />
                      )}
                      {uploadingCover
                        ? "Uploading…"
                        : draft.coverImage
                          ? "Replace cover"
                          : "Upload cover"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                        className="sr-only"
                        disabled={uploadingCover}
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          event.currentTarget.value = "";
                          void handleCoverFile(file);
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
                        Remove cover
                      </Button>
                    ) : null}
                  </div>
                  <Field label="Or paste an image URL" htmlFor="b-cover-url" optional>
                    <TextInput
                      id="b-cover-url"
                      value={draft.coverImage}
                      onChange={(event) => update({ coverImage: event.target.value })}
                      placeholder="/uploads/cover.jpg or https://…"
                    />
                  </Field>
                </div>
              </div>
            </section>
          </div>

          {/* Preview */}
          <div className="lg:col-span-5">
            <div className="space-y-4 lg:sticky lg:top-24">
              <section className={cn(cardClass, "p-5")}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[15px] font-semibold text-foreground">
                    How it appears
                  </h2>
                  <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-muted">
                    Community / Books
                  </span>
                </div>
                <div className="mt-4 flex items-start gap-4">
                  <BookCover book={preview} className="w-24 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium text-accent">
                      {monthLabel(preview.month)} {preview.year}
                    </p>
                    <p className="mt-1 text-pretty text-[15px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                      {preview.title}
                    </p>
                    <p className="mt-1 text-[13px] text-muted">{preview.author}</p>
                    {preview.description ? (
                      <p className="mt-2 line-clamp-3 text-pretty text-[13px] leading-relaxed text-muted">
                        {preview.description}
                      </p>
                    ) : null}
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-[12px] font-medium text-muted">
                      <Download aria-hidden="true" className="size-3.5" />
                      {previewFileText}
                    </p>
                  </div>
                </div>
              </section>
              <p className={cn(cardClass, "p-4 text-[12.5px] leading-relaxed text-muted")}>
                Books are grouped by year and month on the public page. The
                current month&apos;s pick is highlighted as “This month”.
              </p>
            </div>
          </div>
        </div>

        <ConfirmDialog
          open={discardOpen}
          title="Discard this draft?"
          description="Your unsaved edits to this book will be lost."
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
  const books = sortBooks(content.books);

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.25rem]">
            Books
          </h1>
          <p className="mt-2 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
            The youth community reads one book each month. Add each pick and
            its Google Drive link here; the congregation can download it from
            Community → Books, grouped by year and month.
          </p>
        </div>
        <div className="flex shrink-0">
          <Button size="md" onClick={openNew}>
            <Plus aria-hidden="true" className="size-4" />
            New book
          </Button>
        </div>
      </div>

      {books.length > 0 ? (
        <ul className={cn(cardClass, "mt-7 divide-y divide-border overflow-hidden")}>
          {books.map((book) => (
            <li
              key={book.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 transition-colors hover:bg-surface-muted/40 sm:px-5"
            >
              <BookCover book={book} className="w-12 shrink-0 sm:w-14" />
              <div className="min-w-0 flex-[1_1_200px]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-[13px] font-medium text-accent">
                    {monthLabel(book.month)} {book.year}
                  </p>
                  {isCurrentMonth(book) ? (
                    <Badge variant="brand">This month</Badge>
                  ) : null}
                </div>
                <p className="mt-0.5 truncate text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                  {book.title}
                </p>
                <p className="mt-0.5 truncate text-[13px] text-muted">
                  {book.author}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {book.fileUrl ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-green-soft px-2 py-0.5 text-[11.5px] font-medium text-green">
                      <Download aria-hidden="true" className="size-3" />
                      {bookFileLabel(book) || "File ready"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-md bg-surface-muted px-2 py-0.5 text-[11.5px] font-medium text-muted">
                      No file yet
                    </span>
                  )}
                  <span className="hidden text-[11.5px] text-subtle sm:inline">
                    {book.coverImage ? "Custom cover" : "Typed cover"}
                  </span>
                </div>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-1">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEdit(book)}
                  aria-label={`Edit ${book.title}`}
                >
                  <Pencil aria-hidden="true" className="size-3.5" />
                  Edit
                </Button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(book)}
                  aria-label={`Delete ${book.title}`}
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
          <p className="text-[15px] font-medium text-foreground">
            No books on the reading list yet
          </p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted">
            Add the first monthly pick and its Google Drive link, and it will
            appear on Community → Books.
          </p>
          <div className="mt-5 flex justify-center">
            <Button size="md" onClick={openNew}>
              <Plus aria-hidden="true" className="size-4" />
              New book
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove “${deleteTarget?.title ?? ""}”?`}
        description="The book and its download link will be removed from the public reading list."
        confirmLabel="Remove book"
        busy={busyDelete}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
