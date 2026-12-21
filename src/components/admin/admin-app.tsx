"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  CircleAlert,
  HeartHandshake,
  KeyRound,
  LayoutDashboard,
  Library,
  LoaderCircle,
  Lock,
  LogOut,
  Megaphone,
  Settings2,
} from "lucide-react";
import { Brand } from "@/components/ui/brand";
import type { SiteContent } from "@/lib/content-types";
import { cn } from "@/lib/utils";
import { AnnouncementsPanel } from "./announcements-panel";
import { BooksPanel } from "./books-panel";
import { EventsPanel } from "./events-panel";
import { GivingPanel } from "./giving-panel";
import { AdminOverview } from "./overview-panel";
import { SermonsPanel } from "./sermons-panel";
import { SettingsPanel } from "./settings-panel";
import { ConfirmDialog } from "./ui";
import type { SermonIntent, TabId, ToastTone, UploadResult } from "./types";

const NAV: {
  id: TabId;
  label: string;
  icon: typeof LayoutDashboard;
  group: "Workspace" | "Content" | "Settings";
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Workspace" },
  { id: "sermons", label: "Sermons", icon: BookOpen, group: "Content" },
  { id: "events", label: "Events", icon: CalendarDays, group: "Content" },
  { id: "announcements", label: "Announcements", icon: Megaphone, group: "Content" },
  { id: "books", label: "Books", icon: Library, group: "Content" },
  { id: "giving", label: "Giving", icon: HeartHandshake, group: "Settings" },
  { id: "site", label: "Site & Live", icon: Settings2, group: "Settings" },
];

const GROUPS: ("Workspace" | "Content" | "Settings")[] = [
  "Workspace",
  "Content",
  "Settings",
];

