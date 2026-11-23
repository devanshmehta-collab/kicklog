import type { Metadata } from "next";
import { RequestForm } from "@/components/request-form";
import { getDb } from "@/lib/db";
import { getSettings } from "@/lib/services/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Request a product — Hyped Stash" };

export default async function RequestPage() {
  const s = await getSettings(await getDb());
  const wa = s.whatsappNumber || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  return (
    <div className="mx-auto max-w-xl px-4 pt-14 sm:px-0">
      <p className="text-xs tracking-[0.3em] text-muted uppercase">Personal sourcing</p>
      <h1 className="mt-3 font-display text-4xl leading-tight font-bold">Tell us what you want.</h1>
      <p className="mt-4 mb-10 text-muted">Looking for something specific, in a particular size or colour, or not available in India? Send us the details and we&apos;ll come back to you personally.</p>
      <RequestForm whatsapp={wa} />
    </div>
  );
}
