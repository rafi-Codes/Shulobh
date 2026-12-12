"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  House,
  ImagePlus,
  MapPinned,
  MapPin,
  Package,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { FaAddressCard, FaCircleCheck, FaTruck, FaUsers } from "react-icons/fa6";
import { useDemoStore } from "@/store/demo-store";
import { Checkbox } from "@/components/ui/checkbox-02";
import { Label } from "@/components/base-ui/label";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeading } from "@/components/shared/PageHeading";
import { DeliveryCodeInput } from "@/components/shared/InputComponents";
import { RiderProfileEditDialog } from "@/components/delivery/RiderProfileEditDialog";
import { StepIndicator } from "@/components/shared/StepIndicator";
import { SaveToggle } from "@/components/shared/SaveToggle";
import Avatar12 from "@/components/ui/avatar-12";
import { AccountDeleteConfirmation } from "@/components/ui/account-delete-confirmation";
import { BackButton } from "@/components/ui/back-button";
import Switch20 from "@/components/ui/switch-20";
import { SignOutConfirmation } from "@/components/ui/sign-out-confirmation";
import Textarea8 from "@/components/ui/textarea-08";
import { VerificationStatusBadge, type VerificationDocumentStatus } from "@/components/ui/verification-status-badge";
import { DocumentUploadPopover } from "@/components/wholesaler/DocumentUploadPopover";
import {
  deliveryPickupDispatches,
  deliveryFees,
  deliveryPickupShortageProducts,
  deliveryStop,
  type DeliveryPickupShortageProductId,
} from "@/mock/delivery";
import { productById } from "@/mock/products";
import { formatNumber, taka } from "@/lib/formatters";
import { QuickOptionPicker, type QuickOption } from "@/components/shared/QuickOptionPicker";
import { QuantityStepper } from "@/components/shared/InputComponents";
import {
  deliveryRiderVerificationDocumentKeys,
} from "@/store/demo-store";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";
import { apiRequest } from "@/lib/api/client";

type DeliveryTab = "today" | "route" | "earnings" | "profile";

