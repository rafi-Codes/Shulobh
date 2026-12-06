"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bell, Check, ChevronLeft, ChevronRight, MapPin, Truck } from "lucide-react";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { ProductIllustration } from "@/components/shared/ProductIllustration";
import { campaigns, campaignProduct, type Campaign } from "@/mock/campaigns";
import { demoHousehold, householdPrivacyNote } from "@/mock/households";
import { demoOrder, orderTimeline } from "@/mock/orders";
import { retailReference, savingsByMonth } from "@/mock/savings";
import { formatNumber, getAvatarInitial, taka } from "@/lib/formatters";
import { getPledgeCost } from "@/lib/household-cost";
import { useDemoStore, type Locale } from "@/store/demo-store";

function CostBreakdown({ quantity, unitPrice = 805, className }: { quantity: number; unitPrice?: number; className?: string }) {
  const locale = useDemoStore((state) => state.locale);
  const { product, delivery, fee, total, saved } = getPledgeCost(quantity, unitPrice);
  return <div className={`card${className ? ` ${className}` : ""}`}>
    <div className="cost-list">
      <div className="cost-line"><span>{formatNumber(quantity, locale)} × {taka(unitPrice, locale)} product cost</span><strong>{taka(product, locale)}</strong></div>
      <div className="cost-line"><span>Delivery share · {taka(20, locale)} per bottle</span><strong>{taka(delivery, locale)}</strong></div>
      <div className="cost-line"><span>Platform fee</span><strong>{taka(fee, locale)}</strong></div>
      <div className="cost-line cost-total"><span>Total</span><strong>{taka(total, locale)}</strong></div>
    </div>
    <p className="saving">You save {taka(saved, locale)} after delivery and fees</p>
    <small className="eyebrow">Illustrative demo data · retail reference {taka(900, locale)} / bottle</small>
  </div>;
}

function CampaignCard({ campaign, locale }: { campaign: Campaign; locale: Locale }) {
  const product = campaignProduct(campaign.productId);
  const saved = product.retailPrice - campaign.price;
  const percent = Math.round(campaign.pledgedUnits / campaign.targetUnits * 100);
  return <article className="card campaign-card" data-campaign-id={campaign.id}>
    <ProductIllustration product={product} />
    <p className="saving campaign-saving">Save {taka(saved, locale)} per unit</p>
    <h3 className="card-title">{locale === "bn" ? product.nameBn : product.name}</h3>
    <p className="muted campaign-pack">{product.pack} · {campaign.area}</p>
    <div className="row campaign-price-row" style={{ justifyContent: "space-between" }}><span className="struck">{taka(product.retailPrice, locale)}</span><strong className="price">{taka(campaign.price, locale)}</strong></div>
    <div className="progress campaign-progress" aria-label={`${percent}% pledged`}><span style={{ width: `${percent}%` }} /></div>
    <p className="muted campaign-units"><span>{formatNumber(campaign.pledgedUnits, locale)} units pledged</span><span>{formatNumber(percent, locale)}% · Closes {campaign.closeDate}</span></p>
    <Link className="button full" href={`/campaigns/${campaign.id}/`}>Join</Link>
  </article>;
}

