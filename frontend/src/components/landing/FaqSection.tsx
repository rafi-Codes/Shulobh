"use client";

import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ChevronDown,
  Home,
  PackageCheck,
  Search,
  ShieldCheck,
  Store,
  Truck,
  WalletCards,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { type Locale, useDemoStore } from "@/store/demo-store";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type LocalizedText = Record<Locale, string>;
export type FaqCategory =
  | "all"
  | "households"
  | "payments"
  | "delivery"
  | "entrepreneurs"
  | "wholesalers"
  | "riders";

type FaqItem = {
  id: string;
  category: Exclude<FaqCategory, "all">;
  question: LocalizedText;
  answer: LocalizedText;
};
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
    category: "households",
    question: { en: "What is Shulobh?", bn: "সুলভ কী?" },
    answer: {
      en: "Shulobh is a demo platform that brings neighbors together to explore group purchases of everyday essentials. People, products, prices, and results shown here are illustrative.",
      bn: "সুলভ নিত্যপ্রয়োজনীয় পণ্যের সম্মিলিত কেনাকাটা দেখার একটি ডেমো প্ল্যাটফর্ম। এখানে দেখানো মানুষ, পণ্য, দাম ও ফলাফল সবই উদাহরণ।",
    },
  },
  {
    id: "how-purchases-work",
    category: "households",
    question: { en: "How does a group purchase work?", bn: "সম্মিলিত কেনাকাটা কীভাবে কাজ করে?" },
    answer: {
      en: "Choose a campaign, select the quantity you need, and record your pledge. Area-based demand is grouped together; eligible wholesalers can then submit sealed quotes for the purchase.",
      bn: "একটি ক্যাম্পেইন বেছে নিয়ে প্রয়োজনীয় পরিমাণের অঙ্গীকার জানান। এলাকাভিত্তিক চাহিদা একত্র করা হয়; এরপর যোগ্য পাইকাররা কেনাকাটার জন্য সিল করা দর দিতে পারেন।",
    },
  },
  {
    id: "pledge-payment",
    category: "payments",
    question: { en: "Does making a pledge charge me?", bn: "অঙ্গীকার করলেই কি টাকা কাটা হবে?" },
    answer: {
      en: "No. A pledge records the quantity you plan to buy; it does not take a payment. Any next steps and cost breakdown are shown before an order is confirmed. This demo does not process real payments.",
      bn: "না। অঙ্গীকারে আপনি কত পণ্য নিতে চান তা জানানো হয়; এতে টাকা কাটা হয় না। অর্ডার নিশ্চিত করার আগে পরবর্তী ধাপ ও খরচের বিবরণ দেখানো হয়। এই ডেমোতে আসল পেমেন্ট হয় না।",
    },
  },
  {
    id: "price-breakdown",
    category: "payments",
    question: { en: "How can I see the total cost?", bn: "মোট খরচ কীভাবে দেখব?" },
    answer: {
      en: "Before you confirm, the purchase flow shows the product price, delivery share, and platform fee as separate amounts so you can review the total.",
      bn: "নিশ্চিত করার আগে কেনাকাটার ধাপে পণ্যের দাম, সরবরাহের অংশ ও প্ল্যাটফর্ম ফি আলাদাভাবে দেখানো হয়, যাতে মোট খরচ দেখে নিতে পারেন।",
    },
  },
  {
    id: "product-not-listed",
    category: "households",
    question: { en: "What if I cannot find a product I need?", bn: "প্রয়োজনীয় পণ্য তালিকায় না থাকলে কী করব?" },
    answer: {
      en: "Use Suggest a product to share its name, pack size, delivery area, and an optional product image. Suggestions in this prototype stay on this device and are not sent to a live service.",
      bn: "পণ্যের নাম, প্যাকের পরিমাণ, সরবরাহের এলাকা ও চাইলে পণ্যের ছবি দিতে “পণ্যের প্রস্তাব দিন” ব্যবহার করুন। এই প্রোটোটাইপে প্রস্তাবটি ডিভাইসেই থাকে, কোনো সচল সেবায় পাঠানো হয় না।",
    },
  },
  {
    id: "wholesaler-quotes",
    category: "wholesalers",
    question: { en: "How do wholesalers take part?", bn: "পাইকাররা কীভাবে অংশ নেন?" },
    answer: {
      en: "Verified wholesalers can submit sealed quotes for eligible purchases. The admin workflow reviews the quotes and records the award decision.",
      bn: "যাচাইকৃত পাইকাররা যোগ্য কেনাকাটার জন্য সিল করা দর দিতে পারেন। প্রশাসনিক ধাপে দরগুলো পর্যালোচনা করে বরাদ্দের সিদ্ধান্ত নথিভুক্ত করা হয়।",
    },
  },
  {
    id: "area-availability",
    category: "households",
    question: { en: "How do I find purchases for my area?", bn: "নিজের এলাকার কেনাকাটা কীভাবে খুঁজব?" },
    answer: {
      en: "Choose your delivery area in the app to see the illustrative campaigns available for that area. Availability in this demo is limited to the sample areas shown.",
      bn: "অ্যাপে সরবরাহের এলাকা বেছে নিলে সেই এলাকার নমুনা ক্যাম্পেইন দেখতে পাবেন। এই ডেমোতে দেখানো নমুনা এলাকাগুলোতেই প্রাপ্যতা সীমিত।",
    },
  },
  {
    id: "demo-data",
    category: "households",
    question: { en: "Are the prices and orders shown real?", bn: "দেখানো দাম ও অর্ডার কি বাস্তব?" },
    answer: {
      en: "No. This is an illustrative demo. No real households, wholesalers, addresses, prices, orders, deliveries, or payments are involved.",
      bn: "না। এটি একটি উদাহরণভিত্তিক ডেমো। এতে কোনো বাস্তব পরিবার, পাইকার, ঠিকানা, দাম, অর্ডার, সরবরাহ বা পেমেন্ট নেই।",
    },
  },
  {
    id: "ceiling-price",
    category: "households",
    question: { en: "What is the Max Ceiling Price?", bn: "ম্যাক্স সিলিং প্রাইস কী?" },
    answer: {
      en: "It is the maximum unit price shown before bidding. If the winning bid is lower, every eligible household pays the lower final price.",
      bn: "এটি দরপত্র শুরুর আগে দেখানো সর্বোচ্চ একক মূল্য। বিজয়ী দরপত্র কম হলে যোগ্য প্রতিটি পরিবার কম চূড়ান্ত মূল্য পরিশোধ করবে।",
    },
  },
  {
    id: "household-cap",
    category: "households",
    question: { en: "How many units can one household pledge?", bn: "একটি পরিবার কত ইউনিট অঙ্গীকার করতে পারে?" },
    answer: {
      en: "Household pools use a per-SKU unit cap to prevent hoarding. The joined campaign shows the remaining and maximum quantity before confirmation.",
      bn: "জমা রোধে গৃহস্থালি পুলে প্রতি SKU-তে ইউনিট সীমা থাকে। নিশ্চিত করার আগে ক্যাম্পেইনে বাকি ও সর্বোচ্চ পরিমাণ দেখানো হবে।",
    },
  },
  {
    id: "waitlist-buffer",
    category: "households",
    question: { en: "How does the 110% waitlist work?", bn: "১১০% অপেক্ষাসূচি কীভাবে কাজ করে?" },
    answer: {
      en: "Confirmed pledges reach 100% of the MOQ first. Pledges up to 110% join the waitlist in queue order and can be promoted after cancellations.",
      bn: "প্রথমে নিশ্চিত অঙ্গীকার MOQ-এর ১০০% পূরণ করে। ১১০% পর্যন্ত অঙ্গীকার সারির ক্রমে অপেক্ষাসূচিতে থাকে এবং বাতিলের পরে পদোন্নতি হতে পারে।",
    },
  },
  {
    id: "lock-in-cutoff",
    category: "payments",
    question: { en: "When does the Lock-In Cutoff apply?", bn: "লক-ইন শেষ সময় কখন শুরু হয়?" },
    answer: {
      en: "Cancelling locks at 90% of the MOQ or when the final four hours remain, whichever happens first.",
      bn: "MOQ-এর ৯০% পূরণ হলে অথবা শেষ ৪ ঘণ্টা বাকি থাকলে—যেটি আগে ঘটে—বাতিল করা বন্ধ হয়।",
    },
  },
  {
    id: "dry-goods-payment",
    category: "payments",
    question: { en: "How are dry goods paid?", bn: "শুকনা পণ্য কিভাবে পরিশোধ করা হয়?" },
    answer: {
      en: "Dry goods are normally paid Cash on Delivery after the sealed package is inspected and the delivery code is shared.",
      bn: "সিল করা প্যাকেট দেখে এবং ডেলিভারি কোড দেওয়ার পরে সাধারণত Cash on Delivery দিয়ে শুকনা পণ্য পরিশোধ করতে হবে।",
    },
  },
  {
    id: "perishable-payment",
    category: "payments",
    question: { en: "What is the perishable pre-payment window?", bn: "নষ্টযোগ্য পণ্যের প্রি-পেমেন্ট সময় কত?" },
    answer: {
      en: "Perishable goods require full digital pre-payment within two hours after the winning bid is confirmed. An unpaid pledge releases to the waitlist.",
      bn: "নষ্টযোগ্য পণ্যের বিজয়ী দরপত্র নিশ্চিত হওয়ার পরে দুই ঘণ্টার মধ্যে সম্পূর্ণ ডিজিটাল প্রি-পেমেন্ট দিতে হবে। পরিশোধ না হলে অঙ্গীকার অপেক্ষাসূচিতে ছাড়ে।",
    },
  },
  {
    id: "delivery-share",
    category: "payments",
    question: { en: "How is delivery cost split?", bn: "ডেলিভারি খরচ কীভাবে ভাগ হয়?" },
    answer: {
      en: "Household delivery totals are split exactly by unit count. B2B delivery uses commercial weight tiers, keeping those costs separate from household pools.",
      bn: "গৃহস্থালি ডেলিভারি খরচ ইউনিট সংখ্যায় ঠিকভাবে ভাগ হয়। B2B ডেলিভারিতে ওজনভিত্তিক বাণিজ্যিক টায়ার ব্যবহার করে তা গৃহস্থালি পুল থেকে আলাদা রাখা হয়।",
    },
  },
  {
    id: "factory-seal",
    category: "delivery",
    question: { en: "How are seals and expiry dates checked?", bn: "প্যাকেটের সিল ও মেয়াদ কীভাবে যাচাই করা হয়?" },
    answer: {
      en: "At pickup and again at the door, staff check the exact brand, pack, factory seal, and expiry date before handover.",
      bn: "পাইকার থেকে নেওয়ার সময় এবং দরজায় হস্তান্তরের আগে স্টাফ নির্দিষ্ট ব্র্যান্ড, প্যাক, ফ্যাক্টরি সিল ও মেয়াদ পরীক্ষা করবে।",
    },
  },
  {
    id: "delivery-code",
    category: "delivery",
    question: { en: "When should I share the delivery code?", bn: "ডেলিভারি কোড কখন দেব?" },
    answer: {
      en: "Share the 4-digit code only after inspecting the sealed package and confirming it is intact and not expired.",
      bn: "সিল করা প্যাকেট দেখে সামগ্রী অক্ষত ও মেয়াদ বৈধ নিশ্চিত হওয়ার পরই ৪ অঙ্কের ডেলিভারি কোড দিন।",
    },
  },
  {
    id: "neighbor-handover",
    category: "delivery",
    question: { en: "Can a neighbor receive my order?", bn: "পাশের প্রতিবেশী কি আমার অর্ডার নিতে পারে?" },
    answer: {
      en: "An authorized neighbor or building guard may accept handover only after receiving the buyer’s 4-digit code.",
      bn: "ক্রেতা ৪ অঙ্কের কোড দিলে অনুমোদিত প্রতিবেশী বা বিল্ডিং প্রহরী হস্তান্তর গ্রহণ করতে পারেন।",
    },
  },
  {
    id: "damaged-pack",
    category: "delivery",
    question: { en: "What if the seal or pack is damaged?", bn: "সিল বা প্যাকেট ক্ষতিগ্রস্ত হলে কী হবে?" },
    answer: {
      en: "Do not share the code. Report the broken seal, expiry, wrong SKU, or short quantity through the problem form and attach a photo if available.",
      bn: "কোড দেবেন না। ভাঙা সিল, মেয়াদ শেষ, ভুল SKU বা কম পণ্যের সমস্যাটি ছবিসহ অভিযোগ ফর্মে জানান।",
    },
  },
  {
    id: "b2b-start",
    category: "entrepreneurs",
    question: { en: "How do I start a B2B pool?", bn: "B2B পুল কীভাবে শুরু করব?" },
    answer: {
      "en": "A verified micro-entrepreneur commits at least 20% of the supplier MOQ. That commitment opens the remaining 80% to nearby entrepreneurs.",
      bn: "যাচাইকৃত ক্ষুদ্র উদ্যোক্তা সরবরাহকারীর MOQ-এর অন্তত ২০% প্রতিশ্রুতি দেন। এরপর বাকি ৮০% কাছের উদ্যোক্তাদের জন্য খোলা হবে।",
    },
  },
  {
    id: "b2b-cartons",
    category: "entrepreneurs",
    question: { en: "Are B2B cartons priced differently?", bn: "B2B কার্টনের দাম আলাদা কি?" },
    answer: {
      en: "Yes. Entrepreneur pools are separate and delivery is charged by commercial weight tier instead of household unit share.",
      bn: "হ্যাঁ। উদ্যোক্তা পুল আলাদা এবং গৃহস্থালি ইউনিট ভাগের বদলে বাণিজ্যিক ওজন টায়ার দিয়ে ডেলিভারি খরচ নেওয়া হয়।",
    },
  },
  {
    id: "wholesaler-verification",
    category: "wholesalers",
    question: { en: "What is required to join as a wholesaler?", bn: "পাইকার হিসেবে কী যাচাই প্রয়োজন?" },
    answer: {
      en: "Business documents, identity, address, and references are reviewed. Approved wholesalers also keep a reliability deposit before bidding.",
      bn: "ব্যবসার নথি, পরিচয়, ঠিকানা ও রেফারেন্স পর্যালোচনা করা হয়। অনুমোদিত পাইকারকে দরপত্র দেওয়ার আগে বিশ্বস্ততা ডিপোজিট রাখতে হবে।",
    },
  },
  {
    id: "sealed-bid",
    category: "wholesalers",
    question: { en: "How does sealed bidding work?", bn: "সিলড দরপত্র কীভাবে কাজ করে?" },
    answer: {
      en: "Verified wholesalers submit exact-SKU bids at or below the ceiling during the four-hour round. They see only their live rank, never rival prices.",
      bn: "যাচাইকৃত পাইকাররা চার ঘণ্টার রাউন্ডে সিলিংয়ের সমান বা কম নির্দিষ্ট-SKU দর দিতে পারেন। তাদের নিজের র্যাঙ্ক দেখানো হয়, প্রতিযোগীর দাম নয়।",
    },
  },
  {
    id: "pickup-handover",
    category: "wholesalers",
    question: { en: "What is checked at pickup handover?", bn: "পিকআপ হস্তান্তরে কী পরীক্ষা করা হয়?" },
    answer: {
      en: "The wholesaler prepares a dispatch note. Delivery staff compare brand, SKU, quantity, factory seals, and expiry dates before leaving.",
      bn: "পাইকার ডিসপাচ নোট তৈরি করেন। ডেলিভারি কর্মী বের হওয়ার আগে ব্র্যান্ড, SKU, পরিমাণ, ফ্যাক্টরি সিল ও মেয়াদ মিলিয়ে দেখবেন।",
    },
  },
  {
    id: "rider-pickup",
    category: "riders",
    question: { en: "What must I check before pickup?", bn: "পিকআপের আগে আমাকে কী পরীক্ষা করতে হবে?" },
    answer: {
      en: "Check the dispatch quantity, exact brand and SKU, intact factory seals, and valid expiry dates. Record shortages or defects immediately.",
      bn: "ডিসপাচের পরিমাণ, নির্দিষ্ট ব্র্যান্ড ও SKU, অক্ষত ফ্যাক্টরি সিল ও বৈধ মেয়াদ পরীক্ষা করুন। কম বা ত্রুটি সঙ্গে সঙ্গে নথিভুক্ত করুন।",
    },
  },
  {
    id: "rider-unreachable",
    category: "riders",
    question: { en: "What if the customer is unreachable?", bn: "ক্রেতা পাওয়া না গেলে কী করবেন?" },
    answer: {
      en: "Record one failed attempt and use the reschedule option. The system tracks up to three attempts without revealing private address details elsewhere.",
      bn: "একটি ব্যর্থ চেষ্টা নথিভুক্ত করে পুনঃসময় নির্ধারণের বিকল্প দিন। সিস্টেম সর্বোচ্চ তিনটি চেষ্টা নথিভুক্ত করবে এবং ব্যক্তিগত ঠিকানা অন্যত্র প্রকাশ করবে না।",
    },
  },
  {
    id: "rider-earnings",
    category: "riders",
    question: { en: "How are delivery earnings calculated?", bn: "ডেলিভারি উপার্জন কীভাবে হিসাব হয়?" },
    answer: {
      en: "Delivery pay combines a base fee per stop with an approved distance-band supplement. Failed attempts are also tracked and can remain payable according to the operating rule.",
      bn: "প্রতি স্টপের মূল ফি ও অনুমোদিত দূরত্ব-ব্যান্ড অতিরিক্ত দিয়ে ডেলিভারি বেতন হিসাব হয়। ব্যর্থ চেষ্টা নথিভুক্ত থাকে এবং কার্যপরিচালনা নিয়ম অনুযায়ী পরিশোধযোগ্য হতে পারে।",
    },
  },
];

