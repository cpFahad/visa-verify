"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import JsBarcode from "jsbarcode";

interface VerifyRecord {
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
  extraData?: Record<string, unknown>;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function pick(
  rec: VerifyRecord,
  keys: string[],
  extraKeys: string[] = []
): string {
  const ex = rec.extraData || {};
  for (const k of extraKeys) {
    const val = ex[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  for (const k of keys) {
    const val = (rec as unknown as Record<string, unknown>)[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function fmtDateLong(val?: string): string {
  const s = (val || "").trim();
  if (!s) return "N/A";
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const month = MONTHS[Number(m[2]) - 1];
    if (month) return `${m[3]} ${month} ${m[1]}`;
  }
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function VlnBarcode({ value }: { value: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current && value && value !== "N/A") {
      try {
        JsBarcode(canvasRef.current, value, {
          format: "CODE128",
          width: 1,
          height: 30,
          displayValue: false,
          margin: 0,
        });
      } catch {
        // Ignore invalid barcode characters
      }
    }
  }, [value]);

  if (!value || value === "N/A") return null;
  return <canvas ref={canvasRef} className="av-jsbarcode-canvas" />;
}

const STREAM_CARDS = [
  {
    id: "tourist-outside",
    title: "Tourist Stream",
    badge: "Apply Outside Australia",
    duration: "Up to 12 months",
    cost: "From AUD 250.00",
    features: [
      "We might grant you a stay of 3, 6 or 12 months",
      "Visit friends and family, cruise or have a holiday",
      "You must be outside Australia when you apply and when we decide your visa",
      "Tourist activities only — no work permitted",
      "Single or multiple entry may be granted",
    ],
  },
  {
    id: "tourist-inside",
    title: "Tourist Stream",
    badge: "Apply in Australia",
    duration: "Up to 12 months",
    cost: "From AUD 630.00",
    features: [
      "We might grant you a stay of up to 12 months",
      "Visit friends and family, cruise or have a holiday",
      "If you hold another visa that is expiring and want to stay longer, this visa might suit you",
      "You must be in Australia when you apply and when we decide your application",
      "Ideal for extending your stay while already in Australia",
    ],
  },
  {
    id: "business",
    title: "Business Visitor Stream",
    badge: "Apply Outside Australia",
    duration: "Up to 3 months",
    cost: "AUD 250.00",
    features: [
      "You can make a short visit for business visitor reasons",
      "You can't work or sell goods or services",
      "We might let you enter Australia once or many times while the visa is valid",
      "Attend conferences, meetings, or negotiations",
      "You must be outside Australia when you apply and when we decide your visa",
    ],
  },
  {
    id: "ads",
    title: "Approved Destination Status Stream",
    badge: "China — Organised Tours",
    duration: "As specified in grant letter",
    cost: "AUD 250.00",
    features: [
      "For citizens from certain areas of China visiting Australia on a tour",
      "Tour must be organised by an approved travel agent",
      "You must remain with the organised tour group",
      "For the period or until the date we specify in your grant letter",
      "Excludes SARs (Hong Kong, Macau)",
    ],
  },
  {
    id: "frequent",
    title: "Frequent Traveller Stream",
    badge: "Up to 10 Years Validity",
    duration: "Up to 3 months per entry",
    cost: "AUD 1,845.00",
    features: [
      "We might grant a validity period for up to 10 years",
      "Visit for tourism and/or business visitor activities",
      "For citizens of China, Brunei, Cambodia, Philippines, Laos, Indonesia, Malaysia, Australia, Thailand, Vietnam or Timor Leste",
      "You must be outside Australia when you apply and when we decide your visa",
      "Perfect for frequent travellers to Australia",
    ],
  },
  {
    id: "sponsored",
    title: "Sponsored Family Stream",
    badge: "Family Sponsored",
    duration: "Up to 12 months",
    cost: "AUD 250.00",
    features: [
      "You must be sponsored by an eligible family member who is an Australian citizen or permanent resident",
      "We might ask your sponsor to pay a security bond",
      "Visit your family members in Australia",
      "You must be outside Australia when you apply and when we decide your visa",
      "Concessions apply in limited circumstances",
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: "How long can I stay in Australia with a Subclass 600 visa?",
    a: "The stay period depends on the stream you apply for and what we grant. We may grant stays of 3, 6, or 12 months. The Frequent Traveller stream allows stays of up to 3 months per entry with a visa validity of up to 10 years.",
  },
  {
    q: "Can I work in Australia on a Visitor visa?",
    a: "No, the Subclass 600 Visitor visa does not allow you to work in Australia. The Business Visitor stream lets you make business visits (meetings, conferences, negotiations) but you cannot work for or sell goods or services to an Australian business or organisation.",
  },
  {
    q: "How much does the visa cost?",
    a: "Costs vary by stream: Tourist (outside AU) from AUD 250.00, Tourist (in AU) from AUD 630.00, Business Visitor AUD 250.00, Approved Destination Status AUD 250.00, Frequent Traveller AUD 1,845.00, and Sponsored Family AUD 250.00. Concessions apply in limited circumstances. Use the Visa Pricing Estimator for an accurate calculation.",
  },
  {
    q: "How long does processing take?",
    a: "Processing times vary depending on the stream and individual circumstances. For an indication of processing times, use the visa processing time guide tool. This shows processing times for recently decided applications and is a guide only — not specific to your application.",
  },
  {
    q: "What is the cost concession from 1 July 2026?",
    a: 'From 1 July 2026, a lower visa cost applies to eligible Pacific Island and Timor-Leste citizens who lodge a valid visa application. See "About this visa" for more details.',
  },
];

function AustraliaVerifyInner({
  categorySlug = "australia",
}: {
  categorySlug?: string;
}) {
  const searchParams = useSearchParams();

  const [view, setView] = useState<"home" | "verify">("home");
  const [vlnInput, setVlnInput] = useState("");
  const [openFaq, setOpenFaq] = useState<number[]>([0]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);
  const [todayLabel, setTodayLabel] = useState("");
  const [verifyOriginUrl, setVerifyOriginUrl] = useState("");

  async function runVerify(params: {
    id?: string;
    vln?: string;
    passport?: string;
    visa?: string;
  }) {
    setView("verify");
    setLoading(true);
    setSearched(true);
    setError("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.vln) qs.set("vln", params.vln);
      if (params.passport) qs.set("passport", params.passport);
      if (params.visa) qs.set("visa", params.visa);

      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setError(
          data.message ||
            "No visa record found matching the provided VLN Number. Please check and try again."
        );
        return;
      }
      setRecord(data.record);
    } catch {
      setError("Network error while verifying visa. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const now = new Date();
    setTodayLabel(
      `${String(now.getDate()).padStart(2, "0")} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`
    );
    if (typeof window !== "undefined") {
      setVerifyOriginUrl(`${window.location.origin}${window.location.pathname}`);
    }

    const id = (searchParams.get("id") || "").trim();
    const vln = (
      searchParams.get("vln") ||
      searchParams.get("q") ||
      searchParams.get("keyword") ||
      ""
    ).trim();
    const passport = (searchParams.get("passport") || "").trim();
    const visa = (searchParams.get("visa") || "").trim();

    if (id || vln || passport || visa) {
      setVlnInput(vln || passport || visa);
      runVerify({ id, vln, passport, visa });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function goHome(e?: React.MouseEvent) {
    if (e) e.preventDefault();
    setView("home");
    setError("");
    setSearched(false);
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }

  function goVerify(e?: React.MouseEvent) {
    if (e) e.preventDefault();
    setView("verify");
    setRecord(null);
    setError("");
    setSearched(false);
    setVlnInput("");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const val = vlnInput.trim();
    if (!val) {
      setSearched(true);
      setError("Please enter a VLN Number, Passport Number, or Application ID.");
      setRecord(null);
      return;
    }
    runVerify({ vln: val });
  }

  function toggleFaq(idx: number) {
    setOpenFaq((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  function scrollToStream(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Extract MongoDB record values matching visaguro-next australia config
  const fullName = record
    ? pick(record, ["fullName"], ["full_name"]) || "N/A"
    : "";
  const visitorEta = record
    ? pick(record, [], ["visitor_eta"]) || "Tourist"
    : "Tourist";
  const visaSubclass = record
    ? pick(record, [], ["visa_subclass"]) || "(subclass 600)"
    : "(subclass 600)";
  const dateOfApplication = record
    ? fmtDateLong(pick(record, [], ["date_of_application"]))
    : "N/A";
  const dateOfBirth = record
    ? fmtDateLong(pick(record, [], ["date_of_birth"]))
    : "N/A";
  const status = record
    ? pick(record, ["status"], ["status"]) || "Approved"
    : "Approved";
  const applicationId = record
    ? pick(record, ["refNumber"], ["application_id"]) || record._id.slice(-8).toUpperCase()
    : "";
  const transactionRef = record
    ? pick(record, [], ["transaction_reference"]) || "N/A"
    : "N/A";
  const fileNumber = record
    ? pick(record, [], ["file_number"]) || "N/A"
    : "N/A";
  const vlnNumber = record
    ? pick(record, [], ["vln_number", "vlnNumber"]) ||
      pick(record, ["visaNumber"], []) ||
      "N/A"
    : "N/A";
  const nationality = record
    ? pick(record, ["nationality"], ["nationality"]) || "N/A"
    : "N/A";
  const address1 = record ? pick(record, [], ["address"]) || "N/A" : "N/A";
  const address2 = record ? pick(record, [], ["address2"]) || "N/A" : "N/A";
  const phoneNumber = record
    ? pick(record, [], ["phone_number"]) || "N/A"
    : "N/A";
  const email = record ? pick(record, [], ["email"]) || "N/A" : "N/A";
  const visaType = record
    ? pick(record, ["visaType"], ["visa_type", "applicant_type"]) || "N/A"
    : "N/A";

  const vlnVerifyHref =
    verifyOriginUrl && vlnNumber !== "N/A"
      ? `${verifyOriginUrl}?vln=${encodeURIComponent(vlnNumber)}`
      : `#vln=${encodeURIComponent(vlnNumber)}`;

  return (
    <div className={`aus-root${view === "verify" ? " aus-verify-mode" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .aus-root {
          --primary: #0d3b66;
          --primary-dark: #072540;
          --accent: #cda434;
          --text: #333;
          --text-light: #555;
          --bg: #f0f2f5;
          --white: #fff;
          --border: #d0d5dd;
          --shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
          --shadow-lg: 0 8px 30px rgba(0, 0, 0, 0.12);
          --radius: 10px;

          font-family: 'Inter', 'Segoe UI', sans-serif;
          color: var(--text);
          background: var(--bg);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .aus-root.aus-verify-mode {
          font-family: Arial, Helvetica, sans-serif;
          background: #fff;
          color: #000;
          line-height: 1.5;
        }
        .aus-root *, .aus-root *::before, .aus-root *::after {
          box-sizing: border-box;
        }

        /* ===== NAVBAR (index.php) ===== */
        .aus-navbar {
          background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%);
          border-bottom: 4px solid var(--accent);
          position: relative;
          z-index: 10;
        }
        .aus-navbar-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
        }
        .aus-logo-area {
          display: flex;
          align-items: center;
          gap: 14px;
          text-decoration: none;
          padding: 10px 0;
          cursor: pointer;
        }
        .aus-logo-text {
          font-size: 18px;
          font-weight: 700;
          color: #fff;
          letter-spacing: -0.5px;
          line-height: 1.2;
        }
        .aus-nav-links {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
        }
        .aus-nav-links a {
          color: #fff;
          text-decoration: none;
          padding: 14px 20px;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.3px;
          transition: background 0.2s;
          cursor: pointer;
        }
        .aus-nav-links a.active {
          border-bottom: 3px solid var(--accent);
        }
        .aus-page-content { flex: 1; }

        /* ===== HERO (index.php) ===== */
        .aus-hero-banner {
          background: linear-gradient(160deg, #072540 0%, #0a3050 25%, #0d3b66 50%, #11487a 100%);
          color: #fff;
          padding: 80px 30px 90px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .aus-hero-banner::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 6px;
          background: linear-gradient(90deg, var(--accent) 0%, #f0d060 50%, var(--accent) 100%);
        }
        .aus-hero-bg-pattern {
          position: absolute;
          inset: 0;
          opacity: 0.04;
          background-image:
            radial-gradient(circle at 20% 30%, #fff 1px, transparent 1px),
            radial-gradient(circle at 70% 60%, #fff 1px, transparent 1px),
            radial-gradient(circle at 40% 80%, #fff 1.5px, transparent 1.5px);
          background-size: 80px 80px, 120px 120px, 100px 100px;
        }
        .aus-hero-inner {
          max-width: 880px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }
        .aus-hero-visa-badge {
          display: inline-block;
          background: rgba(205, 164, 52, 0.18);
          border: 1px solid var(--accent);
          color: var(--accent);
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          padding: 6px 18px;
          border-radius: 30px;
          margin-bottom: 22px;
        }
        .aus-hero-inner h1 {
          font-size: 50px;
          font-weight: 800;
          line-height: 1.15;
          margin: 0 0 14px 0;
          letter-spacing: -1px;
        }
        .aus-hero-inner h1 span { color: var(--accent); }
        .aus-hero-sub {
          font-size: 17px;
          line-height: 1.7;
          max-width: 620px;
          margin: 0 auto 28px;
          opacity: 0.88;
        }
        .aus-hero-eligibility {
          display: inline-block;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          padding: 14px 24px;
          font-size: 14px;
          margin-bottom: 22px;
          line-height: 1.6;
        }
        .aus-hero-eligibility strong { color: var(--accent); font-weight: 700; }
        .aus-hero-btns {
          display: flex;
          gap: 14px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .aus-btn-primary {
          display: inline-block;
          background: var(--accent);
          color: #000;
          padding: 15px 36px;
          border-radius: 30px;
          font-weight: 700;
          font-size: 16px;
          text-decoration: none;
          transition: all 0.25s;
          box-shadow: 0 4px 20px rgba(205, 164, 52, 0.35);
          cursor: pointer;
        }
        .aus-btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 30px rgba(205, 164, 52, 0.55);
        }
        .aus-btn-outline {
          display: inline-block;
          background: transparent;
          color: #fff;
          padding: 15px 36px;
          border-radius: 30px;
          font-weight: 700;
          font-size: 16px;
          text-decoration: none;
          border: 2px solid rgba(255, 255, 255, 0.35);
          transition: all 0.25s;
        }
        .aus-btn-outline:hover {
          border-color: #fff;
          background: rgba(255, 255, 255, 0.08);
        }

        /* ===== STREAM NAV PILLS ===== */
        .aus-stream-nav {
          max-width: 1200px;
          margin: -36px auto 0;
          padding: 0 20px;
          position: relative;
          z-index: 5;
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .aus-stream-nav a {
          background: var(--white);
          color: var(--primary);
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          padding: 10px 18px;
          border-radius: 25px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
          transition: all 0.2s;
          white-space: nowrap;
        }
        .aus-stream-nav a:hover {
          background: var(--accent);
          color: #000;
          transform: translateY(-2px);
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.15);
        }

        /* ===== SECTIONS ===== */
        .aus-section {
          max-width: 1200px;
          margin: 0 auto;
          padding: 60px 20px;
        }
        .aus-section-header {
          text-align: center;
          margin-bottom: 48px;
        }
        .aus-section-header h2 {
          font-size: 36px;
          font-weight: 800;
          color: var(--primary-dark);
          margin: 0 0 10px 0;
        }
        .aus-section-header p {
          font-size: 15px;
          color: var(--text-light);
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .aus-section-divider {
          width: 60px;
          height: 4px;
          background: var(--accent);
          margin: 16px auto 0;
          border-radius: 2px;
        }

        .aus-notice-box {
          background: linear-gradient(135deg, #fff8e1 0%, #fff3cd 100%);
          border: 1px solid #f0d060;
          border-radius: var(--radius);
          padding: 20px 24px;
          margin-bottom: 20px;
          font-size: 14px;
          color: #6d5200;
          line-height: 1.6;
        }
        .aus-notice-box strong { color: #5a4300; }
        .aus-notice-box a { color: var(--primary); font-weight: 600; text-decoration: underline; }

        /* ===== STREAMS GRID ===== */
        .aus-streams-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
          gap: 28px;
        }
        .aus-stream-card {
          background: var(--white);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          overflow: hidden;
          box-shadow: var(--shadow);
          transition: all 0.3s;
          display: flex;
          flex-direction: column;
        }
        .aus-stream-card:hover {
          transform: translateY(-5px);
          box-shadow: var(--shadow-lg);
          border-color: var(--accent);
        }
        .aus-stream-card-header {
          background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%);
          color: #fff;
          padding: 24px 22px;
        }
        .aus-stream-card-header h3 {
          font-size: 20px;
          font-weight: 700;
          margin: 0 0 4px 0;
          line-height: 1.3;
        }
        .aus-stream-badge {
          display: inline-block;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          background: rgba(255, 255, 255, 0.15);
          padding: 3px 10px;
          border-radius: 12px;
          margin-top: 6px;
        }
        .aus-stream-card-body {
          padding: 22px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .aus-stream-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px 10px;
          margin-bottom: 18px;
        }
        .aus-stream-meta-item { display: flex; flex-direction: column; }
        .aus-stream-meta-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: #888;
          margin-bottom: 2px;
        }
        .aus-stream-meta-value {
          font-size: 15px;
          font-weight: 700;
          color: var(--primary-dark);
        }
        .aus-stream-meta-value.price { color: #b8860b; }
        .aus-stream-features {
          list-style: none;
          padding: 0;
          margin: 0 0 18px;
          flex: 1;
        }
        .aus-stream-features li {
          position: relative;
          padding: 4px 0 4px 20px;
          font-size: 13px;
          color: var(--text-light);
          line-height: 1.5;
        }
        .aus-stream-features li::before {
          content: '✓';
          position: absolute;
          left: 0;
          top: 4px;
          color: #1a8754;
          font-weight: 700;
          font-size: 12px;
        }
        .aus-stream-apply-link {
          display: inline-block;
          text-align: center;
          background: var(--primary);
          color: #fff;
          padding: 12px 20px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 700;
          font-size: 14px;
          transition: all 0.2s;
          margin-top: auto;
          cursor: pointer;
        }
        .aus-stream-apply-link:hover { background: var(--primary-dark); }

        /* ===== ELIGIBILITY ===== */
        .aus-eligibility-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 20px;
          margin-top: 10px;
        }
        .aus-eligibility-card {
          background: var(--white);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 24px 20px;
          display: flex;
          gap: 14px;
          align-items: flex-start;
          box-shadow: var(--shadow);
        }
        .aus-eligibility-icon {
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          background: #eef5ff;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
        }
        .aus-eligibility-text h4 {
          font-size: 15px;
          font-weight: 700;
          color: var(--primary-dark);
          margin: 0 0 4px 0;
        }
        .aus-eligibility-text p {
          font-size: 13px;
          color: var(--text-light);
          line-height: 1.5;
          margin: 0;
        }

        /* ===== FAQ ===== */
        .aus-faq-item {
          background: var(--white);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          margin-bottom: 12px;
          overflow: hidden;
        }
        .aus-faq-question {
          padding: 18px 22px;
          font-weight: 700;
          font-size: 15px;
          color: var(--primary-dark);
          cursor: pointer;
          display: flex;
          justify-content: space-between;
          align-items: center;
          user-select: none;
          background: transparent;
          border: none;
          width: 100%;
          text-align: left;
          font-family: inherit;
        }
        .aus-faq-question:hover { background: #f8faff; }
        .aus-faq-arrow {
          font-size: 18px;
          transition: transform 0.2s;
          color: var(--accent);
        }
        .aus-faq-answer {
          display: none;
          padding: 0 22px 18px;
          font-size: 14px;
          color: var(--text-light);
          line-height: 1.6;
        }
        .aus-faq-item.open .aus-faq-answer { display: block; }
        .aus-faq-item.open .aus-faq-arrow { transform: rotate(180deg); }
        .aus-faq-item.open .aus-faq-question {
          background: #f8faff;
          border-bottom: 1px solid var(--border);
        }

        /* ===== FOOTER ===== */
        .aus-feedback-bar {
          background: #f5f5f5;
          border-top: 1px solid #d8d8d8;
          border-bottom: 1px solid #d8d8d8;
          padding: 18px 20px;
          font-family: 'Inter', 'Segoe UI', sans-serif;
        }
        .aus-feedback-bar-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }
        .aus-feedback-left {
          display: flex;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
        }
        .aus-feedback-link {
          color: var(--primary);
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          padding: 6px 0;
        }
        .aus-feedback-link:hover { color: var(--primary-dark); text-decoration: underline; }
        .aus-feedback-separator { color: #999; font-size: 16px; user-select: none; }
        .aus-last-updated { font-size: 12px; color: #777; white-space: nowrap; }
        .aus-print-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #fff;
          border: 1px solid #ccc;
          border-radius: 4px;
          padding: 8px 16px;
          font-size: 13px;
          font-weight: 600;
          color: #333;
          cursor: pointer;
          transition: all 0.2s;
        }
        .aus-print-btn:hover { background: #eee; border-color: #aaa; }
        .aus-print-btn svg { width: 16px; height: 16px; }

        .aus-main-footer {
          background: #f0f0f0;
          border-top: 4px solid var(--accent);
          font-family: 'Inter', 'Segoe UI', sans-serif;
          color: #333;
        }
        .aus-footer-columns {
          max-width: 1200px;
          margin: 0 auto;
          padding: 48px 20px 32px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 32px 24px;
        }
        .aus-footer-col h4 {
          font-size: 15px;
          font-weight: 800;
          color: #1a1a1a;
          margin: 0 0 14px 0;
          letter-spacing: -0.2px;
        }
        .aus-footer-col ul { list-style: none; padding: 0; margin: 0; }
        .aus-footer-col ul li { margin-bottom: 7px; }
        .aus-footer-col ul li a {
          color: #555;
          text-decoration: none;
          font-size: 13px;
          line-height: 1.5;
          cursor: pointer;
        }
        .aus-footer-col ul li a:hover { color: var(--primary); text-decoration: underline; }
        .aus-footer-acknowledgement {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px 24px;
          border-bottom: 1px solid #ddd;
        }
        .aus-footer-acknowledgement p {
          font-size: 12px;
          color: #666;
          line-height: 1.7;
          max-width: 900px;
          margin: 0;
        }
        .aus-footer-legal {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px 20px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }
        .aus-footer-legal-links { display: flex; flex-wrap: wrap; gap: 6px 16px; }
        .aus-footer-legal-links a { font-size: 12px; color: #666; text-decoration: none; }
        .aus-footer-legal-links a:hover { color: var(--primary); text-decoration: underline; }
        .aus-back-to-top {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          font-weight: 600;
          color: var(--primary);
          text-decoration: none;
          padding: 6px 10px;
          border-radius: 4px;
          cursor: pointer;
        }
        .aus-back-to-top:hover { background: #e8e8e8; }
        .aus-back-to-top svg { width: 14px; height: 14px; }

        .aus-footer-bottom-bar {
          background: var(--primary-dark);
          color: #fff;
          padding: 16px 20px;
          font-family: 'Inter', 'Segoe UI', sans-serif;
        }
        .aus-footer-bottom-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }
        .aus-govt-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
        }
        .aus-govt-badge img { width: 32px; height: 32px; }
        .aus-social-links { display: flex; gap: 12px; align-items: center; }
        .aus-social-links a {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: rgba(255, 255, 255, 0.75);
          text-decoration: none;
          font-size: 12px;
          font-weight: 500;
        }
        .aus-social-links a:hover { color: var(--accent); }
        .aus-social-links svg { width: 18px; height: 18px; fill: currentColor; }

        /* ===== VERIFY.PHP DOCUMENT VIEW ===== */
        .av-search-bar-wrapper {
          max-width: 850px;
          margin: 0 auto;
          padding: 20px 20px 0 20px;
        }
        .av-search-bar-inner {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 20px 24px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .av-search-bar-inner label {
          font-weight: 600;
          font-size: 14px;
          white-space: nowrap;
        }
        .av-search-bar-inner input {
          flex: 1;
          min-width: 200px;
          padding: 10px 14px;
          border: 2px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          color: #000;
          background: #fff;
        }
        .av-search-bar-inner input:focus { border-color: #0284c7; }
        .av-search-bar-inner button {
          padding: 10px 28px;
          background: #0284c7;
          color: #fff;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
        }
        .av-search-bar-inner button:hover { background: #0369a1; }
        .av-search-error {
          max-width: 850px;
          margin: 0 auto;
          padding: 0 20px;
        }
        .av-error-msg {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          padding: 12px 18px;
          border-radius: 6px;
          font-size: 14px;
          text-align: center;
          margin-bottom: 20px;
        }
        .av-doc-scroll {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .av-document {
          max-width: 850px;
          margin: 0 auto;
          background: #fff;
        }
        .av-document p, .av-document h3 { margin: 0; padding: 0; }
        .av-document a { color: #000; text-decoration: underline; }
        .av-content { padding: 0 60px 40px 60px; }
        .av-status-banner {
          border: 1px solid #000;
          padding: 4px;
          margin-bottom: 20px;
        }
        .av-status-banner h2 {
          margin: 0 0 5px;
          font-size: 18px;
          font-weight: 700;
        }
        .av-status-section { display: flex; align-items: center; flex-wrap: wrap; }
        .av-visa-title { font-size: 16px; font-weight: 600; }
        .av-status-value {
          display: inline-block;
          font-size: 17px;
          margin-left: 10px;
          font-weight: 700;
        }
        .av-section { margin-bottom: 20px; }
        .av-section-title {
          font-size: 18px;
          font-weight: 700;
          margin: 0 0 5px;
          padding-bottom: 4px;
        }
        .av-info-item {
          display: flex;
          gap: 4px;
          border-bottom: 1px solid #c4c4c4;
          padding: 2px 0;
        }
        .av-info-label {
          font-size: 16px;
          font-weight: 600;
          min-width: 250px;
          letter-spacing: 0.3px;
        }
        .av-info-value { font-size: 15px; font-weight: 500; overflow-wrap: anywhere; }
        .av-visa-details-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
          border: 1px solid #000;
        }
        .av-visa-details-table td {
          border: 1px solid #000;
          padding: 4px 6px;
          font-size: 14px;
        }
        .av-visa-value { width: 70%; font-weight: 700; text-align: left; }
        .av-visa-label { width: 30%; font-weight: 600; text-align: left; }
        .av-barcode-img-wrap { text-align: center; width: 240px; display: inline-block; }
        .av-jsbarcode-canvas { max-width: 100%; height: auto; display: inline-block; }
        .av-useful-links {
          margin-top: 10px;
          background: #c4c4c4;
          padding: 8px 10px;
        }
        .av-diver { border-bottom: solid #000 1px; margin: 20px 0; }
        .av-page-2 .av-content p { line-height: 18px; }
        .av-actions {
          margin-bottom: 20px;
          display: flex;
          gap: 12px;
          padding: 20px 0;
          border-bottom: 1px solid #e5e7eb;
          flex-wrap: wrap;
        }
        .av-btn {
          text-decoration: none !important;
          border-radius: 8px;
          padding: 12px 24px;
          font-weight: 600;
          font-size: 14px;
          border: none;
          cursor: pointer;
          display: inline-block;
        }
        .av-btn-back { background: #6b7280; color: #fff !important; }
        .av-btn-back:hover { background: #4b5563; }
        .av-btn-print { background: #0284c7; color: #fff !important; }
        .av-btn-print:hover { background: #0369a1; }

        @media (max-width: 768px) {
          .aus-navbar-inner { flex-direction: column; text-align: center; padding: 0; }
          .aus-logo-area { flex-direction: column; gap: 6px; }
          .aus-logo-text { font-size: 16px; }
          .aus-nav-links { flex-direction: column; width: 100%; }
          .aus-nav-links a {
            padding: 10px 14px;
            font-size: 13px;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
          }
          .aus-hero-inner h1 { font-size: 32px; }
          .aus-hero-sub { font-size: 15px; }
          .aus-hero-banner { padding: 50px 20px 60px; }
          .aus-streams-grid { grid-template-columns: 1fr; }
          .aus-section { padding: 40px 16px; }
          .aus-section-header h2 { font-size: 28px; }
          .aus-stream-meta { grid-template-columns: 1fr; }
          .aus-hero-btns { flex-direction: column; align-items: center; }
          .aus-btn-primary, .aus-btn-outline { width: 100%; text-align: center; max-width: 320px; }
          .aus-footer-columns { grid-template-columns: 1fr 1fr; gap: 24px 16px; padding: 32px 16px 24px; }
          .aus-feedback-bar-inner, .aus-footer-legal, .aus-footer-bottom-inner {
            flex-direction: column;
            align-items: flex-start;
          }
          .av-content { padding: 0 20px 30px 20px; }
          .av-info-item { flex-direction: column; }
          .av-info-label { min-width: 0; }
        }
        @media (max-width: 480px) {
          .aus-footer-columns { grid-template-columns: 1fr; }
        }
        @media print {
          .aus-navbar,
          .aus-feedback-bar,
          .aus-main-footer,
          .aus-footer-bottom-bar,
          .av-search-bar-wrapper,
          .av-search-error,
          .av-actions {
            display: none !important;
          }
          .av-doc-scroll { overflow: visible; }
          .av-document { max-width: 100%; }
          .aus-root { background: #fff !important; }
          .av-page-2 { page-break-before: always; break-before: page; }
        }
      `}</style>

      {view === "home" ? (
        <>
          {/* NAVBAR */}
          <nav className="aus-navbar">
            <div className="aus-navbar-inner">
              <div className="aus-logo-area" onClick={goHome}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/aus/logo-ha.png" alt="Department of Home Affairs" />
                <div className="aus-logo-text">Immigration and citizenship</div>
              </div>
              <div className="aus-nav-links">
                <a href="#home" onClick={goHome} className="active">
                  Home
                </a>
                <a href="#verify" onClick={goVerify}>
                  Verify Visa
                </a>
                <a href="#vevo" onClick={goVerify}>
                  VEVO
                </a>
                <a href="#contact" onClick={(e) => e.preventDefault()}>
                  Contact
                </a>
              </div>
            </div>
          </nav>

          <div className="aus-page-content">
            {/* HERO BANNER */}
            <section className="aus-hero-banner">
              <div className="aus-hero-bg-pattern" />
              <div className="aus-hero-inner">
                <div className="aus-hero-visa-badge">
                  Subclass 600 — Visitor Visa
                </div>
                <h1>
                  Visit <span>Australia</span>
                </h1>
                <p className="aus-hero-sub">
                  For tourists, business visitors or to visit family for 3, 6 or
                  12 months. Explore Australia&apos;s stunning landscapes,
                  vibrant cities, and rich culture.
                </p>
                <div className="aus-hero-eligibility">
                  <strong>Basic Eligibility:</strong> Be a genuine visitor
                  &bull; Have enough funds to support your stay and leave
                </div>
                <div className="aus-hero-btns">
                  <a href="#verify" onClick={goVerify} className="aus-btn-primary">
                    Verify Your Visa Status
                  </a>
                  <a
                    href="#streams"
                    onClick={(e) => scrollToStream(e, "streams")}
                    className="aus-btn-outline"
                  >
                    Explore Visa Streams ↓
                  </a>
                </div>
              </div>
            </section>

            {/* QUICK NAV */}
            <nav className="aus-stream-nav" id="streams">
              <a href="#tourist-outside" onClick={(e) => scrollToStream(e, "tourist-outside")}>
                Tourist (Outside AU)
              </a>
              <a href="#tourist-inside" onClick={(e) => scrollToStream(e, "tourist-inside")}>
                Tourist (In AU)
              </a>
              <a href="#business" onClick={(e) => scrollToStream(e, "business")}>
                Business Visitor
              </a>
              <a href="#ads" onClick={(e) => scrollToStream(e, "ads")}>
                Approved Destination
              </a>
              <a href="#frequent" onClick={(e) => scrollToStream(e, "frequent")}>
                Frequent Traveller
              </a>
              <a href="#sponsored" onClick={(e) => scrollToStream(e, "sponsored")}>
                Sponsored Family
              </a>
            </nav>

            {/* NOTICE */}
            <div className="aus-section" style={{ paddingBottom: 0 }}>
              <div className="aus-notice-box">
                <strong>
                  💡 You may be eligible for a Subclass 601 Electronic Travel
                  Authority or Subclass 651 eVisitor.
                </strong>{" "}
                Check if you are eligible at{" "}
                <a href="#streams" onClick={(e) => scrollToStream(e, "streams")}>
                  Explore visa options
                </a>
                .
                <br />
                Find out what you can do to help us process your application
                faster.
              </div>
            </div>

            {/* VISA STREAMS */}
            <div className="aus-section">
              <div className="aus-section-header">
                <h2>Visitor Visa Streams</h2>
                <p>
                  Choose the stream that best fits your travel purpose. Each
                  stream has different requirements, costs, and stay durations.
                </p>
                <div className="aus-section-divider" />
              </div>

              <div className="aus-streams-grid">
                {STREAM_CARDS.map((card) => (
                  <div className="aus-stream-card" id={card.id} key={card.id}>
                    <div className="aus-stream-card-header">
                      <h3>{card.title}</h3>
                      <span className="aus-stream-badge">{card.badge}</span>
                    </div>
                    <div className="aus-stream-card-body">
                      <div className="aus-stream-meta">
                        <div className="aus-stream-meta-item">
                          <span className="aus-stream-meta-label">
                            Stay Duration
                          </span>
                          <span className="aus-stream-meta-value">
                            {card.duration}
                          </span>
                        </div>
                        <div className="aus-stream-meta-item">
                          <span className="aus-stream-meta-label">
                            Visa Cost
                          </span>
                          <span className="aus-stream-meta-value price">
                            {card.cost}
                          </span>
                        </div>
                      </div>
                      <ul className="aus-stream-features">
                        {card.features.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                      <a
                        href="#verify"
                        onClick={goVerify}
                        className="aus-stream-apply-link"
                      >
                        Check Processing Times →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* BASIC ELIGIBILITY */}
            <div className="aus-section">
              <div className="aus-section-header">
                <h2>Basic Eligibility Requirements</h2>
                <p>
                  To be granted a Subclass 600 Visitor visa, you must meet these
                  requirements.
                </p>
                <div className="aus-section-divider" />
              </div>
              <div className="aus-eligibility-grid">
                <div className="aus-eligibility-card">
                  <div className="aus-eligibility-icon">🎯</div>
                  <div className="aus-eligibility-text">
                    <h4>Genuine Visitor</h4>
                    <p>
                      You must genuinely intend to stay temporarily in Australia
                      for tourism, business visitor activities, or to visit
                      family.
                    </p>
                  </div>
                </div>
                <div className="aus-eligibility-card">
                  <div className="aus-eligibility-icon">💰</div>
                  <div className="aus-eligibility-text">
                    <h4>Sufficient Funds</h4>
                    <p>
                      You must have enough money to support yourself during your
                      stay and to leave Australia at the end of your visit.
                    </p>
                  </div>
                </div>
                <div className="aus-eligibility-card">
                  <div className="aus-eligibility-icon">📋</div>
                  <div className="aus-eligibility-text">
                    <h4>Health &amp; Character</h4>
                    <p>
                      You must meet Australia&apos;s health and character
                      requirements. This may include health examinations and
                      police certificates.
                    </p>
                  </div>
                </div>
                <div className="aus-eligibility-card">
                  <div className="aus-eligibility-icon">📄</div>
                  <div className="aus-eligibility-text">
                    <h4>Valid Passport</h4>
                    <p>
                      You must hold a valid passport from an eligible country.
                      Your passport should be valid for the duration of your
                      intended stay.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ */}
            <div className="aus-section" style={{ paddingTop: 0 }}>
              <div className="aus-section-header">
                <h2>Frequently Asked Questions</h2>
                <p>Common questions about the Subclass 600 Visitor visa.</p>
                <div className="aus-section-divider" />
              </div>

              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq.includes(idx);
                return (
                  <div
                    className={`aus-faq-item${isOpen ? " open" : ""}`}
                    key={item.q}
                  >
                    <button
                      type="button"
                      className="aus-faq-question"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.q}</span>
                      <span className="aus-faq-arrow">▼</span>
                    </button>
                    <div className="aus-faq-answer">{item.a}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* FEEDBACK BAR */}
          <div className="aus-feedback-bar">
            <div className="aus-feedback-bar-inner">
              <div className="aus-feedback-left">
                <a
                  href="#feedback"
                  onClick={(e) => e.preventDefault()}
                  className="aus-feedback-link"
                >
                  Tell us what you think of this page
                </a>
                <span className="aus-feedback-separator">|</span>
                <span className="aus-last-updated">
                  Last updated: 23 September 2024
                </span>
              </div>
              <button
                type="button"
                className="aus-print-btn"
                onClick={() => window.print()}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 12H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                Print this page
              </button>
            </div>
          </div>

          {/* MAIN FOOTER */}
          <footer className="aus-main-footer">
            <div className="aus-footer-columns">
              <div className="aus-footer-col">
                <h4>Home Affairs Portfolio</h4>
                <ul>
                  <li><a href="#p1" onClick={(e) => e.preventDefault()}>Travel and crossing the border</a></li>
                  <li><a href="#p2" onClick={(e) => e.preventDefault()}>Import, export and buying online</a></li>
                  <li><a href="#p3" onClick={(e) => e.preventDefault()}>National Security</a></li>
                  <li><a href="#p4" onClick={(e) => e.preventDefault()}>Emergency Management</a></li>
                  <li><a href="#p5" onClick={(e) => e.preventDefault()}>Cyber Security</a></li>
                  <li><a href="#p6" onClick={(e) => e.preventDefault()}>Multicultural Affairs</a></li>
                </ul>
              </div>
              <div className="aus-footer-col">
                <h4>About Us</h4>
                <ul>
                  <li><a href="#a1" onClick={(e) => e.preventDefault()}>Who we are</a></li>
                  <li><a href="#a2" onClick={(e) => e.preventDefault()}>Our Ministers</a></li>
                </ul>
              </div>
              <div className="aus-footer-col">
                <h4>Help &amp; Resources</h4>
                <ul>
                  <li><a href="#h1" onClick={(e) => e.preventDefault()}>Popular questions</a></li>
                  <li><a href="#h2" onClick={(e) => e.preventDefault()}>Glossary</a></li>
                  <li><a href="#h3" onClick={(e) => e.preventDefault()}>Forms</a></li>
                  <li><a href="#h4" onClick={(e) => e.preventDefault()}>Online services</a></li>
                  <li><a href="#h5" onClick={(e) => e.preventDefault()}>Compliments, complaints and suggestions</a></li>
                </ul>
              </div>
              <div className="aus-footer-col">
                <h4>Visa Verification</h4>
                <ul>
                  <li><a href="#home" onClick={goHome}>Home</a></li>
                  <li><a href="#verify" onClick={goVerify}>Verify Your Visa</a></li>
                  <li><a href="#vevo" onClick={goVerify}>VEVO — Visa Entitlement Verification</a></li>
                  <li><a href="#immi" onClick={(e) => e.preventDefault()}>ImmiAccount</a></li>
                  <li><a href="#pt" onClick={(e) => e.preventDefault()}>Processing Time Guide</a></li>
                </ul>
              </div>
            </div>

            <div className="aus-footer-acknowledgement">
              <p>
                The Department of Home Affairs acknowledges the Traditional
                Custodians of Country throughout Australia and their continuing
                connection to land, sea and community. We pay our respects to
                all Aboriginal and Torres Strait Islander peoples, their
                cultures and to their elders past, present and emerging.
              </p>
            </div>

            <div className="aus-footer-legal">
              <div className="aus-footer-legal-links">
                <a href="#l1" onClick={(e) => e.preventDefault()}>Conditions of use</a>
                <a href="#l2" onClick={(e) => e.preventDefault()}>Web privacy statement</a>
                <a href="#l3" onClick={(e) => e.preventDefault()}>Accessibility of this website</a>
                <a href="#l4" onClick={(e) => e.preventDefault()}>Access to information</a>
                <a href="#l5" onClick={(e) => e.preventDefault()}>Information publication scheme</a>
                <a href="#l6" onClick={(e) => e.preventDefault()}>Copyright and disclaimer</a>
                <a href="#l7" onClick={(e) => e.preventDefault()}>Privacy</a>
              </div>
              <a
                href="#top"
                className="aus-back-to-top"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Back to top
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="18 15 12 9 6 15" />
                </svg>
              </a>
            </div>
          </footer>

          {/* BOTTOM BAR */}
          <div className="aus-footer-bottom-bar">
            <div className="aus-footer-bottom-inner">
              <div className="aus-govt-badge">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/aus/logo-ha-print.png"
                  alt="Australian Government Coat of Arms"
                />
                Australian Government
              </div>
              <div className="aus-social-links">
                <a href="#fb" onClick={(e) => e.preventDefault()} aria-label="Facebook">
                  <svg viewBox="0 0 24 24">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                  Facebook
                </a>
                <a href="#li" onClick={(e) => e.preventDefault()} aria-label="LinkedIn">
                  <svg viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </>
      ) : loading ? (
        <div className="av-search-bar-wrapper" style={{ paddingTop: 60, textAlign: "center", fontWeight: 600 }}>
          Verifying Australia visa record...
        </div>
      ) : !record ? (
        /* SEARCH FORM (matches verify.php when no record found) */
        <div className="av-search-bar-wrapper" style={{ paddingTop: 60 }}>
          <div style={{ textAlign: "center", marginBottom: 30 }}>
            <div
              style={{
                background: "linear-gradient(180deg, #c4c4c4 0%, #001a45 100%)",
                borderBottom: "4px solid #ffd100",
                display: "inline-block",
                padding: "20px 40px",
              }}
            >
              <div
                style={{
                  width: 80,
                  height: 80,
                  background: "#fff",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: 24,
                  margin: "0 auto 10px auto",
                  color: "#001a45",
                }}
              >
                AU
              </div>
              <h1 style={{ margin: 0, color: "#fff", fontSize: 22, fontWeight: 700 }}>
                Australia Visa Verification
              </h1>
              <p style={{ margin: "4px 0 0", color: "#ffd100", fontSize: 16, fontWeight: 600 }}>
                Immigration &amp; Checkpoints Authority
              </p>
            </div>
          </div>

          <div className="av-search-bar-inner" style={{ justifyContent: "center" }}>
            <form
              onSubmit={handleSearchSubmit}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
                width: "100%",
              }}
            >
              <label htmlFor="aus-vln">VLN Number:</label>
              <input
                type="text"
                id="aus-vln"
                value={vlnInput}
                onChange={(e) => setVlnInput(e.target.value)}
                placeholder="Enter your Visa Lodgement Number (VLN)"
              />
              <button type="submit">Verify Visa</button>
            </form>
          </div>

          {searched && error && (
            <div className="av-search-error">
              <div className="av-error-msg">{error}</div>
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: 12 }}>
            <button
              type="button"
              onClick={goHome}
              className="av-btn av-btn-back"
              style={{ padding: "8px 18px", fontSize: 13 }}
            >
              ← Back to Home
            </button>
          </div>
        </div>
      ) : (
        /* VERIFIED 2-PAGE DOCUMENT (matches verify.php 100%) */
        <>
          <div className="av-search-bar-wrapper">
            <div className="av-search-bar-inner">
              <form
                onSubmit={handleSearchSubmit}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                  width: "100%",
                }}
              >
                <label htmlFor="aus-vln-top">VLN Number:</label>
                <input
                  type="text"
                  id="aus-vln-top"
                  value={vlnInput}
                  onChange={(e) => setVlnInput(e.target.value)}
                  placeholder="Enter your Visa Lodgement Number (VLN)"
                />
                <button type="submit">Verify Visa</button>
              </form>
            </div>
          </div>

          <div className="av-doc-scroll">
            <div className="av-document">
              <div className="av-actions">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="av-btn av-btn-print"
                >
                  Print Document
                </button>
                <button
                  type="button"
                  onClick={goVerify}
                  className="av-btn av-btn-back"
                >
                  New Search
                </button>
                <button
                  type="button"
                  onClick={goHome}
                  className="av-btn av-btn-back"
                  style={{ background: "#0d3b66" }}
                >
                  Home
                </button>
              </div>

              {/* PAGE 1 */}
              <div className="av-page-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  style={{ width: "100%", display: "block" }}
                  src="/images/aus/top.png"
                  alt="Department of Home Affairs Banner"
                />

                <div className="av-content">
                  <p style={{ margin: "0 0 15px", fontSize: 15 }}>
                    Dear <strong>{fullName}</strong>
                  </p>

                  <p style={{ margin: "0 0 15px", fontSize: 14 }}>
                    We received your{" "}
                    <strong>
                      Visitor ({visitorEta}){visaSubclass} visa
                    </strong>{" "}
                    application on <strong>{dateOfApplication}</strong>.
                  </p>

                  {/* Status Banner */}
                  <div className="av-status-banner">
                    <h2>Application Status</h2>
                    <div className="av-status-section">
                      <div className="av-visa-title">
                        Visitor ({visitorEta}){visaSubclass} visa:
                      </div>
                      <span className="av-status-value">{status}</span>
                    </div>
                  </div>

                  {/* Application Summary */}
                  <div className="av-section">
                    <h2 className="av-section-title">Application Summary</h2>
                    <div>
                      <div className="av-info-item">
                        <div className="av-info-label">Primary Applicant</div>
                        <div className="av-info-value">
                          {fullName} ({dateOfBirth})
                        </div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Visa</div>
                        <div className="av-info-value">
                          Visitor ({visitorEta}) {visaSubclass}
                        </div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Date of Application</div>
                        <div className="av-info-value">{dateOfApplication}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Application ID</div>
                        <div className="av-info-value">{applicationId}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">
                          Transaction Reference Number
                        </div>
                        <div className="av-info-value">{transactionRef}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Nationality</div>
                        <div className="av-info-value">{nationality}</div>
                      </div>
                    </div>
                  </div>

                  <h3>Providing documents</h3>
                  <p>
                    We may make a decision on your application without
                    requesting additional information. More information on the
                    types of supporting documents you should provide is
                    available under the &apos;Step by step&apos; tab of the
                    Visitor visa stream you have applied for, on our website{" "}
                    <a href={vlnVerifyHref}>{vlnVerifyHref}</a>
                  </p>

                  <p style={{ paddingTop: 10 }}>
                    You should provide us with all the information you feel is
                    relevant.
                  </p>
                  <p style={{ paddingTop: 10 }}>
                    If any of your supporting documentation is not in English,
                    you will need to provide a translation in English, as well
                    as a copy of the original document. Each translated document
                    must include (in English) the translator&apos;s:
                  </p>
                  <p style={{ paddingTop: 5 }}>
                    <span style={{ paddingRight: 10 }}>●</span> full name,
                    address and telephone number; and
                  </p>
                  <p>
                    <span style={{ paddingRight: 10 }}>●</span> qualifications
                    and experience in the language they are translating.
                  </p>
                  <p style={{ paddingTop: 10 }}>
                    As you lodged your application online, you should log in to
                    your ImmiAccount to see the documents required for your
                    application.
                  </p>
                  <p style={{ paddingTop: 10 }}>
                    Do not send us original documents unless we ask for them. If
                    you send copies of your documents, ensure that they are
                    certified copies.
                  </p>

                  <h3 style={{ paddingTop: 10 }}>What&apos;s next</h3>
                  <p>Your application will be processed.</p>
                  <p style={{ paddingTop: 10 }}>
                    Find out how long it generally takes to process applications
                    on our website{" "}
                    <a href="#processing" onClick={(e) => e.preventDefault()}>
                      www.homeaffairs.gov.au/processing-times
                    </a>
                  </p>

                  <div className="av-diver" />

                  <h3>Update us</h3>
                  <p>
                    You need to tell us about any changes to your details as
                    soon as possible. These changes may affect any answer to a
                    question in your application form including your name,
                    passport, contact details, address and family members.
                  </p>
                  <p style={{ paddingTop: 10 }}>
                    You must do this in writing and can use Form 1022
                    Notification of changes in circumstances (Section 104 of the
                    Migration Act 1958), available on our website{" "}
                    <a href="#forms" onClick={(e) => e.preventDefault()}>
                      www.homeaffairs.gov.au/forms
                    </a>
                  </p>
                  <p style={{ paddingTop: 10 }}>
                    If you lodged your application online, use your ImmiAccount
                    to provide this information:{" "}
                    <a href="#immi" onClick={(e) => e.preventDefault()}>
                      www.homeaffairs.gov.au/immiaccount
                    </a>
                  </p>
                  <p style={{ paddingTop: 10 }}>
                    Failure to notify us of these changes can have serious
                    consequences and even if the visa you have applied for is
                    granted, it may later be cancelled.
                  </p>

                  <div className="av-useful-links">
                    <h3>Useful Links</h3>
                    <p>
                      <span style={{ paddingRight: 10 }}>●</span> View or update
                      your application:{" "}
                      <a href="#immi" onClick={(e) => e.preventDefault()}>
                        www.homeaffairs.gov.au/immiaccount
                      </a>
                    </p>
                    <p>
                      <span style={{ paddingRight: 10 }}>●</span> Update your
                      details (including passport):{" "}
                      <a href="#change" onClick={(e) => e.preventDefault()}>
                        immi.homeaffairs.gov.au/change-in-situation
                      </a>
                    </p>
                    <p>
                      <span style={{ paddingRight: 10 }}>●</span> More
                      information:{" "}
                      <a href="#ha" onClick={(e) => e.preventDefault()}>
                        www.homeaffairs.gov.au
                      </a>
                    </p>
                  </div>

                  <p style={{ paddingTop: 10 }}>Yours sincerely</p>
                  <p style={{ paddingTop: 10 }}>Department of Home Affairs</p>
                  <p style={{ paddingTop: 10 }}>Sent to: {email}</p>
                  <p style={{ paddingTop: 10 }}>
                    Sent on: {todayLabel || dateOfApplication}
                  </p>
                </div>
              </div>

              {/* PAGE 2 */}
              <div className="av-page-2" style={{ pageBreakBefore: "always" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  style={{ width: "100%", display: "block" }}
                  src="/images/aus/top.png"
                  alt="Department of Home Affairs Banner"
                />

                <div className="av-content">
                  <div className="av-section">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 16,
                      }}
                    >
                      <div style={{ fontWeight: 700, textAlign: "left" }}>
                        {dateOfApplication}
                      </div>
                      <div
                        style={{
                          fontWeight: 700,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          textAlign: "right",
                        }}
                      >
                        <div className="av-barcode-img-wrap" style={{ textAlign: "right" }}>
                          <a
                            href={vlnVerifyHref}
                            target="_blank"
                            rel="noreferrer"
                            title="Scan to verify this visa online"
                          >
                            <VlnBarcode value={vlnNumber} />
                          </a>
                        </div>
                        <span>{vlnNumber}</span>
                      </div>
                    </div>

                    <p style={{ margin: "12px 0 15px", fontSize: 15 }}>
                      Dear <strong>{fullName}</strong>
                    </p>
                    <h2 className="av-section-title">Applicant Details</h2>

                    <div>
                      <div className="av-info-item">
                        <div className="av-info-label">Date of Application</div>
                        <div className="av-info-value">{dateOfApplication}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Application ID</div>
                        <div className="av-info-value">{applicationId}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">
                          Transaction Reference Number
                        </div>
                        <div className="av-info-value">{transactionRef}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">File Number</div>
                        <div className="av-info-value">{fileNumber}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Nationality</div>
                        <div className="av-info-value">{nationality}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Address Line 1</div>
                        <div className="av-info-value">{address1}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Address Line 2</div>
                        <div className="av-info-value">{address2}</div>
                      </div>
                      <div className="av-info-item">
                        <div className="av-info-label">Phone Number</div>
                        <div className="av-info-value">{phoneNumber}</div>
                      </div>
                    </div>
                  </div>

                  {/* Visa Details Table */}
                  <div className="av-section">
                    <table className="av-visa-details-table">
                      <tbody>
                        <tr>
                          <td className="av-visa-label">Applicant Type</td>
                          <td className="av-visa-value">{visaType}</td>
                        </tr>
                        <tr>
                          <td className="av-visa-label">Name</td>
                          <td className="av-visa-value">{fullName}</td>
                        </tr>
                        <tr>
                          <td className="av-visa-label">Date Of Birth</td>
                          <td className="av-visa-value">{dateOfBirth}</td>
                        </tr>
                        <tr>
                          <td className="av-visa-label">
                            Visa Lodgement Number (VLN)
                          </td>
                          <td
                            className="av-visa-value"
                            style={{ textAlign: "center" }}
                          >
                            <div className="av-barcode-img-wrap">
                              <a
                                href={vlnVerifyHref}
                                target="_blank"
                                rel="noreferrer"
                                title="Scan to verify this visa online"
                              >
                                <VlnBarcode value={vlnNumber} />
                              </a>
                            </div>
                            <div>{vlnNumber}</div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <p style={{ paddingTop: 12 }}>
                    In the following information, when we say &apos;you&apos; we
                    mean the applicant listed above.
                  </p>
                  <p style={{ paddingTop: 12 }}>
                    Visa applicants in selected overseas locations need to
                    provide personal identifiers for their application.
                  </p>
                  <p style={{ paddingTop: 12 }}>
                    Under section 257A of the Migration Act 1958 you are
                    required to provide personal identifiers in the form of
                    fingerprints and/or a photograph of your face and shoulders.
                  </p>
                  <p style={{ paddingTop: 12 }}>
                    You will need to provide the personal identifiers by
                    attending an Australian Biometrics Collection Centre within
                    14 calendar days after you are taken to have received this
                    letter.
                  </p>
                  <p style={{ paddingTop: 12 }}>
                    The only fingerprints and photographs of your face and
                    shoulders that will be accepted are those taken by staff at
                    an Australian Biometrics Collection Centre.
                  </p>
                  <p style={{ paddingTop: 12 }}>
                    <strong>
                      Providing personal identifiers at an Australian Biometrics
                      Collection Centre
                    </strong>{" "}
                    You will need to book an appointment to attend an Australian
                    Biometrics Collection Centre (ABCC) in person to provide
                    personal identifiers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function AustraliaVerify({
  categorySlug = "australia",
}: {
  categorySlug?: string;
}) {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 32, textAlign: "center" }}>Loading...</div>
      }
    >
      <AustraliaVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
