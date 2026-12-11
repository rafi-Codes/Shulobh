"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  BadgeCheck,
  ChartNoAxesCombined,
  CircleAlert,
  Inbox,
  MapPinned,
  Megaphone,
  PackageSearch,
  Scale,
  Tags,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { adminDecisions, adminSummary, autoLog, automationRules } from "@/mock/admin";
import { forecastHistory, forecastNotes, suggestedZones } from "@/mock/ai";
import { campaigns, campaignProduct } from "@/mock/campaigns";
import { quotations, householdTotal } from "@/mock/quotations";
import { demoDeliveryStaff, demoWholesalers } from "@/mock/demo-scenario";
import { products, type Product } from "@/mock/products";
import { formatNumber, taka } from "@/lib/formatters";
import { useDemoStore } from "@/store/demo-store";
import { SaveToggle } from "@/components/shared/SaveToggle";
import { evaluateMerge } from "@/lib/domain/merge";

type AdminPageKey =
  | "inbox" | "verifications" | "campaigns" | "reference-prices" | "disputes"
  | "catalog" | "impact" | "forecast" | "zones" | "award";

const adminNavigation: readonly {
  key: AdminPageKey;
  href: string;
  labelKey: string;
  Icon: LucideIcon;
}[] = [
  { key: "inbox", href: "/admin/", labelKey: "navInbox", Icon: Inbox },
  { key: "verifications", href: "/admin/verifications/", labelKey: "navVerifications", Icon: BadgeCheck },
  { key: "campaigns", href: "/admin/campaigns/", labelKey: "navCampaigns", Icon: Megaphone },
  { key: "reference-prices", href: "/admin/reference-prices/", labelKey: "navReferencePrices", Icon: Tags },
  { key: "disputes", href: "/admin/disputes/", labelKey: "navDisputes", Icon: CircleAlert },
  { key: "catalog", href: "/admin/catalog/", labelKey: "navCatalog", Icon: PackageSearch },
  { key: "impact", href: "/admin/impact/", labelKey: "navImpact", Icon: Scale },
  { key: "forecast", href: "/admin/ai/forecast/", labelKey: "navForecast", Icon: ChartNoAxesCombined },
  { key: "zones", href: "/admin/ai/zones/", labelKey: "navZones", Icon: MapPinned },
  { key: "award", href: "/admin/ai/award/", labelKey: "navAward", Icon: Truck },
];

