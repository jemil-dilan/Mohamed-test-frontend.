"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { StatusBadge } from "@/components/StatusBadge";
import { RequireAuth } from "@/components/RequireAuth";
import { Alert, EmptyState, PageLoader, Pagination } from "@/components/ui";
import { ApiError, cancelOrder, listOrders } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order, PageResponse } from "@/lib/types";

function OrdersView() {
  const params = useSearchParams();
  const createdId = params.get("created");
  const { token } = useAuth();

  const [data, setData] = useState<PageResponse<Order> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    createdId ? `Commande #${createdId} créée avec succès.` : null,
  );
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const load = useCallback(
    async (targetPage: number) => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        setData(await listOrders(token, targetPage, 10));
      } catch (err: unknown) {
        setError(err instanceof ApiError ? err.message : "Impossible de charger vos commandes.");
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  useEffect(() => {
    void load(page);
  }, [load, page]);

  const handleCancel = async (order: Order) => {
    if (!token) return;
    const confirmed = window.confirm(
      `Annuler la commande #${order.id} ? Les produits seront remis en stock.`,
    );
    if (!confirmed) return;

    setCancellingId(order.id);
    setError(null);
    setNotice(null);
    try {
      const updated = await cancelOrder(token, order.id);
      setData((current) =>
        current
          ? {
              ...current,
              content: current.content.map((item) => (item.id === updated.id ? updated : item)),
            }
          : current,
      );
      setNotice(`Commande #${updated.id} annulée, le stock a été restitué.`);
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : "L'annulation a échoué.");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <span className="eyebrow">Mes commandes</span>
          <h1>Historique des commandes.</h1>
          <p>
            Suivez le statut de chaque commande. Tant qu&apos;elle est en attente, vous pouvez
            l&apos;annuler et le stock est immédiatement restitué.
          </p>
        </div>
        <Link href="/" className="btn btn-ghost btn-sm">
          Retour au catalogue
        </Link>
      </div>

      {notice && <Alert tone="success">{notice}</Alert>}
      {error && <Alert>{error}</Alert>}

      {loading ? (
        <PageLoader label="Chargement de vos commandes…" />
      ) : !data || data.content.length === 0 ? (
        !error && (
          <EmptyState
            title="Aucune commande pour l'instant"
            description="Votre première commande apparaîtra ici, avec son statut et son détail."
            action={
              <Link href="/" className="btn btn-primary">
                Parcourir le catalogue
              </Link>
            }
          />
        )
      ) : (
        <>
          {data.content.map((order) => (
            <article className="order-card" key={order.id}>
              <header className="order-head">
                <div>
                  <div className="order-ref">Commande #{order.id}</div>
                  <div className="order-date">{formatDate(order.createdAt)}</div>
                </div>
                <StatusBadge status={order.status} />
              </header>

              <ul className="order-items">
                {order.items.map((item) => (
                  <li className="order-item" key={`${order.id}-${item.productId}`}>
                    <span>
                      <strong>{item.quantity} ×</strong> {item.productName}
                    </span>
                    <span>{formatPrice(item.subtotal)}</span>
                  </li>
                ))}
              </ul>

              <footer className="order-foot">
                <div className="order-total">
                  Total<strong>{formatPrice(order.totalAmount)}</strong>
                </div>
                {order.status === "EN_ATTENTE" && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleCancel(order)}
                    disabled={cancellingId === order.id}
                  >
                    {cancellingId === order.id ? "Annulation…" : "Annuler la commande"}
                  </button>
                )}
              </footer>
            </article>
          ))}

          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<PageLoader label="Chargement…" />}>
        <OrdersView />
      </Suspense>
    </RequireAuth>
  );
}
