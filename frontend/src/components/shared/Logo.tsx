import Image from "next/image";
import { assetPath } from "@/lib/assets";

type LogoProps = {
  size?: number;
  className?: string;
  stacked?: boolean;
  alt?: string;
  wordmark?: string;
  wordmarkSize?: number;
};

export function Logo({
  size = 52,
  className = "",
  stacked = false,
  alt = "Shulobh cart mark",
  wordmark = "সুলভ",
  wordmarkSize = Math.max(20, Math.round(size * 0.42)),
}: LogoProps) {
  return (
    <span className={`logo-lockup${stacked ? " logo-lockup-stacked" : ""} ${className}`} style={{ height: stacked ? "auto" : size }}>
      <Image
        className="logo-image logo-light"
        src={assetPath("/assets/brand/logo-cart-light.png")}
        alt={alt}
        width={Math.round(size * 1.26)}
        height={size}
        style={stacked ? { height: size } : undefined}
        priority
      />
      <Image
        className="logo-image logo-dark"
        src={assetPath("/assets/brand/logo-cart-dark.png")}
        alt={alt}
        width={Math.round(size * 1.26)}
        height={size}
        style={stacked ? { height: size } : undefined}
        priority
      />
      <span className="logo-wordmark" style={{ fontSize: wordmarkSize }}>{wordmark}</span>
    </span>
  );
}
