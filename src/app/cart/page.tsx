"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ProductMonogram } from "@/components/ProductMonogram";
import { Alert, EmptyState } from "@/components/ui";
import { MinusIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { ApiError, createOrder } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const router = useRouter();
  const { user, token } = useAuth();
  const { lines, total, count, ready, updateQuantity, remove, clear } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = async () => {
    setError(null);

    if (!user || !token) {
      router.push("/login?next=/cart");
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder(
        token,
        lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
      );
      clear();
      router.push(`/orders?created=${order.id}`);
    } catch (err: unknown) {
      setError(
        err instanceof ApiError
          ? err.message
          : "La commande n'a pas pu être enregistrée. Réessayez.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready) {
    return (
      <div className="container">
        <div className="page-loader" role="status">
          <span className="spinner" aria-hidden="true" />
          <p>Chargement du panier…</p>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">Panier</span>
            <h1>Votre panier est vide.</h1>
          </div>
        </div>
        <EmptyState
          title="Aucun article pour le moment"
          description="Parcourez le catalogue et ajoutez les produits qui vous intéressent. Le stock affiché est celui du serveur."
          action={
            <Link href="/" className="btn btn-primary">
              Découvrir le catalogue
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <span className="eyebrow">Panier</span>
          <h1>Votre sélection.</h1>
          <p>
            {count} article{count > 1 ? "s" : ""} — les prix et les stocks sont vérifiés à nouveau au
            moment de la commande.
          </p>
        </div>
        <Link href="/" className="btn btn-ghost btn-sm">
          Continuer mes achats
        </Link>
      </div>

      {error && <Alert>{error}</Alert>}

      <div className="cart-layout">
        <section className="cart-list" aria-label="Articles du panier">
          {lines.map((line) => (
            <div className="cart-line" key={line.productId}>
              <ProductMonogram name={line.name} size="sm" />
              <div>
                <div className="cart-line-name">{line.name}</div>
                <div className="cart-line-unit">
                  {formatPrice(line.price)} l&apos;unité · {line.stock} en stock
                </div>
              </div>
              <div className="stepper" aria-label={`Quantité pour ${line.name}`}>
                <button
                  type="button"
                  onClick={() => updateQuantity(line.productId, line.quantity - 1)}
                  aria-label="Diminuer la quantité"
                >
                  <MinusIcon />
                </button>
                <span aria-live="polite">{line.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(line.productId, line.quantity + 1)}
                  disabled={line.quantity >= Math.min(line.stock, 99)}
                  aria-label="Augmenter la quantité"
                >
                  <PlusIcon />
                </button>
              </div>
              <div className="cart-line-total">{formatPrice(line.price * line.quantity)}</div>
              <button
                type="button"
                className="icon-button"
                onClick={() => remove(line.productId)}
                aria-label={`Retirer ${line.name} du panier`}
              >
                <TrashIcon />
              </button>
            </div>
          ))}
        </section>

        <aside className="summary" aria-label="Récapitulatif">
          <h2>Récapitulatif</h2>
          <div className="summary-row">
            <span>Sous-total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="summary-row">
            <span>Livraison</span>
            <span>Offerte</span>
          </div>
          <div className="summary-row is-total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={checkout}
            disabled={submitting}
          >
            {submitting ? "Validation…" : user ? "Valider la commande" : "Se connecter pour commander"}
          </button>

          <p className="summary-note">
            Commande enregistrée avec le statut « En attente ». Vous pourrez l&apos;annuler depuis la
            page « Mes commandes » : le stock sera alors restitué.
          </p>
        </aside>
      </div>
    </div>
  );
}
