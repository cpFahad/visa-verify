export function hasValue(val: unknown): boolean {
  const s = String(val ?? "").trim();
  return s !== "" && s !== "-" && s !== "—";
}
