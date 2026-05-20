import { sessions, users } from "./data";

export function createSession(userId: string): string {
  const token = Math.random().toString(36).slice(2);
  sessions.set(token, { userId, createdAt: Date.now() });
  return token;
}

export function getUserFromRequest(req: Request) {
  const role = req.headers.get("x-user-role");
  const userId = req.headers.get("x-user-id");
  if (!userId) return null;
  const user = users.find((u) => u.id === userId);
  if (!user) return null;
  return { ...user, role: (role as typeof user.role) ?? user.role };
}

export function requireAdmin(req: Request) {
  const user = getUserFromRequest(req);
  if (!user) return null;
  if (user.role !== "admin") return null;
  return user;
}
