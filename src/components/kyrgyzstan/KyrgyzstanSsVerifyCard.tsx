import { hasValue } from "@/lib/field-utils";
import {
  getKgExtra,
  getKgPhotoUrl,
  type KgPublicRecord,
} from "@/lib/kyrgyzstan/format";

export function KyrgyzstanSsVerifyCard({
  record,
  errorMsg,
}: {
  record: KgPublicRecord | null;
  errorMsg?: string;
}) {
  const photoUrl = record ? getKgPhotoUrl(record.applicantImage) : "";
  const appNumber = record?.visaNumber || "";
  const status = record?.status || "Pending";
  const statusColor =
    status.toLowerCase() === "approved"
      ? "#16a34a"
      : status.toLowerCase() === "rejected"
        ? "#dc2626"
        : "#d97706";

  const personalRows: Array<[string, string]> = record
    ? (
        [
          ["Name / Surname", record.fullName || ""],
          ["Sex", record.gender || getKgExtra(record, "gender", "sex")],
          [
            "Date of Birth",
            record.birthday || getKgExtra(record, "birthday", "dob"),
          ],
          ["Nationality", record.nationality || ""],
          ["Passport No", record.passportNumber || ""],
          ["Occupation", record.visaType || ""],
        ] as Array<[string, string]>
      ).filter(([, val]) => hasValue(val))
    : [];

  const permitRows: Array<[string, string]> = record
    ? (
        [
          ["Police Ref. Number", record.refNumber || ""],
          ["Police Date", record.issueDate || ""],
          ["Employer", getKgExtra(record, "employer")],
          ["Validity Start", getKgExtra(record, "validityStartDate")],
          ["Expiration Date", record.expireDate || ""],
        ] as Array<[string, string]>
      ).filter(([, val]) => hasValue(val))
    : [];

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
          maxWidth: 600,
          margin: "0 auto",
          background: "#fff",
          borderRadius: 12,
          boxShadow: "0 4px 24px rgba(0,0,0,.10)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #1d4ed8, #2563eb)",
            color: "#fff",
            padding: "20px 24px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: ".5px",
              textTransform: "uppercase",
              opacity: 0.9,
            }}
          >
            ÇALIŞMA VE SOSYAL GÜVENLİK BAKANLIĞI
            <br />
            Ministry of Labour and Social Security
          </div>
          <div style={{ fontSize: 17, fontWeight: 700, marginTop: 4 }}>
            Ön İzin Başvurusu / Pre-Permit Application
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
                display: "flex",
                alignItems: "flex-start",
                gap: 16,
                marginBottom: 16,
              }}
            >
              {photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={photoUrl}
                  alt="Applicant"
                  style={{
                    width: 80,
                    height: 100,
                    objectFit: "cover",
                    border: "2px solid #cbd5e1",
                    borderRadius: 6,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 80,
                    height: 100,
                    border: "2px dashed #cbd5e1",
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    color: "#94a3b8",
                  }}
                >
                  No Photo
                </div>
              )}
              <div style={{ flex: 1 }}>
                {hasValue(appNumber) && (
                  <>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#64748b",
                        fontWeight: 600,
                        textTransform: "uppercase",
                      }}
                    >
                      Application Number
                    </div>
                    <div
                      style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}
                    >
                      {appNumber}
                    </div>
                  </>
                )}
                <div style={{ marginTop: 8 }}>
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
                  <span
                    style={{
                      display: "inline-block",
                      marginTop: 2,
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
            </div>

            {personalRows.length > 0 && (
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
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                    gap: "10px 16px",
                  }}
                >
                  {personalRows.map(([lbl, val]) => (
                    <div key={lbl}>
                      <div
                        style={{
                          fontSize: 11,
                          color: "#64748b",
                          fontWeight: 600,
                          textTransform: "uppercase",
                        }}
                      >
                        {lbl}
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          marginTop: 2,
                          wordBreak: "break-word",
                        }}
                      >
                        {val}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {permitRows.length > 0 && (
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
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                    gap: "10px 16px",
                  }}
                >
                  {permitRows.map(([lbl, val]) => (
                    <div key={lbl}>
                      <div
                        style={{
                          fontSize: 11,
                          color: "#64748b",
                          fontWeight: 600,
                          textTransform: "uppercase",
                        }}
                      >
                        {lbl}
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          marginTop: 2,
                          wordBreak: "break-word",
                        }}
                      >
                        {val}
                      </div>
                    </div>
                  ))}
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
