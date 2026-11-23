import { z } from "zod";

const clean = (max: number) => z.string().trim().max(max);

/** Shared by the browser form and the API route. */
export const requestFormSchema = z.object({
  name: clean(80).min(1, "Please tell us your name"),
  email: clean(120).pipe(z.email("Enter a valid email address")),
  whatsapp: clean(24).regex(/^[0-9+()\-\s]*$/, "Digits only, please").optional().or(z.literal("")),
  product: clean(200).min(2, "Tell us what you're looking for"),
  sizeColour: clean(120).optional().or(z.literal("")),
  budget: clean(60).optional().or(z.literal("")),
  notes: clean(1000).optional().or(z.literal("")),
  consent: z.literal(true, { error: "Please tick the box so we can reply to you" }),
  /** Honeypot: real people never fill this in. */
  company: clean(200).optional().or(z.literal("")),
});

export type RequestFormInput = z.infer<typeof requestFormSchema>;
