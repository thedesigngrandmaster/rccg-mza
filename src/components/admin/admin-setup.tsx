"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminAuthShell, StorageWarning } from "./admin-auth-shell";
import { Spinner, inputClass } from "./ui";

/**
 * First-run screen: when no admin password exists yet, the first person to
 * open /adb chooses it here. Nothing is hardcoded — the password is stored
 * as a salted scrypt hash in the active storage driver.
 */
export function AdminSetup({ storageReady }: { storageReady: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading || !storageReady) return;
    setError("");
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Include at least one letter and one number.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don’t match.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/adb/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Could not save the password. Please try again.");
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
        <ShieldCheck aria-hidden="true" className="size-3.5" />
        First-time setup
      </span>
      <h1 className="mt-4 text-balance text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-foreground">
        Create your admin password
      </h1>
      <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-muted">
        Parish Studio has no default password. Choose one now; it is stored
        securely as a hash and can be changed later from inside the dashboard.
      </p>

      {!storageReady ? <StorageWarning /> : null}

      <form onSubmit={submit} noValidate className="mt-7">
        <label
          htmlFor="adb-new-password"
          className="mb-1.5 block text-[13px] font-medium text-foreground"
        >
          New password
        </label>
        <div className="relative">
          <input
            id="adb-new-password"
            name="new-password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError("");
            }}
            placeholder="At least 8 characters"
            className={`${inputClass} h-12 pr-12`}
          />
          <button
            type="button"
            onClick={() => setShow((value) => !value)}
            aria-label={show ? "Hide passwords" : "Show passwords"}
            className="absolute right-1.5 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {show ? (
              <EyeOff aria-hidden="true" className="size-[18px]" />
            ) : (
              <Eye aria-hidden="true" className="size-[18px]" />
            )}
          </button>
        </div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-subtle">
          At least 8 characters, including a letter and a number.
        </p>

        <label
          htmlFor="adb-confirm-password"
          className="mb-1.5 mt-4 block text-[13px] font-medium text-foreground"
        >
          Confirm password
        </label>
        <input
          id="adb-confirm-password"
          name="confirm-password"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => {
            setConfirm(event.target.value);
            if (error) setError("");
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "adb-setup-error" : undefined}
          placeholder="Repeat your password"
          className={`${inputClass} h-12`}
        />

        {error ? (
          <p
            id="adb-setup-error"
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
              <Spinner /> Saving…
            </>
          ) : (
            "Save password and open Parish Studio"
          )}
        </Button>
      </form>
    </AdminAuthShell>
  );
}
