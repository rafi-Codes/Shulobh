import { useDemoStore, type Locale } from "@/store/demo-store";
import { Footer3, type Footer3LinkGroup } from "@/components/ui/footer-3";
import { Logo } from "@/components/shared/Logo";
import { useCookieConsent } from "@/components/shared/CookieConsent";

const footerCopy: Record<Locale, {
  home: string;
  description: string;
  navigation: string;
  legalNavigation: string;
  groups: Footer3LinkGroup[];
  terms: string;
  copyright: string;
  disclaimer: string;
  address: string;
  privacy: string;
  refund: string;
  about: string;
  contact: string;
  pricing: string;
  cookieSettings: string;
}> = {
  en: {
    home: "Shulobh home",
    description: "Collective purchasing platform aggregating demand from households and small-capital entrepreneurs to secure wholesale pricing through verified suppliers and community collection points.",
    navigation: "Footer links",
    legalNavigation: "Legal information",
    groups: [
      {
        title: "Explore",
        links: [
          { label: "How it works", href: "/#how-it-works" },
          { label: "Campaigns", href: "/campaigns/" },
          { label: "Frequently asked questions", href: "/faq/" },
        ],
      },
      {
        title: "Community",
        links: [
          { label: "Buyer home", href: "/home/" },
          { label: "Orders", href: "/orders/" },
          { label: "Sign in", href: "/login/" },
        ],
      },
      {
        title: "Partners",
        links: [
          { label: "Wholesaler portal", href: "/wholesaler/" },
          { label: "Delivery portal", href: "/delivery/" },
          { label: "Create account", href: "/signup/" },
        ],
      },
    ],
    terms: "Terms",
    copyright: "Shulobh",
    disclaimer: "Some screens and sample data are illustrative. Live payment processing, SMS delivery, and dispatch are not currently configured.",
    address: "Business address: Aftabnagar, Badda, Dhaka",
    privacy: "Privacy",
    refund: "Refunds",
    about: "About",
    contact: "Contact",
    pricing: "Pricing",
    cookieSettings: "Cookie settings",
  },
  bn: {
    home: "সুলভের হোম",
    description: "পরিবার ও ক্ষুদ্র পুঁজির উদ্যোক্তাদের চাহিদা একত্র করে যাচাইকৃত সরবরাহকারী ও কমিউনিটি সংগ্রহকেন্দ্রের মাধ্যমে পাইকারি দামে পণ্য কেনার সম্মিলিত প্ল্যাটফর্ম।",
    navigation: "ফুটারের লিংক",
    legalNavigation: "আইনি তথ্য",
    groups: [
      {
        title: "ঘুরে দেখুন",
        links: [
          { label: "যেভাবে কাজ করে", href: "/#how-it-works" },
          { label: "ক্যাম্পেইন", href: "/campaigns/" },
          { label: "সাধারণ প্রশ্ন", href: "/faq/" },
        ],
      },
      {
        title: "কমিউনিটি",
        links: [
          { label: "ক্রেতার হোম", href: "/home/" },
          { label: "অর্ডার", href: "/orders/" },
          { label: "সাইন ইন", href: "/login/" },
        ],
      },
      {
        title: "অংশীদার",
        links: [
          { label: "পাইকারি পোর্টাল", href: "/wholesaler/" },
          { label: "ডেলিভারি পোর্টাল", href: "/delivery/" },
          { label: "অ্যাকাউন্ট তৈরি", href: "/signup/" },
        ],
      },
    ],
    terms: "শর্তাবলি",
    copyright: "Shulobh",
    disclaimer: "কিছু স্ক্রিন ও নমুনা তথ্য নির্দেশনামূলক। লাইভ পেমেন্ট, এসএমএস ও ডেলিভারি ব্যবস্থা বর্তমানে কনফিগার করা নেই।",
    address: "ব্যবসার ঠিকানা: আফতাবনগর, বাড্ডা, ঢাকা",
    privacy: "গোপনীয়তা",
    refund: "রিফান্ড",
    about: "পরিচিতি",
    contact: "যোগাযোগ",
    pricing: "মূল্য",
    cookieSettings: "কুকি সেটিংস",
  },
};

export function SiteFooter() {
  const locale = useDemoStore((state) => state.locale);
  const copy = footerCopy[locale];
  const { openSettings } = useCookieConsent();

  return (
    <Footer3
      logo={<Logo size={44} />}
      brandName="Shulobh"
      homeLabel={copy.home}
      description={copy.description}
      businessAddress={copy.address}
      navigationLabel={copy.navigation}
      linkGroups={copy.groups}
      copyright={copy.copyright}
      disclaimer={copy.disclaimer}
      legalNavigationLabel={copy.legalNavigation}
      legalLinks={[
        { label: copy.privacy, href: "/privacy/" },
        { label: copy.terms, href: "/terms/" },
        { label: copy.refund, href: "/refunds/" },
        { label: copy.about, href: "/about/" },
        { label: copy.contact, href: "/contact/" },
        { label: copy.pricing, href: "/pricing/" },
      ]}
      cookieSettingsLabel={copy.cookieSettings}
      onOpenCookieSettings={openSettings}
    />
  );
}