function AdminPortalFrame({ active, children }: { active: AdminPageKey; children: React.ReactNode }) {
  const t = useTranslations("adminPortal");
  return (
    <AppShell showBackButton={false}>
      <div className="admin-portal-layout">
        <nav className="admin-portal-nav" aria-label={t("navLabel")}>
          {adminNavigation.map(({ key, href, labelKey, Icon }) => (
            <Link
              key={key}
              href={href}
              className={`admin-portal-nav-link${active === key ? " is-active" : ""}`}
              aria-current={active === key ? "page" : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{t(labelKey)}</span>
            </Link>
          ))}
        </nav>
        <div className="admin-portal-content">{children}</div>
      </div>
    </AppShell>
  );
}

export function AdminInboxPage() {
  const [pending, setPending] = useState(adminDecisions);
  const [log, setLog] = useState(autoLog);
  const [autoMode, setAutoMode] = useState(adminSummary.autoMode);
  function decide(id: string, action: string) {
    const item = pending.find((decision) => decision.id === id);
    if (!item) return;
    setPending((items) => items.filter((decision) => decision.id !== id));
    setLog((items) => [{ title: `${action}: ${item.title}`, detail: "Human review completed · demo", why: item.detail }, ...items]);
  }
  return <AdminPortalFrame active="inbox">
    <PageHeading title="Automation inbox" subtitle="Admin · Demo data" />
    <div className="admin-auto-mode-controls">
      <span className="pill">Auto mode: {autoMode ? "ON" : "OFF"}</span>
      <button className="button secondary small" onClick={() => setAutoMode(!autoMode)}>Turn auto mode {autoMode ? "off" : "on"}</button>
    </div>
    <div className="grid grid-4">
      {[
        ["Waiting for decision", String(pending.length)],
        ["Handled this week", String(adminSummary.handledThisWeek)],
        ["Auto-refunded within limit", taka(adminSummary.autoRefunded)],
        ["Auto mode", autoMode ? "On" : "Off"],
      ].map(([label, value]) => <section className="card" key={label}><p className="eyebrow">{label} (demo)</p><p className="stats-value">{value}</p></section>)}
    </div>
    <div className="grid grid-2" style={{ marginTop: 18 }}>
      <section>
        <h2>Needs your decision</h2>
        {pending.length === 0 && <div className="card">All decision items are handled in this demo.</div>}
        {pending.map((item) => <article className="card advisory" style={{ marginBottom: 14 }} key={item.id}>
          <p className="pill">Human decision needed</p><h3 className="card-title">{item.title}</h3><p>{item.detail}</p>
          <div className="row" style={{ flexWrap: "wrap" }}>
            <button className="button small" onClick={() => decide(item.id, "Approved")}>Approve</button>
            <button className="button secondary small" onClick={() => decide(item.id, "Rejected")}>Reject</button>
          </div>
        </article>)}
      </section>
      <div className="grid">
        <section className="card"><h2 className="card-title">Automation rules</h2><ul>{automationRules.map((rule) => <li key={rule}>{rule}</li>)}</ul><p className="eyebrow">Every action is saved in the audit log.</p></section>
        <section className="card"><h2 className="card-title">Done automatically · demo</h2>{log.map((item, index) => <div key={`${item.title}-${index}`} style={{ padding: "12px 0", borderBottom: "1px solid var(--divider)" }}><strong>{item.title}</strong><p className="muted" style={{ margin: "4px 0" }}>{item.detail}</p><small><b>Why:</b> {item.why}</small></div>)}</section>
      </div>
    </div>
  </AdminPortalFrame>;
}

export function ForecastPage() {
  return <AdminPortalFrame active="forecast">
    <PageHeading title="Admin · AI insights" subtitle="Suggestions only · Static illustrative data" />
    <div className="grid grid-2">
      <section className="card">
        <div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">Demand forecast</h2><span className="pill">Medium confidence</span></div>
        <svg viewBox="0 0 760 320" role="img" aria-label="Static demo chart showing actual demand and suggested forecast" style={{ width: "100%", height: 300 }}>
          <path d="M75 240 L135 214 L195 230 L255 184 L315 166 L375 150 L435 128 L495 108 L555 92 L615 76 L685 57 L685 172 L615 160 L555 146 L495 134 L435 124 L375 115 L315 108 L255 115 L195 140 L135 154 L75 185 Z" fill="#a1f4c1" opacity=".22" />
          <polyline points="75,220 135,196 195,217 255,173 315,159 375,140 435,125 495,108 555,92" fill="none" stroke="#134e4a" strokeWidth="5" />
          <polyline points="555,92 615,82 685,66" fill="none" stroke="#b45309" strokeWidth="5" strokeDasharray="9 8" />
          <line x1="555" y1="30" x2="555" y2="270" stroke="#94a3b8" strokeDasharray="6 6" />
          <text x="560" y="46" fill="currentColor" fontSize="13">Today · 5 Dec 2026</text>
          {forecastHistory.filter((item) => item.actual !== null).map((item, index) => <circle key={item.week} cx={75 + index * 60} cy={220 - (item.actual ?? 0) * 1.55} r="5" fill="#134e4a" />)}
          <text x="75" y="296" fill="currentColor" fontSize="13">Oct 19</text><text x="670" y="296" fill="currentColor" fontSize="13">Dec 28</text>
        </svg>
        <p className="eyebrow">Actual demand · Suggested range · Static demo values</p>
      </section>
      <div className="grid">
        <section className="card"><h2 className="card-title">How sure is it?</h2><p>{forecastNotes.accuracy}</p><p>{forecastNotes.history} · {forecastNotes.ramadan}</p><p className="muted">Suggestion only. No forecast model is running in this prototype.</p></section>
        <section className="card advisory"><h2 className="card-title">Suggestion for you</h2><p>{forecastNotes.suggestion}</p><p className="eyebrow">Nothing changes without your approval.</p></section>
      </div>
    </div>
    <p className="footer">Forecasts only guide you. They never block or change a campaign.</p>
  </AdminPortalFrame>;
}

const hexCells = [
  [42, 48, .2], [91, 48, .4], [140, 48, .65], [189, 48, .4], [238, 48, .25],
  [66, 90, .35], [115, 90, .75], [164, 90, .9], [213, 90, .55], [262, 90, .3],
  [42, 132, .2], [91, 132, .55], [140, 132, .85], [189, 132, .65], [238, 132, .4],
  [66, 174, .15], [115, 174, .35], [164, 174, .6], [213, 174, .3], [262, 174, .18],
];

export function ZonesPage() {
  const [draft, setDraft] = useState("");
  const [distanceKm, setDistanceKm] = useState("2");
  const [addedDelivery, setAddedDelivery] = useState("2500");
  const [buyerSavings, setBuyerSavings] = useState("10000");
  const merge = evaluateMerge({
    distanceKm: Number(distanceKm),
    addedDelivery: Number(addedDelivery),
    buyerSavings: Number(buyerSavings),
  });
  return <AdminPortalFrame active="zones">
    <PageHeading title="Admin · AI insights" subtitle="Suggestions only · Static illustrative grid" />
    <div className="grid grid-2 admin-zones-layout">
      <section className="card admin-zones-map-card">
        <h2 className="card-title">Suggested zones · 500 m cells</h2>
        <figure className="admin-zone-map-figure">
          <svg viewBox="0 0 320 230" role="img" aria-label="Hex grid showing suggested areas without any household addresses" className="hex-map">
            {hexCells.map(([x, y, opacity], index) => <polygon key={index} points={`${x},${y - 24} ${x + 21},${y - 12} ${x + 21},${y + 12} ${x},${y + 24} ${x - 21},${y + 12} ${x - 21},${y - 12}`} fill={`rgba(20,78,74,${opacity})`} className="hex-cell" />)}
            <polygon points="164,66 185,78 185,102 164,114 143,102 143,78" className="hex-cell-suggested" />
          </svg>
          <figcaption className="admin-zone-map-key">
            <span className="admin-zone-map-key-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32"><polygon points="16,2 28,9 28,23 16,30 4,23 4,9" /></svg>
            </span>
            <span>Zone A suggestion</span>
          </figcaption>
        </figure>
        <div className="admin-zone-density">
          <div className="row"><span>Less density</span><div className="progress" aria-hidden="true"><span style={{ width: "75%" }} /></div><span>More density</span></div>
        </div>
        <p className="eyebrow">No addresses are used. Map is a static illustration.</p>
      </section>
      <div className="grid admin-zones-list">
        <section className="card advisory">
          <p className="pill">Below-target merge simulator · demo</p>
          <h2 className="card-title">3 km / 30% rule</h2>
          <div className="row" style={{ flexWrap: "wrap" }}>
            <label>Distance km
              <input className="input" type="number" min="0" step="0.1" value={distanceKm} onChange={(event) => setDistanceKm(event.target.value)} />
            </label>
            <label>Added delivery (paisa)
              <input className="input" type="number" min="0" step="1" value={addedDelivery} onChange={(event) => setAddedDelivery(event.target.value)} />
            </label>
            <label>Buyer savings (paisa)
              <input className="input" type="number" min="1" step="1" value={buyerSavings} onChange={(event) => setBuyerSavings(event.target.value)} />
            </label>
          </div>
          <p role="status" className="saving">
            {merge.decision === "merge"
              ? "Merge allowed"
              : merge.decision === "extend_once"
                ? "Extend once by 24 hours"
                : "Cancel with zero charge"}
          </p>
          <p className="demo-note">Illustrative only. No campaign state is changed.</p>
        </section>
        {suggestedZones.map((zone) => <section className={`card admin-zone-card ${zone.id === "A" ? "advisory" : ""}`} key={zone.id}>
          <p className="pill">Suggested zone {zone.id}</p><h2 className="card-title">{zone.name}</h2><p>{zone.households} households · {zone.distanceKm} km from Mirpur 10 (demo)</p><p>{zone.suggestion}</p>
          {zone.id === "A" && <div className="row"><button className="button small" onClick={() => setDraft("Draft created for zone A (demo).")}>Create draft</button><button className="button secondary small" onClick={() => setDraft("Zone A suggestion ignored (demo).")}>Ignore</button></div>}
        </section>)}
        {draft && <p role="status" className="pill admin-zone-notice">{draft}</p>}
      </div>
    </div>
    <p className="footer admin-screen-note">Nothing is created without your approval. Only the area or a grid cell is used, never an exact address.</p>
  </AdminPortalFrame>;
}

export function AwardPage() {
  const accepted = useDemoStore((state) => state.awardAccepted);
  const setAccepted = useDemoStore((state) => state.setAwardAccepted);
  const quoteSubmitted = useDemoStore((state) => state.quoteSubmitted);
  const [picked, setPicked] = useState<string | null>(null);
  return <AdminPortalFrame active="award">
    <PageHeading title="Admin · AI insights" subtitle="Suggestions only · Static illustrative scores" />
    <div className="grid grid-2 admin-award-layout">
      <section className="card admin-award-quote-card">
        <div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">Sealed quote comparison · 90 bottles</h2>{quoteSubmitted && <span className="pill">New demo quote received</span>}</div>
        {quoteSubmitted && <p className="muted">The submitted quote remains sealed in the wholesaler portal; scores below are static presentation examples.</p>}
        <div className="table-wrap"><table><thead><tr><th>Wholesaler</th><th>Unit price</th><th>Delivery</th><th>On time</th><th>Quality</th><th>Score</th></tr></thead><tbody>
          {quotations.map((quote) => <tr key={quote.id}><td>{quote.supplier}</td><td>{taka(quote.unitPrice)}</td><td>{quote.deliveryDays} days</td><td>{quote.onTime}%</td><td>{quote.quantityOk}%</td><td><strong>{quote.score.toFixed(1)}</strong><div className="progress"><span style={{ width: `${quote.score}%` }} /></div></td></tr>)}
        </tbody></table></div>
        <p className="eyebrow">Static score examples for presentation only. No scoring algorithm runs.</p>
      </section>
      <div className="grid admin-award-side">
        <section className="card advisory admin-award-decision"><h2 className="card-title">Close call: top two within 1%</h2><p>System suggests Karim Traders: stronger overall value with a reasonable delivery time.</p><div className="row admin-award-actions"><button className="button small" onClick={() => { setAccepted(true); setPicked("Karim Traders"); }}>Accept suggestion</button><button className="button secondary small" onClick={() => setPicked("Fresh Mart")}>Pick other · Fresh Mart</button></div>{(accepted || picked) && <p role="status" className="saving">{`Award selected: ${picked ?? "Karim Traders"} · saved to demo audit log`}</p>}</section>
        <section className="card admin-award-cost"><h2 className="card-title">What households would pay</h2><div className="cost-line"><span>Karim · 2 × ৳800 + ৳40 + ৳10</span><strong>{taka(householdTotal(800))}</strong></div><div className="cost-line"><span>Fresh Mart · 2 × ৳805 + ৳40 + ৳10</span><strong>{taka(householdTotal(805))}</strong></div><p className="eyebrow">Product cost + delivery share + platform fee · demo</p></section>
      </div>
    </div>
    <p className="footer admin-screen-note">Awards are selected automatically by the 70% price, 20% reliability, 10% distance score. Manual intervention is an exception and is saved in the demo audit log.</p>
  </AdminPortalFrame>;
}

export function AdminVerificationsPage() {
  const t = useTranslations("adminPortal");
  const [wholesalerStatus, setWholesalerStatus] = useState<Record<string, "review" | "verified">>({});
  const [riderStatus, setRiderStatus] = useState<Record<string, "review" | "verified">>({});
  const [notice, setNotice] = useState("");
  return <AdminPortalFrame active="verifications">
    <PageHeading title="Verification queues" subtitle={t("verificationSubtitle")} />
    <div className="grid grid-2 admin-verification-queues">
      <section className="card">
        <h2 className="card-title">{t("wholesalerQueueTitle")}</h2>
        <div className="admin-verification-list">
          {demoWholesalers.map((wholesaler) => {
            const verified = wholesalerStatus[wholesaler.id] === "verified" || (wholesaler.verified && wholesalerStatus[wholesaler.id] !== "review");
            return (
              <article className="admin-verification-item" key={wholesaler.id}>
                <div>
                  <h3>{wholesaler.name}</h3>
                  <p className="muted">{t(verified ? "verifiedStatus" : "needsReviewStatus")} · {t("depositLabel")}: {taka(wholesaler.depositPaisa / 100)}</p>
                </div>
                <div className="row admin-verification-actions">
                  <button className="button small" type="button" disabled={verified} onClick={() => {
                    setWholesalerStatus((current) => ({ ...current, [wholesaler.id]: "verified" }));
                    setNotice(t("verificationSaved"));
                  }}>{t("verifyAction")}</button>
                  <button className="button small secondary" type="button" onClick={() => {
                    setWholesalerStatus((current) => ({ ...current, [wholesaler.id]: "review" }));
                    setNotice(t("verificationSaved"));
                  }}>{t("requestChangesAction")}</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="card">
        <h2 className="card-title">{t("riderQueueTitle")}</h2>
        <div className="admin-verification-list">
          {demoDeliveryStaff.map((rider) => {
            const verified = riderStatus[rider.id] === "verified";
            return (
              <article className="admin-verification-item" key={rider.id}>
                <div>
                  <h3>{rider.displayName}</h3>
                  <p className="muted">{t(rider.areaId === "mirpur-10" ? "areaMirpur" : "areaMohammadpur")} · {t(verified ? "verifiedStatus" : "needsReviewStatus")}</p>
                </div>
                <div className="row admin-verification-actions">
                  <button className="button small" type="button" disabled={verified} onClick={() => {
                    setRiderStatus((current) => ({ ...current, [rider.id]: "verified" }));
                    setNotice(t("verificationSaved"));
                  }}>{t("verifyAction")}</button>
                  <button className="button small secondary" type="button" onClick={() => {
                    setRiderStatus((current) => ({ ...current, [rider.id]: "review" }));
                    setNotice(t("verificationSaved"));
                  }}>{t("requestChangesAction")}</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
    {notice && <p className="pill" role="status">{notice}</p>}
    <p className="demo-note">{t("verificationDemoNote")}</p>
  </AdminPortalFrame>;
}

export function AdminCampaignsPage() {
  const saveT = useTranslations("saveActions");
  const [notice, setNotice] = useState("");
  return <AdminPortalFrame active="campaigns"><PageHeading title="Campaign management" subtitle="Create, edit, extend, or cancel · demo UI" />
    <div className="grid grid-2 admin-campaigns-grid">{campaigns.map((campaign) => <section className="card admin-campaign-card" key={campaign.id}><h2 className="card-title">{campaignProduct(campaign.productId).name} · {campaign.area}</h2><p>{campaign.households} households · {campaign.pledgedUnits}/{campaign.targetUnits} units · closes {campaign.closeDate}</p><div className="row admin-campaign-actions"><button className="button small secondary" onClick={() => setNotice(`${campaign.id} extended 24 hours (demo).`)}>Extend 24 h</button><button className="button small secondary" onClick={() => setNotice(`${campaign.id} edit mode opened (demo).`)}>Edit</button><button className="button small" onClick={() => setNotice(`${campaign.id} marked for cancellation review (demo).`)}>Cancel</button></div></section>)}</div>{notice && <p role="status" className="pill admin-campaign-notice">{notice}</p>}
    <section className="card admin-campaign-create"><h2 className="card-title">Create campaign · demo shell</h2><div className="grid grid-2 admin-campaign-fields"><label className="field"><span>Product</span><select className="select">{campaigns.slice(0, 3).map((item) => <option key={item.id}>{campaignProduct(item.productId).name}</option>)}</select></label><label className="field"><span>Area</span><select className="select"><option>Mirpur 10</option><option>Mohammadpur</option></select></label></div><SaveToggle size="sm" idleText={saveT("saveCampaignDraft")} savedText={saveT("campaignDraftSaved")} onSave={() => { setNotice(saveT("campaignDraftSavedNotice")); return true; }} /></section>
  </AdminPortalFrame>;
}

export function AdminDisputesPage() {
  const [decision, setDecision] = useState("");
  return <AdminPortalFrame active="disputes"><PageHeading title="Problem reports and disputes" /><section className="card admin-dispute-card">
    <p className="pill">Open · demo report</p><h2 className="card-title">Soybean oil · damaged item (demo)</h2><p>Order SH-1042 · Household address not shown to admin here.</p><div className="card advisory admin-dispute-attachment"><strong>Photo attachment</strong><p>No uploaded image in this mock report.</p></div>
    <div className="row admin-dispute-actions"><button className="button" onClick={() => setDecision("Refund ৳240 approved within automatic limit (demo).")}>Approve ৳240 refund</button><button className="button secondary" onClick={() => setDecision("Refund request sent for human review (demo).")}>Escalate</button><button className="button secondary" onClick={() => setDecision("Report closed as resolved (demo).")}>Resolve</button></div>{decision && <p role="status" className="saving">{decision}</p>}
  </section></AdminPortalFrame>;
}

export function AdminCatalogPage() {
  const saveT = useTranslations("saveActions");
  const [saved, setSaved] = useState(false);
  return <AdminPortalFrame active="catalog"><PageHeading title="Catalog and service areas" subtitle="Packaged groceries in standard units only" />
    <div className="grid grid-2"><section className="card"><h2 className="card-title">Products</h2><div className="table-wrap"><table><thead><tr><th>Product</th><th>Pack</th><th>Retail ref (demo)</th></tr></thead><tbody>{campaigns.slice(0, 3).map((campaign) => { const product = campaignProduct(campaign.productId); return <tr key={product.id}><td>{product.name}</td><td>{product.pack}</td><td>{taka(product.retailPrice)}</td></tr>; })}</tbody></table></div></section><section className="card"><h2 className="card-title">Service areas</h2><label className="field"><span>Area name</span><input className="input" defaultValue="Mirpur 10 (demo)" /></label><label className="field"><span>Delivery radius (km)</span><input className="input" type="number" defaultValue={5} /></label><SaveToggle idleText={saveT("saveAreaSettings")} savedText={saveT("areaSettingsSaved")} onSave={() => { setSaved(true); return true; }} />{saved && <p role="status">{saveT("areaSettingsSavedNotice")}</p>}</section></div>
  </AdminPortalFrame>;
}

export function AdminReferencePricesPage() {
  const t = useTranslations("adminPortal");
  const locale = useDemoStore((state) => state.locale);
  const [priceRows, setPriceRows] = useState<Product[]>(() => products.map((product) => ({ ...product })));
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function updateProduct(productId: Product["id"], change: Partial<Product>) {
    setPriceRows((rows) => rows.map((product) => (
      product.id === productId ? { ...product, ...change } : product
    )));
    setError("");
    setNotice("");
  }

  function savePrices() {
    const invalid = priceRows.some((product) => (
      !Number.isFinite(product.retailPrice)
      || product.retailPrice <= 0
      || !/^\d{4}-\d{2}-\d{2}$/.test(product.referenceAsOf)
    ));
    if (invalid) {
      setError(t("referencePriceValidation"));
      return false;
    }
    setError("");
    setNotice(t("referencePricesSaved"));
    return true;
  }

  return (
    <AdminPortalFrame active="reference-prices">
      <PageHeading title={t("priceFeedTitle")} subtitle={t("priceFeedSubtitle")} />
      <section className="card admin-reference-prices">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("productLabel")}</th>
                <th>{t("brandLabel")}</th>
                <th>{t("packLabel")}</th>
                <th>{t("retailPriceLabel")}</th>
                <th>{t("referenceSourceLabel")}</th>
                <th>{t("referenceDateLabel")}</th>
              </tr>
            </thead>
            <tbody>
              {priceRows.map((product) => (
                <tr key={product.id}>
                  <td>{locale === "bn" ? product.nameBn : product.name}</td>
                  <td>{product.brand}</td>
                  <td>{locale === "bn" ? product.packBn : product.pack}</td>
                  <td>
                    <input
                      className="input admin-price-input"
                      type="number"
                      inputMode="decimal"
                      min="0.01"
                      step="0.01"
                      aria-label={`${t("retailPriceLabel")} · ${product.name}`}
                      value={product.retailPrice}
                      onChange={(event) => updateProduct(product.id, { retailPrice: Number(event.currentTarget.value) })}
                    />
                  </td>
                  <td>
                    <select
                      className="select admin-source-select"
                      aria-label={`${t("referenceSourceLabel")} · ${product.name}`}
                      value={product.referenceSource}
                      onChange={(event) => {
                        if (event.currentTarget.value !== "DAM" && event.currentTarget.value !== "TCB") {
                          throw new RangeError("Reference price source must be DAM or TCB.");
                        }
                        updateProduct(product.id, { referenceSource: event.currentTarget.value });
                      }}
                    >
                      <option value="DAM">{t("damSource")}</option>
                      <option value="TCB">{t("tcbSource")}</option>
                    </select>
                  </td>
                  <td>
                    <input
                      className="input admin-date-input"
                      type="date"
                      aria-label={`${t("referenceDateLabel")} · ${product.name}`}
                      value={product.referenceAsOf}
                      onChange={(event) => updateProduct(product.id, { referenceAsOf: event.currentTarget.value })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <SaveToggle
          idleText={t("saveReferencePrices")}
          savedText={t("saveReferencePrices")}
          onSave={savePrices}
        />
        {notice && <p className="pill" role="status">{notice}</p>}
        <p className="demo-note">{t("referencePriceDemoNote")}</p>
      </section>
    </AdminPortalFrame>
  );
}

export function AdminImpactPage() {
  const t = useTranslations("adminPortal");
  const locale = useDemoStore((state) => state.locale);
  const impact = useDemoStore((state) => state.impact);
  const perUnit = impact.perUnitPriceReduction.value;
  const savings = impact.householdSavings.value;
  const survey = impact.vulnerableHouseholds.value;
  const volumes = impact.essentialFoodVolume.value;
  const entrepreneurs = impact.microEntrepreneursEnabled.value;
  const metrics = [
    {
      key: "price-reduction",
      title: t("impactPriceReduction"),
      value: perUnit ? `${taka(perUnit.averagePaisa / 100, locale)} · ${formatNumber(perUnit.percent, locale)}%` : t("notAvailable"),
      formula: t("impactPriceFormula"),
      source: impact.perUnitPriceReduction.source,
      asOf: impact.perUnitPriceReduction.asOf,
    },
    {
      key: "household-savings",
      title: t("impactHouseholdSavings"),
      value: savings ? taka(savings.totalPaisa / 100, locale) : t("notAvailable"),
      detail: savings ? t("impactPerHousehold", { amount: taka(savings.perHouseholdPaisa / 100, locale) }) : undefined,
      formula: t("impactSavingsFormula"),
      source: impact.householdSavings.source,
      asOf: impact.householdSavings.asOf,
    },
    {
      key: "vulnerability",
      title: t("impactVulnerableHouseholds"),
      value: survey ? `${formatNumber(survey.count, locale)} · ${formatNumber(survey.percentOfSurveyed, locale)}%` : t("notAvailable"),
      detail: survey ? t("impactSurveyCount", { count: formatNumber(survey.surveyedCount, locale) }) : undefined,
      formula: t("impactVulnerableFormula"),
      source: impact.vulnerableHouseholds.source,
      asOf: impact.vulnerableHouseholds.asOf,
    },
    {
      key: "volume",
      title: t("impactFoodVolume"),
      value: volumes ? volumes.map(({ quantity, unit }) => `${formatNumber(quantity, locale)} ${unit}`).join(" · ") : t("notAvailable"),
      formula: t("impactVolumeFormula"),
      source: impact.essentialFoodVolume.source,
      asOf: impact.essentialFoodVolume.asOf,
    },
    {
      key: "entrepreneurs",
      title: t("impactEntrepreneurs"),
      value: entrepreneurs ? formatNumber(entrepreneurs.count, locale) : t("notAvailable"),
      detail: entrepreneurs ? t("impactAverageMargin", { amount: taka(entrepreneurs.averageMarginSavedPaisa / 100, locale) }) : undefined,
      formula: t("impactEntrepreneursFormula"),
      source: impact.microEntrepreneursEnabled.source,
      asOf: impact.microEntrepreneursEnabled.asOf,
    },
  ];

  return (
    <AdminPortalFrame active="impact">
      <PageHeading title={t("impactTitle")} subtitle={t("impactSubtitle")} />
      <div className="grid grid-2 admin-impact-grid">
        {metrics.map((metric) => (
          <article className="card admin-impact-card" key={metric.key}>
            <p className="eyebrow">{metric.title}</p>
            <p className="stats-value">{metric.value}</p>
            {metric.detail && <p className="muted">{metric.detail}</p>}
            <dl className="admin-impact-meta">
              <div><dt>{t("impactFormula")}</dt><dd>{metric.formula}</dd></div>
              <div><dt>{t("impactSource")}</dt><dd>{metric.source}</dd></div>
              {metric.asOf && <div><dt>{t("impactAsOfLabel")}</dt><dd>{t("impactAsOf", { date: metric.asOf })}</dd></div>}
            </dl>
          </article>
        ))}
      </div>
      <p className="card advisory admin-impact-privacy-note">{t("impactAggregateNote")}</p>
      <p className="demo-note">{t("impactDemoNote")}</p>
    </AdminPortalFrame>
  );
}
