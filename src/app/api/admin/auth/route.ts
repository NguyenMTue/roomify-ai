import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  getAdminSession,
} from "@/lib/admin-auth";
import { connectDB } from "@/lib/mongodb";
import { verifyPassword } from "@/lib/utils";
import User, { type IUser } from "@/models/User";

interface LoginRequestBody {
  email?: unknown;
  password?: unknown;
}

export async function GET(request: NextRequest) {
  const session = getAdminSession(request);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }

  return NextResponse.json(
    {
      authenticated: true,
      admin: {
        email: session.email,
        name: session.name,
      },
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  let body: LoginRequestBody;
  try {
    body = (await request.json()) as LoginRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu đăng nhập không hợp lệ." },
      { status: 400 }
    );
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Vui lòng nhập đầy đủ Email và Mật khẩu." },
      { status: 400 }
    );
  }

  try {
    let authenticatedAdmin: { email: string; name: string } | null = null;

    await connectDB();
    const user = await User.findOne({ email, role: "ADMIN" }).lean<IUser | null>();
    if (user && verifyPassword(password, user.password)) {
      authenticatedAdmin = {
        email: user.email,
        name: user.name || "Roomify Admin",
      };
    }

    // Fallback check against env credentials if DB user is absent or env secret is used
    if (!authenticatedAdmin) {
      const envEmail = (process.env.ADMIN_EMAIL || "admin@roomify.ai")
        .trim()
        .toLowerCase();
      const envPassword = process.env.ADMIN_PASSWORD?.trim();
      const envSecret = process.env.ADMIN_SECRET?.trim();

      const matchesEnvPassword = Boolean(envPassword && password === envPassword);
      const matchesEnvSecret = Boolean(
        envSecret &&
          envSecret !== "change_this_to_a_strong_random_secret" &&
          password === envSecret
      );

      if (email === envEmail && (matchesEnvPassword || matchesEnvSecret)) {
        authenticatedAdmin = {
          email: envEmail,
          name: "Roomify Admin",
        };
      }
    }

    if (!authenticatedAdmin) {
      return NextResponse.json(
        { error: "Email hoặc mật khẩu Admin không chính xác." },
        { status: 401 }
      );
    }

    const token = createAdminToken(authenticatedAdmin);
    const response = NextResponse.json(
      {
        authenticated: true,
        admin: authenticatedAdmin,
      },
      { status: 200 }
    );

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Error in POST /api/admin/auth:", error);
    return NextResponse.json(
      { error: "Không thể xác thực tài khoản Admin lúc này." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false }, { status: 200 });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
