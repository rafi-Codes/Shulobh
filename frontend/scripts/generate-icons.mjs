import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "..", "assets", "Shulobh_Logo.png");
const output = path.join(root, "public", "icons");
await mkdir(output, { recursive: true });

for (const size of [192, 512]) {
  await sharp(source).resize(size, size, { fit: "contain" }).png().toFile(path.join(output, `icon-${size}.png`));
}
await sharp(source).resize(180, 180, { fit: "contain" }).png().toFile(path.join(output, "apple-touch-icon.png"));
await sharp(source).resize(64, 64, { fit: "contain" }).png().toFile(path.join(output, "favicon.png"));
