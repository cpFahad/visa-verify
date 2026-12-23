import { hasValue } from "@/lib/field-utils";
import { getKgExtra, type KgPublicRecord } from "@/lib/kyrgyzstan/format";

interface McWorker {
  name?: string;
  position?: string;
  nationality?: string;
  document?: string;
}

export function KyrgyzstanMcVerifyCard({
  record,
  errorMsg,
}: {
  record: KgPublicRecord | null;
  errorMsg?: string;
}) {
  const referenceNumber = record
    ? record.visaNumber || getKgExtra(record, "referenceNumber")
    : "";
  const companyName = record
    ? record.fullName || getKgExtra(record, "companyName")
    : "";
  const status = record?.status || "Pending";
  const companyRegNumber = record ? getKgExtra(record, "companyRegNumber") : "";
  const licenseVDRRef = record ? getKgExtra(record, "licenseVDRRef") : "";
  const basicApprovalRef = record ? getKgExtra(record, "basicApprovalRef") : "";
  const letterDate = record ? getKgExtra(record, "letterDate") : "";
  const workerNationality = record ? getKgExtra(record, "workerNationality") : "";
  const totalWorkers = record ? getKgExtra(record, "totalWorkers") : "";
  const validityStartDate = record ? getKgExtra(record, "validityStartDate") : "";
  const validityEndDate = record ? getKgExtra(record, "validityEndDate") : "";
  const addr1 = record ? getKgExtra(record, "companyAddressLine1") : "";
  const addr2 = record ? getKgExtra(record, "companyAddressLine2") : "";
  const workers = Array.isArray(record?.extraData?.workers)
    ? (record!.extraData!.workers as McWorker[])
    : [];

  const statusColor =
    status.toLowerCase() === "approved"
      ? "#16a34a"
      : status.toLowerCase() === "rejected"
        ? "#dc2626"
        : "#d97706";

  const infoItems: Array<{ label: string; value: string; full?: boolean }> = [
    {
      label: "Company Name",
      value:
        companyName && companyRegNumber
          ? `${companyName} (${companyRegNumber})`
          : companyName || companyRegNumber,
      full: true,
    },
    {
      label: "Company Address",
      value: [addr1, addr2].filter(hasValue).join(", "),
      full: true,
    },
    { label: "License VDR Ref", value: licenseVDRRef },
    { label: "Basic Approval Ref", value: basicApprovalRef },
    { label: "Letter Date", value: letterDate },
    { label: "Worker Nationality", value: workerNationality },
    { label: "Total Workers", value: totalWorkers },
    { label: "Validity Start", value: validityStartDate },
    { label: "Validity End", value: validityEndDate },
  ].filter((item) => hasValue(item.value));

  return (
    <div
      style={{
        fontFamily: '"Segoe UI", Arial, sans-serif',
        background: "#f0f4f8",
        minHeight: "100vh",
        padding: "24px 16px",
        color: "#1e293b",
      }}
    >
      <div
        style={{
          maxWidth: 640,
          margin: "0 auto",
          background: "#fff",
          borderRadius: 12,
          boxShadow: "0 4px 24px rgba(0,0,0,.10)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #003399, #2563eb)",
            color: "#fff",
            padding: "20px 24px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: ".4px" }}>
            JABATAN PREMIER SARAWAK
          </div>
          <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
            Unit Pengurusan Imigresen Dan Buruh
          </div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              marginTop: 8,
              textTransform: "uppercase",
            }}
          >
            Visa Dengan Rujukan (VDR) Verification
          </div>
          {record && !errorMsg && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#dcfce7",
                color: "#15803d",
                borderRadius: 999,
                padding: "4px 14px",
                fontSize: 13,
                fontWeight: 700,
                marginTop: 10,
              }}
            >
              &#10003; Document Verified
            </div>
          )}
        </div>

        {!record || errorMsg ? (
          <div
            style={{
              padding: "40px 24px",
              textAlign: "center",
              color: "#dc2626",
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            {errorMsg || "Invalid or expired verification link."}
          </div>
        ) : (
          <div style={{ padding: "20px 24px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "12px 16px",
                marginBottom: 14,
              }}
            >
              {hasValue(referenceNumber) && (
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#64748b",
                      fontWeight: 600,
                      textTransform: "uppercase",
                    }}
                  >
                    Reference Number (VDR)
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                    {referenceNumber}
                  </div>
                </div>
              )}
              <div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#64748b",
                    fontWeight: 600,
                    textTransform: "uppercase",
                  }}
                >
                  Status
                </div>
                <div style={{ marginTop: 2 }}>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "3px 12px",
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#fff",
                      background: statusColor,
                    }}
                  >
                    {status}
                  </span>
                </div>
              </div>
              {infoItems.map((item) => (
                <div
                  key={item.label}
                  style={item.full ? { gridColumn: "1 / -1" } : undefined}
                >
                  <div
                    style={{
                      fontSize: 11,
                      color: "#64748b",
                      fontWeight: 600,
                      textTransform: "uppercase",
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      marginTop: 2,
                      wordBreak: "break-word",
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            {workers.length > 0 && (
              <>
                <hr
                  style={{
                    border: "none",
                    borderTop: "1px solid #e2e8f0",
                    margin: "14px 0",
                  }}
                />
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#475569",
                    marginBottom: 8,
                  }}
                >
                  Workers List / Senarai Pekerja
                </div>
                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: 12,
                    }}
                  >
                    <thead>
                      <tr>
                        {["#", "Name", "Position", "Nationality", "Document No"].map(
                          (h) => (
                            <th
                              key={h}
                              style={{
                                background: "#f1f5f9",
                                border: "1px solid #cbd5e1",
                                padding: "5px 8px",
                                fontWeight: 700,
                                textAlign: h === "#" ? "center" : "left",
                              }}
                            >
                              {h}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {workers.map((w, idx) => (
                        <tr key={`${w.document || w.name || idx}-${idx}`}>
                          <td
                            style={{
                              border: "1px solid #cbd5e1",
                              padding: "5px 8px",
                              textAlign: "center",
                            }}
                          >
                            {idx + 1}
                          </td>
                          <td
                            style={{
                              border: "1px solid #cbd5e1",
                              padding: "5px 8px",
                            }}
                          >
                            {w.name || ""}
                          </td>
                          <td
                            style={{
                              border: "1px solid #cbd5e1",
                              padding: "5px 8px",
                            }}
                          >
                            {w.position || ""}
                          </td>
                          <td
                            style={{
                              border: "1px solid #cbd5e1",
                              padding: "5px 8px",
                            }}
                          >
                            {w.nationality || ""}
                          </td>
                          <td
                            style={{
                              border: "1px solid #cbd5e1",
                              padding: "5px 8px",
                            }}
                          >
                            {w.document || ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        <div
          style={{
            background: "#f8fafc",
            borderTop: "1px solid #e2e8f0",
            padding: "12px 24px",
            fontSize: 11,
            color: "#94a3b8",
            textAlign: "center",
          }}
        >
          This page is for official document verification only. &copy;{" "}
          {new Date().getFullYear()}
        </div>
      </div>
    </div>
  );
}
