import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/admin-app";
import { AdminStorageDown } from "@/components/admin/admin-auth-shell";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminSetup } from "@/components/admin/admin-setup";
import { isAdminAuthed } from "@/lib/admin-auth";
import type { SiteContent } from "@/lib/content-types";
import {
  isStorageReady,
  readAdminAuth,
  readContentStrict,
  storageDriver,
} from "@/lib/content";

// Always fresh: the dashboard reads storage on every request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parish Studio",
  description: "Private admin dashboard.",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPage() {
  const storageReady = await isStorageReady();

  let record: { hash: string } | null;
  try {
    record = await readAdminAuth();
  } catch (error) {
    console.error("[adb] Could not read admin credential.", error);
    return <AdminStorageDown />;
  }

  // First run: no password exists yet — let the first admin create one.
  if (!record) {
    return <AdminSetup storageReady={storageReady} />;
  }

  if (!(await isAdminAuthed())) {
    return <AdminLogin storageReady={storageReady} />;
  }

  let content: SiteContent;
  try {
    content = await readContentStrict();
  } catch (error) {
    console.error("[adb] Could not read content.", error);
    return <AdminStorageDown />;
  }

  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date());

  return (
    <AdminApp
      initialContent={content}
      today={today}
      storageLabel={
        storageDriver() === "postgres"
          ? "Postgres"
          : storageDriver() === "vercel-blob"
            ? "Vercel Blob"
            : "Local files"
      }
    />
  );
}
