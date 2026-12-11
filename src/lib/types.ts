export type Role = "USER" | "ADMIN";
export type OrderStatus = "EN_ATTENTE" | "PAYEE" | "ANNULEE";

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductPayload {
  name: string;
  description: string;
  price: number;
  stock: number;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  email: string;
  role: Role;
}

export interface SessionUser {
  email: string;
  role: Role;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  userEmail: string;
  items: OrderItem[];
}

export interface FieldErrors {
  [field: string]: string;
}
