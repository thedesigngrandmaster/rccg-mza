"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import logo from "../../../public/rccg-mza-logo.png";
import { Button } from "@/components/ui/button";
import { Spinner, inputClass } from "./ui";

export function AdminLogin({ demoHint }: { demoHint: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    if (!password) {
      setError("Enter the admin password to continue.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/adb/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "That password isn’t right. Please try again.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="relative isolate overflow-hidden bg-background">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-5xl items-center justify-center px-4 py-10 sm:px-6 md:py-16">
        <div className="grid w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-lift md:grid-cols-2">
          {/* Brand panel */}
          <div className="relative isolate hidden overflow-hidden bg-[#171160] p-9 text-white md:flex md:flex-col md:justify-between lg:p-11">
            <svg
              aria-hidden="true"
              viewBox="0 0 420 420"
              className="absolute -bottom-24 -right-24 -z-10 size-[420px] text-white opacity-[0.09]"
            >
              <path
                d="M90 420V190c0-66 54-120 120-120s120 54 120 120v230"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M130 420V195c0-44 36-80 80-80s80 36 80 80v225"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M170 420V200c0-22 18-40 40-40s40 18 40 40v220"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>

            <div className="flex items-center gap-3">
              <Image
                src={logo}
                alt=""
                width={48}
                height={48}
                className="size-11 object-contain drop-shadow"
              />
              <div>
                <p className="text-[15px] font-semibold leading-tight tracking-[-0.02em]">
                  Mount Zion Assembly
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-white/55">
                  Parish Studio
                </p>
              </div>
            </div>

            <div>
              <h1 className="text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[2.25rem]">
                Parish Studio
              </h1>
              <p className="mt-3 max-w-sm text-pretty text-[15px] leading-relaxed text-white/70">
                Publish sermons, share announcements, and keep the church
                family up to date, all from one place.
              </p>
            </div>

            <ul className="space-y-2.5 text-[13px] text-white/70">
              {[
                "Publish sermons with covers & live links",
                "Update events and announcements in seconds",
                "Bank details, service times and the live banner",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-[#ff9d94]"
                  />
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* Form panel */}
          <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-11">
            <div className="flex items-center gap-2.5 md:hidden">
              <Image
                src={logo}
                alt=""
                width={40}
                height={40}
                className="size-9 object-contain"
              />
              <div>
                <p className="text-sm font-semibold leading-tight tracking-[-0.02em] text-foreground">
                  Mount Zion Assembly
                </p>
                <p className="mt-0.5 text-[9.5px] font-medium text-subtle">
                  Parish Studio
                </p>
              </div>
            </div>

            <span className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-[11px] font-medium text-brand md:mt-0">
              <LockKeyhole aria-hidden="true" className="size-3.5" />
              Private dashboard
            </span>
            <h2 className="mt-4 text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-foreground">
              Welcome back
            </h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
              Enter the admin password to open Parish Studio.
            </p>

            <form onSubmit={submit} noValidate className="mt-7">
              <label
                htmlFor="adb-password"
                className="mb-1.5 block text-[13px] font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="adb-password"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  autoFocus
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "adb-password-error" : undefined}
                  placeholder="Enter admin password"
                  className={`${inputClass} h-12 pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {show ? (
                    <EyeOff aria-hidden="true" className="size-[18px]" />
                  ) : (
                    <Eye aria-hidden="true" className="size-[18px]" />
                  )}
                </button>
              </div>
              {error ? (
                <p
                  id="adb-password-error"
                  role="alert"
                  className="mt-2 text-[13px] leading-relaxed text-danger"
                >
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="mt-5 h-12 w-full text-[15px]"
              >
                {loading ? (
                  <>
                    <Spinner /> Signing in…
                  </>
                ) : (
                  <>
                    <ShieldCheck aria-hidden="true" className="size-[18px]" />
                    Open Parish Studio
                  </>
                )}
              </Button>
            </form>

            {demoHint ? (
              <p className="mt-4 rounded-xl bg-surface-muted px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted">
                First time here? The default password is{" "}
                <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[12px] font-medium text-foreground">
                  mza-admin
                </code>
                . Set{" "}
                <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[12px] font-medium text-foreground">
                  ADMIN_PASSWORD
                </code>{" "}
                in your environment to change it.
              </p>
            ) : null}

            <Link
              href="/"
              className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-full text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back to the website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
