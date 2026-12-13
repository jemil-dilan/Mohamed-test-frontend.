"use client";

import { useEffect, useMemo, useState } from "react";

import { ProductCard } from "@/components/ProductCard";
import { SearchIcon } from "@/components/icons";
import { Alert, EmptyState, Pagination, ProductSkeleton } from "@/components/ui";
import { ApiError, listProducts } from "@/lib/api";
import type { PageResponse, Product } from "@/lib/types";

const PAGE_SIZE = 12;

function validPrice(value: string): string | undefined {
  const normalized = value.replace(",", ".").trim();
  if (!normalized) return undefined;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? normalized : undefined;
}

export default function CatalogPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(0);

  const [data, setData] = useState<PageResponse<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Recherche « instantanée » mais sans une requête par frappe.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Tout changement de filtre ramène à la première page.
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, minPrice, maxPrice]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    listProducts({
      search: debouncedSearch,
      minPrice: validPrice(minPrice),
      maxPrice: validPrice(maxPrice),
      page,
      size: PAGE_SIZE,
    })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Impossible de charger le catalogue.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, minPrice, maxPrice, page, reloadKey]);

  const products = useMemo(() => data?.content ?? [], [data]);
  const hasFilters = search !== "" || minPrice !== "" || maxPrice !== "";

  const resetFilters = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <span className="eyebrow">Catalogue</span>
          <h1>L&apos;essentiel pour bien s&apos;équiper.</h1>
          <p>
            Une sélection courte et lisible : chaque produit indique son prix et le stock réellement
            disponible. Ajoutez au panier, puis validez votre commande.
          </p>
        </div>
        {data && !loading && (
          <div className="head-meta">
            {data.totalElements} produit{data.totalElements > 1 ? "s" : ""}
          </div>
        )}
      </div>

      <form
        className="filters"
        onSubmit={(event) => event.preventDefault()}
        role="search"
        aria-label="Filtrer le catalogue"
      >
        <label className="field search-field">
          <span className="visually-hidden">Rechercher un produit</span>
          <SearchIcon />
          <input
            type="search"
            placeholder="Rechercher un produit…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Rechercher un produit par nom"
          />
        </label>
        <label className="field">
          <span>Prix min</span>
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="0 €"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Prix max</span>
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="500 €"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
          />
        </label>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={resetFilters}
          disabled={!hasFilters}
        >
          Réinitialiser
        </button>
      </form>

      {error && (
        <Alert
          action={
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Réessayer
            </button>
          }
        >
          <strong>Le catalogue n&apos;est pas disponible.</strong> {error}
        </Alert>
      )}

      {loading ? (
        <div className="products-grid" aria-busy="true" aria-label="Chargement du catalogue">
          {Array.from({ length: PAGE_SIZE }).map((_, index) => (
            <ProductSkeleton key={index} />
          ))}
        </div>
      ) : !error && products.length === 0 ? (
        <EmptyState
          title="Aucun produit ne correspond à votre recherche"
          description="Essayez un autre mot-clé ou élargissez la fourchette de prix. Le catalogue est mis à jour par un administrateur."
          action={
            hasFilters ? (
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                Effacer les filtres
              </button>
            ) : undefined
          }
        />
      ) : (
        !error && (
          <>
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            {data && (
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                onChange={(nextPage) => {
                  setPage(nextPage);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            )}
          </>
        )
      )}
    </div>
  );
}
