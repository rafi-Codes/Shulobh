import type { Product } from "@/mock/products";
import { useTranslations } from "next-intl";
import { useDemoStore } from "@/store/demo-store";

export function ProductIllustration({ product }: { product: Product }) {
  const t = useTranslations("shared");
  const locale = useDemoStore((state) => state.locale);
  return (
    <div className={`product-art art-${product.icon}`} role="img" aria-label={t("productIllustration", { product: locale === "bn" ? product.nameBn : product.name })}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {product.icon === "oil" ? (
          <>
            <path d="M37 18h26v12l7 8v42a7 7 0 0 1-7 7H37a7 7 0 0 1-7-7V38l7-8z" fill="currentColor" opacity=".92" />
            <path d="M39 14h22v8H39zM36 48h28v23H36z" fill="#d9d0ac" />
            <path d="M43 58c5-9 12-9 17 0-5 8-12 8-17 0z" fill="#134e4a" />
          </>
        ) : product.icon === "chili" ? (
          <>
            <path d="M24 64c8-20 23-38 48-40 1 17-11 38-32 48-9 4-17 2-16-8z" fill="#bb4a36" />
            <path d="M68 25c1-8 7-11 13-9-1 6-5 10-13 9z" fill="#3c7d52" />
            <path d="M34 67c11-10 23-21 34-32" fill="none" stroke="#f4a6a0" strokeWidth="3" />
          </>
        ) : product.icon === "milk" ? (
          <>
            <path d="M39 14h22v12l8 9v49a7 7 0 0 1-7 7H38a7 7 0 0 1-7-7V35l8-9z" fill="currentColor" />
            <path d="M39 14h22v8H39zM36 50h28v18H36z" fill="#f3f6e8" />
            <path d="M44 57h12" stroke="#548064" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : product.icon === "rice" ? (
          <>
            <path d="M31 25h38l7 14-5 43a8 8 0 0 1-8 7H37a8 8 0 0 1-8-7l-5-43z" fill="currentColor" />
            <path d="M31 39h38M38 52c5-5 9-5 13 0m-9 10c5-5 9-5 13 0" fill="none" stroke="#f3e7c2" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : product.icon === "carton" ? (
          <>
            <path d="m18 35 32-17 32 17v43L50 95 18 78z" fill="currentColor" />
            <path d="m18 35 32 18 32-18M50 53v42M39 24l32 18M61 24 29 42" fill="none" stroke="#e4d9b8" strokeWidth="3" />
            <path d="M43 40h14v11H43z" fill="#e4d9b8" />
          </>
        ) : product.icon === "turmeric" ? (
          <>
            <path d="M50 17c17 18 25 29 24 45-1 16-11 23-24 23S27 78 26 62c-1-16 7-27 24-45z" fill="#dfa826" />
            <path d="M49 18c-2-8 1-12 6-14" fill="none" stroke="#3c7d52" strokeWidth="5" strokeLinecap="round" />
            <path d="M38 61c4-8 10-12 19-13" fill="none" stroke="#f9e3a8" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M24 64c8-20 23-38 48-40 1 17-11 38-32 48-9 4-17 2-16-8z" fill="#bb4a36" />
            <path d="M68 25c1-8 7-11 13-9-1 6-5 10-13 9z" fill="#3c7d52" />
            <path d="M34 67c11-10 23-21 34-32" fill="none" stroke="#f4a6a0" strokeWidth="3" />
          </>
        )}
      </svg>
    </div>
  );
}
