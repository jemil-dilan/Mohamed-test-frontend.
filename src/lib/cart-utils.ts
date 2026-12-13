/**
 * Logique pure du panier : testable sans React ni navigateur.
 */

export interface CartLine {
  productId: string;
  name: string;
  price: number;
  stock: number;
  quantity: number;
}

export const MAX_QUANTITY_PER_LINE = 99;

export function addLine(lines: CartLine[], product: Omit<CartLine, "quantity">, quantity = 1): CartLine[] {
  if (product.stock <= 0 || quantity <= 0) return lines;

  const existing = lines.find((line) => line.productId === product.productId);
  if (!existing) {
    return [
      ...lines,
      {
        ...product,
        quantity: clampQuantity(quantity, product.stock),
      },
    ];
  }

  return lines.map((line) =>
    line.productId === product.productId
      ? {
          ...line,
          // Le stock peut avoir changé depuis le premier ajout : on garde la valeur la plus fraîche.
          name: product.name,
          price: product.price,
          stock: product.stock,
          quantity: clampQuantity(line.quantity + quantity, product.stock),
        }
      : line,
  );
}

export function setQuantity(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  if (quantity <= 0) return removeLine(lines, productId);

  return lines.map((line) =>
    line.productId === productId
      ? { ...line, quantity: clampQuantity(quantity, line.stock) }
      : line,
  );
}

export function removeLine(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((line) => line.productId !== productId);
}

export function cartTotal(lines: CartLine[]): number {
  return roundMoney(lines.reduce((total, line) => total + line.price * line.quantity, 0));
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((count, line) => count + line.quantity, 0);
}

export function clampQuantity(quantity: number, stock: number): number {
  const max = Math.min(stock, MAX_QUANTITY_PER_LINE);
  return Math.max(1, Math.min(Math.trunc(quantity), max));
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
