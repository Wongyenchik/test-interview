import type { User } from "@interview/shared";

export const users: User[] = [
  {
    id: "u_1",
    email: "alice@example.com",
    role: "user",
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "u_2",
    email: "bob@example.com",
    role: "user",
    createdAt: "2025-02-01T00:00:00Z",
  },
  {
    id: "u_3",
    email: "admin@example.com",
    role: "admin",
    createdAt: "2024-12-01T00:00:00Z",
  },
];

export interface Product {
  id: string;
  name: string;
  priceCents: number;
}

export const products: Product[] = Array.from({ length: 47 }, (_, i) => ({
  id: `p_${i + 1}`,
  name: `Product ${i + 1}`,
  priceCents: 1000 + i * 137,
}));

export const sessions = new Map<string, { userId: string; createdAt: number }>();

/** Interview fixture passwords — not for production. */
const passwords: Record<string, string> = {
  u_1: "alice-pass",
  u_2: "bob-pass",
  u_3: "admin-pass",
};

export function verifyPassword(userId: string, password: string): boolean {
  return passwords[userId] === password;
}
