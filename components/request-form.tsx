"use client";

import * as React from "react";
import { requestFormSchema } from "@/lib/request-form";

const field = "h-12 w-full rounded-xl border border-line bg-raised px-4 text-sm placeholder:text-muted/70 focus:border-fg/50";

export function RequestForm({ whatsapp }: { whatsapp: string }) {
  const [state, setState] = React.useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = React.useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const parsed = requestFormSchema.safeParse({
      name: f.get("name"),
      email: f.get("email"),
      whatsapp: f.get("whatsapp"),
      product: f.get("product"),
      sizeColour: f.get("sizeColour"),
      budget: f.get("budget"),
      notes: f.get("notes"),
      consent: f.get("consent") === "on",
      company: f.get("company"),
    });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Please check the form");
    setState("sending");
    try {
      const res = await fetch("/api/public/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error?.message ?? "Something went wrong. Please try again.");
      }
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-line bg-surface p-8 text-center">
        <h2 className="font-display text-2xl font-bold">Request received.</h2>
        <p className="mt-3 text-muted">We&apos;ve sent a confirmation to your inbox (check spam if you don&apos;t see it). A real person will message you personally soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" placeholder="Your name" aria-label="Your name" autoComplete="name" required className={field} />
        <input name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" required className={field} />
      </div>
      <input name="whatsapp" type="tel" placeholder="WhatsApp number (optional)" aria-label="WhatsApp number" autoComplete="tel" className={field} />
      <input name="product" placeholder="What are you looking for? (brand, model, colourway)" aria-label="What are you looking for" required className={field} />
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="sizeColour" placeholder="Size / colour (optional)" aria-label="Size or colour" className={field} />
        <input name="budget" placeholder="Budget (optional)" aria-label="Budget" className={field} />
      </div>
      <textarea name="notes" rows={4} maxLength={1000} placeholder="Anything else we should know? (optional)" aria-label="Notes" className={`${field} h-auto py-3`} />
      {/* honeypot: hidden from people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent))]" />
        <span>I agree to be contacted about this request. We use your details only to respond to you.</span>
      </label>
      {error && <p role="alert" className="text-sm text-loss">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={state === "sending"} className="h-12 rounded-full bg-fg px-8 text-sm font-semibold text-bg transition hover:opacity-90 disabled:opacity-60">
          {state === "sending" ? "Sending…" : "Send request"}
        </button>
        {whatsapp && (
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
            or message us on WhatsApp
          </a>
        )}
      </div>
    </form>
  );
}
