"use client";

import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown, ArrowRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { type Locale, useDemoStore } from "@/store/demo-store";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type LocalizedText = Record<Locale, string>;
type FaqItem = { id: string; question: LocalizedText; answer: LocalizedText };
type FaqRevealRef = { current: HTMLElement | null };

function useFaqScrollReveal(sectionRef: FaqRevealRef, enabled = true) {
  useGSAP(() => {
    const section = sectionRef.current;
    if (!section || !enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const heading = section.querySelector<HTMLElement>(".faq-section-heading");
    if (heading) {
      gsap.fromTo(
        heading,
        { opacity: 0, y: 20, filter: "blur(4px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          ease: "none",
          scrollTrigger: {
            trigger: heading,
            start: "top 88%",
            end: "top 62%",
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        },
      );
    }

    section.querySelectorAll<HTMLElement>(".faq-item").forEach((item) => {
      gsap.fromTo(
        item,
        { opacity: 0, y: 24, scale: 0.98, filter: "blur(3px)" },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          ease: "none",
          scrollTrigger: {
            trigger: item,
            start: "top 76%",
            end: "top 60%",
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        },
      );
    });
  }, { scope: sectionRef, dependencies: [enabled], revertOnUpdate: true });
}

const faqItems: FaqItem[] = [
  {
    id: "what-is-shulobh",
    question: { en: "What is Shulobh?", bn: "সুলভ কী?" },
    answer: {
      en: "Shulobh is a demo platform that brings neighbors together to explore group purchases of everyday essentials. People, products, prices, and results shown here are illustrative.",
      bn: "সুলভ নিত্যপ্রয়োজনীয় পণ্যের সম্মিলিত কেনাকাটা দেখার একটি ডেমো প্ল্যাটফর্ম। এখানে দেখানো মানুষ, পণ্য, দাম ও ফলাফল সবই উদাহরণ।",
    },
  },
  {
    id: "how-purchases-work",
    question: { en: "How does a group purchase work?", bn: "সম্মিলিত কেনাকাটা কীভাবে কাজ করে?" },
    answer: {
      en: "Choose a campaign, select the quantity you need, and record your pledge. Area-based demand is grouped together; eligible wholesalers can then submit sealed quotes for the purchase.",
      bn: "একটি ক্যাম্পেইন বেছে নিয়ে প্রয়োজনীয় পরিমাণের অঙ্গীকার জানান। এলাকাভিত্তিক চাহিদা একত্র করা হয়; এরপর যোগ্য পাইকাররা কেনাকাটার জন্য সিল করা দর দিতে পারেন।",
    },
  },
  {
    id: "pledge-payment",
    question: { en: "Does making a pledge charge me?", bn: "অঙ্গীকার করলেই কি টাকা কাটা হবে?" },
    answer: {
      en: "No. A pledge records the quantity you plan to buy; it does not take a payment. Any next steps and cost breakdown are shown before an order is confirmed. This demo does not process real payments.",
      bn: "না। অঙ্গীকারে আপনি কত পণ্য নিতে চান তা জানানো হয়; এতে টাকা কাটা হয় না। অর্ডার নিশ্চিত করার আগে পরবর্তী ধাপ ও খরচের বিবরণ দেখানো হয়। এই ডেমোতে আসল পেমেন্ট হয় না।",
    },
  },
  {
    id: "price-breakdown",
    question: { en: "How can I see the total cost?", bn: "মোট খরচ কীভাবে দেখব?" },
    answer: {
      en: "Before you confirm, the purchase flow shows the product price, delivery share, and platform fee as separate amounts so you can review the total.",
      bn: "নিশ্চিত করার আগে কেনাকাটার ধাপে পণ্যের দাম, সরবরাহের অংশ ও প্ল্যাটফর্ম ফি আলাদাভাবে দেখানো হয়, যাতে মোট খরচ দেখে নিতে পারেন।",
    },
  },
  {
    id: "product-not-listed",
    question: { en: "What if I cannot find a product I need?", bn: "প্রয়োজনীয় পণ্য তালিকায় না থাকলে কী করব?" },
    answer: {
      en: "Use Suggest a product to share its name, pack size, delivery area, and an optional product image. Suggestions in this prototype stay on this device and are not sent to a live service.",
      bn: "পণ্যের নাম, প্যাকের পরিমাণ, সরবরাহের এলাকা ও চাইলে পণ্যের ছবি দিতে “পণ্যের প্রস্তাব দিন” ব্যবহার করুন। এই প্রোটোটাইপে প্রস্তাবটি ডিভাইসেই থাকে, কোনো সচল সেবায় পাঠানো হয় না।",
    },
  },
  {
    id: "wholesaler-quotes",
    question: { en: "How do wholesalers take part?", bn: "পাইকাররা কীভাবে অংশ নেন?" },
    answer: {
      en: "Verified wholesalers can submit sealed quotes for eligible purchases. The admin workflow reviews the quotes and records the award decision.",
      bn: "যাচাইকৃত পাইকাররা যোগ্য কেনাকাটার জন্য সিল করা দর দিতে পারেন। প্রশাসনিক ধাপে দরগুলো পর্যালোচনা করে বরাদ্দের সিদ্ধান্ত নথিভুক্ত করা হয়।",
    },
  },
  {
    id: "area-availability",
    question: { en: "How do I find purchases for my area?", bn: "নিজের এলাকার কেনাকাটা কীভাবে খুঁজব?" },
    answer: {
      en: "Choose your delivery area in the app to see the illustrative campaigns available for that area. Availability in this demo is limited to the sample areas shown.",
      bn: "অ্যাপে সরবরাহের এলাকা বেছে নিলে সেই এলাকার নমুনা ক্যাম্পেইন দেখতে পাবেন। এই ডেমোতে দেখানো নমুনা এলাকাগুলোতেই প্রাপ্যতা সীমিত।",
    },
  },
  {
    id: "demo-data",
    question: { en: "Are the prices and orders shown real?", bn: "দেখানো দাম ও অর্ডার কি বাস্তব?" },
    answer: {
      en: "No. This is an illustrative demo. No real households, wholesalers, addresses, prices, orders, deliveries, or payments are involved.",
      bn: "না। এটি একটি উদাহরণভিত্তিক ডেমো। এতে কোনো বাস্তব পরিবার, পাইকার, ঠিকানা, দাম, অর্ডার, সরবরাহ বা পেমেন্ট নেই।",
    },
  },
];

function FaqAccordion({ items, locale }: { items: FaqItem[]; locale: Locale }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const idPrefix = useId();
  const columns = [items.filter((_, index) => index % 2 === 0), items.filter((_, index) => index % 2 !== 0)];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(frame);
  }, [openId]);

  return (
    <div className="faq-grid">
      {columns.map((column, columnIndex) => (
        <div className="faq-column" key={columnIndex}>
          {column.map((item) => {
            const isOpen = openId === item.id;
            const triggerId = `${idPrefix}-${item.id}-trigger`;
            const panelId = `${idPrefix}-${item.id}-panel`;
            return (
              <article className={`faq-item${isOpen ? " is-open" : ""}`} key={item.id}>
                <h3 className="faq-item-heading">
                  <button
                    className="faq-trigger"
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId((current) => current === item.id ? null : item.id)}
                  >
                    <span>{item.question[locale]}</span>
                    <ChevronDown className="faq-chevron" size={18} aria-hidden="true" />
                  </button>
                </h3>
                <div
                  className="faq-answer"
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  hidden={!isOpen}
                >
                  <p>{item.answer[locale]}</p>
                </div>
              </article>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function LandingFaqSection({
  locale,
  journeyScrollComplete,
}: {
  locale: Locale;
  journeyScrollComplete: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  useFaqScrollReveal(sectionRef, journeyScrollComplete);

  return (
    <section ref={sectionRef} className="faq-section" aria-labelledby="landing-faq-title">
      <div className="faq-section-heading">
        <div className="faq-heading-copy">
          <h2 id="landing-faq-title">
            {locale === "bn" ? "নতুন ক্রেতাদের সাধারণ প্রশ্ন" : "Questions from first-time buyers"}
          </h2>
          <p className="muted">
            {locale === "bn"
              ? "সম্মিলিত কেনাকাটা, খরচ ও ডেমো সম্পর্কে সংক্ষিপ্ত উত্তর।"
              : "Quick answers about group purchases, costs, and this demo."}
          </p>
        </div>
        <Link className="button secondary faq-view-all" href="/faq/">
          {locale === "bn" ? "সব প্রশ্ন দেখুন" : "View all"}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <FaqAccordion items={faqItems.slice(0, 4)} locale={locale} />
    </section>
  );
}

export function FaqPage() {
  const locale = useDemoStore((state) => state.locale);
  const sectionRef = useRef<HTMLElement>(null);
  useFaqScrollReveal(sectionRef);

  return (
    <AppShell>
      <PageHeading
        title="Frequently asked questions"
        subtitle={locale === "bn"
          ? "সুলভের সম্মিলিত কেনাকাটা ও ডেমো সম্পর্কে উত্তর খুঁজুন।"
          : "Answers about Shulobh group purchases and this demo."}
      />
      <section
        ref={sectionRef}
        className="faq-page-content"
        aria-label={locale === "bn" ? "সব সাধারণ প্রশ্ন" : "All frequently asked questions"}
      >
        <FaqAccordion items={faqItems} locale={locale} />
      </section>
    </AppShell>
  );
}
