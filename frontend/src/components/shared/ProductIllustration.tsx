import type { Product } from "@/mock/products";

export function ProductIllustration({ product }: { product: Product }) {
  return (
    <div className={`product-art art-${product.icon}`} role="img" aria-label={`${product.name} product illustration`}>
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
        ) : (
          <>
            <path d="M50 17c17 18 25 29 24 45-1 16-11 23-24 23S27 78 26 62c-1-16 7-27 24-45z" fill="#dfa826" />
            <path d="M49 18c-2-8 1-12 6-14" fill="none" stroke="#3c7d52" strokeWidth="5" strokeLinecap="round" />
            <path d="M38 61c4-8 10-12 19-13" fill="none" stroke="#f9e3a8" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}
