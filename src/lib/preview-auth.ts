import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { getPreviewUserById } from "@/lib/data-access";

const cookieName = "itpm_preview_session";
const sessionLifetimeMs = 30 * 60 * 1000;
const globalSecret = globalThis as typeof globalThis & { __itpmPreviewSecret?: Buffer };
const secret = globalSecret.__itpmPreviewSecret ??= randomBytes(32);

export function isPreviewMode() {
  return process.env.NODE_ENV === "development";
}

function signature(payload: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createPreviewSession(userId: string) {
  const payload = Buffer.from(JSON.stringify({ userId, expiresAt: Date.now() + sessionLifetimeMs })).toString("base64url");
  return `${payload}.${signature(payload)}`;
}

export async function readPreviewSession() {
  if (!isPreviewMode()) return { user: null, expired: false };
  const raw = (await cookies()).get(cookieName)?.value;
  if (!raw) return { user: null, expired: false };
  const [payload, received] = raw.split(".");
  if (!payload || !received) return { user: null, expired: false };
  const expected = Buffer.from(signature(payload));
  const actual = Buffer.from(received);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return { user: null, expired: false };
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId?: string; expiresAt?: number };
    if (typeof session.userId !== "string" || typeof session.expiresAt !== "number") return { user: null, expired: false };
    await io();
    if (session.expiresAt <= Date.now()) return { user: null, expired: true };
    return { user: await getPreviewUserById(session.userId), expired: false };
  } catch {
    return { user: null, expired: false };
  }
}

export async function setPreviewSession(userId: string) {
  if (!isPreviewMode()) throw new Error("Preview authentication is unavailable");
  (await cookies()).set(cookieName, createPreviewSession(userId), {
    httpOnly: true, sameSite: "lax", path: "/", secure: false,
  });
}

export async function clearPreviewSession() {
  (await cookies()).delete(cookieName);
}

export function safeWorkspaceRedirect(value?: string) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  try {
    const parsed = new URL(value, "http://itpm.preview");
    const allowed = ["/dashboard", "/requests", "/requests/new", "/approvals", "/projects", "/projects/new", "/it/requests", "/it/backlog", "/applications"].includes(parsed.pathname)
      || /^\/requests\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(parsed.pathname)
      || /^\/projects\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(parsed.pathname)
      || /^\/projects\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/units\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(parsed.pathname)
      || /^\/applications\/[a-z0-9-]+$/i.test(parsed.pathname)
      || /^\/features\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(parsed.pathname);
    return parsed.origin === "http://itpm.preview" && allowed ? `${parsed.pathname}${parsed.search}` : "/dashboard";
  } catch {
    return "/dashboard";
  }
}