export function HomePage() {
  const locale = useDemoStore((state) => state.locale);
  const campaignQuery = useDemoStore((state) => state.campaignQuery);
  const [activeCampaignIndex, setActiveCampaignIndex] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const household = demoHousehold;
  const search = campaignQuery.trim().toLocaleLowerCase();
  const visibleCampaigns = search
    ? campaigns.filter((campaign) => {
      const product = campaignProduct(campaign.productId);
      return [product.name, product.nameBn, product.pack, campaign.area]
        .some((value) => value.toLocaleLowerCase().includes(search));
    })
    : campaigns.slice(0, 3);
  const activeIndex = Math.min(activeCampaignIndex, Math.max(0, visibleCampaigns.length - 1));

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (search || carouselPaused || reducedMotion || visibleCampaigns.length < 2) return;
    const timer = window.setTimeout(() => {
      setActiveCampaignIndex((current) => (current + 1) % visibleCampaigns.length);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [activeIndex, carouselPaused, reducedMotion, search, visibleCampaigns.length]);

  const campaignCards = visibleCampaigns.map((campaign) => <CampaignCard campaign={campaign} locale={locale} key={campaign.id} />);

  return <AppShell mobile activeTab="home">
    <PageHeading title="সুলভ · Shulobh" subtitle="Group purchases near you · Mirpur 10 (demo)" />
    <section className="card home-summary-card home-savings-card">
      <p className="eyebrow">Saved this month (demo)</p><p className="stats-value">{taka(household.savedThisMonth, locale)}</p>
      <Link className="text-link" href="/savings/">See your savings →</Link>
    </section>
    <section className="card advisory home-summary-card home-delivery-card">
      <div className="row"><Truck size={22} /><div><strong>Delivery tomorrow · 2 pm–5 pm</strong><p style={{ margin: "2px 0" }}>Your soybean oil order is on its way.</p></div></div>
      <Link className="text-link" href="/orders/SH-1042/">View delivery details →</Link>
    </section>
    <div className="row campaign-section-heading" style={{ justifyContent: "space-between" }}>
      <h2 style={{ fontSize: 20 }}>Group purchases near you</h2>
      <div className="row campaign-section-actions">
        <span className="pill campaign-carousel-count">{formatNumber(activeIndex + 1, locale)} / {formatNumber(visibleCampaigns.length, locale)}</span>
        <Link className="text-link campaign-see-all" href="/campaigns/">
          {locale === "bn" ? "সব দেখুন" : "See all"} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
    {search ? <div className="campaign-grid campaign-grid-filtered">{campaignCards}</div> : <>
      <div
        className="campaign-carousel"
        role="region"
        aria-label="Nearby group purchases"
        onMouseEnter={() => setCarouselPaused(true)}
        onMouseLeave={() => setCarouselPaused(false)}
        onFocusCapture={() => setCarouselPaused(true)}
        onBlurCapture={(event) => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
            setCarouselPaused(false);
          }
        }}
        data-active-campaign={visibleCampaigns[activeIndex]?.id}
      >
        <div className="campaign-carousel-window">
          <div
            className="campaign-carousel-track"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {campaignCards.map((card, index) => (
              <div
                className="campaign-slide"
                key={visibleCampaigns[index].id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${formatNumber(index + 1, locale)} of ${formatNumber(visibleCampaigns.length, locale)}`}
                aria-hidden={index !== activeIndex}
                inert={index !== activeIndex}
              >
                {card}
              </div>
            ))}
          </div>
        </div>
        <nav className="campaign-carousel-navigator" aria-label="Campaign slide navigation">
          <button
            className="campaign-carousel-arrow"
            type="button"
            aria-label="Previous campaign"
            onClick={() => setActiveCampaignIndex((activeIndex - 1 + visibleCampaigns.length) % visibleCampaigns.length)}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <div className="campaign-slide-indicators">
            {visibleCampaigns.map((campaign, index) => (
              <button
                className={`campaign-slide-indicator${index === activeIndex ? " active" : ""}`}
                key={campaign.id}
                type="button"
                aria-label={`Show campaign ${formatNumber(index + 1, locale)} of ${formatNumber(visibleCampaigns.length, locale)}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveCampaignIndex(index)}
              >
                {index === activeIndex && <span className="campaign-slide-progress" key={`progress-${campaign.id}-${activeIndex}`} aria-hidden="true" />}
              </button>
            ))}
          </div>
          <button
            className="campaign-carousel-arrow"
            type="button"
            aria-label="Next campaign"
            onClick={() => setActiveCampaignIndex((activeIndex + 1) % visibleCampaigns.length)}
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </nav>
      </div>
    </>}
    {search && visibleCampaigns.length === 0 && <p className="muted campaign-empty">{locale === "bn" ? "কোনো ক্যাম্পেইন পাওয়া যায়নি।" : "No matching campaigns found."}</p>}
    <Link className="card row" href="/suggest/" style={{ justifyContent: "space-between" }}><span>Suggest a product for your area</span><ArrowRight /></Link>
  </AppShell>;
}

