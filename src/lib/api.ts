import type {
  AuthResponse,
  Order,
  PageResponse,
  Product,
  ProductPayload,
  UserProfile,
} from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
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
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) message = payload.message;
    } catch {
      // Réponse sans corps JSON : on garde le message générique.
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

// --- Authentification ---

export function register(email: string, password: string, confirmPassword: string) {
  return apiFetch<{ id: string }>("/signup", {
    method: "POST",
    body: { email, password, confirmPassword },
  });
}

export function login(email: string, password: string) {
  return apiFetch<AuthResponse>("/login", {
    method: "POST",
    body: { email, password },
  });
}

export function getProfile(token: string) {
  return apiFetch<UserProfile>("/me", { token });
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

  return apiFetch<PageResponse<Product>>(`/product?${params.toString()}`);
}

export function createProduct(token: string, payload: ProductPayload) {
  return apiFetch<{ id: string }>("/product", { method: "POST", body: payload, token });
}

export function updateProduct(token: string, id: string, payload: ProductPayload) {
  return apiFetch<Product>(`/product/${id}`, { method: "PUT", body: payload, token });
}

export function deleteProduct(token: string, id: string) {
  return apiFetch<void>(`/product/${id}`, { method: "DELETE", token });
}

// --- Commandes ---

export interface OrderLine {
  productId: string;
  quantity: number;
}

export function createOrder(token: string, items: OrderLine[]) {
  return apiFetch<Order>("/order", { method: "POST", body: { items }, token });
}

export function listOrders(token: string, page = 0, size = 10) {
  return apiFetch<PageResponse<Order>>(`/order?page=${page}&size=${size}`, { token });
}

export function cancelOrder(token: string, id: string) {
  return apiFetch<Order>(`/order/${id}/cancel`, { method: "PATCH", token });
}
