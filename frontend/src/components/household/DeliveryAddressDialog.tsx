"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { demoAreas } from "@/mock/demo-scenario";
import type { HouseholdProfile } from "@/store/demo-store";
import { SearchableAreaDropdown, type SearchableAreaOption } from "@/components/shared/SearchableAreaDropdown";
import { SaveToggle } from "@/components/shared/SaveToggle";
import { AnimatedMapPicker, type MapPoint } from "@/components/shared/AnimatedMapPicker";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";

type DeliveryAddressChanges = Pick<HouseholdProfile, "areaId" | "deliveryAddress" | "deliveryMapPoint">;

type DeliveryAddressDialogProps = {
  isOpen: boolean;
  profile: HouseholdProfile;
  onClose: () => void;
  onSave: (changes: DeliveryAddressChanges) => void;
};

export function DeliveryAddressDialog({ isOpen, profile, onClose, onSave }: DeliveryAddressDialogProps) {
  const t = useTranslations("buyer");
  const authT = useTranslations("auth");
  const sharedT = useTranslations();
  const privacyConsent = usePrivacyConsent(sharedT("privacyPurposeDeliveryAddress"));
  const areaOptions: readonly SearchableAreaOption[] = demoAreas.map((area) => ({
    id: area.id,
    label: t("profileAreaOption", {
      area: area.id === "mirpur-10" ? t("areas.mirpur") : t("areas.mohammadpur"),
    }),
  }));
  const [draft, setDraft] = useState<DeliveryAddressChanges>({
    areaId: profile.areaId,
    deliveryAddress: profile.deliveryAddress,
    deliveryMapPoint: profile.deliveryMapPoint,
  });
  const [error, setError] = useState("");
  const saveButtonRef = useRef<HTMLButtonElement>(null);

  const updateArea = (value: string) => {
    const area = demoAreas.find((candidate) => candidate.id === value);
    if (!area) throw new RangeError(`Unsupported demo area: ${value}`);
    setDraft({ areaId: area.id, deliveryAddress: "", deliveryMapPoint: null });
    setError("");
  };

  const selectMapPoint = (deliveryMapPoint: MapPoint) => {
    const areaName = draft.areaId === "mirpur-10" ? t("areas.mirpur") : t("areas.mohammadpur");
    const deliveryAddress = t("profileMapAddress", { area: areaName });
    setDraft((current) => ({
      ...current,
      deliveryAddress,
      deliveryMapPoint,
    }));
    setError("");
  };

  const handleSave = (): boolean => {
    if (!privacyConsent.requireConsent()) return false;
    const deliveryAddress = draft.deliveryAddress.trim();
    if (!deliveryAddress) {
      setError(t("profileAddressRequired"));
      return false;
    }
    onSave({ ...draft, deliveryAddress });
    privacyConsent.reset();
    return true;
  };
  const submitViaSaveButton = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveButtonRef.current?.click();
  };
  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="profile-edit-overlay" />
        <Dialog.Content className="profile-edit-dialog delivery-address-edit-dialog" aria-describedby="delivery-address-edit-description">
          <header className="profile-edit-header">
            <div>
              <Dialog.Title className="card-title">{t("editDeliveryAddressTitle")}</Dialog.Title>
              <Dialog.Description id="delivery-address-edit-description" className="muted">
                {t("editDeliveryAddressDescription")}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button className="icon-button profile-edit-close" type="button" aria-label={t("closeDeliveryAddressEditor")}>
                <X size={20} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </header>

          <form onSubmit={submitViaSaveButton}>
            <div className="delivery-address-edit-body">
              <div className="profile-edit-fields">
                <div className="profile-edit-field">
                  <span>{t("profileDeliveryArea")}</span>
                  <SearchableAreaDropdown
                    ariaLabel={t("profileDeliveryArea")}
                    options={areaOptions}
                    value={draft.areaId}
                    placeholder={t("profileDeliveryArea")}
                    searchPlaceholder={authT("signupAreaSearch")}
                    noResultsLabel={authT("signupAreaNoResults")}
                    onValueChange={updateArea}
                  />
                </div>

                <label className="profile-edit-field">
                  <span>{t("profileDeliveryAddress")}</span>
                  <textarea
                    className="input profile-edit-input profile-edit-textarea"
                    autoComplete="street-address"
                    maxLength={240}
                    placeholder={t("profileAddressPlaceholder")}
                    value={draft.deliveryAddress}
                    onChange={(event) => {
                      const deliveryAddress = event.currentTarget.value;
                      setDraft((current) => ({ ...current, deliveryAddress }));
                      setError("");
                    }}
                  />
                </label>

                <AnimatedMapPicker
                  area={draft.areaId === "mirpur-10" ? t("areas.mirpur") : t("areas.mohammadpur")}
                  point={draft.deliveryMapPoint}
                  help={t("profileMapHelp")}
                  openLabel={t("profileMapOpen")}
                  closeLabel={t("profileMapClose")}
                  canvasLabel={t("profileMapCanvasLabel", { area: "{area}" })}
                  selectedLabel={t("profileMapPinSelected")}
                  onSelect={selectMapPoint}
                />
              </div>
            </div>

            {error && <p className="profile-edit-error" role="alert">{error}</p>}
            {privacyConsent.field}

            <footer className="profile-edit-footer">
              <button className="button secondary" type="button" onClick={onClose}>{t("cancelProfileEdit")}</button>
              <SaveToggle
                ref={saveButtonRef}
                type="submit"
                idleText={t("saveDeliveryAddress")}
                savedText={t("deliveryAddressSaved")}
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
