import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Footer3LinkGroup {
  title: string;
  links: { label: string; href: string }[];
}

export interface Footer3SocialLink {
  icon: ReactNode;
  href: string;
  label: string;
}

export interface Footer3Props {
  logo?: ReactNode;
  brandName?: string;
  homeLabel: string;
  description?: string;
  navigationLabel: string;
  socialLinks?: Footer3SocialLink[];
  linkGroups?: Footer3LinkGroup[];
  copyright?: string;
  disclaimer?: string;
  legalNavigationLabel: string;
  legalLinks?: { label: string; href: string }[];
  businessAddress?: string;
  cookieSettingsLabel?: string;
  onOpenCookieSettings?: () => void;
  className?: string;
}

export function Footer3({
  logo,
  brandName,
  homeLabel,
  description,
  navigationLabel,
  socialLinks = [],
  linkGroups = [],
  copyright,
  disclaimer,
  legalNavigationLabel,
  legalLinks = [],
  businessAddress,
  cookieSettingsLabel,
  onOpenCookieSettings,
  className,
}: Footer3Props) {
  return (
    <footer className={cn("site-footer", className)}>
      <div className="site-footer-shell">
        <div className="site-footer-main">
          <div className="site-footer-brand">
            <div className="site-footer-brand-row">
              {logo && (
                <Link className="site-footer-logo-link" href="/" aria-label={homeLabel}>
                  {logo}
                </Link>
              )}
              {brandName && <span className="site-footer-brand-name">{brandName}</span>}
            </div>
            {description && <p className="site-footer-description">{description}</p>}
            {businessAddress && <address className="site-footer-business-address">{businessAddress}</address>}
            {socialLinks.length > 0 && (
              <nav className="site-footer-socials" aria-label={navigationLabel}>
                {socialLinks.map((link) => (
                  <a
                    className="site-footer-social-link"
                    href={link.href}
                    key={link.href}
                    aria-label={link.label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.icon}
                  </a>
                ))}
              </nav>
            )}
          </div>

          <nav className="site-footer-groups" aria-label={navigationLabel}>
            {linkGroups.map((group) => (
              <section className="site-footer-group" key={group.title}>
                <h2>{group.title}</h2>
                <ul>
                  {group.links.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </div>

        <div className="site-footer-bottom">
          <div className="site-footer-legal-copy">
            {copyright && <p className="site-footer-copyright">{copyright}</p>}
            {disclaimer && <p className="site-footer-disclaimer">{disclaimer}</p>}
          </div>
          {legalLinks.length > 0 && (
            <nav className="site-footer-legal-links" aria-label={legalNavigationLabel}>
              {legalLinks.map((link) => (
                <Link key={`${link.href}-${link.label}`} href={link.href}>{link.label}</Link>
              ))}
              {cookieSettingsLabel && onOpenCookieSettings && (
                <button className="text-link site-footer-cookie-settings" type="button" onClick={onOpenCookieSettings}>
                  {cookieSettingsLabel}
                </button>
              )}
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
