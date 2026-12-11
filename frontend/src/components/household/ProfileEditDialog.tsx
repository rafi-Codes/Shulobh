"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Camera, Phone, Store, Users, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import { getAvatarInitial, formatNumber } from "@/lib/formatters";
import type { HouseholdProfile } from "@/store/demo-store";
import { SaveToggle } from "@/components/shared/SaveToggle";
import { SplitButton, type SplitButtonOption } from "@/components/shared/SplitButton";
import { useDemoStore } from "@/store/demo-store";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";

type ProfileEditDialogProps = {
  isOpen: boolean;
  isEntrepreneur: boolean;
  profile: HouseholdProfile;
  onClose: () => void;
  onSave: (profile: HouseholdProfile) => void;
};

const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ProfileEditDialog({ isOpen, isEntrepreneur, profile, onClose, onSave }: ProfileEditDialogProps) {
  const t = useTranslations("buyer");
  const authT = useTranslations("auth");
  const sharedT = useTranslations();
  const privacyConsent = usePrivacyConsent(sharedT("privacyPurposeProfile"));
  const locale = useDemoStore((state) => state.locale);
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState("");
  const avatarInput = useRef<HTMLInputElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const householdSizeChoices = [
    { id: "1-2", value: "1–2", label: `${formatNumber(1, locale)}–${formatNumber(2, locale)}` },
    { id: "3-4", value: "3–4", label: `${formatNumber(3, locale)}–${formatNumber(4, locale)}` },
    { id: "5-plus", value: "5+", label: `${formatNumber(5, locale)}+` },
  ] as const;
  const householdSizeOptions: readonly SplitButtonOption[] = householdSizeChoices.map(({ id, label }) => ({ id, label }));
  const selectedHouseholdSize = householdSizeChoices.find(({ value }) => value === draft.householdSize);
  if (!selectedHouseholdSize) {
    throw new RangeError(`Unsupported household size: ${draft.householdSize}`);
  }

  const updateField = (field: "name" | "phone" | "householdSize", value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setError("");
  };

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!ALLOWED_AVATAR_TYPES.includes(file.type) || file.size > MAX_AVATAR_SIZE_BYTES) {
      setError(t("profilePhotoInvalid"));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setError(t("profilePhotoReadError"));
    reader.onload = () => {
      const avatarDataUrl = reader.result;
      if (typeof avatarDataUrl !== "string") {
        setError(t("profilePhotoReadError"));
        return;
      }
      setDraft((current) => ({ ...current, avatarDataUrl }));
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (): boolean => {
    if (!privacyConsent.requireConsent()) return false;
    const name = draft.name.trim();
    const phone = draft.phone.trim();
    const normalizedPhone = phone.replace(/[\s()-]/g, "");

    if (!name) {
      setError(t("profileNameRequired"));
      return false;
    }
    if (!/^(?:01\d{9}|\+?8801\d{9}|01X{9})$/i.test(normalizedPhone)) {
      setError(t("profilePhoneInvalid"));
      return false;
    }
    onSave({ ...draft, name, phone });
    privacyConsent.reset();
    return true;
  };
  const submitViaSaveButton = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveButtonRef.current?.click();
  };
  const saveOnEnter = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== "Enter" || !(event.target instanceof HTMLInputElement) || event.target.type === "file") return;
    event.preventDefault();
    saveButtonRef.current?.click();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="profile-edit-overlay" />
        <Dialog.Content className="profile-edit-dialog" aria-describedby="profile-edit-description">
          <header className="profile-edit-header">
            <div>
              <Dialog.Title className="card-title">{t(isEntrepreneur ? "editBusinessProfileTitle" : "editProfileTitle")}</Dialog.Title>
              <Dialog.Description id="profile-edit-description" className="muted">
                {t(isEntrepreneur ? "editBusinessProfileDescription" : "editProfileDescription")}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button className="icon-button profile-edit-close" type="button" aria-label={t("closeProfileEditor")}>
                <X size={20} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </header>

          <form onSubmit={submitViaSaveButton} onKeyDown={saveOnEnter}>
            <div className="profile-edit-body">
              <div className="profile-edit-fields">
                <label className="profile-edit-field">
                  <span>{t(isEntrepreneur ? "businessContactName" : "profileName")}</span>
                  <input
                    className="input profile-edit-input"
                    autoComplete="name"
                    maxLength={80}
                    value={draft.name}
                    onChange={(event) => updateField("name", event.currentTarget.value)}
                  />
                </label>

                <label className="profile-edit-field">
                  <span>{t(isEntrepreneur ? "businessMobileNumber" : "profileMobileNumber")}</span>
                  <input
                    className="input profile-edit-input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={20}
                    value={draft.phone}
                    onChange={(event) => updateField("phone", event.currentTarget.value)}
                  />
                </label>

                {!isEntrepreneur && <div className="profile-edit-field">
                  <span>{t("profileHouseholdSize")}</span>
                  <SplitButton
                    ariaLabel={authT("signupHouseholdSize")}
                    prompt={authT("signupHouseholdSizePrompt")}
                    backLabel={authT("signupHouseholdSizeBack")}
                    options={householdSizeOptions}
                    value={selectedHouseholdSize.id}
                    onValueChange={(optionId) => {
                      const choice = householdSizeChoices.find(({ id }) => id === optionId);
                      if (!choice) throw new RangeError(`Unsupported household-size option: ${optionId}`);
                      updateField("householdSize", choice.value);
                    }}
                  />
                </div>}
              </div>

              <aside className="profile-edit-preview">
                <p className="eyebrow">{t("profilePreview")}</p>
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
                  aria-label={t("profilePhoto")}
                  onChange={handleAvatarChange}
                />
                <button
                  className="button secondary small"
                  type="button"
                  onClick={() => avatarInput.current?.click()}
                >
                  <Camera size={16} aria-hidden="true" />
                  {t("chooseProfilePhoto")}
                </button>
                <p className="profile-edit-photo-note">{t("profilePhotoNote")}</p>
                <strong className="profile-edit-preview-name">{draft.name || t(isEntrepreneur ? "businessContactName" : "profileName")}</strong>
                <span className="profile-edit-preview-detail"><Phone size={15} aria-hidden="true" />{draft.phone}</span>
                {isEntrepreneur
                  ? <span className="profile-edit-preview-detail"><Store size={15} aria-hidden="true" />{t("microEntrepreneurAccount")}</span>
                  : <span className="profile-edit-preview-detail"><Users size={15} aria-hidden="true" />{t("householdOf", { size: draft.householdSize })}</span>}
              </aside>
            </div>

            {error && <p className="profile-edit-error" role="alert">{error}</p>}
            {privacyConsent.field}

            <footer className="profile-edit-footer">
              <button className="button secondary" type="button" onClick={onClose}>{t("cancelProfileEdit")}</button>
              <SaveToggle
                ref={saveButtonRef}
                type="submit"
                idleText={t("saveProfileChanges")}
                savedText={t("profileSaved")}
                onSave={handleSave}
                onStatusChange={(status) => { if (status === "saved") onClose(); }}
              />
            </footer>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