const faqCategoryOptions: readonly {
  id: FaqCategory;
  label: Record<Locale, string>;
  Icon: LucideIcon;
}[] = [
  { id: "all", label: { en: "All", bn: "সব" }, Icon: Search },
  { id: "households", label: { en: "Households", bn: "গৃহস্থালি" }, Icon: Home },
  { id: "payments", label: { en: "Payments & Orders", bn: "পেমেন্ট ও অর্ডার" }, Icon: WalletCards },
  { id: "delivery", label: { en: "Delivery, Seals & Code", bn: "ডেলিভারি, সিল ও কোড" }, Icon: PackageCheck },
  { id: "entrepreneurs", label: { en: "Micro-Entrepreneurs", bn: "উদ্যোক্তা / B2B" }, Icon: Store },
  { id: "wholesalers", label: { en: "Wholesalers", bn: "পাইকার" }, Icon: ShieldCheck },
  { id: "riders", label: { en: "Delivery Staff", bn: "ডেলিভারি রাইডার" }, Icon: Truck },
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

function FaqCategoryFilter({
  category,
  locale,
  onChange,
}: {
  category: FaqCategory;
  locale: Locale;
  onChange: (category: FaqCategory) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = faqCategoryOptions.find(({ id }) => id === category) ?? faqCategoryOptions[0];
  const ActiveIcon = active.Icon;

  return (
    <div className="faq-category-filter">
      <MotionConfig transition={{ type: "spring", stiffness: 240, damping: 22, duration: 0.7 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.div
              key="open"
              layoutId="faq-category-filter"
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0 } }}
              className="faq-category-menu"
            >
              {faqCategoryOptions.map(({ id, label, Icon }, index) => {
                const selected = id === category;
                return (
                  <motion.button
                    type="button"
                    key={id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: "spring", stiffness: 240, damping: 20, delay: (3 + index) * 0.035 }}
                    className={`faq-category-option${selected ? " is-selected" : ""}`}
                    onClick={() => {
                      onChange(id);
                      window.setTimeout(() => setOpen(false), 180);
                    }}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{label[locale]}</span>
                    <span className="faq-category-check" aria-hidden="true">
                      {selected ? "✓" : ""}
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            <motion.button
              key="closed"
              layoutId="faq-category-filter"
              type="button"
              className="faq-category-trigger"
              aria-haspopup="menu"
              aria-expanded="false"
              onClick={() => setOpen(true)}
            >
              <ActiveIcon size={20} aria-hidden="true" />
              <span>{active.label[locale]}</span>
              <ChevronDown size={16} aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>
      </MotionConfig>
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
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FaqCategory>("all");
  useFaqScrollReveal(sectionRef);

  const filteredFaqItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return faqItems.filter((item) => {
      const categoryMatches = category === "all" || item.category === category;
      if (!categoryMatches) return false;
      if (!normalizedQuery) return true;
      return [
        item.question[locale],
        item.answer[locale],
        faqCategoryOptions.find(({ id }) => id === item.category)?.label[locale] ?? "",
      ].some((text) => text.toLocaleLowerCase().includes(normalizedQuery));
    });
  }, [category, locale, query]);

  return (
    <AppShell>
      <PageHeading
        title="Frequently asked questions"
        subtitle={locale === "bn"
          ? "সুলভের সম্মিলিত কেনাকাটা, পেমেন্ট ও ডেলিভারি সম্পর্কে উত্তর খুঁজুন।"
          : "Answers about Shulobh pooling, payments, delivery, and account types."}
      />
      <section
        ref={sectionRef}
        className="faq-page-content"
        aria-label={locale === "bn" ? "সব সাধারণ প্রশ্ন" : "All frequently asked questions"}
      >
        <div className="faq-search-panel">
          <label className="faq-search-field">
            <Search size={20} aria-hidden="true" />
            <span className="sr-only">{locale === "bn" ? "প্রশ্ন খুঁজুন" : "Search questions"}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={locale === "bn" ? "প্রশ্ন, বিষয় বা সংক্ষেপ লিখুন…" : "Search a question, topic, or keyword…"}
            />
            {query && (
              <button type="button" aria-label={locale === "bn" ? "খোঁজা মুছুন" : "Clear search"} onClick={() => setQuery("")}>
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </label>
          <FaqCategoryFilter category={category} locale={locale} onChange={setCategory} />
        </div>

        <div className="faq-category-tabs" role="group" aria-label={locale === "bn" ? "প্রশ্নের বিভাগ" : "FAQ categories"}>
          {faqCategoryOptions.map(({ id, label, Icon }) => (
            <button
              type="button"
              key={id}
              className={`faq-category-tab${category === id ? " is-selected" : ""}`}
              aria-pressed={category === id}
              onClick={() => setCategory(id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label[locale]}</span>
            </button>
          ))}
        </div>

        <div className="faq-results-heading" role="status" aria-live="polite">
          <span>
            {locale === "bn"
              ? `${filteredFaqItems.length}টি প্রশ্ন`
              : `${filteredFaqItems.length} ${filteredFaqItems.length === 1 ? "question" : "questions"}`}
          </span>
          {category !== "all" && (
            <button type="button" onClick={() => setCategory("all")}>
              {locale === "bn" ? "সকল বিভাগ" : "All categories"}
            </button>
          )}
        </div>

        {filteredFaqItems.length > 0 ? (
          <FaqAccordion items={filteredFaqItems} locale={locale} />
        ) : (
          <div className="faq-empty-state">
            <Search size={24} aria-hidden="true" />
            <h2>{locale === "bn" ? "কোনো প্রশ্ন পাওয়া যায়নি" : "No questions found"}</h2>
            <p>{locale === "bn" ? "অন্য শব্দ লিখে বা বিভাগ পরিবর্তন করে আবার চেষ্টা করুন।" : "Try another keyword or switch categories."}</p>
            <button type="button" className="button secondary" onClick={() => { setQuery(""); setCategory("all"); }}>
              {locale === "bn" ? "সব প্রশ্ন দেখুন" : "Show all questions"}
            </button>
          </div>
        )}
      </section>
    </AppShell>
  );
}
