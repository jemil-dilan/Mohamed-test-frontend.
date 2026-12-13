"use client";

import { useEffect, useRef, useState } from "react";

import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { CheckIcon } from "./icons";
import { ProductMonogram } from "./ProductMonogram";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    add(product);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className={`product-card${outOfStock ? " is-out" : ""}`}>
      <ProductMonogram name={product.name} />
      <div className="product-body">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description ?? "Sans description."}</p>
        <div className="product-foot">
          <div className="product-price">
            <strong>{formatPrice(product.price)}</strong>
            <span className={`stock-note${outOfStock ? " is-low" : ""}`}>
              {outOfStock ? "Rupture de stock" : `${product.stock} en stock`}
            </span>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${added ? "btn-success" : "btn-primary"}`}
            onClick={handleAdd}
            disabled={outOfStock}
            aria-live="polite"
          >
            {added ? (
              <>
                <CheckIcon /> Ajouté
              </>
            ) : (
              "Ajouter"
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
