"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Building2, Mail, MapPin, Phone, UserRound, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { AnimatedMapPicker, type MapPoint } from "@/components/shared/AnimatedMapPicker";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { SearchableAreaDropdown, type SearchableAreaOption } from "@/components/shared/SearchableAreaDropdown";
import { SaveToggle } from "@/components/shared/SaveToggle";
import type { WholesalerProfile } from "@/mock/wholesaler";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";

const profileSchema = z.object({
  businessName: z.string().trim().min(2),
  contactName: z.string().trim().min(2),
  phone: z.string().trim().regex(/^(?:01[0-9X]{9}|\+?8801[0-9X]{9})$/i),
  email: z.string().trim().email(),
  shopNumber: z.string().trim().min(1),
  streetAddress: z.string().trim().min(1),
  areaId: z.enum(["mirpur-10", "mohammadpur"]),
  serviceMapPoint: z.object({
    x: z.number().int().min(0).max(100),
    y: z.number().int().min(0).max(100),
  }).nullable(),
});

type WholesalerProfileEditDialogProps = {
  isOpen: boolean;
  profile: WholesalerProfile;
  onClose: () => void;
  onSave: (profile: WholesalerProfile) => void;
};

export function WholesalerProfileEditDialog({
  isOpen,
  profile,
  onClose,
  onSave,
}: WholesalerProfileEditDialogProps) {
  const t = useTranslations("wholesaler");
  const authT = useTranslations("auth");
  const buyerT = useTranslations("buyer");
  const sharedT = useTranslations();
  const privacyConsent = usePrivacyConsent(sharedT("privacyPurposeProfile"));
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState(false);
  const areaOptions: readonly SearchableAreaOption[] = [
    { id: "mirpur-10", label: t("mirpur10") },
    { id: "mohammadpur", label: t("mohammadpur") },
  ];

  function updateArea(areaId: string) {
    if (areaId !== "mirpur-10" && areaId !== "mohammadpur") {
      throw new RangeError(`Unsupported wholesaler service area: ${areaId}`);
    }
    setDraft((current) => ({
      ...current,
      areaId,
      streetAddress: current.serviceMapPoint ? "" : current.streetAddress,
      serviceMapPoint: null,
    }));
    setError(false);
  }

  function selectMapPoint(serviceMapPoint: MapPoint) {
    const areaName = draft.areaId === "mirpur-10" ? t("mirpur10") : t("mohammadpur");
    setDraft((current) => ({
      ...current,
      serviceMapPoint,
      streetAddress: t("serviceMapAddress", { area: areaName }),
    }));
    setError(false);
  }

  function submitViaSaveButton(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.querySelector<HTMLButtonElement>("[data-save-status]")?.click();
  }

  function saveProfile(): boolean {
    if (!privacyConsent.requireConsent()) return false;
    const result = profileSchema.safeParse({
      ...draft,
      phone: draft.phone.replace(/[\s()-]/g, ""),
    });
    if (!result.success) {
      setError(true);
      return false;
    }

    onSave(result.data);
    privacyConsent.reset();
    return true;
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="profile-edit-overlay" />
        <Dialog.Content className="profile-edit-dialog wholesaler-profile-dialog" aria-describedby="wholesaler-profile-dialog-description">
          <header className="profile-edit-header">
            <div>
              <Dialog.Title className="card-title">{t("editProfileTitle")}</Dialog.Title>
              <Dialog.Description id="wholesaler-profile-dialog-description" className="muted">
                {t("profileEditDescription")}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button className="icon-button profile-edit-close" type="button" aria-label={t("closeProfileEditor")}>
                <X size={20} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </header>

          <form onSubmit={submitViaSaveButton}>
            <div className="profile-edit-body wholesaler-profile-edit-body">
              <div className="wholesaler-profile-editor-main">
                <div className="wholesaler-profile-edit-fields">
                  <FloatingInput
                    label={t("businessNameLabel")}
                    autoComplete="organization"
                    maxLength={100}
                    value={draft.businessName}
                    onChange={(event) => {
                      const businessName = event.currentTarget.value;
                      setDraft((current) => ({ ...current, businessName }));
                      setError(false);
                    }}
                  />
                  <FloatingInput
                    label={t("contactPerson")}
                    autoComplete="name"
                    maxLength={80}
                    value={draft.contactName}
                    onChange={(event) => {
                      const contactName = event.currentTarget.value;
                      setDraft((current) => ({ ...current, contactName }));
                      setError(false);
                    }}
                  />
                  <FloatingInput
                    label={t("phoneNumber")}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={20}
                    value={draft.phone}
                    onChange={(event) => {
                      const phone = event.currentTarget.value;
                      setDraft((current) => ({ ...current, phone }));
                      setError(false);
                    }}
                  />
                  <FloatingInput
                    label={t("emailAddress")}
                    type="email"
                    autoComplete="email"
                    maxLength={120}
                    value={draft.email}
                    onChange={(event) => {
                      const email = event.currentTarget.value;
                      setDraft((current) => ({ ...current, email }));
                      setError(false);
                    }}
                  />
                  <FloatingInput
                    label={t("shopNumberLabel")}
                    maxLength={80}
                    value={draft.shopNumber}
                    onChange={(event) => {
                      const shopNumber = event.currentTarget.value;
                      setDraft((current) => ({ ...current, shopNumber }));
                      setError(false);
                    }}
                  />
                  <FloatingInput
                    label={t("streetAddressLabel")}
                    autoComplete="street-address"
                    maxLength={160}
                    value={draft.streetAddress}
                    onChange={(event) => {
                      const streetAddress = event.currentTarget.value;
                      setDraft((current) => ({ ...current, streetAddress }));
                      setError(false);
                    }}
                  />
                </div>
                <div className="wholesaler-profile-location-row">
                  <div className="field wholesaler-service-area-field">
                    <SearchableAreaDropdown
                      ariaLabel={t("serviceAreaLabel")}
                      options={areaOptions}
                      value={draft.areaId}
                      placeholder={t("serviceAreaLabel")}
                      searchPlaceholder={authT("signupAreaSearch")}
                      noResultsLabel={authT("signupAreaNoResults")}
                      onValueChange={updateArea}
                    />
                  </div>
                  <AnimatedMapPicker
                    area={draft.areaId === "mirpur-10" ? t("mirpur10") : t("mohammadpur")}
                    point={draft.serviceMapPoint}
                    help={t("serviceMapHelp")}
                    openLabel={buyerT("profileMapOpen")}
                    closeLabel={buyerT("profileMapClose")}
                    canvasLabel={t("serviceMapCanvasLabel", { area: "{area}" })}
                    selectedLabel={t("serviceMapSelected")}
                    onSelect={selectMapPoint}
                  />
                </div>
              </div>

              <aside className="profile-edit-preview wholesaler-profile-edit-preview">
                <p className="eyebrow">{buyerT("profilePreview")}</p>
                <div className="profile-edit-avatar"><Building2 size={36} aria-hidden="true" /></div>
                <strong className="profile-edit-preview-name">{draft.businessName || t("businessNameLabel")}</strong>
                <span className="profile-edit-preview-detail"><UserRound size={15} aria-hidden="true" />{draft.contactName || t("contactPerson")}</span>
                <span className="profile-edit-preview-detail"><Phone size={15} aria-hidden="true" />{draft.phone || t("phoneNumber")}</span>
                <span className="profile-edit-preview-detail"><Mail size={15} aria-hidden="true" />{draft.email || t("emailAddress")}</span>
                <span className="profile-edit-preview-detail"><MapPin size={15} aria-hidden="true" />{[draft.shopNumber, draft.streetAddress, t(draft.areaId === "mirpur-10" ? "mirpur10" : "mohammadpur")].filter(Boolean).join(", ")}</span>
              </aside>
            </div>

            {error && <p className="profile-edit-error" role="alert">{t("profileValidationError")}</p>}
            {privacyConsent.field}

            <footer className="profile-edit-footer">
              <button className="button secondary" type="button" onClick={onClose}>{t("cancelEdit")}</button>
              <SaveToggle
                type="submit"
                idleText={t("saveProfile")}
                savedText={t("profileSavedButton")}
                onSave={saveProfile}
                onStatusChange={(status) => { if (status === "saved") onClose(); }}
              />
            </footer>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
