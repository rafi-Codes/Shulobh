import Link from "next/link";

type Button20Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
};

export default function Button20({ href, children, className }: Button20Props) {
  return (
    <Link href={href} className={["button-20", className].filter(Boolean).join(" ")}>
      {children}
    </Link>
  );
}
