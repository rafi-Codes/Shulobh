"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RiHome5Fill } from "react-icons/ri";

export interface ErrorOneAction {
  label: string;
  icon?: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface ErrorOneProps {
  code?: string;
  title?: string;
  description?: string;
  action?: ErrorOneAction;
}

function GradientCode({ code }: { code: string }) {
  return (
    <svg
      className="error-one-code"
      viewBox="0 0 800 300"
      aria-hidden="true"
      role="presentation"
    >
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {code}
      </text>
    </svg>
  );
}

export function ErrorOne({
  code = "404",
  title = "Page not found",
  description = "The page you are looking for does not exist or may have moved.",
  action = {
    label: "Go back home",
    href: "/",
  },
}: ErrorOneProps) {
  const content = (
    <>
      <span>{action.label}</span>
      {action.icon ?? <RiHome5Fill aria-hidden="true" />}
    </>
  );

  return (
    <main className="error-one-page">
      <section className="error-one-card" aria-labelledby="error-one-title">
        <GradientCode code={code} />
        <div className="error-one-copy">
          <h1 id="error-one-title">{title}</h1>
          <p>{description}</p>
        </div>
        {action.href ? (
          <Link className="button error-one-action" href={action.href}>
            {content}
          </Link>
        ) : (
          <button
            className="button error-one-action"
            type="button"
            onClick={action.onClick}
          >
            {content}
          </button>
        )}
      </section>
    </main>
  );
}

export default ErrorOne;
