"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Star } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { LandingFaqSection } from "@/components/landing/FaqSection";
import type { HubDeliveryProps } from "@/components/landing/HubDelivery";
import { formatNumber } from "@/lib/formatters";
import { type Locale, useDemoStore } from "@/store/demo-store";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HubDeliveryScene = dynamic<HubDeliveryProps>(
  () => import("@/components/landing/HubDelivery").then((module) => module.HubDelivery),
  {
    ssr: false,
    loading: () => <div className="hub-delivery-placeholder" aria-hidden="true" />,
  },
);

const impactTargets = [11, 48200, 2140, 312];
const testimonials = [
  {
    initials: "NJ",
    name: { en: "Nusrat Jahan", bn: "নুসরাত জাহান" },
    role: { en: "Household member · demo", bn: "পরিবারের সদস্য · নমুনা" },
    quote: {
      en: "Pooling our orders made it easier to plan household essentials.",
      bn: "একসঙ্গে অর্ডার করায় পরিবারের প্রয়োজনীয় জিনিসের পরিকল্পনা সহজ হয়েছে।",
    },
    rating: 5,
  },
  {
    initials: "RH",
    name: { en: "Rafiq Hasan", bn: "রফিক হাসান" },
    role: { en: "Household member · demo", bn: "পরিবারের সদস্য · নমুনা" },
    quote: {
      en: "The shared price breakdown helped me understand what I would pay.",
      bn: "দামের বিস্তারিত দেখে কত দিতে হবে তা বুঝতে সুবিধা হয়েছে।",
    },
    rating: 4,
  },
  {
    initials: "FA",
    name: { en: "Fatema Akter", bn: "ফাতেমা আক্তার" },
    role: { en: "Community organizer · demo", bn: "কমিউনিটি সংগঠক · নমুনা" },
    quote: {
      en: "It was simple to join a group purchase with my neighbors.",
      bn: "প্রতিবেশীদের সঙ্গে সম্মিলিত কেনাকাটায় যোগ দেওয়া সহজ ছিল।",
    },
    rating: 5,
  },
];

function formatImpactValue(value: number, locale: Locale, prefix = "", suffix = "") {
  const number = value >= 1000
    ? `${formatNumber(Math.round(value / 100) / 10, locale)}${locale === "bn" ? " হাজার" : "K"}`
    : formatNumber(Math.round(value), locale);
  return `${prefix}${number}${suffix}`;
}

