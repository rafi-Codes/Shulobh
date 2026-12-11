"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Camera, MapPin, Phone, UserRound, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { z } from "zod";
import { FloatingInput } from "@/components/shared/FloatingInput";
import { SaveToggle } from "@/components/shared/SaveToggle";
import { SearchableAreaDropdown, type SearchableAreaOption } from "@/components/shared/SearchableAreaDropdown";
import { getAvatarInitial } from "@/lib/formatters";
import { demoAreas } from "@/mock/demo-scenario";
import type { DeliveryRiderProfile } from "@/store/demo-store";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";

const profileSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().regex(/^(?:01\d{9}|\+?8801\d{9}|01X{9})$/i),
  areaId: z.enum(["mirpur-10", "mohammadpur"]),
  verificationStatus: z.enum(["pending", "changes-requested", "verified"]),
  avatarDataUrl: z.string().nullable(),
});

const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

type RiderProfileEditDialogProps = {
  isOpen: boolean;
  profile: DeliveryRiderProfile;
  onClose: () => void;
  onSave: (profile: DeliveryRiderProfile) => void;
};

export function RiderProfileEditDialog({
  isOpen,
  profile,
  onClose,
  onSave,
}: RiderProfileEditDialogProps) {
  const t = useTranslations("rider");
  const buyerT = useTranslations("buyer");
  const authT = useTranslations("auth");
  const sharedT = useTranslations();
  const privacyConsent = usePrivacyConsent(sharedT("privacyPurposeProfile"));
  const descriptionId = useId();
  const avatarInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState("");
  const areaOptions: readonly SearchableAreaOption[] = demoAreas.map((area) => ({
    id: area.id,
    label: t(area.id === "mirpur-10" ? "areaMirpur" : "areaMohammadpur"),
  }));

  function updateField(field: "name" | "phone", value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function updateArea(areaId: string) {
    if (areaId !== "mirpur-10" && areaId !== "mohammadpur") {
      throw new RangeError(`Unsupported rider service area: ${areaId}`);
    }
    setDraft((current) => ({ ...current, areaId }));
    setError("");
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!ALLOWED_AVATAR_TYPES.includes(file.type) || file.size > MAX_AVATAR_SIZE_BYTES) {
      setError(buyerT("profilePhotoInvalid"));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setError(buyerT("profilePhotoReadError"));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError(buyerT("profilePhotoReadError"));
        return;
      }
      const avatarDataUrl = reader.result;
      setDraft((current) => ({ ...current, avatarDataUrl }));
      setError("");
    };
    reader.readAsDataURL(file);
  }

  function submitViaSaveButton(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.querySelector<HTMLButtonElement>("[data-save-status]")?.click();
  }

  function saveProfile(): boolean {
    if (!privacyConsent.requireConsent()) return false;
    const result = profileSchema.safeParse({
      ...draft,
      phone: draft.phone.trim().replace(/[\s()-]/g, ""),
    });
    if (!result.success) {
      setError(t("profileValidationError"));
      return false;
    }
    onSave(result.data);
    privacyConsent.reset();
    return true;
  }

  const areaLabel = t(draft.areaId === "mirpur-10" ? "areaMirpur" : "areaMohammadpur");

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="profile-edit-overlay" />
        <Dialog.Content className="profile-edit-dialog rider-profile-dialog" aria-describedby={descriptionId}>
          <header className="profile-edit-header">
            <div>
              <Dialog.Title className="card-title">{t("editRiderProfile")}</Dialog.Title>
              <Dialog.Description id={descriptionId} className="muted">
                {t("profileEditDescription")}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button className="icon-button profile-edit-close" type="button" aria-label={buyerT("closeProfileEditor")}>
                <X size={20} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </header>

          <form onSubmit={submitViaSaveButton}>
            <div className="profile-edit-body rider-profile-edit-body">
              <div className="rider-profile-editor-main">
                <div className="rider-profile-edit-fields">
                  <FloatingInput
                    label={t("nameLabel")}
                    autoComplete="name"
                    maxLength={80}
                    value={draft.name}
                    onChange={(event) => updateField("name", event.currentTarget.value)}
                  />
                  <FloatingInput
                    label={t("phoneLabel")}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={20}
                    value={draft.phone}
                    onChange={(event) => updateField("phone", event.currentTarget.value)}
                  />
                </div>
                <div className="field rider-profile-area-field">
                  <SearchableAreaDropdown
                    ariaLabel={t("areaLabel")}
                    options={areaOptions}
                    value={draft.areaId}
                    placeholder={t("areaLabel")}
                    searchPlaceholder={authT("signupAreaSearch")}
                    noResultsLabel={authT("signupAreaNoResults")}
                    onValueChange={updateArea}
                  />
                </div>
              </div>

              <aside className="profile-edit-preview rider-profile-edit-preview">
                <p className="eyebrow">{buyerT("profilePreview")}</p>
                <div className="profile-edit-avatar">
                  {draft.avatarDataUrl
                    ? <Image src={draft.avatarDataUrl} alt="" width={112} height={112} unoptimized />
                    : <span aria-hidden="true">{getAvatarInitial(draft.name)}</span>}
                </div>
                <input
                  ref={avatarInput}
                  className="sr-only"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  aria-label={buyerT("profilePhoto")}
                  onChange={handleAvatarChange}
                />
                <button className="button secondary small" type="button" onClick={() => avatarInput.current?.click()}>
                  <Camera size={16} aria-hidden="true" />
                  {buyerT("chooseProfilePhoto")}
                </button>
                <p className="profile-edit-photo-note">{buyerT("profilePhotoNote")}</p>
                <strong className="profile-edit-preview-name">{draft.name || t("nameLabel")}</strong>
                <span className="profile-edit-preview-detail"><Phone size={15} aria-hidden="true" />{draft.phone || t("phoneLabel")}</span>
                <span className="profile-edit-preview-detail"><MapPin size={15} aria-hidden="true" />{areaLabel}</span>
                <span className="profile-edit-preview-detail"><UserRound size={15} aria-hidden="true" />{t("deliveryRiderRole")}</span>
              </aside>
            </div>

            {error && <p className="profile-edit-error" role="alert">{error}</p>}
            {privacyConsent.field}

            <footer className="profile-edit-footer">
              <button className="button secondary" type="button" onClick={onClose}>{buyerT("cancelProfileEdit")}</button>
              <SaveToggle
                type="submit"
                idleText={buyerT("saveProfileChanges")}
                savedText={buyerT("profileSaved")}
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