export function AdminApp({
  initialContent,
  today,
  storageLabel,
}: {
  initialContent: SiteContent;
  today: string;
  storageLabel: string;
}) {
  const router = useRouter();
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [tab, setTab] = useState<TabId>("overview");
  const [sermonIntent, setSermonIntent] = useState<SermonIntent>(null);
  const [dirty, setDirty] = useState(false);
  const [navEpoch, setNavEpoch] = useState(0);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [pendingNav, setPendingNav] = useState<{
    tab: TabId;
    intent: SermonIntent;
  } | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [toast, setToast] = useState<{
    id: number;
    message: string;
    tone: ToastTone;
  } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const notify = useCallback((message: string, tone: ToastTone = "success") => {
    setToast({ id: Date.now(), message, tone });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(
      () => setToast(null),
      tone === "error" ? 5200 : 3400,
    );
  }, []);

  const onSave = useCallback(
    async (next: SiteContent, message: string) => {
      setSaving(true);
      try {
        const response = await fetch("/api/adb/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: next }),
        });
        const data = (await response.json().catch(() => ({}))) as {
          content?: SiteContent;
          error?: string;
        };
        if (!response.ok || !data.content) {
          throw new Error(data.error || "Could not save your changes.");
        }
        setContent(data.content);
        setDirty(false);
        notify(message);
        return true;
      } catch (error) {
        notify(
          error instanceof Error ? error.message : "Could not save your changes.",
          "error",
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [notify],
  );

  const uploadFile = useCallback(
    async (file: File): Promise<UploadResult | null> => {
      const form = new FormData();
      form.append("file", file);
      try {
        const response = await fetch("/api/adb/upload", {
          method: "POST",
          body: form,
        });
        const data = (await response.json().catch(() => ({}))) as {
          url?: string;
          fileName?: string;
          size?: number;
          mime?: string;
          error?: string;
        };
        if (!response.ok || !data.url) {
          throw new Error(data.error || "Could not upload that file.");
        }
        return {
          url: data.url,
          fileName: data.fileName || file.name,
          size: data.size ?? file.size,
          mime: data.mime ?? file.type,
        };
      } catch (error) {
        notify(
          error instanceof Error ? error.message : "Could not upload that file.",
          "error",
        );
        return null;
      }
    },
    [notify],
  );

  const navigate = (nextTab: TabId, intent: SermonIntent = null) => {
    // Clicking the section you are already in returns it to its home view
    // (e.g. from a sermon editor back to the sermons list).
    if (dirty) {
      setPendingNav({ tab: nextTab, intent });
      return;
    }
    setTab(nextTab);
    setSermonIntent(intent);
    setDirty(false);
    setNavEpoch((epoch) => epoch + 1);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const logout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/adb/logout", { method: "POST" });
      router.refresh();
    } catch {
      setSigningOut(false);
    }
  };

  const badgeFor = (id: TabId): number | undefined => {
    if (id === "sermons") return content.sermons.length;
    if (id === "events") return content.events.dated.length;
    if (id === "announcements") return content.announcements.length;
    if (id === "books") return content.books.length;
    return undefined;
  };

  const activeLabel = NAV.find((item) => item.id === tab)?.label ?? "Overview";

  const panelProps = {
    content,
    saving,
    onSave,
    onDirtyChange: setDirty,
    notify,
    uploadFile,
  };

  return (
    <div className="min-h-dvh bg-background">
      {/* ------------------------------------------------ Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-border bg-surface lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Brand href="/adb" size="md" subtitle="Parish Studio" />
        </div>

        <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 pb-4">
          {GROUPS.map((group) => (
            <div key={group}>
              <p className="px-3.5 pb-1.5 pt-5 text-[12px] font-medium text-subtle first:pt-1">
                {group}
              </p>
              <div className="space-y-0.5">
                {NAV.filter((item) => item.group === group).map((item) => {
                  const active = tab === item.id;
                  const Icon = item.icon;
                  const badge = badgeFor(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                        active
                          ? "bg-cta text-cta-foreground shadow-soft"
                          : "text-muted hover:bg-surface-muted hover:text-foreground",
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          "size-[18px] shrink-0",
                          active ? "" : "text-subtle group-hover:text-foreground",
                        )}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.id === "giving" ? (
                        <span
                          aria-hidden="true"
                          title={
                            content.giving.configured
                              ? "Bank details published"
                              : "Bank details pending"
                          }
                          className={cn(
                            "size-2 rounded-full",
                            content.giving.configured
                              ? "bg-[#22a35a]"
                              : "bg-[#d98a1c]",
                          )}
                        />
                      ) : null}
                      {badge !== undefined ? (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                            active
                              ? "bg-white/15 text-cta-foreground"
                              : "bg-surface-muted text-muted",
                          )}
                        >
                          {badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-border p-4">
          <div className="rounded-2xl bg-surface-muted p-3.5">
            <p className="flex items-center gap-2 text-[13px] font-medium text-foreground">
              <Lock aria-hidden="true" className="size-3.5 text-accent" />
              Private dashboard
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted">
              Only reachable at{" "}
              <span className="font-medium text-foreground">/adb</span>. Never
              linked from the public site.
            </p>
            <p className="mt-1.5 text-[11.5px] text-subtle">
              Storage: {storageLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPasswordOpen(true)}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <KeyRound aria-hidden="true" className="size-4" />
            Change password
          </button>
          <div className="mt-3 flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface text-[13px] font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              View site
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={signingOut}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              {signingOut ? (
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <LogOut aria-hidden="true" className="size-4" />
              )}
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------ Main column */}
      <div className="lg:pl-[264px]">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3 sm:px-6">
            <Brand href="/adb" size="sm" subtitle="Parish Studio" />
            <div className="flex items-center gap-0.5">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View website"
                className="inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowUpRight aria-hidden="true" className="size-[18px]" />
              </Link>
              <button
                type="button"
                onClick={() => setPasswordOpen(true)}
                aria-label="Change password"
                className="inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <KeyRound aria-hidden="true" className="size-[18px]" />
              </button>
              <button
                type="button"
                onClick={logout}
                disabled={signingOut}
                aria-label="Sign out"
                className="inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                {signingOut ? (
                  <LoaderCircle aria-hidden="true" className="size-[18px] animate-spin" />
                ) : (
                  <LogOut aria-hidden="true" className="size-[18px]" />
                )}
              </button>
            </div>
          </div>
          <nav
            aria-label="Admin sections"
            className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6"
          >
            {NAV.map((item) => {
              const active = tab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-cta text-cta-foreground"
                      : "border border-border bg-surface text-muted",
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {item.label}
                  {item.id === "giving" ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        content.giving.configured
                          ? "bg-[#22a35a]"
                          : "bg-[#d98a1c]",
                      )}
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Desktop top bar */}
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-border bg-background/85 px-8 backdrop-blur-xl lg:flex">
          <p className="text-sm text-muted">
            <span className="font-medium text-foreground">Parish Studio</span>
            <span aria-hidden="true" className="px-2 text-subtle">
              /
            </span>
            {activeLabel}
          </p>
          <div className="flex items-center gap-3">
            <span
              role="status"
              aria-live="polite"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium",
                dirty
                  ? "bg-accent-soft text-accent"
                  : "bg-surface text-muted ring-1 ring-border",
              )}
            >
              {dirty ? (
                <>
                  <CircleAlert aria-hidden="true" className="size-3.5" />
                  Unsaved changes
                </>
              ) : (
                <>
                  <Check aria-hidden="true" className="size-3.5 text-success" />
                  All changes saved
                </>
              )}
            </span>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-[13px] font-medium text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              View site
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-full bg-[#171160] text-[11px] font-semibold tracking-[0.04em] text-white"
            >
              MZ
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8">
          {tab === "overview" ? (
            <AdminOverview content={content} today={today} onNavigate={navigate} />
          ) : null}
          {tab === "sermons" ? (
            <SermonsPanel
              key={`sermons-${navEpoch}`}
              {...panelProps}
              intent={sermonIntent}
              onIntentHandled={() => setSermonIntent(null)}
            />
          ) : null}
          {tab === "events" ? (
            <EventsPanel key={`events-${navEpoch}`} {...panelProps} />
          ) : null}
          {tab === "announcements" ? (
            <AnnouncementsPanel key={`announcements-${navEpoch}`} {...panelProps} />
          ) : null}
          {tab === "books" ? (
            <BooksPanel key={`books-${navEpoch}`} {...panelProps} />
          ) : null}
          {tab === "giving" ? (
            <GivingPanel key={`giving-${navEpoch}`} {...panelProps} />
          ) : null}
          {tab === "site" ? (
            <SettingsPanel key={`site-${navEpoch}`} {...panelProps} />
          ) : null}
        </main>
      </div>

      {/* Toast */}
      {toast ? (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-4 bottom-5 z-[90] flex justify-center sm:bottom-7"
        >
          <div
            className={cn(
              "animate-rise flex max-w-full items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-lift",
              toast.tone === "error"
                ? "bg-[#6f1611] text-white"
                : "bg-[#0c0c12] text-white",
            )}
          >
            {toast.tone === "error" ? (
              <CircleAlert
                aria-hidden="true"
                className="size-4 shrink-0 text-[#ffb4ad]"
              />
            ) : (
              <Check aria-hidden="true" className="size-4 shrink-0 text-[#7ee2a8]" />
            )}
            <span className="text-pretty">{toast.message}</span>
          </div>
        </div>
      ) : null}

      {passwordOpen ? (
        <PasswordDialog onClose={() => setPasswordOpen(false)} notify={notify} />
      ) : null}

      {/* Discard confirmation when leaving a dirty editor via navigation */}
      <ConfirmDialog
        open={Boolean(pendingNav)}
        title="Discard unsaved changes?"
        description="You have edits that haven’t been saved yet. Leaving this page will discard them."
        confirmLabel="Discard & leave"
        onCancel={() => setPendingNav(null)}
        onConfirm={() => {
          if (!pendingNav) return;
          setTab(pendingNav.tab);
          setSermonIntent(pendingNav.intent);
          setDirty(false);
          setNavEpoch((epoch) => epoch + 1);
          setPendingNav(null);
          window.scrollTo({ top: 0 });
        }}
      />
    </div>
  );
}