export function CampaignsPage() {
  const locale = useDemoStore((state) => state.locale);
  const campaignQuery = useDemoStore((state) => state.campaignQuery);
  const search = campaignQuery.trim().toLocaleLowerCase();
  const visibleCampaigns = search
    ? campaigns.filter((campaign) => {
      const product = campaignProduct(campaign.productId);
      return [product.name, product.nameBn, product.pack, campaign.area]
        .some((value) => value.toLocaleLowerCase().includes(search));
    })
    : campaigns;

  return <AppShell mobile activeTab="home">
    <Link className="text-link campaign-detail-back" href="/home/">
      {locale === "bn" ? "← কাছের গ্রুপে ফিরুন" : "← Back to nearby groups"}
    </Link>
    <PageHeading
      title={locale === "bn" ? "সব ক্যাম্পেইন" : "All campaigns"}
      subtitle={locale === "bn" ? "সব এলাকার চলমান গ্রুপ কেনাকাটা দেখুন।" : "Browse all active group purchases across areas."}
    />
    <div className="row campaign-section-heading">
      <h2 style={{ fontSize: 20 }}>{locale === "bn" ? "চলমান গ্রুপ কেনাকাটা" : "Current group purchases"}</h2>
      <span className="pill">
        {formatNumber(visibleCampaigns.length, locale)} {locale === "bn" ? "টি ক্যাম্পেইন" : "campaigns"}
      </span>
    </div>
    {visibleCampaigns.length > 0
      ? <div className="campaign-grid campaign-grid-filtered">{visibleCampaigns.map((campaign) => <CampaignCard campaign={campaign} locale={locale} key={campaign.id} />)}</div>
      : <p className="muted campaign-empty">{locale === "bn" ? "কোনো ক্যাম্পেইন পাওয়া যায়নি।" : "No matching campaigns found."}</p>}
  </AppShell>;
}

export function CampaignDetailPage({ id }: { id: string }) {
  const locale = useDemoStore((state) => state.locale);
  const campaign = campaigns.find((item) => item.id === id) ?? campaigns[0];
  const product = campaignProduct(campaign.productId);
  const percent = Math.round(campaign.pledgedUnits / campaign.targetUnits * 100);
  return <AppShell mobile activeTab="home">
    <Link className="text-link campaign-detail-back" href="/home/">← Back to purchases</Link>
    <div className="campaign-detail-layout">
      <section className="card campaign-detail-product">
        <ProductIllustration product={product} />
        <p className="eyebrow">{campaign.area} · Illustrative demo data</p>
        <h1 style={{ fontSize: 24 }}>{product.name} · {product.pack}</h1>
        <div className="row" style={{ justifyContent: "space-between" }}><span className="struck">{taka(product.retailPrice, locale)} usual retail</span><span className="price">{taka(campaign.price, locale)} expected</span></div>
        <p className="saving">You save {taka(product.retailPrice - campaign.price, locale)} per unit</p>
        <div className="progress"><span style={{ width: `${percent}%` }} /></div>
        <p>{formatNumber(campaign.households, locale)} households · {campaign.pledgedUnits} of {campaign.targetUnits} {product.pack.split(" ").slice(-1)} · {percent}% · Closes {campaign.closeDate}</p>
      </section>
      <CostBreakdown className="campaign-detail-cost" quantity={2} unitPrice={campaign.price} />
      <section className="card campaign-detail-timeline">
        <h2 className="card-title">What happens next</h2>
        <ol className="campaign-detail-steps">{["Collecting pledges", "Suppliers send sealed quotes", "Best-value supplier chosen", "Payment requested after award", "Out for delivery", "Delivered to your door"].map((item, index) => <li className="campaign-detail-step" key={item}><span className="campaign-detail-step-number" aria-hidden="true">{index + 1}</span><span>{item}</span></li>)}</ol>
      </section>
    </div>
    <div className="grid grid-2 campaign-detail-actions">
      <Link href={`/campaigns/${campaign.id}/join/`} className="button">Join this purchase</Link>
      <button className="button secondary" onClick={() => navigator.clipboard?.writeText(window.location.href)}>Share with neighbors</button>
    </div>
  </AppShell>;
}

