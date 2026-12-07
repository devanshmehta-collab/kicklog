"use client";

import { Send, Sparkles, X } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import type { ConciergeReply } from "@/lib/services/concierge";
import { requestFormSchema } from "@/lib/request-form";

type Msg = { role: "user" | "assistant"; content: string; extra?: Omit<ConciergeReply, "reply"> };

const GREETING = "Hello, I'm your personal concierge. Tell me what you're looking for, or ask what we have in right now.";

export function ConciergeChat({ whatsapp, shopName }: { whatsapp: string; shopName: string }) {
  const [open, setOpen] = React.useState(false);
  const [msgs, setMsgs] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [consent, setConsent] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [sendError, setSendError] = React.useState("");
  const endRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [msgs, busy, open]);

  const last = [...msgs].reverse().find((m) => m.role === "assistant" && m.extra);
  const draft = last?.extra?.draft ?? null;
  const draftOk = !!draft && requestFormSchema.safeParse({ ...draft, consent: true, company: "" }).success;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: text }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/public/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-10).map((m) => ({ role: m.role, content: m.content })) }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok) throw new Error(j?.error?.message ?? "Something went wrong. Please try again.");
      const { reply, ...extra } = j as ConciergeReply;
      setMsgs([...next, { role: "assistant", content: reply, extra }]);
    } catch (err) {
      // On any failure, say so plainly and offer WhatsApp so the customer is never stuck.
      setMsgs([...next, { role: "assistant", content: (err as Error).message, extra: { products: [], draft: null, ready: false, handoff: true } }]);
    } finally {
      setBusy(false);
    }
  }

  async function submitRequest() {
    if (!draft || !consent) return;
    setSendError("");
    const body = { ...draft, consent: true as const, company: "" };
    const parsed = requestFormSchema.safeParse(body);
    if (!parsed.success) return setSendError(parsed.error.issues[0]?.message ?? "Please check the details");
    setBusy(true);
    try {
      const res = await fetch("/api/public/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error?.message ?? "We couldn't send it. Please try again.");
      setSent(true);
      setMsgs((m) => [...m, { role: "assistant", content: "Done — your request is with the team. A real person will message you personally soon." }]);
    } catch (err) {
      setSendError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Open concierge chat" className="fixed right-4 bottom-4 z-40 flex h-12 items-center gap-2 rounded-full bg-fg px-5 text-sm font-semibold text-bg shadow-xl transition hover:opacity-90 sm:right-6 sm:bottom-6">
          <Sparkles size={16} /> Ask concierge
        </button>
      )}
      {open && (
        <section role="dialog" aria-label={`${shopName} concierge`} className="fixed inset-x-0 bottom-0 z-50 flex h-[min(640px,100dvh)] flex-col overflow-hidden border border-line bg-surface shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[390px] sm:rounded-2xl">
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="font-display text-base font-bold">{shopName} concierge</p>
              <p className="text-xs text-muted">AI assistant · the team follows up personally</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-raised hover:text-fg">
              <X size={16} />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm">
            <Bubble role="assistant">{GREETING}</Bubble>
            {msgs.map((m, i) => (
              <div key={i} className="space-y-2">
                <Bubble role={m.role}>{m.content}</Bubble>
                {m.extra?.products.map((p) => (
                  <Link key={p.id} href={`/shop/${p.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-raised p-2 transition hover:border-fg/40">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" className="h-14 w-14 rounded-lg object-cover" />
                    ) : (
                      <div className="h-14 w-14 rounded-lg bg-surface" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-xs text-muted">{[p.brand, p.price, p.sizes.length ? `Sizes ${p.sizes.join(", ")}` : null].filter(Boolean).join(" · ")}</p>
                    </div>
                  </Link>
                ))}
                {m.extra?.handoff && whatsapp && (
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center rounded-full bg-[#25D366] px-4 text-xs font-semibold text-black">
                    Continue on WhatsApp
                  </a>
                )}
              </div>
            ))}
            {busy && <p className="text-xs text-muted">Typing…</p>}

            {draft && draftOk && !sent && (
              <div className="space-y-3 rounded-xl border border-line bg-raised p-3">
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">Ready to send to the team</p>
                <dl className="space-y-1 text-xs">
                  {([["Looking for", draft.product], ["Size / colour", draft.sizeColour], ["Budget", draft.budget], ["Name", draft.name], ["Email", draft.email], ["WhatsApp", draft.whatsapp]] as const)
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="flex gap-2">
                        <dt className="w-24 shrink-0 text-muted">{k}</dt>
                        <dd className="break-words">{v}</dd>
                      </div>
                    ))}
                </dl>
                <label className="flex items-start gap-2 text-xs text-muted">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                  <span>I agree to be contacted about this request.</span>
                </label>
                {sendError && <p role="alert" className="text-xs text-loss">{sendError}</p>}
                <button onClick={submitRequest} disabled={!consent || busy} className="h-10 w-full rounded-full bg-fg text-sm font-semibold text-bg disabled:opacity-50">
                  Send request
                </button>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={600} placeholder="Ask about a product…" aria-label="Your message" className="h-10 flex-1 rounded-full border border-line bg-raised px-4 text-sm placeholder:text-muted/70 focus:border-fg/50" />
            <button disabled={busy || !input.trim()} aria-label="Send" className="flex h-10 w-10 items-center justify-center rounded-full bg-fg text-bg disabled:opacity-50">
              <Send size={16} />
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return (
    <div className={role === "user" ? "flex justify-end" : "flex"}>
      <p className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-line ${role === "user" ? "rounded-br-md bg-fg text-bg" : "rounded-bl-md border border-line bg-raised"}`}>{children}</p>
    </div>
  );
}
