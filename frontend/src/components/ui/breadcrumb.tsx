import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function Breadcrumb({
  ariaLabel,
  children,
}: {
  ariaLabel: string;
  children: ReactNode;
}) {
  return (
    <nav className="app-breadcrumb" aria-label={ariaLabel}>
      {children}
    </nav>
  );
}

export function BreadcrumbList({ children }: { children: ReactNode }) {
  return <ol className="breadcrumb-list">{children}</ol>;
}

export function BreadcrumbItem({ children }: { children: ReactNode }) {
  return <li className="breadcrumb-item">{children}</li>;
}

export function BreadcrumbLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className="breadcrumb-link" href={href}>
      <span className="breadcrumb-link-text">{children}</span>
    </Link>
  );
}

export function BreadcrumbPage({ children }: { children: ReactNode }) {
  return <span className="breadcrumb-page" aria-current="page">{children}</span>;
}

export function BreadcrumbSeparator() {
  return (
    <span className="breadcrumb-separator" aria-hidden="true">
      <ChevronRight size={16} />
    </span>
  );
}
