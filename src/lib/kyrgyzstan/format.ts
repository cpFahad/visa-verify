import { hasValue } from "@/lib/field-utils";

export interface KgPublicRecord {
  _id: string;
  categorySlug?: string;
  visaNumber?: string;
  refNumber?: string;
  fullName?: string;
  birthday?: string;
  gender?: string;
  passportNumber?: string;
  nationality?: string;
  visaType?: string;
  issueDate?: string;
  expireDate?: string;
  status?: string;
  applicantImage?: { url?: string } | string;
  extraData?: Record<string, unknown>;
  createdAt?: string;
}

export function getKgExtra(rec: KgPublicRecord, ...keys: string[]): string {
  const ex = rec.extraData || {};
  for (const k of keys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number" && Number.isFinite(val)) return String(val);
  }
  return "";
}

export function getKgPhotoUrl(img: KgPublicRecord["applicantImage"]): string {
  if (!img) return "";
  if (typeof img === "string") return img.trim();
  return typeof img.url === "string" ? img.url.trim() : "";
}

export function formatKgDate(value?: string): string {
  const s = (value || "").trim();
  if (!s || s === "-" || s === "—") return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")}-${String(
    d.getMonth() + 1
  ).padStart(2, "0")}-${d.getFullYear()}`;
}

export function resolveUniformPermit(rec: KgPublicRecord): string {
  const direct = getKgExtra(rec, "uniformPermitValidity");
  if (hasValue(direct)) return direct;
  const start = formatKgDate(getKgExtra(rec, "uniformPermitStart"));
  const end = formatKgDate(getKgExtra(rec, "uniformPermitEnd"));
  if (start && end) return `${start} - ${end}`;
  return start || end || "";
}

export function resolveVisaValidity(rec: KgPublicRecord): string {
  const direct = getKgExtra(rec, "visaValidity");
  if (hasValue(direct)) return direct;
  const start = formatKgDate(getKgExtra(rec, "visaValidityStart"));
  const end = formatKgDate(
    getKgExtra(rec, "visaValidityEnd") || rec.expireDate || ""
  );
  if (start && end) return `${start} - ${end}`;
  return start || end || "";
}
