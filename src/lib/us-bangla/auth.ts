import crypto from "node:crypto";
import mongoose from "mongoose";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";

export const UB_USER_COLLECTION = "ub-users";
export const UB_SESSION_COOKIE = "ub_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7;

export interface UbSessionUser {
  id: string;
  email: string;
  familyName: string;
  givenNames: string;
  name: string;
}

interface StoredUbUser {
  _id: mongoose.Types.ObjectId;
  familyName: string;
  givenNames?: string;
  email: string;
  passwordHash: string;
  createdAt?: Date;
}

function getSecret(): string {
  const explicit = (
    process.env.UB_SESSION_SECRET ||
    process.env.JWT_SECRET ||
    ""
  ).trim();
  if (explicit) return explicit;
  const mongo = (process.env.MONGODB_URI || "").trim();
  if (mongo) {
    return crypto
      .createHash("sha256")
      .update(`visaguro-ub-users:${mongo}`)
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
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function sign(data: string): string {
  const s = getSecret();
  return s ? crypto.createHmac("sha256", s).update(data).digest("base64url") : "";
}

export function createUbToken(user: UbSessionUser): string {
  const b64 = Buffer.from(
    JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC }),
    "utf8"
  ).toString("base64url");
  const sig = sign(b64);
  return sig ? `${b64}.${sig}` : "";
}

export function parseUbToken(token?: string): UbSessionUser | null {
  if (!token) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const expected = sign(b64);
  if (!expected) return null;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(sig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as UbSessionUser & { exp?: number };
    if (!p.id || !p.email || !p.exp || p.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      id: p.id,
      email: p.email,
      familyName: p.familyName,
      givenNames: p.givenNames || "",
      name: p.name || p.familyName,
    };
  } catch {
    return null;
  }
}

export async function getUbSessionUser(): Promise<UbSessionUser | null> {
  const jar = await cookies();
  return parseUbToken(jar.get(UB_SESSION_COOKIE)?.value);
}

export function ubCookieOptions(isHttps = false) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    maxAge: SESSION_TTL_SEC,
  };
}

let indexEnsured = false;

async function getCol() {
  await connectDB();
  const col = mongoose.connection.db!.collection<StoredUbUser>(UB_USER_COLLECTION);
  if (!indexEnsured) {
    indexEnsured = true;
    await col.createIndex({ email: 1 }, { unique: true }).catch(() => {});
  }
  return col;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function registerUbUser(input: {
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

  if (!familyName) return { ok: false, status: 400, message: "Family name is required." };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, status: 400, message: "Please provide a valid email address." };
  }
  if (password.length < 6) {
    return { ok: false, status: 400, message: "Password must be at least 6 characters." };
  }
  if (password !== confirmPassword) {
    return { ok: false, status: 400, message: "Passwords do not match." };
  }

  const col = await getCol();
  if (await col.findOne({ email }, { projection: { _id: 1 } })) {
    return { ok: false, status: 409, message: "This email is already registered." };
  }

  await col.insertOne({
    _id: new mongoose.Types.ObjectId(),
    familyName,
    givenNames,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date(),
  });
  return { ok: true, status: 201, message: "Account created successfully. Please log in." };
}

export async function loginUbUser(
  identifierRaw: string,
  password: string
): Promise<{ ok: boolean; status: number; message: string; user?: UbSessionUser; token?: string }> {
  const identifier = (identifierRaw || "").trim();
  if (!identifier) return { ok: false, status: 400, message: "Please enter your username or email." };
  if (!password) return { ok: false, status: 400, message: "Please enter your password." };

  const col = await getCol();
  const doc = identifier.includes("@")
    ? await col.findOne({ email: identifier.toLowerCase() })
    : await col.findOne({ familyName: new RegExp(`^${escapeRegExp(identifier)}$`, "i") });

  if (!doc || !verifyPassword(password, doc.passwordHash)) {
    return { ok: false, status: 401, message: "Invalid username/email or password." };
  }

  const user: UbSessionUser = {
    id: String(doc._id),
    email: doc.email,
    familyName: doc.familyName,
    givenNames: doc.givenNames || "",
    name: `${doc.givenNames || ""} ${doc.familyName}`.trim(),
  };
  const token = createUbToken(user);
  if (!token) return { ok: false, status: 500, message: "Session secret is not configured." };
  return { ok: true, status: 200, message: "Login successful.", user, token };
}
