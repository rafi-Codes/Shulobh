import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_BASE_PATH: z.string().default(""),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("https://rafi-codes.github.io"),
  NEXT_PUBLIC_DEFAULT_LOCALE: z.enum(["bn", "en"]).default("bn"),
  NEXT_PUBLIC_API_URL: z.string().url().optional(),
  NEXT_PUBLIC_OTP_CHANNEL: z.enum(["mock", "rapidapi"]).default("mock"),
});

export const env = envSchema.parse({
  NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_DEFAULT_LOCALE: process.env.NEXT_PUBLIC_DEFAULT_LOCALE,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_OTP_CHANNEL: process.env.NEXT_PUBLIC_OTP_CHANNEL,
});
