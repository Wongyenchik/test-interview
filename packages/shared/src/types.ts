export type Role = "user" | "admin";

export interface User {
  id: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Money {
  amountCents: number;
  currency: "USD" | "EUR" | "COP";
}

export interface ApiError {
  error: string;
  code: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
