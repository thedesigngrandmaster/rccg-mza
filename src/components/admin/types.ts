import type { SiteContent } from "@/lib/content-types";

export type TabId =
  | "overview"
  | "sermons"
  | "events"
  | "announcements"
  | "giving"
  | "site";

export type SermonIntent =
  | { type: "new" }
  | { type: "edit"; slug: string }
  | null;

export type ToastTone = "success" | "error";
export type NotifyFn = (message: string, tone?: ToastTone) => void;

export interface PanelProps {
  content: SiteContent;
  saving: boolean;
  onSave: (next: SiteContent, message: string) => Promise<boolean>;
  onDirtyChange: (dirty: boolean) => void;
  notify: NotifyFn;
  uploadCover: (file: File) => Promise<string | null>;
}
