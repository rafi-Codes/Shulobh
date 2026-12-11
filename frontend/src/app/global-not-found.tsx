import type { Metadata } from "next";
import ErrorOne from "@/components/ui/error-one";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  description: "The page you are looking for does not exist.",
};

export default function GlobalNotFound() {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              const saved = localStorage.getItem("shulobh-theme");
              const theme = saved === "light" || saved === "dark"
                ? saved
                : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
              document.documentElement.dataset.theme = theme;
              document.documentElement.classList.toggle("dark", theme === "dark");
            } catch {}`,
          }}
        />
      </head>
      <body>
        <ErrorOne
          code="404"
          title="পাতাটি পাওয়া যায়নি"
          description="আপনি যে পাতাটি খুঁজছেন সেটি নেই বা অন্য কোথাও সরানো হয়েছে।"
          action={{ label: "হোমে ফিরুন", href: "/" }}
        />
      </body>
    </html>
  );
}
