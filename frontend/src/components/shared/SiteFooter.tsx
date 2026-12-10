import { useDemoStore, type Locale } from "@/store/demo-store";
import { Footer3, type Footer3LinkGroup } from "@/components/ui/footer-3";
import { Logo } from "@/components/shared/Logo";

const footerCopy: Record<Locale, {
  home: string;
  description: string;
  navigation: string;
  legalNavigation: string;
  groups: Footer3LinkGroup[];
  terms: string;
  copyright: string;
  disclaimer: string;
}> = {
  en: {
    home: "Shulobh home",
    description: "Explore community group purchases of everyday essentials in this illustrative demo.",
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
    terms: "Terms & privacy",
    copyright: "© 2026 Shulobh · Aethermind.",
    disclaimer: "Illustrative demo only. People, addresses, prices, orders and testimonials are not real; no real transactions are processed.",
  },
  bn: {
    home: "সুলভের হোম",
    description: "নিত্যপ্রয়োজনীয় পণ্যের সম্মিলিত কেনাকাটা দেখার একটি উদাহরণভিত্তিক ডেমো।",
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
    terms: "শর্তাবলি ও গোপনীয়তা",
    copyright: "© ২০২৬ সুলভ · এথারমাইন্ড।",
    disclaimer: "শুধু নমুনা ডেমো। ব্যক্তি, ঠিকানা, দাম, অর্ডার ও মতামত বাস্তব নয়; কোনো বাস্তব লেনদেন হয় না।",
  },
};

export function SiteFooter() {
  const locale = useDemoStore((state) => state.locale);
  const copy = footerCopy[locale];

  return (
    <Footer3
      logo={<Logo size={44} />}
      brandName="Shulobh"
      homeLabel={copy.home}
      description={copy.description}
      navigationLabel={copy.navigation}
      linkGroups={copy.groups}
      copyright={copy.copyright}
      disclaimer={copy.disclaimer}
      legalNavigationLabel={copy.legalNavigation}
      legalLinks={[{ label: copy.terms, href: "/terms-privacy/" }]}
    />
  );
}