function DeliveryDock({ activeTab }: { activeTab: DeliveryTab }) {
  const t = useTranslations("rider");
  const [dockCompact, setDockCompact] = useState(false);
  const tabs = [
    { href: "/delivery/", key: "today" as const, label: t("dockToday"), Icon: House },
    { href: "/delivery/route/", key: "route" as const, label: t("dockRoute"), Icon: MapPinned },
    { href: "/delivery/earnings/", key: "earnings" as const, label: t("dockEarnings"), Icon: Banknote },
    { href: "/delivery/profile/", key: "profile" as const, label: t("dockProfile"), Icon: UserRound },
  ];

  useEffect(() => {
    const updateDockSize = () => setDockCompact(window.scrollY > 24);
    updateDockSize();
    window.addEventListener("scroll", updateDockSize, { passive: true });
    return () => window.removeEventListener("scroll", updateDockSize);
  }, []);

  return (
    <nav className={`bottom-nav delivery-bottom-nav${dockCompact ? " is-compact" : ""}`} aria-label={t("dockLabel")}>
      {tabs.map(({ href, key, label, Icon }) => (
        <Link
          href={href}
          className={`bottom-nav-item${activeTab === key ? " active" : ""}`}
          aria-current={activeTab === key ? "page" : undefined}
          key={key}
        >
          <span className="bottom-nav-icon"><Icon aria-hidden="true" /></span>
          <span className="bottom-nav-label">{label}</span>
          <span className="bottom-nav-dot" aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}

function DeliveryAppShell({
  activeTab,
  showBackButton = false,
  children,
}: {
  activeTab: DeliveryTab;
  showBackButton?: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("rider");
  const isSignedIn = useDemoStore((state) => state.signedIn);
  const role = useDemoStore((state) => state.role);
  const profile = useDemoStore((state) => state.deliveryRiderProfile);
  const authorized = isSignedIn && role === "delivery";

  if (!authorized) {
    return (
      <AppShell showBackButton={false}>
        <div className="delivery-screen">
          <section className="card rider-access-gate">
            <ShieldCheck size={30} aria-hidden="true" />
            <h1>{t("signInRequiredTitle")}</h1>
            <p className="muted">{t("signInRequiredDescription")}</p>
            <Link className="button full" href="/delivery/sign-in/">{t("signInLink")}</Link>
            <Link className="text-link" href="/delivery/sign-up/">{t("signUpLink")}</Link>
          </section>
        </div>
      </AppShell>
    );
  }

  const verificationPending = profile.verificationStatus !== "verified";

  return (
    <AppShell showBackButton={false} showBottomNav>
      <div className="delivery-screen">
        {showBackButton && <BackButton />}
        {verificationPending && activeTab !== "profile" ? (
          <section className="card rider-access-gate" role="status">
            {activeTab === "today" && (
              <div className="wholesaler-verification-alert" role="alert">
                <AlertCircle aria-hidden="true" size={18} />
                <p>
                  {t(profile.verificationStatus === "changes-requested" ? "verificationChangesAlert" : "verificationNeededAlert")}{" "}
                  <Link href="/delivery/profile/#rider-verification">{t("reviewVerification")}</Link>
                </p>
              </div>
            )}
            <ShieldCheck size={30} aria-hidden="true" />
            <h1>{t("pendingGateTitle")}</h1>
            <p className="muted">{t("pendingGateDescription")}</p>
            <Link className="button full" href="/delivery/profile/#rider-verification">{t("reviewVerification")}</Link>
          </section>
        ) : children}
      </div>
      <DeliveryDock activeTab={activeTab} />
    </AppShell>
  );
}

export function DeliveryHomePage() {
  const t = useTranslations("rider");
  const pickupChecks = useDemoStore((state) => state.deliveryPickupChecks);
  const pickedUp = useDemoStore((state) => state.deliveryPickupConfirmed);
  const shortageReport = useDemoStore((state) => state.deliveryShortageReport);
  const setPickupCheck = useDemoStore((state) => state.setDeliveryPickupCheck);
  const confirmPickup = useDemoStore((state) => state.confirmDeliveryPickup);
  const reportShortage = useDemoStore((state) => state.reportDeliveryShortage);
  const delivered = useDemoStore((state) => state.delivered);
  const profile = useDemoStore((state) => state.deliveryRiderProfile);
  const locale = useDemoStore((state) => state.locale);
  const [shortageFormOpen, setShortageFormOpen] = useState(false);
  const [shortageProductId, setShortageProductId] = useState<DeliveryPickupShortageProductId | "">("");
  const [shortageQuantity, setShortageQuantity] = useState(1);
  const area = profile.areaId === "mirpur-10" ? t("areaMirpur") : t("areaMohammadpur");
  const shortageOptions: QuickOption[] = deliveryPickupShortageProducts.map((item) => {
    const product = productById[item.productId];
    const productName = locale === "bn" ? product.nameBn : product.name;
    const pack = locale === "bn" ? product.packBn : product.pack;
    return {
      id: item.productId,
      label: t("shortageProductOption", { product: productName, pack }),
      icon: Package,
    };
  });
  const selectedShortageProduct = deliveryPickupShortageProducts.find((item) => item.productId === shortageProductId);
  const activeShortageProduct = selectedShortageProduct ?? deliveryPickupShortageProducts[0];
  const reportedShortageProduct = shortageReport
    ? deliveryPickupShortageProducts.find((item) => item.productId === shortageReport.productId)
    : undefined;
  if (shortageReport && !reportedShortageProduct) {
    throw new RangeError("The recorded shortage product is not in the pickup manifest.");
  }

  return (
    <DeliveryAppShell activeTab="today">
      <PageHeading title={t("todayTitle")} subtitle={t("todaySubtitle", { name: profile.name })} />
      <section className="card delivery-card">
        <p className="eyebrow">{t("pickupTitle")}</p>
        <h2 className="card-title">{t("pickupProductTitle")}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>{t("dispatchHousehold")}</th><th>{t("dispatchQuantity")}</th></tr>
            </thead>
            <tbody>
              {deliveryPickupDispatches.map((dispatch) => (
                <tr key={dispatch.id}>
                  <td>{delivered && dispatch.addressKey === "sampleAddress" ? t("addressHiddenAfterDelivery") : t(dispatch.addressKey)}</td>
                  <td>{t("bottleCount", { count: dispatch.quantity })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {deliveryPickupShortageProducts.filter((item) => item.productId === "milk").map((item) => {
          const product = productById[item.productId];
          return (
            <p className="rider-pickup-additional-item" key={item.productId}>
              {t("additionalPickupItem", {
                product: locale === "bn" ? product.nameBn : product.name,
                pack: locale === "bn" ? product.packBn : product.pack,
                quantity: t("bottleCount", { count: item.expectedQuantity }),
              })}
            </p>
          );
        })}
        {!pickedUp && (
          <div className="rider-pickup-checklist">
            <p className="eyebrow">{t("pickupChecklistTitle")}</p>
            <div className="rider-pickup-check">
              <Checkbox
                id="rider-pickup-seal"
                checked={pickupChecks.seal}
                onCheckedChange={(checked) => setPickupCheck("seal", checked)}
              />
              <Label htmlFor="rider-pickup-seal">{t("checkSeals")}</Label>
            </div>
            <div className="rider-pickup-check">
              <Checkbox
                id="rider-pickup-expiry"
                checked={pickupChecks.expiry}
                onCheckedChange={(checked) => setPickupCheck("expiry", checked)}
              />
              <Label htmlFor="rider-pickup-expiry">{t("checkExpiry")}</Label>
            </div>
          </div>
        )}
        {pickedUp && <p className="pill" role="status">{t("pickupConfirmed")}</p>}
        {shortageReport && reportedShortageProduct && (
          <p className="card advisory" role="status">
            {t("shortageRecorded", {
              quantity: t("bottleCount", { count: shortageReport.quantity }),
              product: locale === "bn"
                ? productById[reportedShortageProduct.productId].nameBn
                : productById[reportedShortageProduct.productId].name,
            })}
          </p>
        )}
        <div className="rider-action-row">
          <button className="button" type="button" disabled={pickedUp || !pickupChecks.seal || !pickupChecks.expiry} onClick={confirmPickup}>{pickedUp ? t("pickupConfirmed") : t("confirmPickup")}</button>
          <button
            className="button secondary"
            type="button"
            disabled={pickedUp}
            onClick={() => {
              if (!shortageFormOpen && shortageReport) {
                setShortageProductId(shortageReport.productId);
                setShortageQuantity(shortageReport.quantity);
              }
              setShortageFormOpen((isOpen) => !isOpen);
            }}
          >
            {shortageFormOpen ? t("cancelShortageReport") : t("reportShortage")}
          </button>
        </div>
        {shortageFormOpen && !pickedUp && (
          <section className="rider-shortage-form" aria-labelledby="rider-shortage-heading">
            <h3 id="rider-shortage-heading">{t("shortageFormTitle")}</h3>
            <div className="field rider-shortage-field">
              <span>{t("shortageProductLabel")}</span>
              <QuickOptionPicker
                ariaLabel={t("shortageProductLabel")}
                options={shortageOptions}
                value={shortageProductId || shortageOptions[0].id}
                prompt={shortageProductId ? undefined : t("shortageProductPrompt")}
                onValueChange={(value) => {
                  const selectedProduct = deliveryPickupShortageProducts.find((item) => item.productId === value);
                  if (!selectedProduct) {
                    throw new RangeError("Choose a product from the pickup manifest.");
                  }
                  setShortageProductId(selectedProduct.productId);
                  setShortageQuantity(1);
                }}
              />
            </div>
            <div className="field rider-shortage-field">
              <span>{t("shortageQuantityLabel")}</span>
              <QuantityStepper
                value={shortageQuantity}
                min={1}
                max={activeShortageProduct.expectedQuantity}
                onChange={setShortageQuantity}
              />
            </div>
            <button
              className="button full"
              type="button"
              disabled={!selectedShortageProduct}
              onClick={() => {
                if (!selectedShortageProduct) {
                  throw new RangeError("Choose a product from the pickup manifest.");
                }
                reportShortage(selectedShortageProduct.productId, shortageQuantity);
                setShortageFormOpen(false);
              }}
            >
              {t("saveShortageReport")}
            </button>
          </section>
        )}
      </section>
      <section className="card delivery-card">
        <h2 className="card-title">{t("routeTitle")}</h2>
        <p>{t("routeSummary", { count: formatNumber(8, locale), area })}</p>
        <Link className="button full" href="/delivery/route/">{t("openOrderedStops")}</Link>
      </section>
    </DeliveryAppShell>
  );
}

export function DeliveryRoutePage() {
  const t = useTranslations("rider");
  const locale = useDemoStore((state) => state.locale);
  const delivered = useDemoStore((state) => state.delivered);
  const routeProgress = useDemoStore((state) => state.deliveryRouteProgress);
  const selectedStop = useDemoStore((state) => state.selectedDeliveryStop);
  const setSelectedStop = useDemoStore((state) => state.setSelectedDeliveryStop);

  return (
    <DeliveryAppShell activeTab="route">
      <PageHeading title={t("routeTitle")} subtitle={t("routeSubtitle")} />
      <section className="card rider-route-card">
        <ol className="timeline rider-route-timeline" aria-label={t("routeTitle")}>
          {Array.from({ length: deliveryStop.totalStops }, (_, index) => {
            const stop = index + 1;
            const isSelectedStop = stop === selectedStop;
            const isComplete = stop === deliveryStop.stop
              ? delivered
              : routeProgress[stop]?.delivered ?? false;
            const address = isComplete
              ? t("addressHiddenAfterDelivery")
              : stop === deliveryStop.stop
                ? t("sampleAddress")
                : t("routeHouseAddress", {
                  house: formatNumber(9 + stop, locale),
                  road: formatNumber(stop + 1, locale),
                });
            const actionLabel = stop === deliveryStop.stop
              ? isComplete ? t("openCompletedStop") : t("openStopDetails")
              : isComplete
                ? t("reviewRouteStop", { stop: formatNumber(stop, locale) })
                : t("openRouteStop", { stop: formatNumber(stop, locale) });
            const actionId = `rider-route-stop-action-${stop}`;
            return (
              <li
                className={`timeline-item${isSelectedStop ? " is-current" : ""}${isComplete ? " is-complete" : ""}`}
                aria-current={isSelectedStop ? "step" : undefined}
                data-stop={stop}
                key={stop}
              >
                <button
                  className="rider-route-stop-selector"
                  type="button"
                  aria-label={t("selectRouteStop", { stop: formatNumber(stop, locale) })}
                  aria-expanded={isSelectedStop}
                  aria-controls={isSelectedStop ? actionId : undefined}
                  onClick={() => setSelectedStop(stop)}
                >
                  <span className="rider-route-stop-dot" aria-hidden="true" />
                </button>
                <div className="rider-route-stop-copy">
                  <strong>{t("stopOfTotal", {
                    stop: formatNumber(stop, locale),
                    total: formatNumber(deliveryStop.totalStops, locale),
                  })}</strong>
                  <span>{address}</span>
                </div>
                {isSelectedStop && (
                  <div className="rider-route-stop-action" id={actionId}>
                    <Link className="button small rider-stop-link" href={`/delivery/stops/${stop}/`}>
                      {actionLabel}
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </DeliveryAppShell>
  );
}

export function DeliveryStopPage({ stopNumber }: { stopNumber: number }) {
  const t = useTranslations("rider");
  const saveT = useTranslations("saveActions");
  const consentT = useTranslations();
  const privacyConsent = usePrivacyConsent(consentT("privacyPurposeIssue"));
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [issue, setIssue] = useState(false);
  const [issueType, setIssueType] = useState("address");
  const [issueDescription, setIssueDescription] = useState("");
  const [issueDescriptionError, setIssueDescriptionError] = useState(false);
  const [photoName, setPhotoName] = useState("");
  const isPrimaryDemoStop = stopNumber === deliveryStop.stop;
  const routeProgress = useDemoStore((state) => state.deliveryRouteProgress[stopNumber]);
  const delivered = useDemoStore((state) => isPrimaryDemoStop ? state.delivered : routeProgress?.delivered ?? false);
  const setDelivered = useDemoStore((state) => state.setDelivered);
  const setRouteStopDelivered = useDemoStore((state) => state.setRouteStopDelivered);
  const attempts = useDemoStore((state) => isPrimaryDemoStop ? state.deliveryAttempts : routeProgress?.attempts ?? 0);
  const rescheduleRequested = useDemoStore((state) => isPrimaryDemoStop
    ? state.deliveryRescheduleRequested
    : routeProgress?.rescheduleRequested ?? false);
  const recordAttemptInStore = useDemoStore((state) => state.recordDeliveryAttempt);
  const recordRouteAttemptInStore = useDemoStore((state) => state.recordRouteStopAttempt);
  const requestRescheduleInStore = useDemoStore((state) => state.requestDeliveryReschedule);
  const requestRouteRescheduleInStore = useDemoStore((state) => state.requestRouteStopReschedule);
  const setSelectedStop = useDemoStore((state) => state.setSelectedDeliveryStop);
  const locale = useDemoStore((state) => state.locale);

  useEffect(() => {
    setSelectedStop(stopNumber);
  }, [setSelectedStop, stopNumber]);

  const address = stopNumber === deliveryStop.stop
    ? t("sampleAddress")
    : t("routeHouseAddress", {
        house: formatNumber(9 + stopNumber, locale),
        road: formatNumber(stopNumber + 1, locale),
      });

  function verifyCode() {
    if (delivered) return;
    if (code === deliveryStop.code) {
      if (isPrimaryDemoStop) {
        setDelivered(true);
      } else {
        setRouteStopDelivered(stopNumber, true);
      }
      setMessage(t("deliveryConfirmedMessage"));
    } else {
      setMessage(t("deliveryInvalidCode"));
    }
  }

  function recordAttempt() {
    if (delivered) return;
    if (isPrimaryDemoStop) {
      recordAttemptInStore();
    } else {
      recordRouteAttemptInStore(stopNumber);
    }
    const nextAttempt = isPrimaryDemoStop
      ? useDemoStore.getState().deliveryAttempts
      : useDemoStore.getState().deliveryRouteProgress[stopNumber]?.attempts ?? 0;
    setMessage(t("attemptRecordedMessage", { attempt: formatNumber(nextAttempt, locale) }));
  }

  function requestReschedule() {
    if (isPrimaryDemoStop) {
      requestRescheduleInStore();
    } else {
      requestRouteRescheduleInStore(stopNumber);
    }
  }

  return (
    <DeliveryAppShell activeTab="route" showBackButton>
      <PageHeading
        title={t("stopTitle", {
          stop: formatNumber(stopNumber, locale),
          total: formatNumber(deliveryStop.totalStops, locale),
        })}
        subtitle={t("stopSubtitle")}
      />
      <section className="card delivery-card rider-stop-handover-card">
        {!delivered ? (
          <div className="rider-stop-details">
            <p><strong>{t("addressLabel")}</strong><br />{address}</p>
            <p><strong>{t("contactLabel")}</strong><br />{t("sampleContact")} · {t("contactActiveOnly")}</p>
          </div>
        ) : (
          <p className="pill"><ShieldCheck size={16} aria-hidden="true" />{t("addressHiddenAfterDelivery")}</p>
        )}
        <hr className="delivery-divider" />
        <h2 className="card-title">{t("handoverTitle")}</h2>
        <p>{isPrimaryDemoStop ? t("handoverProduct") : t("routeStopDemoDetails", { code: deliveryStop.code })}</p>
        {isPrimaryDemoStop && (
          <div className="rider-payment-facts">
            <p><span>{t("paymentMethod")}</span><strong>{deliveryStop.payment.mode === "prepaid" ? t("paymentPrepaid") : t("paymentCod")}</strong></p>
            <p><span>{t("cashDueAtDoor")}</span><strong>{taka(deliveryStop.payment.amountDueAtDoorTaka, locale)}</strong></p>
          </div>
        )}
        <DeliveryCodeInput
          label={t("deliveryCodeLabel")}
          value={code}
          disabled={delivered}
          onChange={setCode}
        />
        <button className="button full" type="button" onClick={verifyCode} disabled={delivered || code.length !== 4}>
          {delivered ? t("deliveryConfirmed") : t("confirmDelivery")}
        </button>
        {message && <p role="status" className={delivered ? "saving" : "muted"}>{message}</p>}
      </section>
      <div className="rider-action-row rider-action-row-secondary">
        <button className="button secondary" type="button" onClick={recordAttempt} disabled={delivered || attempts >= 3}>
          {t("noOneHome")}
        </button>
        <button className="button secondary" type="button" onClick={() => setIssue(!issue)} disabled={delivered}>
          {issue ? t("closeIssueForm") : t("reportIssue")}
        </button>
      </div>
      {attempts > 0 && !delivered && (
        <section className="card advisory rider-stop-attempt-card">
          <strong>{t("attemptCounter", { attempt: formatNumber(attempts, locale) })}</strong>
          <p>{t("attemptPolicy")}</p>
          <button
            className="button secondary"
            type="button"
            disabled={rescheduleRequested}
            onClick={requestReschedule}
          >
            {rescheduleRequested ? t("rescheduleRequested") : t("requestReschedule")}
          </button>
          {rescheduleRequested && <p role="status">{t("rescheduleNotice")}</p>}
        </section>
      )}
      {issue && !delivered && (
        <section className="card rider-issue-card rider-stop-issue-card">
          <label className="field">
            <span>{t("issueTypeLabel")}</span>
            <div className="rider-issue-select-wrap">
              <select
                className="select rider-issue-select"
                value={issueType}
                onChange={(event) => {
                  setIssueType(event.currentTarget.value);
                  setIssueDescriptionError(false);
                }}
              >
                <option value="address">{t("issueAddress")}</option>
                <option value="unavailable">{t("issueHouseholdUnavailable")}</option>
                <option value="damaged">{t("issueItemDamaged")}</option>
                <option value="other">{t("issueOther")}</option>
              </select>
              <ChevronDown className="rider-issue-select-chevron" size={18} aria-hidden="true" />
            </div>
          </label>
          {issueType === "other" && (
            <div className="field rider-issue-description-field">
              <Textarea8
                id="rider-issue-description"
                label={t("issueDescriptionLabel")}
                value={issueDescription}
                maxLength={500}
                required
                describedBy="rider-issue-description-count"
                errorId="rider-issue-description-error"
                errorClassName="rider-issue-description-error"
                className="input rider-issue-description"
                error={issueDescriptionError ? t("issueDescriptionRequired") : undefined}
                helperText={formatNumber(issueDescription.length, locale) + "/500"}
                helperTextId="rider-issue-description-count"
                helperTextClassName="rider-issue-description-meta"
                placeholder={t("issueDescriptionPlaceholder")}
                onChange={(event) => {
                  setIssueDescription(event.currentTarget.value);
                  setIssueDescriptionError(false);
                }}
              />
            </div>
          )}
          <div className="field rider-issue-photo-field">
            <span>{t("issuePhotoLabel")}</span>
            <input
              id="rider-issue-photo"
              className="rider-issue-file-input"
              type="file"
              accept="image/*"
              capture="environment"
              aria-label={t("issuePhotoLabel")}
              onChange={(event) => {
                setPhotoName(event.currentTarget.files?.[0]?.name ?? "");
                event.currentTarget.value = "";
              }}
            />
            <label className="wholesaler-upload-dropzone rider-issue-upload-dropzone" htmlFor="rider-issue-photo">
              <ImagePlus size={22} aria-hidden="true" />
              <span className="rider-issue-upload-copy">
                <strong>{t("issuePhotoAction")}</strong>
                <span>{t("issuePhotoHint")}</span>
              </span>
              <span className="rider-issue-upload-browse">{t("issuePhotoBrowse")}</span>
            </label>
          </div>
          {photoName && (
            <div className="wholesaler-upload-file rider-issue-photo-selected" role="status">
              <span className="wholesaler-upload-file-icon is-image"><ImagePlus size={18} aria-hidden="true" /></span>
              <span className="wholesaler-upload-file-details">
                <span className="wholesaler-upload-file-heading">
                  <span><strong>{photoName}</strong></span>
                  <button
                    className="wholesaler-upload-remove"
                    type="button"
                    aria-label={t("removeIssuePhoto")}
                    onClick={() => setPhotoName("")}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </span>
              </span>
            </div>
          )}
          {privacyConsent.field}
          <SaveToggle
            size="sm"
            idleText={saveT("saveDeliveryReport")}
            savedText={saveT("deliveryReportSaved")}
            onSave={() => {
              if (!privacyConsent.requireConsent()) return false;
              if (issueType === "other" && !issueDescription.trim()) {
                setIssueDescriptionError(true);
                return false;
              }
              return true;
            }}
            onStatusChange={(status) => {
              if (status === "saved") {
                privacyConsent.reset();
                setIssue(false);
                setPhotoName("");
                setIssueDescription("");
                setIssueDescriptionError(false);
                setMessage(saveT("deliveryReportSavedNotice"));
              }
            }}
          />
          <p className="demo-note">{t("localPhotoNote")}</p>
        </section>
      )}
    </DeliveryAppShell>
  );
}

export function DeliveryEarningsPage() {
  const t = useTranslations("rider");
  const locale = useDemoStore((state) => state.locale);
  const completed = useDemoStore((state) => state.delivered);
  const routeProgress = useDemoStore((state) => state.deliveryRouteProgress);
  const profile = useDemoStore((state) => state.deliveryRiderProfile);
  const completedStops = Object.values(routeProgress).filter((progress) => progress.delivered).length + (completed ? 1 : 0);
  const payoutStops = completedStops || deliveryStop.totalStops;
  const perStopPay = deliveryFees.basePerStop + deliveryFees.distanceSupplement;
  const total = perStopPay * payoutStops;

  return (
    <DeliveryAppShell activeTab="earnings">
      <PageHeading title={t("earningsTitle")} subtitle={t("earningsSubtitle", { name: profile.name })} />
      <section className="card delivery-card">
        <p className="eyebrow">{t("demoLabel")}</p>
        <p className="stats-value">{taka(total, locale)}</p>
        <div className="cost-line"><span>{t("baseStopsCount", { count: formatNumber(payoutStops, locale) })}</span><span>{taka(deliveryFees.basePerStop * payoutStops, locale)}</span></div>
        <div className="cost-line"><span>{t("distanceSupplement")}</span><span>{taka(deliveryFees.distanceSupplement * payoutStops, locale)}</span></div>
        <div className="cost-line cost-total"><strong>{t("paidFromDeliveryCharges")}</strong><strong>{taka(total, locale)}</strong></div>
        <p className="muted">{t("earningsDisclaimer")}</p>
      </section>
      <section className="card delivery-card">
        <h2 className="card-title">{t("weeklySummaryTitle")}</h2>
        <div className="rider-summary-row"><span>{t("stopsCompleted")}</span><strong>{formatNumber(completedStops, locale)} / {formatNumber(deliveryStop.totalStops, locale)}</strong></div>
        <div className="rider-summary-row"><span>{t("payoutStatus")}</span><strong>{t("demoOnly")}</strong></div>
      </section>
    </DeliveryAppShell>
  );
}

export function DeliveryProfilePage() {
  const t = useTranslations("rider");
  const router = useRouter();
  const profile = useDemoStore((state) => state.deliveryRiderProfile);
  const updateProfile = useDemoStore((state) => state.updateDeliveryRiderProfile);
  const notificationPreferences = useDemoStore((state) => state.notificationPreferences.delivery);
  const setNotificationPreference = useDemoStore((state) => state.setNotificationPreference);
  const documentStatuses = useDemoStore((state) => state.deliveryRiderVerificationDocumentStatuses);
  const setDocumentStatus = useDemoStore((state) => state.setDeliveryRiderVerificationDocumentStatus);
  const setSignedIn = useDemoStore((state) => state.setSignedIn);
  const setRole = useDemoStore((state) => state.setRole);
  const locale = useDemoStore((state) => state.locale);
  const [verificationFeedback, setVerificationFeedback] = useState("");
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const areaLabel = profile.areaId === "mirpur-10" ? t("areaMirpur") : t("areaMohammadpur");
  const isVerified = profile.verificationStatus === "verified";
  const changesRequested = profile.verificationStatus === "changes-requested";
  const statusLabel = isVerified
    ? t("verifiedStatus")
    : changesRequested
      ? t("changesRequestedStatus")
      : t("pendingStatus");
  const documentStatusLabels: Record<VerificationDocumentStatus, string> = {
    "in-progress": t("checkStatusUploading"),
    cancelled: t("checkStatusCancelled"),
    done: t("checkStatusUploaded"),
  };
  const completedChecks = deliveryRiderVerificationDocumentKeys.filter(
    (document) => documentStatuses[document] === "done",
  ).length;
  const StatusIcon = isVerified ? CheckCircle2 : changesRequested ? AlertCircle : Clock3;
  const verificationSteps = [
    { id: "application", label: t("stepApplication"), icon: FaCircleCheck },
    { id: "identity", label: t("identityCheck"), icon: FaAddressCard },
    { id: "references", label: t("referenceCheck"), icon: FaUsers },
    { id: "access", label: t("stepDeliveryAccess"), icon: FaTruck },
  ];
  const verificationStateLabels = {
    completed: t("stepCompleted"),
    current: t("stepCurrent"),
    upcoming: t("stepUpcoming"),
  };
  const nextStepDescription = isVerified
    ? t("verificationAccessGuidance")
    : changesRequested
      ? t("changesRequestedDescription")
      : t("identityGuidance");
  const progressCount = t("riderProgressCount", {
    completed: formatNumber(completedChecks, locale),
    total: formatNumber(deliveryRiderVerificationDocumentKeys.length, locale),
  });

  return (
    <DeliveryAppShell activeTab="profile">
      <PageHeading title={t("profileTitle")} subtitle={t("profileSubtitle")} />
      <section className="card profile-summary-card rider-profile-summary">
        <div className="profile-summary-heading">
          <div className="rider-profile-avatar-wrap">
            <Avatar12
              name={profile.name}
              verified={isVerified}
              statusLabel={statusLabel}
              avatar={profile.avatarDataUrl}
            />
          </div>
          <div className="profile-summary-copy">
            <h2 className="card-title">{profile.name}</h2>
            <p className="muted">{t("deliveryRiderRole")}</p>
          </div>
        </div>
        <div className="profile-summary-meta">
          <p><Phone size={16} aria-hidden="true" /><span><strong>{t("phoneLabel")}</strong>{profile.phone}</span></p>
          <p><MapPin size={16} aria-hidden="true" /><span><strong>{t("areaLabel")}</strong>{areaLabel}</span></p>
        </div>
        <div className={`rider-profile-card-actions${isVerified ? " is-verified" : ""}`}>
          {!isVerified && (
            <span className="rider-verification-pill">
              <StatusIcon size={15} aria-hidden="true" />{statusLabel}
            </span>
          )}
          <button className="button secondary small profile-edit-trigger" type="button" onClick={() => setProfileEditorOpen(true)}>
            <Pencil size={16} aria-hidden="true" />{t("editRiderProfile")}
          </button>
        </div>
      </section>
      <section id="rider-verification" className="card rider-verification-card wholesaler-verification-section" aria-labelledby="rider-verification-title">
        <div className="row wholesaler-order-heading">
          <div>
            <p className="eyebrow">{t("verificationTitle")}</p>
            <h2 id="rider-verification-title" className="card-title">{t("riderVerificationChecks")}</h2>
          </div>
          <span className={`pill rider-verification-heading-status${isVerified ? " is-verified" : ""}`}>
            <StatusIcon size={15} aria-hidden="true" />{statusLabel}
          </span>
        </div>
        <p>{t(isVerified ? "verifiedDescription" : changesRequested ? "changesRequestedDescription" : "pendingDescription")}</p>
        <div className="rider-verification-content">
          <div>
            {completedChecks < deliveryRiderVerificationDocumentKeys.length && (
              <div className="wholesaler-document-progress">
                <div className="row wholesaler-document-progress-heading">
                  <span>{t("riderVerificationProgress")}</span>
                  <strong>
                    {formatNumber(completedChecks, locale)}/{formatNumber(deliveryRiderVerificationDocumentKeys.length, locale)}
                  </strong>
                </div>
                <div
                  className="progress wholesaler-document-progress-track"
                  role="progressbar"
                  aria-label={t("riderVerificationProgress")}
                  aria-valuemin={0}
                  aria-valuemax={deliveryRiderVerificationDocumentKeys.length}
                  aria-valuenow={completedChecks}
                  aria-valuetext={progressCount}
                >
                  <span style={{ width: `${(completedChecks / deliveryRiderVerificationDocumentKeys.length) * 100}%` }} />
                </div>
                <p className="muted">{progressCount}</p>
              </div>
            )}
            <ul className="wholesaler-document-list rider-verification-list">
              {deliveryRiderVerificationDocumentKeys.map((key) => {
                const status = documentStatuses[key];
                const label = t(key);
                return (
                  <li className="wholesaler-document-item" data-document-key={key} data-document-status={status} key={key}>
                    <span>{label}</span>
                    <div className="wholesaler-document-actions">
                      {status !== "not-submitted" && (
                        <VerificationStatusBadge
                          status={status}
                          label={documentStatusLabels[status]}
                        />
                      )}
                      {status !== "done" && (
                        <DocumentUploadPopover
                          key={`${key}-${profile.verificationStatus}`}
                          documentLabel={label}
                          showTrigger
                          onUploadStarted={() => setDocumentStatus(key, "in-progress")}
                          onUploadComplete={() => setDocumentStatus(key, "done")}
                          onUploadCancelled={() => setDocumentStatus(key, "cancelled")}
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="muted">{t("verificationDemoNote")}</p>
          </div>
          <div className="rider-verification-guidance">
            <StepIndicator
              ariaLabel={t("verificationStepsAriaLabel")}
              currentIndex={isVerified ? verificationSteps.length - 1 : 1}
              steps={verificationSteps}
              stateLabels={verificationStateLabels}
              tooltipDelay={100}
            />
            <p className="rider-verification-next-description">{nextStepDescription}</p>
          </div>
        </div>
        <div className="row wholesaler-action-row rider-verification-actions">
          <button
            className="button"
            type="button"
            onClick={() => {
              updateProfile({ ...profile, verificationStatus: "verified" });
              setVerificationFeedback(t("demoVerifiedFeedback"));
            }}
          >
            {t("markDemoVerified")}
          </button>
          {changesRequested ? (
            <button
              className="button secondary"
              type="button"
              disabled={completedChecks < deliveryRiderVerificationDocumentKeys.length}
              onClick={() => {
                updateProfile({ ...profile, verificationStatus: "pending" });
                setVerificationFeedback(t("resubmittedFeedback"));
              }}
            >
              {t("resubmitDetails")}
            </button>
          ) : (
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                updateProfile({ ...profile, verificationStatus: "changes-requested" });
                setVerificationFeedback(t("changesRequestedFeedback"));
              }}
            >
              {t("requestDataChanges")}
            </button>
          )}
        </div>
        {changesRequested && completedChecks < deliveryRiderVerificationDocumentKeys.length && (
          <p className="muted rider-resubmit-hint">{t("resubmitRequiresDocuments")}</p>
        )}
        {verificationFeedback && <p className="rider-verification-feedback" role="status">{verificationFeedback}</p>}
      </section>
      {profileEditorOpen && (
        <RiderProfileEditDialog
          isOpen
          profile={profile}
          onClose={() => setProfileEditorOpen(false)}
          onSave={(updatedProfile) => {
            updateProfile(updatedProfile);
            void apiRequest("/auth/me", {
              method: "PATCH",
              body: JSON.stringify({
                name: updatedProfile.name,
                area_id: updatedProfile.areaId === "mirpur-10" ? 1 : 2,
              }),
            }).catch(() => undefined);
            setVerificationFeedback("");
          }}
        />
      )}
      <section className="card rider-notification-card">
        <h2 className="card-title">{t("notificationSettings")}</h2>
        <p className="muted">{t("notificationDeliveryNote")}</p>
        <div className="rider-preference-list">
          <Switch20
            channel="sms"
            checked={notificationPreferences.sms}
            onCheckedChange={(checked) => setNotificationPreference("delivery", "sms", checked)}
          />
          <Switch20
            channel="inApp"
            checked={notificationPreferences.inApp}
            onCheckedChange={(checked) => setNotificationPreference("delivery", "inApp", checked)}
          />
        </div>
      </section>
      <section className="card rider-account-card profile-data-card">
        <div className="rider-account-copy">
          <h2 className="card-title">{t("profileDataTitle")}</h2>
          <p className="profile-data-policy">{t("profileDataPolicy")}</p>
          <Link className="text-link" href="/privacy/">{t("termsPrivacyLink")}</Link>
        </div>
        <div className="profile-data-actions">
          <button className="button secondary small" type="button" onClick={() => {
          void (async () => {
          let serverData: object = {};
          try {
            serverData = await apiRequest<object>("/privacy/export");
            await apiRequest("/privacy/export", { method: "POST" });
          } catch {
            serverData = { exportUnavailable: true };
          }
          const data = JSON.stringify({
            accountType: "rider",
            exportedAt: new Date().toISOString(),
            serverData,
            profile,
            notifications: notificationPreferences,
          }, null, 2);
          const blob = new Blob([data], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = "shulobh-rider-account-data.json";
          anchor.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          })();
          }}>
            <Download size={16} aria-hidden="true" />{t("downloadProfileData")}
          </button>
          <button className="button small danger-button" type="button" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={16} aria-hidden="true" />{t("deleteProfile")}
          </button>
        </div>
      </section>
      <AccountDeleteConfirmation
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t("deleteProfileTitle")}
        description={t("deleteProfileDescription")}
        cancelLabel={t("cancelDeleteProfile")}
        confirmLabel={t("confirmDeleteProfile")}
        onConfirm={() => {
          void apiRequest("/privacy/delete/confirm", { method: "POST" }).catch(() => undefined);
        }}
      />
      <SignOutConfirmation onConfirm={() => {
        setSignedIn(false);
        setRole("household");
        router.push("/delivery/sign-in/");
      }} />
    </DeliveryAppShell>
  );
}
