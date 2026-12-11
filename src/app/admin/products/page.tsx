"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { RequireAuth } from "@/components/RequireAuth";
import { Alert, PageLoader } from "@/components/ui";
import { ApiError, createProduct, deleteProduct, listProducts, updateProduct } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import type { Product, ProductPayload } from "@/lib/types";

const EMPTY_FORM = { name: "", description: "", price: "", stock: "" };

function AdminProductsView() {
  const { token } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async (searchTerm: string) => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const result = await listProducts({ search: searchTerm, page: 0, size: 50 });
        setProducts(result.content);
      } catch (err: unknown) {
        setError(err instanceof ApiError ? err.message : "Impossible de charger les produits.");
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  useEffect(() => {
    const timer = setTimeout(() => void load(search), search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFieldErrors({});
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description ?? "",
      price: String(product.price),
      stock: String(product.stock),
    });
    setFieldErrors({});
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validate = (): ProductPayload | null => {
    const errors: Record<string, string> = {};
    const name = form.name.trim();
    const price = Number(form.price.replace(",", "."));
    const stock = Number(form.stock);

    if (!name) errors.name = "Le nom est obligatoire.";
    if (!Number.isFinite(price) || price <= 0) errors.price = "Le prix doit être supérieur à 0.";
    if (!Number.isInteger(stock) || stock < 0) errors.stock = "Le stock doit être un entier positif ou nul.";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return null;

    return {
      name,
      description: form.description.trim(),
      price: Math.round(price * 100) / 100,
      stock,
    };
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    const payload = validate();
    if (!payload) return;

    setSaving(true);
    setError(null);
    setNotice(null);
    setFieldErrors({});

    try {
      if (editingId) {
        await updateProduct(token, editingId, payload);
        setNotice(`« ${payload.name} » a été mis à jour.`);
      } else {
        await createProduct(token, payload);
        setNotice(`« ${payload.name} » a été ajouté au catalogue.`);
      }
      resetForm();
      await load(search);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError("L'enregistrement a échoué.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!token) return;
    const confirmed = window.confirm(
      `Supprimer « ${product.name} » du catalogue ? Cette action est définitive.`,
    );
    if (!confirmed) return;

    setError(null);
    setNotice(null);
    try {
      await deleteProduct(token, product.id);
      if (editingId === product.id) resetForm();
      setNotice(`« ${product.name} » a été supprimé.`);
      await load(search);
    } catch (err: unknown) {
      setError(
        err instanceof ApiError
          ? err.message
          : "La suppression a échoué. Le produit est peut-être utilisé par une commande.",
      );
    }
  };

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <span className="eyebrow">Administration</span>
          <h1>Gestion du catalogue.</h1>
          <p>
            Créez, modifiez ou retirez des produits. Les changements sont visibles immédiatement sur
            le catalogue public.
          </p>
        </div>
        <div className="head-meta">Accès réservé au rôle ADMIN</div>
      </div>

      {notice && <Alert tone="success">{notice}</Alert>}
      {error && <Alert>{error}</Alert>}

      <div className="admin-layout">
        <form className="panel form-stack" onSubmit={onSubmit} noValidate>
          <div className="admin-panel-head">
            <h2>{editingId ? "Modifier le produit" : "Nouveau produit"}</h2>
            {editingId && (
              <button type="button" className="btn-link" onClick={resetForm}>
                Annuler
              </button>
            )}
          </div>

          <label className="field">
            <span>Nom</span>
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Clavier mécanique compact"
              aria-invalid={Boolean(fieldErrors.name)}
            />
            {fieldErrors.name && <small className="field-error">{fieldErrors.name}</small>}
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Quelques lignes pour présenter le produit…"
              rows={4}
            />
            {fieldErrors.description && (
              <small className="field-error">{fieldErrors.description}</small>
            )}
          </label>

          <div className="form-grid-2">
            <label className="field">
              <span>Prix (€)</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                placeholder="89.90"
                aria-invalid={Boolean(fieldErrors.price)}
              />
              {fieldErrors.price && <small className="field-error">{fieldErrors.price}</small>}
            </label>

            <label className="field">
              <span>Stock</span>
              <input
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.stock}
                onChange={(event) => setForm({ ...form, stock: event.target.value })}
                placeholder="25"
                aria-invalid={Boolean(fieldErrors.stock)}
              />
              {fieldErrors.stock && <small className="field-error">{fieldErrors.stock}</small>}
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
            {saving ? "Enregistrement…" : editingId ? "Enregistrer les modifications" : "Ajouter au catalogue"}
          </button>
        </form>

        <section aria-label="Produits du catalogue">
          <label className="field" style={{ marginBottom: 14 }}>
            <span>Rechercher</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Filtrer par nom…"
            />
          </label>

          {loading ? (
            <PageLoader label="Chargement des produits…" />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Produit</th>
                    <th scope="col" style={{ textAlign: "right" }}>
                      Prix
                    </th>
                    <th scope="col" style={{ textAlign: "right" }}>
                      Stock
                    </th>
                    <th scope="col" style={{ textAlign: "right" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <span className="cell-name">{product.name}</span>
                        <span className="cell-desc">{product.description ?? "Sans description"}</span>
                      </td>
                      <td className="cell-num">{formatPrice(product.price)}</td>
                      <td className="cell-num">
                        {product.stock === 0 ? (
                          <span className="status-badge status-cancelled">Rupture</span>
                        ) : (
                          product.stock
                        )}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => startEdit(product)}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => void handleDelete(product)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", color: "var(--muted)" }}>
                        Aucun produit ne correspond à cette recherche.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <RequireAuth adminOnly>
      <AdminProductsView />
    </RequireAuth>
  );
}
