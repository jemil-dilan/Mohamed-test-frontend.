import { describe, expect, it } from "vitest";

import {
  addLine,
  cartCount,
  cartTotal,
  clampQuantity,
  removeLine,
  setQuantity,
  type CartLine,
} from "./cart-utils";

const keyboard = { productId: 1, name: "Clavier", price: 89.9, stock: 5 };
const mouse = { productId: 2, name: "Souris", price: 49.9, stock: 10 };

describe("addLine", () => {
  it("ajoute un nouveau produit avec la quantité demandée", () => {
    const lines = addLine([], keyboard, 2);

    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ productId: 1, quantity: 2 });
  });

  it("fusionne les lignes du même produit sans dépasser le stock", () => {
    let lines = addLine([], keyboard, 4);
    lines = addLine(lines, keyboard, 4);

    expect(lines).toHaveLength(1);
    expect(lines[0].quantity).toBe(5);
  });

  it("ignore un produit en rupture de stock", () => {
    const lines = addLine([], { ...keyboard, stock: 0 });

    expect(lines).toEqual([]);
  });

  it("met à jour le prix et le stock si le produit a changé", () => {
    const lines = addLine(addLine([], keyboard, 1), { ...keyboard, price: 79.9, stock: 20 }, 1);

    expect(lines[0].price).toBe(79.9);
    expect(lines[0].stock).toBe(20);
  });
});

describe("setQuantity / removeLine", () => {
  const lines: CartLine[] = [{ ...keyboard, quantity: 2 }];

  it("borne la quantité haute au stock disponible", () => {
    expect(setQuantity(lines, 1, 12)[0].quantity).toBe(5);
  });

  it("retire la ligne quand la quantité passe à zéro ou moins", () => {
    expect(setQuantity(lines, 1, 0)).toEqual([]);
    expect(setQuantity(lines, 1, -3)).toEqual([]);
    expect(removeLine(lines, 1)).toEqual([]);
  });
});

describe("cartTotal / cartCount", () => {
  it("calcule un total arrondi au centime", () => {
    const lines = addLine(addLine([], keyboard, 3), mouse, 1);

    expect(cartTotal(lines)).toBe(319.6);
    expect(cartCount(lines)).toBe(4);
  });

  it("retourne zéro pour un panier vide", () => {
    expect(cartTotal([])).toBe(0);
    expect(cartCount([])).toBe(0);
  });
});

describe("clampQuantity", () => {
  it("plafonne à 99 même si le stock est plus élevé", () => {
    expect(clampQuantity(500, 1000)).toBe(99);
  });
});
