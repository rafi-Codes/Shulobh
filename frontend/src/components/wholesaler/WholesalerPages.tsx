"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { campaigns, campaignProduct } from "@/mock/campaigns";
import { formatNumber, taka } from "@/lib/formatters";
import { useDemoStore } from "@/store/demo-store";

export function WholesalerPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const setQuoteSubmitted = useDemoStore((state) => state.setQuoteSubmitted);
  function submitQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const price = Number(formData.get("price"));
    const min = Number(formData.get("min"));
    const max = Number(formData.get("max"));
    if (!price || !min || !max || min > max || !formData.get("delivery")) {
      setError("Enter a unit price, valid quantity range, and delivery date.");
      return;
    }
    setError("");
    setSubmitted(true);
    setQuoteSubmitted(true);
  }
  return <AppShell>
    <PageHeading title="Wholesaler portal · Demo data" subtitle="Submit a sealed quotation for pooled demand" />
    <div className="grid grid-2">
      <section className="card">
        <h2 className="card-title">Open demand</h2>
        <div className="table-wrap"><table><thead><tr><th>Product / area</th><th>Pooled</th><th>Deadline</th></tr></thead><tbody>
          {campaigns.slice(0, 3).map((campaign) => <tr key={campaign.id}><td>{campaignProduct(campaign.productId).name}<br /><span className="muted">{campaign.area}</span></td><td>{formatNumber(campaign.targetUnits, "en")} units</td><td>{campaign.closeDate}</td></tr>)}
        </tbody></table></div>
        <p className="eyebrow">Demand is illustrative. Exact competing quotes are sealed.</p>
        <Link className="text-link" href="/wholesaler/orders/">See awarded orders →</Link>
      </section>
      <section className="card">
        <h2 className="card-title">Send a sealed quotation</h2>
        {submitted ? <div role="status" className="card advisory"><strong>Quotation received (demo)</strong><p>Your exact price is hidden from other wholesalers. You can revise it until the validity date.</p><button className="button secondary small" onClick={() => setSubmitted(false)}>Edit demo quote</button></div> : <form onSubmit={submitQuote}>
          <label className="field"><span>Unit price (৳)</span><input className="input" name="price" type="number" min="1" required placeholder="Example: 800" /></label>
          <div className="grid grid-2">
            <label className="field"><span>Minimum qty</span><input className="input" name="min" type="number" min="1" required /></label>
            <label className="field"><span>Maximum qty</span><input className="input" name="max" type="number" min="1" required /></label>
          </div>
          <label className="field"><span>Delivery date</span><input className="input" name="delivery" type="date" required /></label>
          <label className="field"><span>Quote valid until</span><input className="input" name="validity" type="date" required /></label>
          <label className="field"><span>Brand and quality notes</span><textarea className="input" name="notes" rows={3} placeholder="Packaged and sealed standard units" /></label>
          <div className="card advisory"><strong>Broad comparison hint</strong><p>Your price is among the middle quotes. Other prices and exact quote counts stay hidden.</p></div>
          {error && <p role="alert" style={{ color: "var(--danger)" }}>{error}</p>}
          <button className="button full" type="submit">Seal and submit quotation</button>
        </form>}
      </section>
    </div>
    <section className="card" style={{ marginTop: 16 }}><h2 className="card-title">How award decisions work</h2><p>Best value considers total household cost, delivery time, and past performance—not price alone. Every quote stays sealed until the campaign closes.</p></section>
  </AppShell>;
}

export function VerificationPage() {
  const [status, setStatus] = useState<"In review" | "Approved" | "Needs changes">("In review");
  return <AppShell>
    <PageHeading title="Wholesaler verification" subtitle="Review progress · Illustrative demo" />
    <section className="card">
      <p className="pill">{status}</p>
      <h2 className="card-title">Business documents</h2>
      {["Trade licence (demo placeholder)", "Tax identification (demo placeholder)", "Quality and packaging declaration"].map((item) => <label className="row" style={{ margin: "12px 0" }} key={item}><input type="checkbox" /> {item}</label>)}
      <p className="muted">Document contents are not collected or uploaded in this prototype.</p>
      <div className="row" style={{ flexWrap: "wrap" }}>
        <button className="button" onClick={() => setStatus("Approved")}>Mark demo approved</button>
        <button className="button secondary" onClick={() => setStatus("Needs changes")}>Request changes</button>
      </div>
      {status === "Needs changes" && <p role="status">Reason: one required demo document is still unchecked.</p>}
    </section>
  </AppShell>;
}

export function WholesalerOrdersPage() {
  return <AppShell>
    <PageHeading title="Awarded orders" subtitle="Dispatch notes are split by household" />
    <section className="card">
      <div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">Soybean oil · Mirpur 10 (demo)</h2><span className="pill">Awarded · sample</span></div>
      <p>Pickup schedule: 8 Dec, 9 am–11 am · Independent delivery staff collect from wholesaler.</p>
      <div className="table-wrap"><table><thead><tr><th>Household</th><th>Units</th><th>Handover proof</th></tr></thead><tbody>
        <tr><td>House 12, Road 3 (demo address)</td><td>2 bottles</td><td>Code accepted by household</td></tr>
        <tr><td>House 18, Road 4 (demo address)</td><td>1 bottle</td><td>Awaiting delivery (demo)</td></tr>
        <tr><td>House 21, Road 7 (demo address)</td><td>3 bottles</td><td>Awaiting delivery (demo)</td></tr>
      </tbody></table></div>
      <p className="eyebrow">Illustrative demo data · household contact details are not shown here.</p>
    </section>
  </AppShell>;
}

export function StatementsPage() {
  const locale = useDemoStore((state) => state.locale);
  return <AppShell>
    <PageHeading title="Statements and payouts" subtitle="Completed sales · demo figures" />
    <div className="grid grid-3">
      <section className="card"><span className="eyebrow">Completed sales</span><p className="stats-value">{taka(72000, locale)}</p></section>
      <section className="card"><span className="eyebrow">Wholesaler commission</span><p className="stats-value">{taka(1800, locale)}</p></section>
      <section className="card"><span className="eyebrow">Payout status</span><p className="stats-value">Scheduled</p></section>
    </div>
    <p className="eyebrow">Illustrative demo data. No funds are transferred.</p>
  </AppShell>;
}

export function WholesalerInsightsPage() {
  return <AppShell>
    <PageHeading title="Supplier insights" subtitle="Optional subscription · Later" />
    <section className="card" style={{ maxWidth: 720, margin: "auto" }}>
      <p className="pill">Locked preview · Suggestions only</p>
      <h2>Understand demand before you quote</h2>
      <p className="muted">A future optional insight service could show aggregated demand. This demo preview is locked and contains no live forecasting.</p>
      <div className="chart-bars" aria-hidden="true">{[44, 58, 64, 72].map((width, index) => <div key={index} className="chart-track"><div className="chart-bar" style={{ width: `${width}%` }} /></div>)}</div>
      <p className="eyebrow">No personal addresses or buyer-level data are used.</p>
    </section>
  </AppShell>;
}
