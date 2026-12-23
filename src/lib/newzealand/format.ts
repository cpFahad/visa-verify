export interface NzVerifyRecord {
  _id: string;
  visaNumber?: string;
  refNumber?: string;
  fullName?: string;
  passportNumber?: string;
  nationality?: string;
  visaType?: string;
  issueDate?: string;
  expireDate?: string;
  status?: string;
  applicantImage?: { url?: string } | string;
  extraData?: Record<string, unknown>;
}

export function getNzExtra(rec: NzVerifyRecord, ...keys: string[]): string {
  const ex = rec.extraData || {};
  for (const k of keys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number" && Number.isFinite(val)) return String(val);
  }
  return "";
}

export function getNzImgUrl(img: NzVerifyRecord["applicantImage"]): string {
  if (!img) return "";
  if (typeof img === "string") return img.trim();
  return typeof img.url === "string" ? img.url.trim() : "";
}

export function formatNzDate(val?: string): string {
  const s = (val || "").trim();
  if (!s || s === "-" || s === "—") return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const dd = String(d.getDate()).padStart(2, "0");
  const mon = d.toLocaleDateString("en-GB", { month: "short" });
  return `${dd}-${mon}-${d.getFullYear()}`;
}

export function getNzStatusMeta(status?: string): {
  label: string;
  cls: string;
} {
  const raw = (status || "").trim();
  const v = raw.toLowerCase();
  if (["approved", "active", "verified", "success", "issued"].includes(v)) {
    return { label: raw ? raw : "Approved", cls: "nz-status-approved" };
  }
  if (["pending", "processing", "in-review", "in review"].includes(v)) {
    return { label: "Pending", cls: "nz-status-pending" };
  }
  if (["rejected", "declined", "denied", "invalid"].includes(v)) {
    return { label: "Rejected", cls: "nz-status-rejected" };
  }
  return { label: raw || "Issued", cls: "nz-status-approved" };
}

export function buildNzQrPayload(rec: NzVerifyRecord): string {
  const status = (
    getNzExtra(rec, "nzetaStatus", "visaStatus") ||
    rec.status ||
    "Issued"
  ).trim();
  const name = (rec.fullName || getNzExtra(rec, "fullName", "name")).trim();
  const passport = (
    rec.passportNumber || getNzExtra(rec, "passportNumber", "passportNo")
  ).trim();
  const nationality = (
    getNzExtra(rec, "passportNationality", "nationality") ||
    rec.nationality ||
    ""
  ).trim();
  const refNo = (
    getNzExtra(rec, "nzetaReferenceNumber", "visaApplicationReference") ||
    rec.visaNumber ||
    rec.refNumber ||
    ""
  ).trim();
  const issueDate = (
    getNzExtra(rec, "nzetaIssueDate", "visaStartDate") ||
    rec.issueDate ||
    ""
  ).trim();
  const expiryDate = (
    getNzExtra(rec, "nzetaExpiryDate", "visaExpiryDate") ||
    rec.expireDate ||
    ""
  ).trim();

  return [
    `Status: ${status}`,
    `Name: ${name}`,
    `Passport Number: ${passport}`,
    `Passport Nationality: ${nationality}`,
    `NZeTA Reference Number: ${refNo}`,
    `NZeTA issue Date: ${issueDate}`,
    `NZeTA expiry date: ${expiryDate}`,
  ].join("\n");
}
