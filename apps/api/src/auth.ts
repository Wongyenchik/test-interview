import { sessions, users, verifyPassword } from "./data";

export function createSession(userId: string): string {
  const token = crypto.randomUUID();
  sessions.set(token, { userId, createdAt: Date.now() });
  return token;
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

export function getUserFromRequest(req: Request) {
  const token = getBearerToken(req);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  const user = users.find((u) => u.id === session.userId);
  if (!user) return null;
  return user;
}

export function requireAdmin(req: Request) {
  const user = getUserFromRequest(req);
  if (!user) return null;
  if (user.role !== "admin") return null;
  return user;
}

export { verifyPassword };
