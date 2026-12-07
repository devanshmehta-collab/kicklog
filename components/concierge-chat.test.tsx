// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConciergeChat } from "./concierge-chat";

vi.mock("next/link", () => ({ default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a> }));

const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Element.prototype.scrollIntoView = () => {};
});
Element.prototype.scrollIntoView = () => {};

const reply = {
  reply: "We can source that for you personally.",
  products: [{ id: "p1", name: "Nike Dunk Low Panda", brand: "Nike", price: "₹12,500", image: null, sizes: ["9"] }],
  draft: { name: "Asha", email: "asha@example.com", whatsapp: "", product: "Chrome Hearts hoodie", sizeColour: "L", budget: "", notes: "" },
  ready: true,
  handoff: true,
};

async function ask(text: string) {
  fireEvent.click(screen.getByLabelText("Open concierge chat"));
  fireEvent.change(screen.getByLabelText("Your message"), { target: { value: text } });
  fireEvent.click(screen.getByLabelText("Send"));
}

describe("ConciergeChat", () => {
  it("shows the reply, a real product card, a WhatsApp hand-off and the draft request", async () => {
    const f = vi.spyOn(globalThis, "fetch").mockImplementation(() => json(reply));
    render(<ConciergeChat whatsapp="919876543210" shopName="Hyped Stash" />);
    await ask("hoodie please");
    expect(await screen.findByText("We can source that for you personally.")).toBeTruthy();
    expect(screen.getByText("Nike Dunk Low Panda").closest("a")?.getAttribute("href")).toBe("/shop/p1");
    expect(screen.getByText("Continue on WhatsApp").getAttribute("href")).toBe("https://wa.me/919876543210");
    expect(screen.getByText("Ready to send to the team")).toBeTruthy();
    const body = JSON.parse((f.mock.calls[0][1] as RequestInit).body as string);
    expect(body.messages).toEqual([{ role: "user", content: "hoodie please" }]);
  });

  it("only submits the request after the customer gives consent, via the normal request endpoint", async () => {
    const f = vi.spyOn(globalThis, "fetch").mockImplementation((url) => (String(url).includes("/chat") ? json(reply) : json({ ok: true })));
    render(<ConciergeChat whatsapp="" shopName="Hyped Stash" />);
    await ask("hoodie please");
    const send = await screen.findByText("Send request");
    expect((send as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(send);
    await waitFor(() => expect(screen.getByText(/your request is with the team/)).toBeTruthy());
    const call = f.mock.calls.find((c) => String(c[0]).includes("/requests"))!;
    const sent = JSON.parse((call[1] as RequestInit).body as string);
    expect(sent).toMatchObject({ name: "Asha", email: "asha@example.com", product: "Chrome Hearts hoodie", consent: true, company: "" });
  });

  it("shows a friendly message when the assistant is unavailable", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() => json({ error: { message: "The assistant had a problem. Please try again, or message us on WhatsApp." } }, 503));
    render(<ConciergeChat whatsapp="919876543210" shopName="Hyped Stash" />);
    await ask("hi");
    expect(await screen.findByText(/The assistant had a problem/)).toBeTruthy();
    expect(screen.getByText("Continue on WhatsApp").getAttribute("href")).toBe("https://wa.me/919876543210");
  });
});
