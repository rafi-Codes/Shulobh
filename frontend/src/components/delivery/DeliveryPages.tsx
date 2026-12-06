"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemoStore } from "@/store/demo-store";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { deliveryFees, deliveryStop } from "@/mock/delivery";
import { formatNumber, taka } from "@/lib/formatters";

export function DeliveryHomePage() {
  const [pickedUp, setPickedUp] = useState(false);
  const [shortage, setShortage] = useState(false);
  return <AppShell mobile>
    <PageHeading title="Today's pickup list" subtitle="Delivery staff · Rafiq (demo)" />
    <section className="card">
      <p className="eyebrow">Pickup · Karim Traders (demo)</p>
      <h2 className="card-title">Soybean oil · Mirpur 10</h2>
      <div className="table-wrap"><table><thead><tr><th>Household</th><th>Dispatch</th></tr></thead><tbody>
        <tr><td>House 12, Road 3 (demo address)</td><td>2 bottles</td></tr>
        <tr><td>House 18, Road 4 (demo address)</td><td>1 bottle</td></tr>
        <tr><td>House 21, Road 7 (demo address)</td><td>3 bottles</td></tr>
      </tbody></table></div>
      {pickedUp && <p className="pill" role="status">Pickup confirmed (demo)</p>}
      {shortage && <p className="card advisory" role="status">Shortage report created: 1 bottle missing at pickup. Admin can review (demo).</p>}
      <div className="row" style={{ flexWrap: "wrap", marginTop: 16 }}>
        <button className="button" onClick={() => setPickedUp(true)}>{pickedUp ? "Pickup confirmed" : "Confirm pickup"}</button>
        <button className="button secondary" onClick={() => setShortage(true)}>Report shortage</button>
      </div>
    </section>
    <section className="card" style={{ marginTop: 16 }}><h2 className="card-title">Today&apos;s route</h2><p>8 door deliveries · Mirpur (demo)</p><Link className="button full" href="/delivery/route/">Open ordered stops</Link></section>
  </AppShell>;
}

export function DeliveryRoutePage() {
  return <AppShell mobile>
    <PageHeading title="Today's route" subtitle="Stops ordered for an efficient demo route" />
    <section className="card">
      <div className="timeline">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((stop) => <div className="timeline-item" key={stop}>
          <strong>Stop {stop} of 8</strong> · {stop === 3 ? deliveryStop.address : `House ${9 + stop}, Road ${stop + 1} (demo address)`}
          {stop === 3 && <Link className="button small" style={{ display: "flex", marginTop: 8 }} href="/delivery/stops/3/">Open stop 3 · Soybean oil × 2</Link>}
        </div>)}
      </div>
    </section>
    <Link className="button full" style={{ marginTop: 16 }} href="/delivery/stops/3/">Continue to stop 3</Link>
  </AppShell>;
}

export function DeliveryStopPage() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [issue, setIssue] = useState(false);
  const delivered = useDemoStore((state) => state.delivered);
  const setDelivered = useDemoStore((state) => state.setDelivered);
  const locale = useDemoStore((state) => state.locale);

  function verifyCode() {
    if (code === deliveryStop.code) {
      setDelivered(true);
      setMessage("Code accepted. Delivery confirmed and address hidden.");
    } else {
      setMessage("That code does not match. Ask the household to check the order screen.");
    }
  }

  return <AppShell mobile>
    <PageHeading title={`Stop ${deliveryStop.stop} of ${deliveryStop.totalStops}`} subtitle="Doorstep delivery · demo" />
    <section className="card">
      {!delivered ? <>
        <p><strong>Address</strong><br />{deliveryStop.address}</p>
        <p><strong>Contact</strong><br />{deliveryStop.contact} · visible while this order is active</p>
      </> : <p className="pill">Address hidden after delivery</p>}
      <hr style={{ border: 0, borderTop: "1px solid var(--divider)", margin: "16px 0" }} />
      <h2 className="card-title">Hand over</h2>
      <p>{deliveryStop.item}</p>
      <label className="field"><span>Ask the household for its 4-digit code</span>
        <input
          className="input"
          aria-label="Four digit delivery code"
          inputMode="numeric"
          maxLength={4}
          value={code}
          disabled={delivered}
          placeholder="4 7 2 9"
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
        />
      </label>
      <div className="code-boxes" aria-hidden="true">{Array.from({ length: 4 }, (_, index) => <span className="code-box" key={index}>{code[index] || "·"}</span>)}</div>
      <button className="button full" onClick={verifyCode} disabled={delivered}>{delivered ? "Delivery confirmed" : "Confirm delivery"}</button>
      {message && <p role="status" className={delivered ? "saving" : "muted"}>{message}</p>}
    </section>
    <div className="grid grid-2" style={{ marginTop: 14 }}>
      <button className="button secondary" onClick={() => { setAttempts(Math.min(3, attempts + 1)); setMessage(`Attempt ${Math.min(3, attempts + 1)} of 3 recorded. Shulobh bears the cost; household notified.`); }}>No one home · record attempt</button>
      <button className="button secondary" onClick={() => setIssue(!issue)}>Report an issue</button>
    </div>
    {attempts > 0 && <section className="card advisory" style={{ marginTop: 14 }}><strong>Attempt {formatNumber(attempts, locale)} of 3</strong><p>Shulobh bears the cost. Household notified by demo SMS. Reschedule if needed.</p></section>}
    {issue && <section className="card" style={{ marginTop: 14 }}><label className="field"><span>Issue type</span><select className="select"><option>Address unclear</option><option>Household unavailable</option><option>Item damaged</option></select></label><button className="button small" onClick={() => { setIssue(false); setMessage("Issue report saved in this demo."); }}>Save report</button></section>}
    <section className="card" style={{ marginTop: 14 }}><h2 className="card-title">Delivery charge (demo)</h2><div className="cost-line"><span>Base per stop</span><span>{taka(deliveryFees.basePerStop, locale)}</span></div><div className="cost-line"><span>Distance supplement</span><span>{taka(deliveryFees.distanceSupplement, locale)}</span></div><p className="eyebrow">Paid from the household delivery charge; no own fleet.</p></section>
  </AppShell>;
}

export function DeliveryEarningsPage() {
  const locale = useDemoStore((state) => state.locale);
  const completed = useDemoStore((state) => state.delivered);
  return <AppShell mobile>
    <PageHeading title="Delivery earnings" subtitle="Rafiq (demo) · weekly statement" />
    <section className="card">
      <p className="eyebrow">Illustrative demo data</p>
      <p className="stats-value">{taka(completed ? 40 : 320, locale)}</p>
      <div className="cost-line"><span>Base per stop · 8 stops</span><span>{taka(deliveryFees.basePerStop * 8, locale)}</span></div>
      <div className="cost-line"><span>Distance-band supplements</span><span>{taka(deliveryFees.distanceSupplement * 8, locale)}</span></div>
      <div className="cost-line cost-total"><strong>Paid from delivery charges</strong><strong>{taka(completed ? 40 : 320, locale)}</strong></div>
      <p className="muted">A demo statement only. Actual fees depend on completed stops and distance band.</p>
    </section>
  </AppShell>;
}
