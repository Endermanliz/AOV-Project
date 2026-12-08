import { NextRequest } from "next/server";

/**
 * Validates the x-admin-secret header when ADMIN_API_SECRET is configured.
 * Allows local development when ADMIN_API_SECRET is unset unless running in production.
 */
export function verifyAdminRequest(req: NextRequest): { ok: boolean; error?: string } {
  const configuredSecret = process.env.ADMIN_API_SECRET?.trim();
  if (!configuredSecret) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "ADMIN_API_SECRET is not configured on the server." };
    }
    return { ok: true };
  }

  const provided = req.headers.get("x-admin-secret")?.trim();
  if (!provided || provided !== configuredSecret) {
    return { ok: false, error: "Unauthorized: Invalid x-admin-secret header." };
  }
  return { ok: true };
}
