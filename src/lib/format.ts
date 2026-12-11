export function formatPrice(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(iso));
}

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  PAYEE: "Payée",
  ANNULEE: "Annulée",
};

export function formatStatus(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

/** Deux caractères à partir du nom du produit, pour le visuel de la carte. */
export function initials(name: string): string {
  const cleaned = name.replace(/[^\p{L}\p{N}\s]/gu, " ").trim();
  if (!cleaned) return "?";
  const first = cleaned[0].toUpperCase();
  const rest = cleaned.slice(1).replace(/\s+/g, "");
  return first + (rest[0]?.toLowerCase() ?? "");
}

const MONOGRAM_HUES = [18, 40, 152, 190, 258, 330];

/** Teinte stable (0-360) dérivée du nom, dans une palette cohérente. */
export function hueFromName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 10_000;
  }
  return MONOGRAM_HUES[hash % MONOGRAM_HUES.length];
}