function PasswordDialog({
  onClose,
  notify,
}: {
  onClose: () => void;
  notify: (message: string, tone?: ToastTone) => void;
}) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (!current) {
      setError("Enter your current password.");
      return;
    }
    if (next.length < 8) {
      setError("The new password needs at least 8 characters.");
      return;
    }
    if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) {
      setError("Include at least one letter and one number.");
      return;
    }
    if (next !== confirm) {
      setError("The new passwords don’t match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/adb/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Could not change the password.");
        setBusy(false);
        return;
      }
      notify("Password changed. Use the new one next time you sign in.");
      onClose();
    } catch {
      setError("Could not reach the server. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[80] flex items-end justify-center bg-[#0b0b1a]/45 p-4 backdrop-blur-[2px] sm:items-center"
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-dialog-title"
        className="animate-rise w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-lift"
      >
        <h2
          id="password-dialog-title"
          className="text-lg font-semibold tracking-[-0.02em] text-foreground"
        >
          Change admin password
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          Choose something only church staff know. Other signed-in devices will
          be signed out.
        </p>
        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="pw-current"
              className="mb-1.5 block text-[13px] font-medium text-foreground"
            >
              Current password
            </label>
            <input
              id="pw-current"
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-[15px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-subtle focus:border-[color:var(--brand)] focus:ring-4 focus:ring-brand/10"
              placeholder="Current password"
            />
          </div>
          <div>
            <label
              htmlFor="pw-new"
              className="mb-1.5 block text-[13px] font-medium text-foreground"
            >
              New password
            </label>
            <input
              id="pw-new"
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(event) => setNext(event.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-[15px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-subtle focus:border-[color:var(--brand)] focus:ring-4 focus:ring-brand/10"
              placeholder="At least 8 characters, a letter and a number"
            />
          </div>
          <div>
            <label
              htmlFor="pw-confirm"
              className="mb-1.5 block text-[13px] font-medium text-foreground"
            >
              Confirm new password
            </label>
            <input
              id="pw-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-[15px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-subtle focus:border-[color:var(--brand)] focus:ring-4 focus:ring-brand/10"
              placeholder="Repeat the new password"
            />
          </div>
        </div>
        {error ? (
          <p role="alert" className="mt-3 text-[13px] leading-relaxed text-danger">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground shadow-soft transition-colors hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-cta px-4 text-sm font-medium text-cta-foreground shadow-soft transition-[background-color,transform] duration-200 hover:bg-cta-hover active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {busy ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : null}
            Update password
          </button>
        </div>
      </form>
    </div>
  );
}
