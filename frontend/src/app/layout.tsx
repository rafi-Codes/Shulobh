import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Providers } from "@/components/shared/Providers";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { assetPath } from "@/lib/assets";
import { env } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shulobh · সুলভ",
  description: "সম্মিলিত ক্রয়, সবার সাশ্রয়",
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  openGraph: {
    title: "Shulobh · সুলভ",
    description: "Collective purchasing platform aggregating demand from households and small-capital entrepreneurs to secure wholesale pricing through verified suppliers and community collection points.",
    images: [assetPath("/assets/brand/logo.jpg")],
  },
  twitter: { card: "summary_large_image", images: [assetPath("/assets/brand/logo.jpg")] },
  icons: {
    icon: [{ url: assetPath("/icons/favicon.png"), type: "image/png" }],
    apple: [{ url: assetPath("/icons/apple-touch-icon.png") }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#134E4A",
  width: "device-width",
  initialScale: 1,
};
const fontPath = assetPath("/fonts/Kalpurush.ttf");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <style>{`@font-face{font-family:Kalpurush;src:url("${fontPath}") format("truetype");font-display:swap;unicode-range:U+0980-09FF}`}</style>
        <link rel="preload" href={fontPath} as="font" type="font/ttf" crossOrigin="anonymous" />
      </head>
      <body>
        <Script id="theme-bootstrap" strategy="beforeInteractive">{`
          try {
            const saved = localStorage.getItem("shulobh-theme");
            const theme = saved === "light" || saved === "dark"
              ? saved
              : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
            document.documentElement.dataset.theme = theme;
            document.documentElement.classList.toggle("dark", theme === "dark");
          } catch {}
        `}</Script>
        <Providers>
          <SmoothScroll>{children}</SmoothScroll>
        </Providers>
      </body>
    </html>
  );
}
