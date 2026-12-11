import { formatStatus } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

const TONES: Record<OrderStatus, string> = {
  EN_ATTENTE: "pending",
  PAYEE: "paid",
  ANNULEE: "cancelled",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`status-badge status-${TONES[status] ?? "pending"}`}>{formatStatus(status)}</span>;
}
