"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminAuthShell, StorageWarning } from "./admin-auth-shell";
import { Spinner, inputClass } from "./ui";

export function AdminLogin({ storageReady }: { storageReady: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading || !storageReady) return;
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
        code?: string;
      };
      if (data.code === "setup_required") {
        router.refresh();
        return;
      }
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
    <AdminAuthShell>
      <span className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-[12px] font-medium text-brand md:mt-0">
        <LockKeyhole aria-hidden="true" className="size-3.5" />
        Staff sign in
      </span>
      <h1 className="mt-4 text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-foreground">
        Welcome back
      </h1>
      <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
        Enter the Parish Studio password to continue.
      </p>

      {!storageReady ? <StorageWarning /> : null}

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
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError("");
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "adb-password-error" : undefined}
            placeholder="Enter your password"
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
          disabled={loading || !storageReady}
          className="mt-5 h-12 w-full text-[15px]"
        >
          {loading ? (
            <>
              <Spinner /> Signing in…
            </>
          ) : (
            "Open Parish Studio"
          )}
        </Button>
      </form>

      <p className="mt-5 text-[13px] leading-relaxed text-subtle">
        Forgot the password? It can be reset from the server by an
        administrator (see the README).
      </p>
    </AdminAuthShell>
  );
}
