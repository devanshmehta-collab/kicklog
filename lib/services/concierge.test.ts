import { describe, expect, it } from "vitest";
import type { PublicProduct } from "./catalog";
import { chatInputSchema, rankProducts, systemPrompt } from "./concierge";

const p = (id: string, name: string, extra: Partial<PublicProduct> = {}): PublicProduct => ({
  id, name, brand: null, category: "sneakers", condition: "new", colorway: null, sku: null, description: null,
  pricePaise: 1000000, images: [], sizes: ["9"], createdAt: "2026-01-01T00:00:00.000Z", ...extra,
});

describe("rankProducts", () => {
  const all = [p("1", "Air Max 90", { brand: "Nike" }), p("2", "Speedy 25", { brand: "Louis Vuitton", category: "bags" }), p("3", "Dunk Low", { brand: "Nike", colorway: "Panda" })];
  it("ranks by keyword matches", () => {
    expect(rankProducts(all, "do you have nike panda dunks?")[0].id).toBe("3");
  });
  it("falls back to newest items when nothing matches", () => {
    expect(rankProducts(all, "zzzz").map((x) => x.id)).toEqual(["1", "2", "3"]);
  });
});

describe("chatInputSchema", () => {
  it("requires the last message to be from the customer", () => {
    expect(chatInputSchema.safeParse({ messages: [{ role: "assistant", content: "hi" }] }).success).toBe(false);
    expect(chatInputSchema.safeParse({ messages: [{ role: "user", content: "hi" }] }).success).toBe(true);
  });
  it("rejects over-long messages and long histories", () => {
    expect(chatInputSchema.safeParse({ messages: [{ role: "user", content: "x".repeat(601) }] }).success).toBe(false);
    const many = Array.from({ length: 11 }, () => ({ role: "user" as const, content: "hi" }));
    expect(chatInputSchema.safeParse({ messages: many }).success).toBe(false);
  });
});

describe("systemPrompt", () => {
  it("lists only the catalogue it is given and keeps the safety rules", () => {
    const s = systemPrompt("Hyped Stash", [p("abc", "Dunk Low")]);
    expect(s).toContain("id=abc");
    expect(s).toContain("Never promise delivery times, authenticity guarantees");
  });
});
