"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import Alert3 from "@/components/ui/alerts-03";
import { FloatingInput } from "@/components/shared/FloatingInput";
import Textarea8 from "@/components/ui/textarea-08";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";

export type ContactCard = {
  icon: ReactNode;
  title: string;
  description: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "muted";
  front?: ReactNode;
  back?: ReactNode;
};

type SupportCardProps = {
  heading: string;
  description: string;
  email: string;
  address: string;
  hoursLabel: string;
};

function SupportCard({ heading, description, email, address, hoursLabel }: SupportCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [hinting, setHinting] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;
    let hinted = false;
    let checkVisibility = () => {};
    const hint = () => {
      if (hinted) return;
      hinted = true;
      setHinting(true);
      timeout = setTimeout(() => setHinting(false), 850);
    };

    if (window.matchMedia("(max-width: 900px)").matches) {
      checkVisibility = () => {
        const card = cardRef.current;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.82 && rect.bottom > window.innerHeight * 0.18) {
          hint();
          window.removeEventListener("scroll", checkVisibility);
          window.removeEventListener("resize", checkVisibility);
        }
      };
      window.addEventListener("scroll", checkVisibility, { passive: true });
      window.addEventListener("resize", checkVisibility);
      checkVisibility();
    } else {
      hint();
    }

    return () => {
      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  return (
    <aside
      ref={cardRef}
      className={`contact-six-newsletter contact-six-newsletter-flip${flipped ? " is-flipped" : ""}${hinting ? " is-hinting" : ""}`}
    >
      <button
        type="button"
        className="contact-six-newsletter-flip-button"
        aria-label={flipped ? "Show support overview" : "Show support contact details"}
        aria-pressed={flipped}
        onClick={() => setFlipped((current) => !current)}
      >
        <span className="contact-six-newsletter-face contact-six-newsletter-front">
          <span className="contact-six-icon"><Mail aria-hidden="true" /></span>
          <h2 id="contact-six-heading">{heading}</h2>
          <p>{description}</p>
          <span className="contact-six-card-flip-label" aria-hidden="true">Tap to flip</span>
        </span>
        <span className="contact-six-newsletter-face contact-six-newsletter-back">
          <span className="contact-six-icon"><Mail aria-hidden="true" /></span>
          <h2>Support details</h2>
          <span className="contact-six-email">
            <a href={`mailto:${email}`}>{email}</a>
            <span className="contact-six-support-hours">
              <span>Support hours</span>
              {hoursLabel}
            </span>
          </span>
          <div className="contact-six-address">
            <span>Business address</span>
            <p>{address}</p>
          </div>
          <span className="contact-six-card-flip-label" aria-hidden="true">Tap to return</span>
        </span>
      </button>
    </aside>
  );
}

type Contact6Props = {
  heading: string;
  description: string;
  emailLabel: string;
  phoneLabel: string;
  nameLabel: string;
  messageLabel: string;
  submitLabel: string;
  successTitle: string;
  successDescription: string;
  hoursLabel: string;
  privacyPurpose: string;
  cards: ContactCard[];
};

const cardVariants: Record<NonNullable<ContactCard["variant"]>, string> = {
  primary: "contact-card-primary",
  secondary: "contact-card-secondary",
  outline: "contact-card-outline",
  muted: "contact-card-muted",
};

