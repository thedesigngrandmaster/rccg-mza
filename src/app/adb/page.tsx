import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/admin-app";
import { AdminLogin } from "@/components/admin/admin-login";
import { isAdminAuthed, usesDefaultPassword } from "@/lib/admin-auth";
import { readContent } from "@/lib/content";

// Always fresh: the dashboard reads the store on every request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parish Studio",
  description: "Private admin dashboard.",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPage() {
  const authed = await isAdminAuthed();

  if (!authed) {
    return <AdminLogin demoHint={usesDefaultPassword()} />;
  }

  const content = await readContent();
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date());

  return <AdminApp initialContent={content} today={today} />;
}
