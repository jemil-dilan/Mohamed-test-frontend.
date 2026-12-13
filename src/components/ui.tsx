import type { ReactNode } from "react";

import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "./icons";

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => onChange(page - 1)}
        disabled={page <= 0}
      >
        <ArrowLeftIcon /> Précédent
      </button>
      <span className="pagination-status">
        Page {page + 1} sur {totalPages}
      </span>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages - 1}
      >
        Suivant <ArrowRightIcon />
      </button>
    </nav>
  );
}

export function Alert({
  tone = "error",
  children,
  action,
}: {
  tone?: "error" | "success" | "info";
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={`alert alert-${tone}`} role={tone === "error" ? "alert" : "status"}>
      <span className="alert-icon">{tone === "success" ? <CheckIcon /> : <AlertIcon />}</span>
      <div className="alert-text">{children}</div>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-mark" aria-hidden="true" />
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function PageLoader({ label = "Chargement…" }: { label?: string }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ProductSkeleton() {
  return (
    <div className="product-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-tile" />
      <div className="product-body">
        <div className="skeleton skeleton-line w-60" />
        <div className="skeleton skeleton-line w-90" />
        <div className="skeleton skeleton-line w-40" />
      </div>
    </div>
  );
}
