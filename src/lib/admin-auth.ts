import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "roomify_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface AdminSessionPayload {
  email: string;
  name: string;
  role: "ADMIN";
  exp: number;
}

function getAdminSecret(): string {
  const secret = process.env.ADMIN_SECRET?.trim();
  if (!secret || secret === "change_this_to_a_strong_random_secret") {
    throw new Error(
      "Thiếu ADMIN_SECRET hợp lệ trong biến môi trường. Vui lòng cấu hình trong .env.local."
    );
  }
  return secret;
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

/** Create an HMAC-SHA256 signed session token for an Admin user. */
export function createAdminToken(payload: {
  email: string;
  name: string;
}): string {
  const secret = getAdminSecret();
  const fullPayload: AdminSessionPayload = {
    email: payload.email,
    name: payload.name,
    role: "ADMIN",
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

/** Verify token signature and expiration using constant-time comparison. */
export function verifyAdminToken(
  token: string | undefined
): AdminSessionPayload | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  let secret: string;
  try {
    secret = getAdminSecret();
  } catch {
    return null;
  }

  const expectedSig = signPayload(encoded, secret);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<AdminSessionPayload>;

    if (
      parsed.role !== "ADMIN" ||
      typeof parsed.email !== "string" ||
      typeof parsed.name !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }

    return {
      email: parsed.email,
      name: parsed.name,
      role: "ADMIN",
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function getAdminSession(
  request: NextRequest
): AdminSessionPayload | null {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export function requireAdmin(
  request: NextRequest
): { session: AdminSessionPayload } | { response: NextResponse } {
  const session = getAdminSession(request);
  if (!session) {
    return {
      response: NextResponse.json(
        { error: "Vui lòng đăng nhập tài khoản Admin để thực hiện thao tác này." },
        { status: 401 }
      ),
    };
  }
  return { session };
}
