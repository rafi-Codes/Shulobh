import Image from "next/image";
import { assetPath } from "@/lib/assets";

type LogoProps = {
  size?: number;
  className?: string;
  stacked?: boolean;
};

export function Logo({ size = 52, className = "", stacked = false }: LogoProps) {
  const wordmarkSize = Math.max(20, Math.round(size * 0.42));
  return (
    <span className={`logo-lockup${stacked ? " logo-lockup-stacked" : ""} ${className}`} style={{ height: stacked ? "auto" : size }}>
      <Image
        className="logo-image logo-light"
        src={assetPath("/assets/brand/logo-cart-light.png")}
        alt="Shulobh cart mark"
        width={Math.round(size * 1.26)}
        height={size}
        style={stacked ? { height: size } : undefined}
        priority
      />
      <Image
        className="logo-image logo-dark"
        src={assetPath("/assets/brand/logo-cart-dark.png")}
        alt="Shulobh cart mark"
        width={Math.round(size * 1.26)}
        height={size}
        style={stacked ? { height: size } : undefined}
        priority
      />
      <span className="logo-wordmark" style={{ fontSize: wordmarkSize }}>সুলভ</span>
    </span>
  );
}
