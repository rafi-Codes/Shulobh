import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("..", import.meta.url);
const frontendRoot = fileURLToPath(root);
const srcRoot = join(frontendRoot, "src");
const requiredAssets = [
  "public/assets/brand/logo.png",
  "public/assets/brand/logo-light.png",
  "public/assets/brand/logo-dark.png",
  "public/fonts/Kalpurush.ttf",
];

const missing = requiredAssets.filter(
  (path) => !existsSync(join(frontendRoot, path)),
);

function walk(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const violations = [];
for (const file of walk(srcRoot)) {
  if (!file.endsWith(".tsx")) continue;
  const source = readFileSync(file, "utf8");
  const imageTags = [...source.matchAll(/<(?:Image|img)\b[^>]*>/g)];
  for (const match of imageTags) {
    if (!/\balt\s*=/.test(match[0])) {
      violations.push(
        `${relative(frontendRoot, file)}: image without alt attribute`,
      );
    }
  }
}

for (const path of missing) {
  console.log(`[BLOCKED] Missing asset: ${path}`);
}
for (const violation of violations) {
  console.log(`[BLOCKED] ${violation}`);
}

if (missing.length === 0 && violations.length === 0) {
  console.log("[OK] Required media assets exist");
  console.log("[OK] JSX image elements include alt attributes");
  process.exit(0);
}
process.exit(1);
