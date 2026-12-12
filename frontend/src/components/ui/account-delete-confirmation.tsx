"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Trash2 } from "lucide-react";

type AccountDeleteConfirmationProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  onConfirm?: () => void | Promise<void>;
};

export function AccountDeleteConfirmation({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel,
  confirmLabel,
  onConfirm,
}: AccountDeleteConfirmationProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sign-out-dialog-overlay" />
        <Dialog.Content className="card sign-out-dialog account-delete-dialog">
          <div className="sign-out-dialog-icon account-delete-dialog-icon">
            <Trash2 size={22} aria-hidden="true" />
          </div>
          <Dialog.Title className="card-title">{title}</Dialog.Title>
          <Dialog.Description className="muted">{description}</Dialog.Description>
          <div className="sign-out-dialog-actions">
            <Dialog.Close asChild>
              <button className="button secondary" type="button">{cancelLabel}</button>
            </Dialog.Close>
            <Dialog.Close asChild>
              <button
                className="button danger-button"
                type="button"
                onClick={() => {
                  void onConfirm?.();
                }}
              >
                {confirmLabel}
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
