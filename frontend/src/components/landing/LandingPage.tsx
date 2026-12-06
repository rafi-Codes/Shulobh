"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, PackageCheck, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { Logo } from "@/components/shared/Logo";
import { formatNumber } from "@/lib/formatters";
import { type Locale, useDemoStore } from "@/store/demo-store";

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
  const [replayCount, setReplayCount] = useState(0);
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
  }, [hasEnteredViewport, replayCount]);

  function replayCounters() {
    setValues(impactTargets.map(() => 0));
    setReplayCount((count) => count + 1);
  }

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
        <button className="impact-replay" type="button" onClick={replayCounters}>
          <RotateCcw size={16} aria-hidden="true" />
          {locale === "bn" ? "আবার দেখুন" : "Replay stats"}
        </button>
      </div>
    </section>
  );
}

function FeedbackSection({ locale }: { locale: Locale }) {
  const [rating, setRating] = useState(0);
  const [previewRating, setPreviewRating] = useState(0);
  const [comment, setComment] = useState("");
  const displayedRating = previewRating || rating;
  const ratingLabels = locale === "bn"
    ? ["খারাপ", "মোটামুটি", "ভালো", "খুব ভালো", "চমৎকার"]
    : ["Poor", "Fair", "Good", "Very Good", "Excellent"];

  return (
    <section className="landing-feedback" aria-labelledby="feedback-title">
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

function TestimonialCarousel({ locale }: { locale: Locale }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const testimonial = testimonials[activeIndex];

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
    <section className="testimonial-section" aria-labelledby="testimonials-title">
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

export function LandingPage() {
  const locale = useDemoStore((state) => state.locale);
  const headline = "সম্মিলিত ক্রয়, সবার সাশ্রয়";
  const steps = locale === "bn"
    ? ["পরিমাণ ঠিক করুন", "সরবরাহকারীরা সিল করা দর দেন", "সেরা মূল্য বেছে নেওয়া হয়", "আপনার দরজায় পৌঁছে যায়"]
    : ["Pledge the quantity you need", "Suppliers send sealed quotes", "Best value wins", "Delivered to your door"];
  const titles = locale === "bn"
    ? ["প্রতিশ্রুতি দিন", "সরবরাহকারীরা প্রতিযোগিতা করেন", "সেরা মূল্য জেতে", "দরজায় পৌঁছে যায়"]
    : ["Pledge", "Suppliers compete", "Best value wins", "Delivered to your door"];
  return (
    <>
      <SiteHeader landing />
      <main className="page-wrap">
        <section className="hero hero-text-only">
          <div>
            <h1>{headline}</h1>
            <p className="muted" style={{ maxWidth: 560, fontSize: 19 }}>
              Neighbours pool their orders. Verified wholesalers compete in sealed quotes. Community-powered savings, delivered right to your doorstep.
            </p>
            <div className="row" style={{ flexWrap: "wrap", marginTop: 24 }}>
              <Link className="button" href="/home/">{locale === "bn" ? "কাছের কেনাকাটা দেখুন" : "See purchases near you"} <ArrowRight size={18} /></Link>
              <a className="button secondary" href="#how-it-works">{locale === "bn" ? "কীভাবে কাজ করে" : "How it works"}</a>
            </div>
          </div>
        </section>

        <ImpactStats locale={locale} />

        <section id="how-it-works" style={{ padding: "30px 0" }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "end", marginBottom: 16 }}>
            <div><h2 style={{ margin: 0, fontSize: 28 }}>{locale === "bn" ? "প্রতিশ্রুতি থেকে দরজায়" : "From pledge to doorstep"}</h2></div>
          </div>
          <div className="grid grid-4">
            {steps.map((step, index) => {
              const icons = [PackageCheck, ShieldCheck, CheckCircle2, Truck];
              const Icon = icons[index];
              return <article className="card step-card" key={step}>
                <span className="pill">0{index + 1}</span>
                <div style={{ margin: "15px 0 4px", color: "var(--brand)" }}><Icon size={28} /></div>
                <h3 className="card-title">{titles[index]}</h3>
                <p className="muted" style={{ marginBottom: 0 }}>{step}</p>
              </article>;
            })}
          </div>
        </section>

        <FeedbackSection locale={locale} />
        <TestimonialCarousel locale={locale} />
      </main>
      <footer className="footer">
        <Logo size={40} />
        <p>Shulobh · Aethermind 2026</p>
        <p>All households, wholesalers, addresses and prices shown are invented for demonstration.</p>
        <small>Illustrative demo data. No real households or prices.</small>
      </footer>
    </>
  );
}