export function JoinPage({ id }: { id: string }) {
  const router = useRouter();
  const quantity = useDemoStore((state) => state.quantity);
  const setQuantity = useDemoStore((state) => state.setQuantity);
  const setPledged = useDemoStore((state) => state.setPledged);
  const campaign = campaigns.find((item) => item.id === id) ?? campaigns[0];
  const locale = useDemoStore((state) => state.locale);
  return <AppShell mobile activeTab="home">
    <Link className="text-link" href={`/campaigns/${campaign.id}/`}>← Back to campaign</Link>
    <PageHeading title="Confirm your pledge" subtitle={`${campaignProduct(campaign.productId).name} · ${campaign.area}`} />
    <div className="pledge-content-grid">
      <div className="pledge-content-column">
        <section className="card pledge-quantity-card">
          <h2 className="card-title">How many would you like?</h2>
          <div className="stepper"><button onClick={() => setQuantity(quantity - 1)} aria-label="Decrease quantity">−</button><strong style={{ fontSize: 32 }}>{formatNumber(quantity, locale)}</strong><button onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity">+</button></div>
        </section>
        <section className="card pledge-delivery-card">
          <h2 className="card-title">Delivered to your door</h2>
          <p className="pledge-address"><MapPin size={17} aria-hidden="true" /><span>{demoHousehold.address}</span></p>
          <p>Expected after award · {campaign.closeDate}</p>
          <p className="muted">{householdPrivacyNote}</p>
        </section>
      </div>
      <div className="pledge-content-column">
        <CostBreakdown className="pledge-cost-card" quantity={quantity} unitPrice={campaign.price} />
        <p className="muted pledge-cancel-note">You can change or cancel until the deadline. Payment is requested after a supplier is chosen (mock in demo).</p>
      </div>
      <button className="button full pledge-confirm-button" onClick={() => { setPledged(true); router.push("/pledge-confirmed/"); }}>Confirm pledge</button>
    </div>
  </AppShell>;
}

export function PledgeConfirmedPage() {
  const [paid, setPaid] = useState(false);
  return <AppShell mobile activeTab="orders">
    <PageHeading title="Pledge confirmed · নমুনা" />
    <section className="card" style={{ textAlign: "center" }}>
      <Check size={44} color="var(--success)" />
      <h2>You&apos;re part of the group purchase</h2>
      <p className="muted">Pledge number DEMO-031 · You can change or cancel before the campaign deadline.</p>
      <button className="button secondary" onClick={() => navigator.clipboard?.writeText("DEMO-031")}>Share this pledge</button>
    </section>
    <section className="card" style={{ marginTop: 16 }}>
      <h2 className="card-title">Optional mock payment</h2>
      <p className="muted">This is a visual demo only. No payment is processed.</p>
      <button className="button full" onClick={() => setPaid(true)}>{paid ? "Mock payment marked complete" : "Continue to mock bKash-style screen"}</button>
    </section>
    <Link className="button full" style={{ marginTop: 14 }} href="/orders/">View orders</Link>
  </AppShell>;
}

export function OrdersPage() {
  const delivered = useDemoStore((state) => state.delivered);
  const locale = useDemoStore((state) => state.locale);
  const product = campaignProduct("oil");
  return <AppShell mobile activeTab="orders">
    <PageHeading title="Your orders" />
    <Link className="card order-summary-card" href={`/orders/${demoOrder.id}/`} style={{ display: "block", marginBottom: 16 }}>
      <div className="row" style={{ justifyContent: "space-between" }}><span className="pill">{delivered ? "Delivered" : "Out for delivery"}</span><span className="eyebrow">Order {demoOrder.id} (demo)</span></div>
      <h2 className="card-title" style={{ marginTop: 14 }}>{product.name} × {demoOrder.quantity}</h2>
      <p className="muted">{delivered ? "Delivered to your door" : demoOrder.arrival} · {taka(1660, locale)}</p>
      <span className="text-link">View order →</span>
      <small className="demo-note order-demo-note">Demo data · prices are illustrative.</small>
    </Link>
  </AppShell>;
}

