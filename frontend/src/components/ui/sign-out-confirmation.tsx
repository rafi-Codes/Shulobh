"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";

export function SignOutConfirmation({ onConfirm }: { onConfirm: () => void }) {
  const t = useTranslations("shared");

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button className="button secondary full sign-out-trigger" type="button">
          {t("signOut")}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="sign-out-dialog-overlay" />
        <Dialog.Content className="card sign-out-dialog">
          <div className="sign-out-dialog-icon"><LogOut size={22} aria-hidden="true" /></div>
          <Dialog.Title className="card-title">{t("signOutConfirmationTitle")}</Dialog.Title>
          <Dialog.Description className="muted">{t("signOutConfirmationDescription")}</Dialog.Description>
          <div className="sign-out-dialog-actions">
            <Dialog.Close asChild>
              <button className="button secondary" type="button">{t("cancelAction")}</button>
            </Dialog.Close>
            <Dialog.Close asChild>
              <button className="button" type="button" onClick={onConfirm}>{t("confirmSignOut")}</button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
