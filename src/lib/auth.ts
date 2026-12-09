import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE_NAME = "ustagarage_admin_session";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.SESSION_SECRET || "ustagarage-dev-session-secret-key";
  return new TextEncoder().encode(secret);
}

export function getExpectedAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "ustagarage-admin-2026";
}

export async function createAdminSessionToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAdminSessionToken(
  token: string | undefined
): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function requireAdminApi(): Promise<NextResponse | null> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Требуется авторизация администратора." },
      { status: 401 }
    );
  }
  return null;
}
