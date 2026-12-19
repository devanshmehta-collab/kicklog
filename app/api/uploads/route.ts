import { api } from "@/lib/api";
import { WRITE } from "@/lib/auth";
import { badRequest } from "@/lib/errors";
import { fileUrl, saveImage } from "@/lib/storage";

/** Upload a product image before the product exists. Returns a key to pass as imageKeys when creating the product. */
export const POST = api({ roles: WRITE, rate: [60, 60_000] }, async ({ req }) => {
  const form = await req.formData();
  const f = form.get("file");
  if (!f || typeof f === "string") throw badRequest("Attach an image file");
  const stored = await saveImage(Buffer.from(await f.arrayBuffer()), "product");
  return { key: stored.key, url: fileUrl(stored.key) };
});