export function OrderDetailPage() {
  const delivered = useDemoStore((state) => state.delivered);
  const setDelivered = useDemoStore((state) => state.setDelivered);
  const [showReport, setShowReport] = useState(false);
  const [photo, setPhoto] = useState("");
  const locale = useDemoStore((state) => state.locale);
  const product = campaignProduct("oil");
  return <AppShell mobile activeTab="orders">
    <Link className="text-link" href="/orders/">← Back to orders</Link>
    <PageHeading title={delivered ? "Delivered" : "Out for delivery"} subtitle={`${demoOrder.arrival} · demo`} />
    <section className="card order-detail-card">
      <h2 className="card-title">{product.name} × {demoOrder.quantity}</h2>
      <p className="muted order-detail-meta">Order {demoOrder.id} (demo) · Total {taka(1660, locale)}</p>
      {!delivered ? <>
        <p className="eyebrow order-code-instructions">Tell this code to the delivery person only when you have checked your items at the door.</p>
        <div className="code-boxes order-code-boxes" aria-label="Delivery code 4729">{demoOrder.deliveryCode.split("").map((digit, index) => <span className="code-box" key={index}>{digit}</span>)}</div>
        <div className="card advisory order-rider-card">
          <div className="row order-rider-info"><Truck aria-hidden="true" /><div><strong>{demoOrder.rider}</strong><p>Verified rider · 4.8 (demo)</p></div></div>
          <a className="button small secondary order-rider-call" href="tel:01XXX-XXXXXX">Call (demo)</a>
        </div>
      </> : <p className="pill">Handover confirmed at your door</p>}
      <button className="button secondary full order-report-button" onClick={() => setShowReport(true)}>Report a problem (add photo)</button>
    </section>
    <section className="card" style={{ marginTop: 16 }}>
      <h2 className="card-title">Order timeline</h2>
      <div className="timeline">{orderTimeline.map((item, index) => <div className="timeline-item" key={item} style={{ opacity: delivered || index < 5 ? 1 : .55 }}>{item}{index === 2 ? " · mock" : ""}</div>)}</div>
      <button className="button small secondary" style={{ marginTop: 18 }} onClick={() => setDelivered(!delivered)}>{delivered ? "Reset to out for delivery" : "Mark delivered (demo)"}</button>
      <p className="muted">If no one is home: up to 3 attempts, SMS notice and rescheduling. Shulobh bears the attempt cost.</p>
    </section>
    {showReport && <div className="dialog-backdrop" role="presentation"><section className="dialog card" role="dialog" aria-modal="true" aria-labelledby="problem-title">
      <div className="row" style={{ justifyContent: "space-between" }}><h2 id="problem-title">Report a problem</h2><button className="icon-button" onClick={() => setShowReport(false)} aria-label="Close report dialog">×</button></div>
      <label className="field"><span>What happened?</span><select className="select"><option>Wrong item</option><option>Damaged item</option><option>Short item</option></select></label>
      <label className="field"><span>Photo (preview only; not uploaded)</span><input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) setPhoto(URL.createObjectURL(file)); }} /></label>
      {photo && <Image src={photo} alt="Local preview of selected report photo" width={240} height={180} unoptimized style={{ width: "auto", height: "auto", maxHeight: 180, borderRadius: 12 }} />}
      <button className="button full" onClick={() => setShowReport(false)}>Save demo report</button>
    </section></div>}
  </AppShell>;
}

