import { env } from "@/lib/env";

const basePath = env.NEXT_PUBLIC_BASE_PATH;

export function assetPath(path: string): string {
  return `${basePath}${path}`;
}