function ContactCardItem({ card }: { card: ContactCard }) {
  const cardRef = useRef<HTMLElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [hinting, setHinting] = useState(false);

  useEffect(() => {
    if (!card.back || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;
    let hinted = false;
    let checkVisibility = () => {};
    const hint = () => {
      if (hinted) return;
      hinted = true;
      setHinting(true);
      timeout = setTimeout(() => setHinting(false), 850);
    };

    if (window.matchMedia("(max-width: 900px)").matches) {
      checkVisibility = () => {
        const card = cardRef.current;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.82 && rect.bottom > window.innerHeight * 0.18) {
          hint();
          window.removeEventListener("scroll", checkVisibility);
          window.removeEventListener("resize", checkVisibility);
        }
      };
      window.addEventListener("scroll", checkVisibility, { passive: true });
      window.addEventListener("resize", checkVisibility);
      checkVisibility();
    } else {
      hint();
    }

    return () => {
      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);
      if (timeout) clearTimeout(timeout);
    };
  }, [card.back]);

  if (!card.back) {
    return (
      <article className={`contact-six-card ${cardVariants[card.variant ?? "muted"]}`}>
        <div className="contact-six-card-icon">{card.icon}</div>
        <h3>{card.title}</h3>
        <div className="contact-six-card-description">{card.description}</div>
      </article>
    );
  }

  return (
    <article
      ref={cardRef}
      className={`contact-six-card contact-six-card-flip ${cardVariants[card.variant ?? "muted"]}${flipped ? " is-flipped" : ""}${hinting ? " is-hinting" : ""}`}
    >
      <button
        type="button"
        className="contact-six-card-flip-button"
        aria-label={flipped ? `Show ${card.title} details` : `Show more about ${card.title}`}
        aria-pressed={flipped}
        onClick={() => setFlipped((current) => !current)}
      >
        <span className="contact-six-card-face contact-six-card-front">
          {card.front ?? (
            <>
              <span className="contact-six-card-icon">{card.icon}</span>
              <h3>{card.title}</h3>
              <span className="contact-six-card-description">{card.description}</span>
            </>
          )}
          <span className="contact-six-card-flip-label" aria-hidden="true">Tap to flip</span>
        </span>
        <span className="contact-six-card-face contact-six-card-back">
          {card.back}
          <span className="contact-six-card-flip-label" aria-hidden="true">Tap to return</span>
        </span>
      </button>
    </article>
  );
}

export default function Contact6({
  heading,
  description,
  emailLabel,
  phoneLabel,
  nameLabel,
  messageLabel,
  submitLabel,
  successTitle,
  successDescription,
  hoursLabel,
  privacyPurpose,
  cards,
}: Contact6Props) {
  const privacyConsent = usePrivacyConsent(privacyPurpose);
  const [status, setStatus] = useState<"idle" | "sent">("idle");

  function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!privacyConsent.requireConsent()) return;

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const subject = encodeURIComponent(`Shulobh support request from ${name}`);
    const body = encodeURIComponent([
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      "",
      message,
    ].join("\n"));

    setStatus("sent");
    window.location.href = `mailto:support.shulobh@gmail.com?subject=${subject}&body=${body}`;
  }

  return (
    <section className="contact-six" aria-labelledby="contact-six-heading">
      <div className="contact-six-grid">
        <form className="contact-six-form" onSubmit={submitContact} noValidate>
          <div className="contact-six-fields">
            <FloatingInput
              label={emailLabel}
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            <FloatingInput
              label={phoneLabel}
              name="phone"
              type="tel"
              autoComplete="tel"
              required
            />
          </div>
          <FloatingInput
            label={nameLabel}
            name="name"
            type="text"
            autoComplete="name"
            required
          />
          <Textarea8
            label={messageLabel}
            name="message"
            rows={4}
            required
          />
          {privacyConsent.field}
          {status === "sent" && (
            <Alert3
              kind="success"
              title={successTitle}
              description={successDescription}
              onDismiss={() => setStatus("idle")}
            />
          )}
          <button className="button contact-six-submit" type="submit">{submitLabel}</button>
        </form>

        <SupportCard
          heading={heading}
          description={description}
          email="support.shulobh@gmail.com"
          address="Aftabnagar, Badda, Dhaka."
          hoursLabel={hoursLabel}
        />
      </div>

      {cards.length > 0 && (
        <div className="contact-six-cards">
          {cards.map((card) => <ContactCardItem card={card} key={card.title} />)}
        </div>
      )}
    </section>
  );
}

export const contactCardIcons = {
  email: <Mail size={28} aria-hidden="true" />,
  phone: <Phone size={28} aria-hidden="true" />,
  location: <MapPin size={28} aria-hidden="true" />,
};