function ImpactStats({ locale }: { locale: Locale }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [values, setValues] = useState(() => impactTargets.map(() => 0));
  const stats = [
    { prefix: "", suffix: "%", label: locale === "bn" ? "গড় মূল্যছাড়" : "Average price reduction" },
    { prefix: "৳ ", suffix: "", label: locale === "bn" ? "ফি বাদে সাশ্রয়" : "Saved after fees" },
    { prefix: "", suffix: "", label: locale === "bn" ? "প্যাকেটজাত পণ্য কেনা হয়েছে" : "Packaged units purchased" },
    { prefix: "", suffix: "", label: locale === "bn" ? "অংশগ্রহণকারী পরিবার" : "Participating households" },
  ];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setHasEnteredViewport(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setHasEnteredViewport(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEnteredViewport) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let startTime: number | undefined;
    let frame = 0;

    const animate = (time: number) => {
      if (startTime === undefined) startTime = time;
      const progress = reducedMotion ? 1 : Math.min((time - startTime) / 2000, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setValues(impactTargets.map((target) => target * easedProgress));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [hasEnteredViewport]);

  return (
    <section ref={sectionRef} className="impact-stats-section" aria-labelledby="impact-stats-title">
      <div className="impact-stats-heading">
        <h2 id="impact-stats-title">{locale === "bn" ? "আমাদের প্রভাব" : "Our impact"}</h2>
        <p className="muted">{locale === "bn" ? "সম্মিলিত কেনাকাটায় সাশ্রয়ের সম্ভাবনা" : "The savings potential of collective buying"}</p>
      </div>
      <div className="grid grid-4 impact-stats-grid">
        {stats.map((stat, index) => (
          <article className="card impact-stat-card" key={stat.label}>
            <strong
              aria-label={formatImpactValue(impactTargets[index], locale, stat.prefix, stat.suffix)}
              data-counter-value={values[index]}
            >
              {formatImpactValue(values[index], locale, stat.prefix, stat.suffix)}
            </strong>
            <span className="muted">{stat.label}</span>
          </article>
        ))}
      </div>
      <div className="impact-stats-footer">
        <p className="impact-stats-note">{locale === "bn" ? "এগুলো নমুনা হিসাব; বাস্তব কার্যক্রমের পরিমাপ নয়।" : "Illustrative estimates only; these are not measured results."}</p>
      </div>
    </section>
  );
}

function FeedbackSection({
  locale,
  journeyScrollComplete,
}: {
  locale: Locale;
  journeyScrollComplete: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [rating, setRating] = useState(0);
  const [previewRating, setPreviewRating] = useState(0);
  const [comment, setComment] = useState("");
  const displayedRating = previewRating || rating;
  const ratingLabels = locale === "bn"
    ? ["খারাপ", "মোটামুটি", "ভালো", "খুব ভালো", "চমৎকার"]
    : ["Poor", "Fair", "Good", "Very Good", "Excellent"];

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section || !journeyScrollComplete) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = section.querySelector<HTMLElement>(".feedback-card");
    const copy = section.querySelector<HTMLElement>(".feedback-copy");
    const form = section.querySelector<HTMLElement>(".feedback-form");
    const divider = section.querySelector<HTMLElement>(".feedback-divider");
    const stars = section.querySelectorAll<HTMLElement>(".feedback-star");
    if (!card || !copy || !form || !divider) return;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 84%",
        end: "top 46%",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    timeline
      .fromTo(
        section,
        { autoAlpha: 0, y: 30, scale: 0.96, filter: "blur(5px)" },
        { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1, ease: "none" },
        0,
      )
      .fromTo(
        copy,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.65, ease: "none" },
        0.12,
      )
      .fromTo(
        form,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.65, ease: "none" },
        0.28,
      )
      .fromTo(
        card,
        { outlineWidth: 5 },
        { outlineWidth: 0, duration: 0.75, ease: "none" },
        0.08,
      )
      .fromTo(
        divider,
        { autoAlpha: 0.25, "--feedback-divider-progress": 0.05 },
        { autoAlpha: 1, "--feedback-divider-progress": 1, duration: 0.7, ease: "none" },
        0.2,
      )
      .fromTo(
        stars,
        { autoAlpha: 0, scale: 0.72 },
        { autoAlpha: 1, scale: 1, duration: 0.55, stagger: 0.07, ease: "none" },
        0.38,
      );
  }, { scope: sectionRef, dependencies: [journeyScrollComplete], revertOnUpdate: true });

  return (
    <section
      ref={sectionRef}
      className="landing-feedback feedback-reveal"
      aria-labelledby="feedback-title"
    >
      <div className="card feedback-card">
        <div className="feedback-copy">
          <p className="eyebrow">{locale === "bn" ? "আপনার মতামত" : "Your feedback"}</p>
          <h2 id="feedback-title">{locale === "bn" ? "আপনার অভিজ্ঞতা কেমন?" : "How was your experience?"}</h2>
          <p className="muted">{locale === "bn" ? "এক থেকে পাঁচ তারার মধ্যে বেছে নিন।" : "Choose a rating from one to five stars."}</p>
        </div>
        <div className="feedback-divider" aria-hidden="true" />
        <div className="feedback-form">
          <div className="feedback-rating">
            <div className="feedback-stars" role="group" aria-label={locale === "bn" ? "তারায় রেটিং দিন" : "Rate your experience"}>
              {ratingLabels.map((_, index) => {
                const value = index + 1;
                const active = value <= displayedRating;
                return (
                  <button
                    className={`feedback-star${active ? " active" : ""}`}
                    key={value}
                    type="button"
                    aria-label={locale === "bn" ? `${formatNumber(value, locale)} তারার রেটিং` : `Rate ${value} out of 5 stars`}
                    aria-pressed={rating === value}
                    onMouseEnter={() => setPreviewRating(value)}
                    onMouseLeave={() => setPreviewRating(0)}
                    onFocus={() => setPreviewRating(value)}
                    onBlur={() => setPreviewRating(0)}
                    onClick={() => setRating(value)}
                  >
                    <Star size={30} fill={active ? "currentColor" : "none"} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <p className="feedback-rating-label" aria-live="polite">
              {displayedRating ? ratingLabels[displayedRating - 1] : locale === "bn" ? "রেটিং বেছে নিন" : "Select a rating"}
            </p>
            <p className="feedback-rating-count" data-rating={displayedRating}>
              {locale === "bn"
                ? `${formatNumber(displayedRating, locale)} / ৫ তারা`
                : `${displayedRating} out of 5 stars`}
            </p>
          </div>
          <label className="feedback-comment-label" htmlFor="feedback-comment">
            {locale === "bn" ? "আরও কিছু বলুন (ঐচ্ছিক)" : "Tell us more (optional)"}
          </label>
          <textarea
            className="feedback-comment"
            id="feedback-comment"
            rows={3}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder={locale === "bn" ? "আপনার অভিজ্ঞতা লিখুন..." : "Share a little more about your experience..."}
          />
        </div>
      </div>
    </section>
  );
}

function TestimonialCarousel({
  locale,
  journeyScrollComplete,
}: {
  locale: Locale;
  journeyScrollComplete: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const testimonial = testimonials[activeIndex];

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section || !journeyScrollComplete || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const heading = section.querySelector<HTMLElement>(".testimonial-heading");
    const card = section.querySelector<HTMLElement>(".testimonial-card");
    const dots = section.querySelector<HTMLElement>(".testimonial-dots");
    if (!heading || !card || !dots) return;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 86%",
        end: "top 50%",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    timeline
      .fromTo(
        heading,
        { opacity: 0, y: 20, filter: "blur(4px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "none" },
        0,
      )
      .fromTo(
        card,
        { opacity: 0, y: 28, scale: 0.97, filter: "blur(4px)" },
        { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "none" },
        0.12,
      )
      .fromTo(
        dots,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.55, ease: "none" },
        0.35,
      );
  }, { scope: sectionRef, dependencies: [journeyScrollComplete], revertOnUpdate: true });

  useEffect(() => {
    const interval = window.setInterval(() => {
      setDirection("up");
      setActiveIndex((index) => (index + 1) % testimonials.length);
    }, 3000);
    return () => window.clearInterval(interval);
  }, []);

  function showTestimonial(index: number) {
    if (index === activeIndex) return;
    setDirection(index > activeIndex ? "up" : "down");
    setActiveIndex(index);
  }

  return (
    <section ref={sectionRef} className="testimonial-section" aria-labelledby="testimonials-title">
      <div className="testimonial-heading">
        <p className="eyebrow">{locale === "bn" ? "নমুনা অভিজ্ঞতা" : "Illustrative testimonials"}</p>
        <h2 id="testimonials-title">{locale === "bn" ? "প্রতিবেশীরা কী বলছেন" : "What neighbors say"}</h2>
        <p className="muted">
          {locale === "bn"
            ? "নাম ও বক্তব্যগুলো উদাহরণ; বাস্তব ব্যবহারকারীর মতামত নয়।"
            : "Names and quotes are examples, not real customer statements."}
        </p>
      </div>
      <div className="card testimonial-card">
        <div className={`testimonial-slide slide-${direction}`} key={activeIndex}>
          <div className="testimonial-stars" aria-label={`${testimonial.rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} size={18} fill={index < testimonial.rating ? "currentColor" : "none"} aria-hidden="true" />
            ))}
          </div>
          <blockquote>{testimonial.quote[locale]}</blockquote>
          <div className="testimonial-author">
            <span className="testimonial-avatar" aria-hidden="true">{testimonial.initials}</span>
            <span><strong>{testimonial.name[locale]}</strong><small>{testimonial.role[locale]}</small></span>
          </div>
        </div>
        <div className="testimonial-dots" role="group" aria-label={locale === "bn" ? "মতামত নির্বাচন" : "Choose a testimonial"}>
          {testimonials.map((item, index) => (
            <button
              className={`testimonial-dot${index === activeIndex ? " active" : ""}`}
              key={item.initials}
              type="button"
              aria-label={locale === "bn" ? `মতামত ${index + 1} দেখুন` : `Show testimonial ${index + 1}`}
              aria-pressed={index === activeIndex}
              onClick={() => showTestimonial(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingPage({ heroBackground }: { heroBackground?: ReactNode }) {
  const locale = useDemoStore((state) => state.locale);
  const signedIn = useDemoStore((state) => state.signedIn);
  const [journeyScrollComplete, setJourneyScrollComplete] = useState(false);
  const handleJourneyScrollComplete = useCallback(() => {
    setJourneyScrollComplete(true);
  }, []);
  const landingT = useTranslations("landing");
  const headline = "সম্মিলিত ক্রয়, সবার সাশ্রয়";
  const heroDescription = locale === "bn"
    ? "প্রতিবেশীরা একসঙ্গে অর্ডার করেন। যাচাইকৃত পাইকাররা সিল করা দরপত্রে প্রতিযোগিতা করেন। কমিউনিটির সম্মিলিত সাশ্রয় পৌঁছে যায় আপনার দরজায়।"
    : "Neighbours pool their orders. Verified wholesalers compete in sealed quotes. Community-powered savings, delivered right to your doorstep.";
  const journeySteps = [
    { title: landingT("journeyStep1Title"), description: landingT("journeyStep1Description") },
    { title: landingT("journeyStep2Title"), description: landingT("journeyStep2Description") },
    { title: landingT("journeyStep3Title"), description: landingT("journeyStep3Description") },
    { title: landingT("journeyStep4Title"), description: landingT("journeyStep4Description") },
  ];
  return (
    <>
      <SiteHeader landing />
      <main className="page-wrap">
        <section className="hero hero-text-only hero-hex-background relative overflow-hidden">
          {heroBackground}
          <div className="hero-content relative z-10">
            <h1>{headline}</h1>
            <p className="muted" style={{ maxWidth: 560, fontSize: 19 }}>
              {heroDescription}
            </p>
            <div className="row" style={{ flexWrap: "wrap", marginTop: 24 }}>
              <Link className="button" href={signedIn ? "/home/" : "/login/"}>{locale === "bn" ? "কাছের কেনাকাটা দেখুন" : "See purchases near you"} <ArrowRight size={18} /></Link>
              <a className="button secondary" href="#how-it-works">{locale === "bn" ? "কীভাবে কাজ করে" : "How it works"}</a>
            </div>
          </div>
        </section>

        <ImpactStats locale={locale} />

        <section id="how-it-works" className="journey-section">
          <div className="row journey-heading">
            <h2>{landingT("journeyTitle")}</h2>
          </div>
          <HubDeliveryScene
            steps={journeySteps}
            canvasLabel={landingT("hubDeliveryCanvasLabel")}
            legendHub={landingT("hubDeliveryLegendHub")}
            legendHomes={landingT("hubDeliveryLegendHomes")}
            progressLabel={landingT("hubDeliveryProgressLabel")}
            onScrollComplete={handleJourneyScrollComplete}
          />
        </section>

        <LandingFaqSection locale={locale} journeyScrollComplete={journeyScrollComplete} />
        <FeedbackSection locale={locale} journeyScrollComplete={journeyScrollComplete} />
        <TestimonialCarousel locale={locale} journeyScrollComplete={journeyScrollComplete} />
      </main>
      <SiteFooter />
    </>
  );
}
