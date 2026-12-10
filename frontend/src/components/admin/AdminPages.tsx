"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { adminDecisions, adminSummary, autoLog, automationRules } from "@/mock/admin";
import { forecastHistory, forecastNotes, suggestedZones } from "@/mock/ai";
import { campaigns, campaignProduct } from "@/mock/campaigns";
import { quotations, householdTotal } from "@/mock/quotations";
import { useDemoStore } from "@/store/demo-store";
import { taka } from "@/lib/formatters";
import { SaveToggle } from "@/components/shared/SaveToggle";

function AiTabs({ active }: { active: "forecast" | "zones" | "award" }) {
  return <div className="row" style={{ flexWrap: "wrap", marginBottom: 16 }}>
    {[["forecast", "Demand forecast"], ["zones", "Suggested zones"], ["award", "Award scoring"]].map(([key, label]) => <Link className={`button small ${active === key ? "" : "secondary"}`} href={`/admin/ai/${key}/`} key={key}>{label}</Link>)}
  </div>;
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
  return <AppShell>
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
  </AppShell>;
}

export function ForecastPage() {
  return <AppShell>
    <PageHeading title="Admin · AI insights" subtitle="Suggestions only · Static illustrative data" />
    <AiTabs active="forecast" />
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
  </AppShell>;
}

const hexCells = [
  [42, 48, .2], [91, 48, .4], [140, 48, .65], [189, 48, .4], [238, 48, .25],
  [66, 90, .35], [115, 90, .75], [164, 90, .9], [213, 90, .55], [262, 90, .3],
  [42, 132, .2], [91, 132, .55], [140, 132, .85], [189, 132, .65], [238, 132, .4],
  [66, 174, .15], [115, 174, .35], [164, 174, .6], [213, 174, .3], [262, 174, .18],
];

export function ZonesPage() {
  const [draft, setDraft] = useState("");
  return <AppShell>
    <PageHeading title="Admin · AI insights" subtitle="Suggestions only · Static illustrative grid" />
    <AiTabs active="zones" />
    <div className="grid grid-2">
      <section className="card">
        <h2 className="card-title">Suggested zones · 500 m cells</h2>
        <svg viewBox="0 0 320 230" role="img" aria-label="Hex grid showing suggested areas without any household addresses" className="hex-map">
          {hexCells.map(([x, y, opacity], index) => <polygon key={index} points={`${x},${y - 24} ${x + 21},${y - 12} ${x + 21},${y + 12} ${x},${y + 24} ${x - 21},${y + 12} ${x - 21},${y - 12}`} fill={`rgba(20,78,74,${opacity})`} className="hex-cell" />)}
          <polygon points="164,66 185,78 185,102 164,114 143,102 143,78" fill="none" stroke="#b45309" strokeWidth="5" />
          <text x="196" y="94" fill="currentColor" fontSize="12">Zone A suggestion</text>
        </svg>
        <div className="row"><span>Less density</span><div className="progress" style={{ flex: 1 }}><span style={{ width: "75%" }} /></div><span>More</span></div>
        <p className="eyebrow">No addresses are used. Map is a static illustration.</p>
      </section>
      <div className="grid">
        {suggestedZones.map((zone) => <section className={`card ${zone.id === "A" ? "advisory" : ""}`} key={zone.id}>
          <p className="pill">Suggested zone {zone.id}</p><h2 className="card-title">{zone.name}</h2><p>{zone.households} households · {zone.distanceKm} km from Mirpur 10 (demo)</p><p>{zone.suggestion}</p>
          {zone.id === "A" && <div className="row"><button className="button small" onClick={() => setDraft("Draft created for zone A (demo).")}>Create draft</button><button className="button secondary small" onClick={() => setDraft("Zone A suggestion ignored (demo).")}>Ignore</button></div>}
        </section>)}
        {draft && <p role="status" className="pill">{draft}</p>}
      </div>
    </div>
    <p className="footer">Nothing is created without your approval. Only the area or a grid cell is used, never an exact address.</p>
  </AppShell>;
}

export function AwardPage() {
  const accepted = useDemoStore((state) => state.awardAccepted);
  const setAccepted = useDemoStore((state) => state.setAwardAccepted);
  const quoteSubmitted = useDemoStore((state) => state.quoteSubmitted);
  const [picked, setPicked] = useState<string | null>(null);
  return <AppShell>
    <PageHeading title="Admin · AI insights" subtitle="Suggestions only · Static illustrative scores" />
    <AiTabs active="award" />
    <div className="grid grid-2">
      <section className="card">
        <div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">Sealed quote comparison · 90 bottles</h2>{quoteSubmitted && <span className="pill">New demo quote received</span>}</div>
        {quoteSubmitted && <p className="muted">The submitted quote remains sealed in the wholesaler portal; scores below are static presentation examples.</p>}
        <div className="table-wrap"><table><thead><tr><th>Wholesaler</th><th>Unit price</th><th>Delivery</th><th>On time</th><th>Quality</th><th>Score</th></tr></thead><tbody>
          {quotations.map((quote) => <tr key={quote.id}><td>{quote.supplier}</td><td>{taka(quote.unitPrice)}</td><td>{quote.deliveryDays} days</td><td>{quote.onTime}%</td><td>{quote.quantityOk}%</td><td><strong>{quote.score.toFixed(1)}</strong><div className="progress"><span style={{ width: `${quote.score}%` }} /></div></td></tr>)}
        </tbody></table></div>
        <p className="eyebrow">Static score examples for presentation only. No scoring algorithm runs.</p>
      </section>
      <div className="grid">
        <section className="card advisory"><h2 className="card-title">Close call: top two within 1%</h2><p>System suggests Karim Traders: stronger overall value with a reasonable delivery time.</p><div className="row" style={{ flexWrap: "wrap" }}><button className="button small" onClick={() => { setAccepted(true); setPicked("Karim Traders"); }}>Accept suggestion</button><button className="button secondary small" onClick={() => setPicked("Fresh Mart")}>Pick other · Fresh Mart</button></div>{(accepted || picked) && <p role="status" className="saving">Award selected: {picked ?? "Karim Traders"} · saved to demo audit log</p>}</section>
        <section className="card"><h2 className="card-title">What households would pay</h2><div className="cost-line"><span>Karim · 2 × ৳800 + ৳40 + ৳10</span><strong>{taka(householdTotal(800))}</strong></div><div className="cost-line"><span>Fresh Mart · 2 × ৳805 + ৳40 + ৳10</span><strong>{taka(householdTotal(805))}</strong></div><p className="eyebrow">Product cost + delivery share + platform fee · demo</p></section>
      </div>
    </div>
    <p className="footer">The system suggests. A person approves every award, and each choice is saved in the audit log.</p>
  </AppShell>;
}

