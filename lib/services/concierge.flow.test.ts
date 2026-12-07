import { beforeEach, describe, expect, it, vi } from "vitest";

const chatJson = vi.fn();
vi.mock("../ai/openrouter", () => ({ chatJson: (...a: unknown[]) => chatJson(...a) }));
vi.mock("./catalog", () => ({
  listPublicProducts: async () => [
    { id: "real-1", name: "Dunk Low", brand: "Nike", category: "sneakers", condition: "new", colorway: "Panda", sku: null, description: null, pricePaise: 1250000, images: ["/img/a.jpg"], sizes: ["9", "10"], createdAt: "2026-01-01T00:00:00.000Z" },
  ],
}));

import { concierge } from "./concierge";

const out = (o: Record<string, unknown>) => ({
  data: { reply: "ok", product_ids: [], draft: { name: "", email: "", whatsapp: "", product: "", size_colour: "", budget: "", notes: "" }, ready: false, handoff: false, ...o },
});

beforeEach(() => chatJson.mockReset());

describe("concierge flow", () => {
  it("drops product ids the model invented and keeps real ones with catalogue data", async () => {
    chatJson.mockResolvedValue(out({ product_ids: ["made-up", "real-1"] }));
    const r = await concierge({} as never, [{ role: "user", content: "nike dunk" }]);
    expect(r.products).toEqual([{ id: "real-1", name: "Dunk Low", brand: "Nike", price: "₹12,500", image: "/img/a.jpg", sizes: ["9", "10"] }]);
  });

  it("only marks a request ready when product, name and email are all present", async () => {
    const d = { name: "Asha", email: "", whatsapp: "", product: "Chrome Hearts hoodie", size_colour: "L", budget: "", notes: "" };
    chatJson.mockResolvedValue(out({ ready: true, draft: d }));
    expect((await concierge({} as never, [{ role: "user", content: "x" }])).ready).toBe(false);
    chatJson.mockResolvedValue(out({ ready: true, draft: { ...d, email: "asha@example.com" } }));
    const r = await concierge({} as never, [{ role: "user", content: "x" }]);
    expect(r.ready).toBe(true);
    expect(r.draft?.sizeColour).toBe("L");
  });

  it("puts the safety rules and only real catalogue ids into the prompt", async () => {
    chatJson.mockResolvedValue(out({}));
    await concierge({} as never, [{ role: "user", content: "hello" }]);
    const sys = chatJson.mock.calls[0][3].messages[0].content as string;
    expect(sys).toContain("id=real-1");
    expect(sys).toContain("Never promise delivery times");
  });
});
