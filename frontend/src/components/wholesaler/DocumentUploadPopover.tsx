"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Check, File, FileImage, FileText, Upload, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useDemoStore } from "@/store/demo-store";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";
import { apiRequest } from "@/lib/api/client";

type PopoverPosition = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: "above" | "below";
};

type UploadItem = {
  id: string;
  name: string;
  size: number;
  kind: "image" | "document" | "generic";
  progress: number;
  status: "uploading" | "done";
};

type DocumentUploadPopoverProps = {
  documentLabel: string;
  showTrigger: boolean;
  onUploadStarted: () => void;
  onUploadComplete: () => void;
  onUploadCancelled: () => void;
};

function getFileKind(file: File): UploadItem["kind"] {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (file.type.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(extension ?? "")) {
    return "image";
  }
  if (
    file.type === "application/pdf"
    || file.type.startsWith("text/")
    || ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "csv", "txt"].includes(extension ?? "")
  ) {
    return "document";
  }
  return "generic";
}

function UploadFileIcon({ kind }: { kind: UploadItem["kind"] }) {
  if (kind === "image") return <FileImage size={18} aria-hidden="true" />;
  if (kind === "document") return <FileText size={18} aria-hidden="true" />;
  return <File size={18} aria-hidden="true" />;
}

export function DocumentUploadPopover({
  documentLabel,
  showTrigger,
  onUploadStarted,
  onUploadComplete,
  onUploadCancelled,
}: DocumentUploadPopoverProps) {
  const t = useTranslations("wholesaler");
  const consentT = useTranslations();
  const {
    field: privacyConsentField,
    requireConsent,
    reset: resetConsent,
  } = usePrivacyConsent(consentT("privacyPurposeVerification"));
  const locale = useDemoStore((state) => state.locale);
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [position, setPosition] = useState<PopoverPosition | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const completionNotifiedRef = useRef(false);
  const hasUploadingFiles = uploads.some((item) => item.status === "uploading");
  const popoverId = useId();
  const numberFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });

  const updatePosition = useCallback(() => {
    const anchor = triggerRef.current ?? rootRef.current?.parentElement;
    if (!anchor) return;
    const bounds = anchor.getBoundingClientRect();
    const viewportPadding = 12;
    const gap = 8;
    const width = Math.max(1, Math.min(390, window.innerWidth - viewportPadding * 2));
    const maxHeight = Math.min(480, Math.max(1, window.innerHeight - viewportPadding * 2));
    const estimatedHeight = Math.min(popoverRef.current?.scrollHeight ?? 460, maxHeight);
    const spaceBelow = Math.max(0, window.innerHeight - bounds.bottom - gap - viewportPadding);
    const spaceAbove = Math.max(0, bounds.top - gap - viewportPadding);
    const placement = spaceBelow >= estimatedHeight || spaceBelow >= spaceAbove ? "below" : "above";
    const availableHeight = Math.max(1, Math.min(maxHeight, placement === "below" ? spaceBelow : spaceAbove));
    const maxLeft = Math.max(0, window.innerWidth - width - viewportPadding);
    const left = Math.min(maxLeft, Math.max(viewportPadding, bounds.right - width));
    const requestedTop = placement === "below" ? bounds.bottom + gap : bounds.top - availableHeight - gap;
    const maxTop = Math.max(viewportPadding, window.innerHeight - viewportPadding - availableHeight);
    const top = Math.min(maxTop, Math.max(viewportPadding, requestedTop));
    setPosition({ top, left, width, maxHeight: availableHeight, placement });
  }, []);

  const closePopover = useCallback(() => {
    setIsOpen(false);
    setPosition(null);
  }, []);

  const openPopover = () => {
    updatePosition();
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node
        && !rootRef.current?.contains(event.target)
        && !popoverRef.current?.contains(event.target)
      ) {
        closePopover();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePopover();
        triggerRef.current?.focus();
      }
    };
    const handleViewportChange = () => updatePosition();
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
    updatePosition();
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [closePopover, isOpen, updatePosition]);

  useEffect(() => {
    if (!hasUploadingFiles) return;
    const intervalId = window.setInterval(() => {
      setUploads((current) => current.map((item) => {
        if (item.status === "done") return item;
        const progress = Math.min(item.progress + 5, 100);
        return { ...item, progress, status: progress === 100 ? "done" : "uploading" };
      }));
    }, 120);
    return () => window.clearInterval(intervalId);
  }, [hasUploadingFiles]);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList?.length) return;
    if (!requireConsent()) return;
    const items = Array.from(fileList, (file): UploadItem => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      kind: getFileKind(file),
      progress: 0,
      status: "uploading",
    }));
    completionNotifiedRef.current = false;
    onUploadStarted();
    setUploads((current) => [...current, ...items]);

    void Promise.all(
      Array.from(fileList).map(async (file, index) => {
        const form = new FormData();
        form.set("file", file);
        try {
          await apiRequest<{ id: number; status: string }>(`/verification/documents?category=${encodeURIComponent(documentLabel)}`, {
            method: "POST",
            body: form,
          });
          setUploads((current) =>
            current.map((item) =>
              item.id === items[index].id
                ? { ...item, progress: 100, status: "done" }
                : item,
            ),
          );
        } catch {
          setUploads((current) =>
            current.filter((item) => item.id !== items[index].id),
          );
        }
      }),
    ).then(() => {
      setUploads((current) => {
        if (!current.length) onUploadCancelled();
        return current;
      });
    });
  };

  const removeUpload = (uploadId: string) => {
    const removing = uploads.find(({ id }) => id === uploadId);
    if (!removing) return;
    const hasOtherUploading = uploads.some(({ id, status }) => id !== uploadId && status === "uploading");
    const hasOtherCompleted = uploads.some(({ id, status }) => id !== uploadId && status === "done");
    setUploads((current) => current.filter(({ id }) => id !== uploadId));
    if (removing.status === "uploading" && !hasOtherUploading && !hasOtherCompleted) {
      onUploadCancelled();
    }
  };

  useEffect(() => {
    if (!uploads.length || hasUploadingFiles || completionNotifiedRef.current) return;
    completionNotifiedRef.current = true;
    const completionTimer = window.setTimeout(() => {
      closePopover();
      onUploadComplete();
      resetConsent();
    }, 600);
    return () => window.clearTimeout(completionTimer);
  }, [closePopover, hasUploadingFiles, onUploadComplete, resetConsent, uploads]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${numberFormat.format(bytes)} B`;
    if (bytes < 1024 * 1024) return `${numberFormat.format(bytes / 1024)} KB`;
    return `${numberFormat.format(bytes / (1024 * 1024))} MB`;
  };

  return (
    <div className="wholesaler-document-upload" ref={rootRef}>
      {showTrigger && (
        <button
          ref={triggerRef}
          className="icon-button wholesaler-document-upload-trigger"
          type="button"
          aria-label={t("uploadSpecificDocument", { document: documentLabel })}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={popoverId}
          onClick={() => { if (isOpen) closePopover(); else openPopover(); }}
        >
          <Upload size={19} aria-hidden="true" />
        </button>
      )}
      {typeof document !== "undefined" && createPortal(
        <MotionConfig reducedMotion="user">
          <AnimatePresence initial={false}>
            {isOpen && position && (
              <motion.div
                ref={popoverRef}
                id={popoverId}
                className="wholesaler-document-upload-popover"
                role="dialog"
                aria-label={t("uploadPopoverTitle", { document: documentLabel })}
                data-placement={position.placement}
                style={{
                  position: "fixed",
                  top: position.top,
                  left: position.left,
                  width: position.width,
                  maxHeight: position.maxHeight,
                  overflowY: "auto",
                }}
                initial={{ opacity: 0, y: position.placement === "below" ? -8 : 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: position.placement === "below" ? -8 : 8, scale: 0.96 }}
                transition={{ type: "spring", damping: 24, stiffness: 280 }}
              >
                <div className="wholesaler-upload-popover-heading">
                  <div>
                    <h3>{t("uploadPopoverTitle", { document: documentLabel })}</h3>
                    <p>{t("uploadDemoOnly")}</p>
                  </div>
                  <button
                    className="icon-button"
                    type="button"
                    aria-label={t("closeUploadPopover")}
                    onClick={closePopover}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>

                {privacyConsentField}
                <input
                  ref={inputRef}
                  className="sr-only"
                  type="file"
                  multiple
                  aria-label={t("uploadSpecificDocument", { document: documentLabel })}
                  onChange={(event) => {
                    addFiles(event.currentTarget.files);
                    event.currentTarget.value = "";
                  }}
                />
                <button
                  className={`wholesaler-upload-dropzone${isDragging ? " is-dragging" : ""}`}
                  type="button"
                  onClick={() => {
                    if (!requireConsent()) return;
                    inputRef.current?.click();
                  }}
                  onDragEnter={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={(event) => {
                    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                      setIsDragging(false);
                    }
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    setIsDragging(false);
                    addFiles(event.dataTransfer.files);
                  }}
                >
                  <Upload size={24} aria-hidden="true" />
                  <strong>{t("uploadDropzoneTitle", { document: documentLabel })}</strong>
                  <span>{t("uploadDropzoneHint")}</span>
                </button>

                {uploads.length > 0 && (
                  <ul className="wholesaler-upload-list" aria-label={t("uploadFileList")}>
                    {uploads.map((item) => (
                      <li
                        className="wholesaler-upload-file"
                        key={item.id}
                        data-upload-file={item.name}
                        data-upload-status={item.status}
                      >
                        <span className={`wholesaler-upload-file-icon is-${item.kind}`}>
                          <UploadFileIcon kind={item.kind} />
                        </span>
                        <div className="wholesaler-upload-file-details">
                          <div className="wholesaler-upload-file-heading">
                            <div>
                              <strong title={item.name}>{item.name}</strong>
                              <span>{formatFileSize(item.size)} · {t(item.status === "done" ? "uploadComplete" : "uploading")}</span>
                            </div>
                            {item.status === "done" ? (
                              <Check className="wholesaler-upload-complete-icon" size={18} aria-label={t("uploadComplete")} />
                            ) : (
                              <button
                                className="wholesaler-upload-remove"
                                type="button"
                                aria-label={t("removeUpload", { file: item.name })}
                                onClick={() => removeUpload(item.id)}
                              >
                                <X size={16} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                          {item.status === "uploading" && (
                            <div
                              className="wholesaler-upload-progress"
                              role="progressbar"
                              aria-label={t("uploadingFile", { file: item.name })}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={item.progress}
                            >
                              <span style={{ width: `${item.progress}%` }} />
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </MotionConfig>,
        document.body,
      )}
    </div>
  );
}
