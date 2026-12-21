import type { SiteContent } from "@/lib/content-types";

export type TabId =
  | "overview"
  | "sermons"
  | "events"
  | "announcements"
  | "books"
  | "giving"
  | "site";

export type SermonIntent =
  | { type: "new" }
  | { type: "edit"; slug: string }
  | null;

export type ToastTone = "success" | "error";
export type NotifyFn = (message: string, tone?: ToastTone) => void;

export interface UploadResult {
  url: string;
  fileName: string;
  size: number;
  mime: string;
}

export interface PanelProps {
  content: SiteContent;
  saving: boolean;
  onSave: (next: SiteContent, message: string) => Promise<boolean>;
  onDirtyChange: (dirty: boolean) => void;
  notify: NotifyFn;
  /** Uploads an image or book file via /api/adb/upload. */
  uploadFile: (file: File) => Promise<UploadResult | null>;
}
