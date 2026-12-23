import crypto from "node:crypto";
import mongoose from "mongoose";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";

export const BMET_USER_COLLECTION = "bmet user";
export const BMET_SESSION_COOKIE = "bmet_session";
const SHORT_TTL_SEC = 60 * 60 * 24; // 1 day
const REMEMBER_TTL_SEC = 60 * 60 * 24 * 30; // 30 days

export interface BmetSessionUser {
  id: string;
  email: string;
  name: string;
}

interface StoredBmetUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  createdAt?: Date;
}

function getSecret(): string {
  const explicit = (
    process.env.BMET_SESSION_SECRET ||
    process.env.JWT_SECRET ||
    ""
  ).trim();
  if (explicit) return explicit;
  const mongo = (process.env.MONGODB_URI || "").trim();
  if (mongo) {
    return crypto
      .createHash("sha256")
      .update(`visaguro-bmet-users:${mongo}`)
      .digest("hex");
  }
  return "";
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(keyHex, "hex");
    return (
      derived.length === expected.length &&
      crypto.timingSafeEqual(derived, expected)
    );
  } catch {
    return false;
  }
}

function sign(data: string): string {
  const s = getSecret();
  return s ? crypto.createHmac("sha256", s).update(data).digest("base64url") : "";
}

export function createBmetToken(
  user: BmetSessionUser,
  rememberMe = false
): string {
  const ttl = rememberMe ? REMEMBER_TTL_SEC : SHORT_TTL_SEC;
  const b64 = Buffer.from(
    JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + ttl }),
    "utf8"
  ).toString("base64url");
  const sig = sign(b64);
  return sig ? `${b64}.${sig}` : "";
}

export function parseBmetToken(token?: string): BmetSessionUser | null {
  if (!token) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const expected = sign(b64);
  if (!expected) return null;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(sig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(
      Buffer.from(b64, "base64url").toString("utf8")
    ) as BmetSessionUser & { exp?: number };
    if (!p.id || !p.email || !p.exp || p.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      id: p.id,
      email: p.email,
      name: p.name || p.email,
    };
  } catch {
    return null;
  }
}

export async function getBmetSessionUser(): Promise<BmetSessionUser | null> {
  const jar = await cookies();
  return parseBmetToken(jar.get(BMET_SESSION_COOKIE)?.value);
}

export function bmetCookieOptions(isHttps = false, rememberMe = false) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    maxAge: rememberMe ? REMEMBER_TTL_SEC : SHORT_TTL_SEC,
  };
}

let indexEnsured = false;

async function getCol() {
  await connectDB();
  const col =
    mongoose.connection.db!.collection<StoredBmetUser>(BMET_USER_COLLECTION);
  if (!indexEnsured) {
    indexEnsured = true;
    await col.createIndex({ email: 1 }, { unique: true }).catch(() => {});
  }
  return col;
}

export async function registerBmetUser(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<{ ok: boolean; status: number; message: string }> {
  const name = (input.name || "").trim();
  const email = (input.email || "").trim().toLowerCase();
  const password = input.password || "";
  const confirmPassword = input.confirmPassword || "";

  if (!name) {
    return { ok: false, status: 400, message: "Full name is required." };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      status: 400,
      message: "Please provide a valid email address.",
    };
  }
  if (password.length < 6) {
    return {
      ok: false,
      status: 400,
      message: "Password must be at least 6 characters.",
    };
  }
  if (password !== confirmPassword) {
    return { ok: false, status: 400, message: "Passwords do not match." };
  }

  const col = await getCol();
  if (await col.findOne({ email }, { projection: { _id: 1 } })) {
    return {
      ok: false,
      status: 409,
      message: "This email is already registered.",
    };
  }

  await col.insertOne({
    _id: new mongoose.Types.ObjectId(),
    name,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date(),
  });
  return {
    ok: true,
    status: 201,
    message: "Account created successfully. Please sign in.",
  };
}

export async function loginBmetUser(
  emailRaw: string,
  password: string,
  rememberMe = false
): Promise<{
  ok: boolean;
  status: number;
  message: string;
  user?: BmetSessionUser;
  token?: string;
}> {
  const email = (emailRaw || "").trim().toLowerCase();
  if (!email) {
    return { ok: false, status: 400, message: "Please enter your email." };
  }
  if (!password) {
    return { ok: false, status: 400, message: "Please enter your password." };
  }

  const col = await getCol();
  const doc = await col.findOne({ email });
  if (!doc || !verifyPassword(password, doc.passwordHash)) {
    return {
      ok: false,
      status: 401,
      message: "Invalid email or password.",
    };
  }

  const user: BmetSessionUser = {
    id: String(doc._id),
    email: doc.email,
    name: doc.name || doc.email,
  };
  const token = createBmetToken(user, rememberMe);
  if (!token) {
    return {
      ok: false,
      status: 500,
      message: "Session secret is not configured.",
    };
  }
  return {
    ok: true,
    status: 200,
    message: "Login successful.",
    user,
    token,
  };
}
