import type { WholesalerDocumentStatus } from "@/mock/wholesaler";

export type VerificationDocumentStatus = Exclude<WholesalerDocumentStatus, "not-submitted">;

type VerificationStatusBadgeProps = {
  status: VerificationDocumentStatus;
  label: string;
};

const statusClassNames: Record<VerificationDocumentStatus, string> = {
  "in-progress": "verification-status-in-progress",
  cancelled: "verification-status-cancelled",
  done: "verification-status-done",
};

export function VerificationStatusBadge({ status, label }: VerificationStatusBadgeProps) {
  return (
    <span className={`verification-status-badge ${statusClassNames[status]}`} data-status={status}>
      <span className="verification-status-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
