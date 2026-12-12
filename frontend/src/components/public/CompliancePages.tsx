"use client";

import { AlertTriangle, Database, EyeOff, FileKey2, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import Contact6 from "@/components/ui/contact-6";

function Placeholder({ prompt }: { prompt: string }) {
  return <span className="compliance-placeholder">[PLACEHOLDER: {prompt}]</span>;
}

function CompliancePage({
  title,
  subtitle,
  children,
  className,
  versionClassName,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
  versionClassName?: string;
}) {
  const t = useTranslations();

  return (
    <AppShell>
      <PageHeading title={title} subtitle={subtitle} className="compliance-page-heading" />
      <div className={`compliance-page${className ? ` ${className}` : ""}`}>
        <aside className="compliance-draft-notice" role="note">
          <AlertTriangle size={21} aria-hidden="true" />
          <div>
            <h2>{t("complianceDraftTitle")}</h2>
            <p>{t("complianceDraftDescription")}</p>
          </div>
        </aside>
        <div className="compliance-document" lang="en">
          {children}
          <section className={versionClassName}>
            <h2>Policy version</h2>
            <p>Effective date: 1 December 2026.</p>
            <p>Last reviewed: <Placeholder prompt="enter the date of the latest legal and operational review" /></p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

export function PrivacyPolicyPage() {
  const t = useTranslations();

  return (
    <CompliancePage title={t("privacyTitle")} subtitle={t("privacySubtitle")} className="privacy-policy-page">
      <div className="privacy-policy-overview" aria-label="Privacy policy overview">
        <div>
          <ShieldCheck size={22} aria-hidden="true" />
          <p><strong>Purpose</strong><span>How Shulobh uses information to operate the service.</span></p>
        </div>
        <div>
          <Database size={22} aria-hidden="true" />
          <p><strong>Data</strong><span>Account, delivery, order, support, and browser preference details.</span></p>
        </div>
        <div>
          <EyeOff size={22} aria-hidden="true" />
          <p><strong>Choices</strong><span>Consent, browser storage, and privacy-request options.</span></p>
        </div>
      </div>
      <section>
        <h2>Who is responsible for your information?</h2>
        <p>The legal business name is Shulobh. No entity registration details were supplied or confirmed as applicable.</p>
        <p>Business address: Aftabnagar, Badda, Dhaka. Support email: <a href="mailto:support.shulobh@gmail.com">support.shulobh@gmail.com</a>.</p>
        <p>Grievance contact: Rafiul Hasan, CEO, <a href="mailto:m.rafiulhasan.dev@gmail.com">m.rafiulhasan.dev@gmail.com</a>. Phone: <Placeholder prompt="enter the monitored grievance phone number and service hours" />.</p>
      </section>
      <section>
        <h2>Information the service may handle</h2>
        <ul>
          <li>Account details: mobile number, name, role, account type, email where required for a wholesaler account, and authentication records.</li>
          <li>Buyer and delivery details: delivery address, service area, map point, and the contact details needed to complete an order.</li>
          <li>Purchase details: campaign participation, quantities, waitlist status, price and fee calculations, payment status, order status, and delivery-code confirmation.</li>
          <li>Supplier details: business name, trade license, NID or BIN, address, references, reliability deposit, bids, and performance records.</li>
          <li>Delivery details: pickup checks, route assignments, seal and expiry checks, delivery attempts, cash collection, problem reports, and delivery earnings.</li>
          <li>Optional information: product suggestions, support messages, issue descriptions, selected images, and a post-delivery vulnerability response that is kept unlinked and aggregated.</li>
          <li>Browser preferences: language, theme, recent searches, demo sign-in state, and cookie-choice state stored locally by the current frontend.</li>
        </ul>
      </section>
      <section>
        <h2>Why information is used</h2>
        <p>Information is used to create and secure accounts, verify eligible suppliers and delivery staff, organize household and micro-entrepreneur pools, enforce quantity caps and waitlists, run sealed bidding and awards, calculate prices and fees, process eligible payments and refunds, coordinate door delivery, answer support requests, prevent misuse, and measure service impact.</p>
        <p>Full addresses and normalized address or device checks are used for delivery and household-pool anti-hoarding controls. Area-level or coarse location data may be used for clustering and demand forecasting. No individual address is used for advertising or public reporting.</p>
        <p>Marketing messages are not currently configured. If marketing is introduced, it will require a separate notice and choice where required by law.</p>
      </section>
      <section>
        <h2>Cookies, browser storage, and tracking</h2>
        <p>The current frontend does not set first-party browser cookies or load analytics, advertising pixels, or third-party tracking scripts. The cookie banner stores its choice in local storage; accepting does not currently enable any optional tracker.</p>
        <ul>
          <li><code>shulobh-cookie-consent</code>: accepted or rejected optional tracking choice.</li>
          <li><code>shulobh-theme</code>: selected color theme.</li>
          <li><code>shulobh-locale</code>: selected language.</li>
          <li><code>shulobh-signed-in</code>: local demo sign-in state.</li>
          <li><code>shulobh-recent-searches</code>: up to five recent search terms, which users can remove.</li>
        </ul>
        <p>The local theme-bootstrap script reads only the theme preference. The support chat is a first-party prototype whose messages and ratings stay in page memory. No live payment gateway, analytics tool, SMS provider, or external chat service is currently configured.</p>
        <p>Before a provider or optional tracker is added, this policy will identify the operator, data sent, purpose, destination, retention, and consent rule before the provider is loaded.</p>
      </section>
      <section>
        <h2>Sharing and service providers</h2>
        <p>To operate the service, relevant information may be shared with the winning wholesaler, the assigned delivery person, a licensed payment provider, hosting and storage providers, SMS providers, support providers, and professional advisers where necessary. A wholesaler receives the order information needed to fulfill it; a delivery person receives only the address, contact details, package and payment information needed for an active assignment.</p>
        <p>Provider and recipient inventory: <Placeholder prompt="name each hosting, payment, messaging, analytics, support, and other processor; state what data each receives and where it is processed" />.</p>
        <p>Production access controls, encryption, retention, and provider agreements must be implemented and verified before real personal data is accepted.</p>
      </section>
      <section>
        <h2>Retention and security</h2>
        <p>Retention periods and production security controls must be defined before launch. The planned approach is to keep records only as long as needed for account operation, order fulfillment, payment reconciliation, dispute handling, fraud prevention, tax or legal obligations, and security investigations.</p>
        <p>Retention schedule: <Placeholder prompt="set a period for each data category, including account, order, payment, support, verification, and security records, and explain deletion or legal holds" />.</p>
        <p>Security and incident contact: <Placeholder prompt="describe the implemented safeguards, incident-response process, breach notification path, and tested recovery process" />.</p>
      </section>
      <section>
        <h2>Your choices and requests</h2>
        <p>A privacy-request channel, identity-check procedure, response timeline, and deletion workflow are not yet operational. Users should not treat this draft as confirmation that access, correction, or deletion requests can currently be completed.</p>
        <p>Request channel and response timeline: <Placeholder prompt="confirm the privacy-request email or form, identity verification steps, and response deadlines with counsel" />.</p>
      </section>
      <section className="privacy-policy-key-note">
        <FileKey2 size={22} aria-hidden="true" />
        <div>
          <h2>Privacy request status</h2>
          <p>A verified request workflow is not yet operational. Until it is, this page does not promise that access, correction, or deletion requests can be completed.</p>
        </div>
      </section>
    </CompliancePage>
  );
}

export function TermsAndConditionsPage() {
  const t = useTranslations();

  return (
    <CompliancePage title={t("termsTitle")} subtitle={t("termsSubtitle")} className="compliance-editorial-page">
      <section>
        <h2>Using the service</h2>
        <p>Shulobh is an asset-light collective purchasing platform that aggregates demand from households and small-capital entrepreneurs so they can access wholesale pricing from verified suppliers. Orders are delivered directly from the wholesaler to each buyer&apos;s door; Shulobh does not operate a warehouse or delivery fleet.</p>
        <p>Eligibility, account verification, service-area limits, and age requirements: <Placeholder prompt="set eligibility and account rules, including any age restriction and verified onboarding process" />.</p>
      </section>
      <section id="prices-orders-payment">
        <h2>Prices, orders, and payment</h2>
        <p>Before confirming a pledge, the service shows the exact brand and pack, quantity, Max Ceiling Price, delivery share, platform fee, payment rule, and expected delivery timing. Household pools are limited by per-address and per-device caps. Micro-entrepreneur pools are separate and use commercial weight-based delivery pricing.</p>
        <p>Enabled payment choices: bKash, Nagad, SSLCommerz, and cash on delivery. bKash is identified as the primary provider candidate, but final gateway licensing and merchant configuration have not been approved.</p>
        <p>Buyers pledge for 24 to 36 hours in household pools and 48 hours in B2B pools. Changes and cancellations are free until the Lock-In Cutoff: 90% of the minimum quantity or the final 4 hours. Pledges up to 110% of the minimum join a waitlist. The 4-hour sealed bidding round is scored 70% price, 20% wholesaler reliability, and 10% distance.</p>
        <p>If the winning bid is below the ceiling, every eligible buyer receives that lower price. If every bid is above the ceiling, the buyer must explicitly accept the revised price or opt out. Substitutions or material changes require customer approval.</p>
      </section>
      <section>
        <h2>Delivery and product issues</h2>
        <p>Delivery staff collect factory-sealed goods from the winning wholesaler, check quantities, seals and expiry dates, and deliver directly to each buyer. The buyer inspects the package, pays if due, and gives a 4-digit delivery code. A neighbor or building guard may accept delivery only when authorized by the buyer.</p>
        <p>Service areas and delivery timelines: <Placeholder prompt="confirm the pilot areas and delivery windows" />. Damaged, expired, wrong, or short items must be reported before the delivery code is given. The final complaint and remedy process is <Placeholder prompt="confirm the approved complaint and remedy process" />.</p>
      </section>
      <section>
        <h2>Cancellations, suspension, and disputes</h2>
        <p>Cancellation rights, fees, account suspension grounds, and dispute handling must be disclosed before an order is confirmed. A below-target campaign may merge with a nearby zone within 3 km only if added delivery remains below 30% of buyer savings; otherwise it may extend once for 24 hours or cancel with no charge.</p>
        <p>Approved suspension, complaint, and dispute terms: <Placeholder prompt="insert the final approved process after legal review" />.</p>
      </section>
      <section>
        <h2>Demo limitations</h2>
        <p>The current application is a demo with illustrative data and workflows. RapidAPI SMS Verify, private verification storage, mock/live payment guards, and backend order workflows are implemented behind configuration. Do not accept real orders until the provider, operations, and these terms are reviewed and operational.</p>
      </section>
    </CompliancePage>
  );
}

export function RefundCancellationPage() {
  const t = useTranslations();

  return (
    <CompliancePage title={t("refundTitle")} subtitle={t("refundSubtitle")} className="compliance-editorial-page">
      <section>
        <h2>When a customer can cancel</h2>
        <p>Household and B2B pledges can be edited or cancelled without charge until the Lock-In Cutoff. This is 90% of the minimum quantity or the final 4 hours before the pledge deadline, whichever occurs first. Once locked, cancellations are subject to the approved order and refund rules.</p>
        <p>Below-target campaigns may merge within 3 km if added delivery remains below 30% of buyer savings, extend once for 24 hours, or cancel with no charge. A cancelled campaign does not charge buyers.</p>
      </section>
      <section>
        <h2>Refund eligibility and method</h2>
        <p>Refund rules must cover canceled campaigns, failed or duplicate payments, unavailable goods, damaged or expired goods, partial fulfillment, and delivery failures. Perishable goods require full digital pre-payment within 2 hours after award; unpaid orders release to the waitlist. Non-perishable branded goods are paid cash on delivery or digitally at the door.</p>
        <p>Eligibility and calculation: <Placeholder prompt="approve full or partial refund cases, deductions, and calculation rules" />.</p>
        <p>Refund route and timing: <Placeholder prompt="confirm the licensed payment provider, refund route, expected completion period, and evidence provided to customers" />.</p>
      </section>
      <section>
        <h2>How to request help</h2>
        <p>Email <a href="mailto:support.shulobh@gmail.com">support.shulobh@gmail.com</a> with the order reference and a description of the issue. Do not send passwords, one-time codes, or full payment-card details.</p>
        <p>Complaint escalation and response time: support and grievance phone channels are unavailable. Response hours and escalation deadlines remain unconfirmed.</p>
      </section>
    </CompliancePage>
  );
}

export function AboutShulobhPage() {
  const t = useTranslations();

  return (
    <CompliancePage title={t("aboutTitle")} subtitle={t("aboutSubtitle")} className="compliance-editorial-page">
      <section>
        <h2>What Shulobh does</h2>
        <p>Shulobh is an asset-light collective purchasing platform that aggregates demand from households and small-capital entrepreneurs to access wholesale pricing from verified suppliers. Goods move directly from the wholesaler to each buyer&apos;s door; Shulobh does not operate warehouses or a delivery fleet.</p>
        <p>Launch status: the current application is a prototype. Confirmed pilot areas: Aftabnagar, Badda, Rampura, and DIT.</p>
      </section>
      <section>
        <h2>Business details</h2>
        <p>Legal business name: Shulobh.</p>
        <p>Legal entity type and registration details: <Placeholder prompt="enter the verified entity type and registration details, if applicable" />.</p>
        <p>Business address: Aftabnagar, Badda, Dhaka.</p>
        <p>Business registration and tax details, if required to display: <Placeholder prompt="enter verified registration and tax information after professional review" />.</p>
      </section>
    </CompliancePage>
  );
}

export function ContactShulobhPage() {
  const t = useTranslations();

  return (
    <CompliancePage
      title={t("contactTitle")}
      subtitle={t("contactSubtitle")}
      className="compliance-editorial-page compliance-contact-page"
      versionClassName="contact-policy-version"
    >
      <Contact6
        heading={t("contactFormHeading")}
        description={t("contactFormDescription")}
        emailLabel={t("contactEmailLabel")}
        phoneLabel={t("contactPhoneLabel")}
        nameLabel={t("contactNameLabel")}
        messageLabel={t("contactMessageLabel")}
        submitLabel={t("contactSubmit")}
        successTitle={t("contactSuccessTitle")}
        successDescription={t("contactSuccessDescription")}
        hoursLabel={t("contactSupportHours")}
        privacyPurpose={t("privacyPurposeSupport")}
        cards={[]}
      />
      <section className="contact-grievance-card">
        <h2>{t("grievanceContactLabel")}</h2>
        <div>
          <span>Officer</span>
          <strong>Rafiul Hasan, CEO</strong>
        </div>
        <div>
          <span>Email</span>
          <a href="mailto:m.rafiulhasan.dev@gmail.com">m.rafiulhasan.dev@gmail.com</a>
        </div>
        <div>
          <span>Phone</span>
          <Placeholder prompt="enter and verify the grievance officer's monitored phone number" />
        </div>
        <div>
          <span>Response timeline</span>
          <Placeholder prompt="confirm the grievance process and response deadlines" />
        </div>
      </section>
    </CompliancePage>
  );
}

export function PricingPage() {
  const t = useTranslations();

  return (
    <CompliancePage title={t("pricingTitle")} subtitle={t("pricingSubtitle")} className="compliance-editorial-page">
      <section>
        <h2>Product prices</h2>
        <p>Product prices depend on the exact item, confirmed wholesaler bid, order quantity, and applicable terms. Buyers pledge against a Max Ceiling Price; if the winning bid is lower, every eligible buyer receives that lower price. All sample prices are illustrative and are not offers for sale.</p>
        <p>Retail reference prices: use timestamped DAM or TCB market reports only after the approved source, update schedule, and citation method are confirmed.</p>
      </section>
      <section>
        <h2>Delivery and platform fees</h2>
        <p>Every customer sees the unit price, delivery share, platform fee, and payment rule before confirming. Household delivery costs are split by purchased units. Micro-entrepreneur delivery uses commercial weight tiers so household pools are not charged for B2B freight.</p>
        <p>Household delivery-fee split: <Placeholder prompt="enter the approved route cost, minimum or maximum charge, and taxes" />.</p>
        <p>Platform fee examples: 10 taka per household order and 30 taka per micro-entrepreneur order, subject to approved tax treatment and final counsel review.</p>
        <p>Wholesaler commission: <Placeholder prompt="enter the approved percentage of completed sale value" />.</p>
        <p>Commercial delivery tiers: <Placeholder prompt="enter the approved weight tiers, minimum quantities, and delivery charges" />.</p>
      </section>
      <section>
        <h2>Payment costs</h2>
        <p>Payment-provider charges, cash-on-delivery handling, re-delivery fees, and any other customer-facing costs: <Placeholder prompt="list every approved charge, payer, and tax" />.</p>
      </section>
    </CompliancePage>
  );
}
