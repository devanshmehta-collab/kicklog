import { NextResponse } from "next/server";
import { clientIp, errorResponse } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { requestFormSchema } from "@/lib/request-form";
import { submitSourcingRequest } from "@/lib/services/requests";

export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  try {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    if (origin && host && new URL(origin).host !== host) {
      return NextResponse.json({ error: { code: "forbidden", message: "Cross-origin request blocked" } }, { status: 403 });
    }
    const ip = clientIp(req);
    rateLimit(`request:${ip}`, 5, 60 * 60_000); // 5 requests per IP per hour

    const body = requestFormSchema.parse(await req.json());
    if (body.company) return NextResponse.json({ ok: true }); // honeypot: pretend success, store nothing

    await submitSourcingRequest(body, ip);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
