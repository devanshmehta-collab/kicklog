import { createClient } from "@supabase/supabase-js";
import { sql } from "drizzle-orm";
import { getDb } from "../db";
import { AppError } from "../errors";
import type { RequestFormInput } from "../request-form";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 150);

type Row = {
  name: string;
  email: string;
  whatsapp: string | null;
  product: string;
  size_colour: string | null;
  budget: string | null;
  notes: string | null;
  ip: string;
};
type Store = { insert(row: Row): Promise<string>; flag(id: string, flags: { owner_emailed?: boolean; reply_sent?: boolean }): Promise<void> };

const DDL = sql`create table if not exists public.request_form_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null, email text not null, whatsapp text, product text not null,
  size_colour text, budget text, notes text, ip text,
  owner_emailed boolean not null default false, reply_sent boolean not null default false
)`;
let ensured = false;

/**
 * Where requests are saved:
 *  1. Supabase API, if SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set;
 *  2. otherwise the app's own Postgres (DATABASE_URL), which is Supabase's database when
 *     DATABASE_URL is a Supabase connection string. The table is created on first use.
 */
async function getStore(): Promise<Store> {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (url && key) {
    const sb = createClient(url, key, { auth: { persistSession: false } });
    return {
      async insert(row) {
        const { data, error } = await sb.from("request_form_submissions").insert(row).select("id").single();
        if (error || !data) throw new Error(`${error?.code} ${error?.message}`);
        return data.id as string;
      },
      async flag(id, flags) {
        await sb.from("request_form_submissions").update(flags).eq("id", id);
      },
    };
  }
  // Names only, never values, so this is safe to read in Vercel Runtime Logs.
  console.error("[requests] Supabase API env vars missing (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY); using DATABASE_URL instead");
  const db = await getDb();
  if (!ensured) {
    await db.execute(DDL);
    ensured = true;
  }
  return {
    async insert(r) {
      const res = await db.execute(
        sql`insert into public.request_form_submissions (name, email, whatsapp, product, size_colour, budget, notes, ip)
            values (${r.name}, ${r.email}, ${r.whatsapp}, ${r.product}, ${r.size_colour}, ${r.budget}, ${r.notes}, ${r.ip})
            returning id`,
      );
      const rows = (res as unknown as { rows?: { id: string }[] }).rows ?? (res as unknown as { id: string }[]);
      return rows[0].id;
    },
    async flag(id, f) {
      await db.execute(sql`update public.request_form_submissions set owner_emailed = ${!!f.owner_emailed}, reply_sent = ${!!f.reply_sent} where id = ${id}`);
    },
  };
}

async function sendEmail(msg: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.REQUEST_FROM_EMAIL;
  if (!key || !from) throw new Error("email not configured");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text, reply_to: msg.replyTo }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}`);
}

const shop = () => process.env.NEXT_PUBLIC_SHOP_NAME || "Hyped Stash";

/** Saves the request, emails the owner, and sends the customer an automatic reply. */
export async function submitSourcingRequest(input: RequestFormInput, ip: string) {
  let store: Store;
  let id: string;
  try {
    store = await getStore();
    id = await store.insert({
      name: input.name,
      email: input.email,
      whatsapp: input.whatsapp || null,
      product: input.product,
      size_colour: input.sizeColour || null,
      budget: input.budget || null,
      notes: input.notes || null,
      ip,
    });
  } catch (e) {
    const err = e as Error & { cause?: { message?: string; code?: string } };
    console.error("[requests] save failed:", err.cause?.code, err.cause?.message ?? err.message.split("\n")[0]);
    throw new AppError(500, "save_failed", "We couldn't save your request. Please try again or message us on WhatsApp.");
  }
  const data = { id };

  // From here on the request is safely stored; email problems must not fail the form.
  const owner = process.env.REQUEST_NOTIFY_EMAIL || process.env.OWNER_EMAIL;
  const rows: [string, string | undefined][] = [
    ["Name", input.name],
    ["Email", input.email],
    ["WhatsApp", input.whatsapp],
    ["Looking for", input.product],
    ["Size / colour", input.sizeColour],
    ["Budget", input.budget],
    ["Notes", input.notes],
  ];
  const flags: Record<string, boolean> = {};

  if (owner) {
    try {
      await sendEmail({
        to: owner,
        replyTo: input.email,
        subject: `New request: ${oneLine(input.product)}`,
        text: rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n"),
        html: `<h2>New sourcing request</h2><table cellpadding="6">${rows
          .filter(([, v]) => v)
          .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v!)}</td></tr>`)
          .join("")}</table><p>Reply to this email to reach ${esc(input.name)} directly.</p>`,
      });
      flags.owner_emailed = true;
    } catch (e) {
      console.error("[requests] owner email failed:", (e as Error).message);
    }
  }

  try {
    const first = input.name.split(/\s+/)[0];
    await sendEmail({
      to: input.email,
      subject: `We've got your request — ${shop()}`,
      text: `Hi ${first},\n\nThanks for your request for "${input.product}". We've received it and a real person will message you personally soon to take it from here.\n\nNothing is confirmed or charged yet. We'll come back to you with options and a quote.\n\n— ${shop()}`,
      html: `<p>Hi ${esc(first)},</p><p>Thanks for your request for <b>${esc(input.product)}</b>. We've received it and a real person will message you personally soon to take it from here.</p><p>Nothing is confirmed or charged yet. We'll come back to you with options and a quote.</p><p>— ${esc(shop())}</p>`,
    });
    flags.reply_sent = true;
  } catch (e) {
    console.error("[requests] auto-reply failed:", (e as Error).message);
  }

  if (Object.keys(flags).length) await store.flag(data.id, flags).catch(() => {});
  return { id: data.id as string };
}
