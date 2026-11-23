import { describe, expect, it } from "vitest";
import { requestFormSchema } from "./request-form";

const ok = { name: "Asha", email: "asha@example.com", product: "Size 9 pair", consent: true as const };

describe("requestFormSchema", () => {
  it("accepts a minimal valid request", () => {
    expect(requestFormSchema.safeParse(ok).success).toBe(true);
  });
  it("rejects a bad email, a missing product and missing consent", () => {
    expect(requestFormSchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
    expect(requestFormSchema.safeParse({ ...ok, product: "" }).success).toBe(false);
    expect(requestFormSchema.safeParse({ ...ok, consent: false }).success).toBe(false);
  });
  it("rejects letters in the WhatsApp field", () => {
    expect(requestFormSchema.safeParse({ ...ok, whatsapp: "call me" }).success).toBe(false);
  });
});