export function SavingsPage() {
  const locale = useDemoStore((state) => state.locale);
  const delivered = useDemoStore((state) => state.delivered);
  const data = savingsByMonth;
  return <AppShell mobile activeTab="savings">
    <PageHeading title="Your savings" />
    <div className="grid grid-2 savings-dashboard">
      <section className="card">
        <div className="row savings-summary-meta"><p className="savings-context">Saved after delivery share and fees</p><span className="demo-badge">Demo data</span></div>
        <p className="stats-value">{taka(demoHousehold.savedLifetime, locale)}</p>
        {delivered && <p className="pill">Delivered order included · net savings {taka(90, locale)}</p>}
        <svg viewBox="0 0 360 160" role="img" aria-label="Monthly savings bar chart" style={{ width: "100%", height: 150 }}>
          {data.map((item, index) => {
            const height = item.saved / 160;
            return <g key={item.month}><rect x={32 + index * 82} y={128 - height} width="42" height={height} rx="8" fill={index === 3 ? "#134e4a" : "#94ada4"} /><text x={53 + index * 82} y="150" textAnchor="middle" fill="currentColor" fontSize="12">{item.month}</text></g>;
          })}
        </svg>
      </section>
      <section className="card savings-order-card">
        <h2 className="card-title">By order</h2>
        <div className="cost-line"><span>Retail reference · 2 bottles</span><span className="struck">{taka(1800, locale)}</span></div>
        <div className="cost-line"><span>Delivery share</span><span>−{taka(40, locale)}</span></div>
        <div className="cost-line"><span>Platform fee</span><span>−{taka(10, locale)}</span></div>
        <div className="cost-line cost-total"><strong>Net saved</strong><strong>{taka(90, locale)}</strong></div>
      </section>
      <p className="savings-demo-note">{retailReference}</p>
    </div>
  </AppShell>;
}

export function ProfilePage() {
  const locale = useDemoStore((state) => state.locale);
  const setLocale = useDemoStore((state) => state.setLocale);
  const theme = useDemoStore((state) => state.theme);
  const setTheme = useDemoStore((state) => state.setTheme);
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const [confirmDelete, setConfirmDelete] = useState(false);
  return <AppShell mobile activeTab="profile">
    <PageHeading title="Your profile" />
    <div className="grid grid-2 profile-card-grid">
      <section className="card"><div className="row"><div className="avatar">{getAvatarInitial(demoHousehold.name)}</div><div><h2 className="card-title" style={{ margin: 0 }}>{demoHousehold.name}</h2><p className="muted" style={{ margin: 0 }}>{demoHousehold.area} · Household of {demoHousehold.householdSize}</p></div></div><button className="button secondary small" style={{ marginTop: 16 }}>Edit name and household size</button></section>
      <section className="card profile-savings-card">
        <p className="eyebrow">Saved since joining · {demoHousehold.completedOrders} orders (demo)</p>
        <p className="stats-value">{taka(demoHousehold.savedLifetime, locale)}</p>
        <div className="profile-savings-details">
          <div className="profile-savings-metric"><span className="muted">This month</span><strong>{taka(demoHousehold.savedThisMonth, locale)}</strong></div>
          <div className="profile-savings-metric"><span className="muted">Average per order</span><strong>{taka(Math.round(demoHousehold.savedLifetime / demoHousehold.completedOrders), locale)}</strong></div>
        </div>
      </section>
      <section className="card profile-address-card">
        <h2 className="card-title">Delivery address</h2>
        <p className="profile-address-value">{demoHousehold.address}</p>
        <p className="muted profile-address-note">{householdPrivacyNote}</p>
        <button className="button secondary small">Change address</button>
      </section>
      <section className="card"><h2 className="card-title">Language</h2><div className="row"><button className={`button small ${locale === "bn" ? "" : "secondary"}`} onClick={() => setLocale("bn")}>বাংলা</button><button className={`button small ${locale === "en" ? "" : "secondary"}`} onClick={() => setLocale("en")}>English</button></div><h2 className="card-title" style={{ marginTop: 20 }}>Theme</h2><div className="row">{(["light", "dark"] as const).map((item) => <button key={item} className={`button small ${theme === item ? "" : "secondary"}`} onClick={() => setTheme(item)}>{item === "light" ? "Light" : "Dark"}</button>)}</div></section>
      <section className="card"><h2 className="card-title">Notifications</h2><label className="row"><input type="checkbox" defaultChecked /> SMS</label><label className="row"><input type="checkbox" defaultChecked /> In-app</label><p className="muted">Payment and delivery messages are always sent, so you never miss a delivery code.</p></section>
      <section className="card profile-data-card">
        <h2 className="card-title">Your data</h2>
        <div className="profile-data-copy">
          <p className="profile-data-policy">We use your contact, address, and order details to manage purchases and deliveries. Your data stays within Shulobh; your full address is visible only to your assigned delivery person until delivery.</p>
          <Link className="text-link" href="/terms-privacy/">Read Terms &amp; Privacy →</Link>
        </div>
        <div className="profile-data-actions">
          <button className="button secondary small">Download my data</button>
          <button className="button small danger-button" onClick={() => setConfirmDelete(true)}>Delete my account</button>
        </div>
      </section>
    </div>
    {confirmDelete && <div className="dialog-backdrop"><section className="dialog card" role="dialog" aria-modal="true"><h2>Delete demo data?</h2><p>This prototype does not keep an account or personal data.</p><div className="row"><button className="button secondary" onClick={() => setConfirmDelete(false)}>Cancel</button><button className="button" onClick={() => setConfirmDelete(false)}>Confirm demo</button></div></section></div>}
    <Link href="/" className="button secondary full" style={{ margin: "14px 0" }} onClick={() => setSignedIn(false)}>Sign out</Link>
  </AppShell>;
}

