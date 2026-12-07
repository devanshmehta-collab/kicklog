import { NextResponse } from "next/server";
import { clientIp, errorResponse } from "@/lib/api";
import { getDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import { chatInputSchema, concierge } from "@/lib/services/concierge";
import { getSettings } from "@/lib/services/settings";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Best-effort daily cost cap per server instance (resets on cold start / next day).
const DAILY_CAP = Number(process.env.CHAT_DAILY_LIMIT) || 400;
const day = { key: "", n: 0 };

export async function POST(req: Request): Promise<Response> {
  try {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    if (origin && host && new URL(origin).host !== host) {
      return NextResponse.json({ error: { code: "forbidden", message: "Cross-origin request blocked" } }, { status: 403 });
    }
    if (!process.env.OPENROUTER_API_KEY) throw new AppError(503, "chat_unavailable", "The assistant isn't available right now. Please message us on WhatsApp.");

    const ip = clientIp(req);
    rateLimit(`chat:${ip}`, 20, 10 * 60_000); // 20 messages per 10 minutes per visitor
    const today = new Date().toISOString().slice(0, 10);
    if (day.key !== today) Object.assign(day, { key: today, n: 0 });
    if (++day.n > DAILY_CAP) throw new AppError(503, "chat_busy", "The assistant is very busy today. Please message us on WhatsApp.");

    const { messages } = chatInputSchema.parse(await req.json());
    const db = await getDb();
    const shop = (await getSettings(db)).businessName || "Hyped Stash";
    const out = await concierge(db, messages, shop);
    return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof AppError && e.code.startsWith("ai_")) {
      console.error("[chat] ai error:", e.code);
      return NextResponse.json({ error: { code: "chat_unavailable", message: "The assistant had a problem. Please try again, or message us on WhatsApp." } }, { status: 503 });
    }
    return errorResponse(e);
  }
}
