"use client";

import { useState } from "react";

interface Props {
  onSearch: (keyword: string) => void;
  loading?: boolean;
  errorMessage?: string;
}

export function KyrgyzstanLanding({
  onSearch,
  loading = false,
  errorMessage = "",
}: Props) {
  const [keyword, setKeyword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    onSearch(keyword.trim());
  };

  return (
    <div
      style={{
        margin: 0,
        fontFamily: 'Georgia, "Times New Roman", serif',
        background: "#f3f4f6",
        color: "#111827",
        display: "grid",
        placeItems: "center",
        minHeight: "100vh",
        padding: "20px",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: 760,
          background: "#fff",
          border: "1px solid #d1d5db",
          padding: 24,
          boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: 14,
            paddingBottom: 12,
            borderBottom: "2px solid #111827",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/kg/kyg-bg.png"
            alt="Kyrgyzstan Emblem"
            style={{ width: 58, height: 58, objectFit: "contain" }}
          />
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>
              e-gov.com.kg Public PDF Service
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "#4b5563" }}>
              Ministry of Foreign Affairs of the Kyrgyz Republic
            </p>
          </div>
        </div>

        <p style={{ lineHeight: 1.5, margin: "0 0 8px" }}>
          Open the page via QR link with signed query params or search directly
          by Reference Number / Passport Number.
        </p>
        <p style={{ lineHeight: 1.5, margin: "0 0 18px", fontSize: 14 }}>
          Expected path:{" "}
          <code
            style={{
              background: "#f3f4f6",
              padding: "2px 6px",
              borderRadius: 4,
              fontSize: 13,
            }}
          >
            /qr/printStatusQr2?id=...&amp;exp=...&amp;sig=...
          </code>
        </p>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            paddingTop: 14,
            borderTop: "1px solid #e5e7eb",
          }}
        >
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Enter Reference No / Passport No"
            required
            style={{
              flex: 1,
              minWidth: 220,
              padding: "10px 12px",
              border: "1px solid #9ca3af",
              fontSize: 15,
              background: "#fff",
              color: "#111827",
              fontFamily: 'Georgia, "Times New Roman", serif',
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              border: 0,
              padding: "10px 22px",
              fontWeight: 700,
              cursor: "pointer",
              color: "#fff",
              background: "#1d4ed8",
              fontSize: 15,
            }}
          >
            {loading ? "Checking..." : "Verify"}
          </button>
        </form>

        {errorMessage && (
          <div
            style={{
              marginTop: 14,
              padding: "10px 14px",
              border: "1px solid #fecaca",
              background: "#fef2f2",
              color: "#b91c1c",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {errorMessage}
          </div>
        )}
      </section>
    </div>
  );
}