export function TermsPrivacyPage() {
  return <AppShell mobile>
    <PageHeading title="Terms & Privacy" subtitle="How Shulobh works with your orders and personal information." />
    <div className="grid grid-2 terms-privacy-content">
      <section className="card">
        <h2 className="card-title">Terms of use</h2>
        <p>Shulobh helps households place group orders for everyday goods. Review the items, quantity, price, delivery share, and platform fee before confirming an order.</p>
        <p>Delivery windows are estimates. The confirmed order details are used to coordinate your purchase and delivery.</p>
      </section>
      <section className="card">
        <h2 className="card-title">Privacy and data</h2>
        <p>We use account and contact details, delivery addresses, and order information to manage purchases and deliveries.</p>
        <p>Your full address is visible only to your assigned delivery person while completing your delivery.</p>
        <p>We do not share your personal data outside the Shulobh app.</p>
      </section>
    </div>
  </AppShell>;
}

export function SuggestPage() {
  const [sent, setSent] = useState(false);
  return <AppShell mobile activeTab="home"><PageHeading title="Suggest a product" /><section className="card">
    {sent ? <p role="status">Thanks. Your demo suggestion has been noted on this screen.</p> : <>
      <label className="field"><span>Product name</span><input className="input" placeholder="Packaged grocery item" /></label>
      <label className="field"><span>Pack size</span><input className="input" placeholder="Example: 1 kg" /></label>
      <label className="field"><span>Area</span><select className="select"><option>Mirpur 10 (demo)</option><option>Mohammadpur (demo)</option></select></label>
      <button className="button full" onClick={() => setSent(true)}>Send suggestion</button>
    </>}
  </section></AppShell>;
}

export function NotificationsPage() {
  const items = ["Campaign filled · Soybean oil", "Price confirmed · ৳805 per bottle", "Payment due · Mock payment only", "Out for delivery · today, 2 pm–5 pm", "Deadline reminder · Chili powder"];
  return <AppShell mobile><PageHeading title="Notifications" /><div className="grid">{items.map((item, index) => <article className="card row" key={item}><Bell color="var(--brand)" /><div><strong>{item}</strong><p className="eyebrow" style={{ margin: 0 }}>Illustrative demo · {index + 1} days ago</p></div></article>)}</div></AppShell>;
}

