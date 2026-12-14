import type { ShipmentStatus } from "../types";

interface ShipmentStatusBadgeProps {
  status: ShipmentStatus;
}

export function ShipmentStatusBadge({ status }: ShipmentStatusBadgeProps) {
  const tone = status === "At risk" ? "risk" : status === "Delayed" ? "delayed" : "track";

  return (
    <span className={`status-pill status-${tone}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}
