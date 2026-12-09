import type { NextFunction, Request, Response } from "express";

type SupabaseUser = {
  email?: string;
  email_confirmed_at?: string | null;
};

const allowedOrigins = () =>
  (process.env.CORS_ORIGIN ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

const supabaseBaseUrl = () => {
  const raw = process.env.SUPABASE_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.hostname !== "localhost") return null;
    if (url.username || url.password) return null;
    return url.origin;
  } catch {
    return null;
  }
};

/**
 * The legacy Express API only serves public content on GET/HEAD.
 * Every mutation is restricted to a verified Supabase user whose email
 * is explicitly allowlisted in the API server's private environment.
 *
 * Required server-side settings:
 * - SUPABASE_URL
 * - SUPABASE_ANON_KEY
 * - ADMIN_API_EMAILS (comma-separated verified admin email addresses)
 *
 * Never trust a role, email, or admin flag supplied in the request body.
 */
export async function requireAdminMutation(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    next();
    return;
  }

  const supabaseUrl = supabaseBaseUrl();
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim();
  const adminEmails = new Set(
    (process.env.ADMIN_API_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );

  if (!supabaseUrl || !anonKey || adminEmails.size === 0) {
    res.status(503).json({ error: "Admin API is not configured." });
    return;
  }

  const authorization = req.get("authorization") ?? "";
  const match = /^Bearer ([A-Za-z0-9._~-]{20,4096})$/.exec(authorization);
  if (!match) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  const origin = req.get("origin");
  if (origin) {
    const origins = allowedOrigins();
    if (origins.length === 0 || !origins.includes(origin)) {
      res.status(403).json({ error: "Origin not allowed." });
      return;
    }
  }

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: anonKey,
        authorization: `Bearer ${match[1]}`,
        accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      res.status(response.status === 401 || response.status === 403 ? 401 : 503)
        .json({ error: response.status === 401 || response.status === 403 ? "Invalid session." : "Authentication service unavailable." });
      return;
    }

    const user = (await response.json()) as SupabaseUser;
    const email = user.email?.trim().toLowerCase();
    if (!email || !user.email_confirmed_at || !adminEmails.has(email)) {
      res.status(403).json({ error: "Administrator access required." });
      return;
    }

    next();
  } catch {
    res.status(503).json({ error: "Authentication service unavailable." });
    return;
  }
}
