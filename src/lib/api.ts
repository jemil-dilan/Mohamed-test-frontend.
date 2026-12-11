import type {
  AuthResponse,
  FieldErrors,
  Order,
  PageResponse,
  Product,
  ProductPayload,
} from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors | null;

  constructor(message: string, status: number, fieldErrors: FieldErrors | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
}

async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Impossible de joindre l'API. Vérifiez qu'elle est démarrée et que NEXT_PUBLIC_API_URL est correct.",
      0,
    );
  }

  // Jeton expiré ou révoqué : on prévient l'application pour rediriger vers la connexion.
  if (response.status === 401 && token && typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:expired"));
  }

  if (!response.ok) {
    let message = `Erreur ${response.status}`;
    let fieldErrors: FieldErrors | null = null;
    try {
      const payload = (await response.json()) as {
        message?: string;
        fieldErrors?: FieldErrors;
      };
      if (payload.message) message = payload.message;
      if (payload.fieldErrors) fieldErrors = payload.fieldErrors;
    } catch {
      // Réponse sans corps JSON : on garde le message générique.
    }
    throw new ApiError(message, response.status, fieldErrors);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

// --- Authentification ---

export function register(email: string, password: string) {
  return apiFetch<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: { email, password },
  });
}

export function login(email: string, password: string) {
  return apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

// --- Produits ---

export interface ProductQuery {
  search?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  size?: number;
}

export function listProducts(query: ProductQuery) {
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.minPrice) params.set("minPrice", query.minPrice);
  if (query.maxPrice) params.set("maxPrice", query.maxPrice);
  params.set("page", String(query.page ?? 0));
  params.set("size", String(query.size ?? 12));

  return apiFetch<PageResponse<Product>>(`/api/products?${params.toString()}`);
}

export function createProduct(token: string, payload: ProductPayload) {
  return apiFetch<Product>("/api/products", { method: "POST", body: payload, token });
}

export function updateProduct(token: string, id: number, payload: ProductPayload) {
  return apiFetch<Product>(`/api/products/${id}`, { method: "PUT", body: payload, token });
}

export function deleteProduct(token: string, id: number) {
  return apiFetch<void>(`/api/products/${id}`, { method: "DELETE", token });
}

// --- Commandes ---

export interface OrderLine {
  productId: number;
  quantity: number;
}

export function createOrder(token: string, items: OrderLine[]) {
  return apiFetch<Order>("/api/orders", { method: "POST", body: { items }, token });
}

export function listOrders(token: string, page = 0, size = 10) {
  return apiFetch<PageResponse<Order>>(`/api/orders?page=${page}&size=${size}`, { token });
}

export function cancelOrder(token: string, id: number) {
  return apiFetch<Order>(`/api/orders/${id}/cancel`, { method: "POST", token });
}
