import crypto from "node:crypto";
import mongoose from "mongoose";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";

export const NZ_USER_COLLECTION = "us-user";
export const NZ_SESSION_COOKIE = "nz_us_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

export interface NzSessionUser {
  id: string;
  email: string;
  familyName: string;
  givenNames: string;
  name: string;
}

interface StoredNzUser {
  _id: mongoose.Types.ObjectId;
  familyName: string;
  givenNames?: string;
  email: string;
  passwordHash: string;
  createdAt?: Date;
}

function getSessionSecret(): string {
  const explicit = (
    process.env.NZ_SESSION_SECRET ||
    process.env.JWT_SECRET ||
    ""
  ).trim();
  if (explicit) return explicit;
  const mongo = (process.env.MONGODB_URI || "").trim();
  if (mongo) {
    return crypto
      .createHash("sha256")
      .update(`visaguro-nz-us-user:${mongo}`)
      .digest("hex");
  }
  return "";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(keyHex, "hex");
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

function signToken(payloadB64: string): string {
  const secret = getSessionSecret();
  if (!secret) return "";
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

export function createNzSessionToken(user: NzSessionUser): string {
  const payload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC,
  };
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signToken(b64);
  if (!sig) return "";
  return `${b64}.${sig}`;
}

export function parseNzSessionToken(token?: string): NzSessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [b64, sig] = parts;
  if (!b64 || !sig) return null;
  const expected = signToken(b64);
  if (!expected) return null;

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(sig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(b64, "base64url").toString("utf8")
    ) as NzSessionUser & { exp?: number };
    if (!decoded.id || !decoded.email || !decoded.exp) return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      id: decoded.id,
      email: decoded.email,
      familyName: decoded.familyName,
      givenNames: decoded.givenNames || "",
      name: decoded.name || decoded.familyName,
    };
  } catch {
    return null;
  }
}

export async function getNzSessionUser(): Promise<NzSessionUser | null> {
  const jar = await cookies();
  const raw = jar.get(NZ_SESSION_COOKIE)?.value;
  return parseNzSessionToken(raw);
}

export function nzCookieOptions(isHttps = false) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    maxAge: SESSION_TTL_SEC,
  };
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

let indexEnsured = false;

async function getUsUserCollection() {
  await connectDB();
  const col = mongoose.connection.db!.collection<StoredNzUser>(
    NZ_USER_COLLECTION
  );
  if (!indexEnsured) {
    indexEnsured = true;
    await col.createIndex({ email: 1 }, { unique: true }).catch(() => {});
  }
  return col;
}

export async function registerNzUser(input: {
  familyName: string;
  givenNames?: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<{ ok: boolean; status: number; message: string }> {
  const familyName = (input.familyName || "").trim();
  const givenNames = (input.givenNames || "").trim();
  const email = (input.email || "").trim().toLowerCase();
  const password = input.password || "";
  const confirmPassword = input.confirmPassword || "";

  if (!familyName) {
    return { ok: false, status: 400, message: "Family name is required." };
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

  const col = await getUsUserCollection();
  const existing = await col.findOne({ email }, { projection: { _id: 1 } });
  if (existing) {
    return {
      ok: false,
      status: 409,
      message: "This email is already registered.",
    };
  }

  await col.insertOne({
    _id: new mongoose.Types.ObjectId(),
    familyName,
    givenNames,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date(),
  });

  return {
    ok: true,
    status: 201,
    message: "Account created successfully. Please log in.",
  };
}

export async function loginNzUser(
  identifierRaw: string,
  password: string
): Promise<{
  ok: boolean;
  status: number;
  message: string;
  user?: NzSessionUser;
  token?: string;
}> {
  const identifier = (identifierRaw || "").trim();
  if (!identifier) {
    return {
      ok: false,
      status: 400,
      message: "Please enter your username or email.",
    };
  }
  if (!password) {
    return { ok: false, status: 400, message: "Please enter your password." };
  }

  const col = await getUsUserCollection();
  const isEmail = identifier.includes("@");
  const doc = isEmail
    ? await col.findOne({ email: identifier.toLowerCase() })
    : await col.findOne({
        familyName: new RegExp(`^${escapeRegExp(identifier)}$`, "i"),
      });

  if (!doc || !verifyPassword(password, doc.passwordHash)) {
    return {
      ok: false,
      status: 401,
      message: "Invalid username/email or password.",
    };
  }

  const user: NzSessionUser = {
    id: String(doc._id),
    email: doc.email,
    familyName: doc.familyName,
    givenNames: doc.givenNames || "",
    name: `${doc.givenNames || ""} ${doc.familyName}`.trim(),
  };
  const token = createNzSessionToken(user);
  if (!token) {
    return {
      ok: false,
      status: 500,
      message: "Session secret is not configured.",
    };
  }

  return { ok: true, status: 200, message: "Login successful.", user, token };
}