export function AdminVerificationsPage() {
  const [status, setStatus] = useState("Needs review");
  return <AppShell><PageHeading title="Wholesaler verifications" /><section className="card">
    <div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">Karim Traders (demo)</h2><span className="pill">{status}</span></div>
    <p>Trade licence and packaged goods declaration are ready for review (demo placeholders).</p>
    <div className="row"><button className="button" onClick={() => setStatus("Verified")}>Verify wholesaler</button><button className="button secondary" onClick={() => setStatus("Needs changes · missing document")}>Request changes</button></div>
    <p className="muted">No document upload, verification service, or real identity check is used.</p>
  </section></AppShell>;
}

export function AdminCampaignsPage() {
  const saveT = useTranslations("saveActions");
  const [notice, setNotice] = useState("");
  return <AppShell><PageHeading title="Campaign management" subtitle="Create, edit, extend, or cancel · demo UI" />
    <div className="grid grid-2">{campaigns.map((campaign) => <section className="card" key={campaign.id}><h2 className="card-title">{campaignProduct(campaign.productId).name} · {campaign.area}</h2><p>{campaign.households} households · {campaign.pledgedUnits}/{campaign.targetUnits} units · closes {campaign.closeDate}</p><div className="row" style={{ flexWrap: "wrap" }}><button className="button small secondary" onClick={() => setNotice(`${campaign.id} extended 24 hours (demo).`)}>Extend 24 h</button><button className="button small secondary" onClick={() => setNotice(`${campaign.id} edit mode opened (demo).`)}>Edit</button><button className="button small" onClick={() => setNotice(`${campaign.id} marked for cancellation review (demo).`)}>Cancel</button></div></section>)}</div>{notice && <p role="status" className="pill">{notice}</p>}
    <section className="card" style={{ marginTop: 16 }}><h2 className="card-title">Create campaign · demo shell</h2><div className="grid grid-2"><label className="field"><span>Product</span><select className="select">{campaigns.slice(0, 3).map((item) => <option key={item.id}>{campaignProduct(item.productId).name}</option>)}</select></label><label className="field"><span>Area</span><select className="select"><option>Mirpur 10</option><option>Mohammadpur</option></select></label></div><SaveToggle size="sm" idleText={saveT("saveCampaignDraft")} savedText={saveT("campaignDraftSaved")} onSave={() => { setNotice(saveT("campaignDraftSavedNotice")); return true; }} /></section>
  </AppShell>;
}

export function AdminDisputesPage() {
  const [decision, setDecision] = useState("");
  return <AppShell><PageHeading title="Problem reports and disputes" /><section className="card">
    <p className="pill">Open · demo report</p><h2 className="card-title">Soybean oil · damaged item (demo)</h2><p>Order SH-1042 · Household address not shown to admin here.</p><div className="card advisory"><strong>Photo attachment</strong><p>No uploaded image in this mock report.</p></div>
    <div className="row" style={{ flexWrap: "wrap" }}><button className="button" onClick={() => setDecision("Refund ৳240 approved within automatic limit (demo).")}>Approve ৳240 refund</button><button className="button secondary" onClick={() => setDecision("Refund request sent for human review (demo).")}>Escalate</button><button className="button secondary" onClick={() => setDecision("Report closed as resolved (demo).")}>Resolve</button></div>{decision && <p role="status" className="saving">{decision}</p>}
  </section></AppShell>;
}

export function AdminCatalogPage() {
  const saveT = useTranslations("saveActions");
  const [saved, setSaved] = useState(false);
  return <AppShell><PageHeading title="Catalog and service areas" subtitle="Packaged groceries in standard units only" />
    <div className="grid grid-2"><section className="card"><h2 className="card-title">Products</h2><div className="table-wrap"><table><thead><tr><th>Product</th><th>Pack</th><th>Retail ref (demo)</th></tr></thead><tbody>{campaigns.slice(0, 3).map((campaign) => { const product = campaignProduct(campaign.productId); return <tr key={product.id}><td>{product.name}</td><td>{product.pack}</td><td>{taka(product.retailPrice)}</td></tr>; })}</tbody></table></div></section><section className="card"><h2 className="card-title">Service areas</h2><label className="field"><span>Area name</span><input className="input" defaultValue="Mirpur 10 (demo)" /></label><label className="field"><span>Delivery radius (km)</span><input className="input" type="number" defaultValue={5} /></label><SaveToggle idleText={saveT("saveAreaSettings")} savedText={saveT("areaSettingsSaved")} onSave={() => { setSaved(true); return true; }} />{saved && <p role="status">{saveT("areaSettingsSavedNotice")}</p>}</section></div>
  </AppShell>;
}
