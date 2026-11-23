import { createClient } from "@supabase/supabase-js";
import { AppError } from "../errors";
import type { RequestFormInput } from "../request-form";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 150);

function supabase() {
  // Accept the names the Supabase–Vercel integration uses as well as ours.
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    // Names only, never values, so this is safe to read in Vercel Runtime Logs.
    const missing = [!url && "SUPABASE_URL", !key && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean).join(", ");
    console.error("[requests] not configured; missing env var(s):", missing);
    throw new AppError(503, "not_configured", "Requests aren't switched on yet. Please message us on WhatsApp instead.");
  }
  return createClient(url, key, { auth: { persistSession: false } });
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
  const db = supabase();
  const { data, error } = await db
    .from("sourcing_requests")
    .insert({
      name: input.name,
      email: input.email,
      whatsapp: input.whatsapp || null,
      product: input.product,
      size_colour: input.sizeColour || null,
      budget: input.budget || null,
      notes: input.notes || null,
      ip,
    })
    .select("id")
    .single();
  if (error || !data) {
    console.error("[requests] insert failed:", error?.code, error?.message);
    throw new AppError(500, "save_failed", "We couldn't save your request. Please try again or message us on WhatsApp.");
  }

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

  if (Object.keys(flags).length) await db.from("sourcing_requests").update(flags).eq("id", data.id);
  return { id: data.id as string };
}
