"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface VerifyRecord {
  _id: string;
  refNumber?: string;
  fullName?: string;
  applicantImage?: { url?: string };
  extraData?: Record<string, unknown>;
}

interface SemesterRow {
  semester?: string;
  subjects?: string;
  total_marks?: string;
  obtain_marks?: string;
  credits?: string;
  gpa?: string;
  grade?: string;
}

function pick(rec: VerifyRecord, keys: string[], extraKeys: string[] = []): string {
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

const COURSES = [
  ["Computer Office Application & Data Entry", "6 Month", "💻", "Popular"],
  ["Graphics Design & Outsourcing Freelancing", "6 Month", "🎨", "Featured"],
  ["Web Design & Full Stack Development", "12 Month", "🌐", "Top Rated"],
  ["Diploma in Vegetable Growing Technology", "12 Month", "🌱", "Approved"],
  ["Information Technology & Network Support", "6 Month", "🖥️", "Popular"],
  ["Electrical House Wiring & Solar Systems", "6 Month", "⚡", "Vocational"],
];

function BydoVerifyInner({ categorySlug = "bydo-certificate" }: { categorySlug?: string }) {
  const searchParams = useSearchParams();
  const [view, setView] = useState<"home" | "result">("home");
  const [navOpen, setNavOpen] = useState(false);
  const [regInput, setRegInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [record, setRecord] = useState<VerifyRecord | null>(null);

  async function runSearch(params: { id?: string; q?: string }) {
    setView("result");
    setLoading(true);
    setSearched(true);
    setErrorMsg("");
    setRecord(null);
    try {
      const qs = new URLSearchParams({ category: categorySlug });
      if (params.id) qs.set("id", params.id);
      if (params.q) qs.set("q", params.q);
      const res = await fetch(`/api/verify?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.record) {
        setErrorMsg(`No student result found for "${params.q || params.id}". Please verify the registration number and try again.`);
        return;
      }
      setRecord(data.record);
    } catch {
      setErrorMsg("Unable to verify result right now. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = (searchParams.get("id") || "").trim();
    const reg = (
      searchParams.get("reg") ||
      searchParams.get("reg_no") ||
      searchParams.get("registration") ||
      searchParams.get("q") ||
      ""
    ).trim();
    if (id || reg) {
      setRegInput(reg);
      runSearch({ id, q: reg });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rollNo = record ? pick(record, [], ["roll_no"]) : "";
  const regNo = record ? pick(record, ["refNumber"], ["reg_no", "serial_no"]) : "";
  const fullName = record ? pick(record, ["fullName"], ["full_name"]) : "";
  const fatherName = record ? pick(record, [], ["father_name"]) : "";
  const motherName = record ? pick(record, [], ["mother_name"]) : "";
  const dob = record ? pick(record, [], ["date_of_birth"]) : "";
  const courseName = record ? pick(record, [], ["course_name"]) : "";
  const duration = record ? pick(record, [], ["duration"]) || "12 Month" : "12 Month";
  const grade = record ? pick(record, [], ["grade"]) || "A+" : "A+";
  const codeNo = record ? pick(record, [], ["code_no"]) : "";
  const instName = record ? pick(record, [], ["institution_name"]) : "";
  const govtRegNo = record ? pick(record, [], ["govt_reg_no"]) || "Kuri-8/2017" : "Kuri-8/2017";
  const photoUrl = record?.applicantImage?.url || "";
  const codeAndInstitute = codeNo && instName ? `${codeNo} | ${instName}` : instName || codeNo;

  let semesters: SemesterRow[] = [];
  let savedFinal: Record<string, string> | null = null;
  if (record?.extraData) {
    const rawSem = record.extraData.semester_json;
    if (typeof rawSem === "string" && rawSem.trim()) {
      try {
        const parsed = JSON.parse(rawSem);
        if (parsed && Array.isArray(parsed.semesters)) {
          semesters = parsed.semesters;
          if (parsed.final && typeof parsed.final === "object") savedFinal = parsed.final;
        } else if (Array.isArray(parsed)) {
          semesters = parsed;
        }
      } catch {
        // ignore invalid json
      }
    }
  }
  if (semesters.length === 0) {
    semesters = [
      { semester: "1", subjects: "1", total_marks: "100", obtain_marks: "100", credits: "2.00", gpa: "4.00", grade },
      { semester: "2", subjects: "1", total_marks: "100", obtain_marks: "100", credits: "2.00", gpa: "4.00", grade },
    ];
  }
  const totSem = semesters.length;
  const totSub = semesters.reduce((a, b) => a + Number(b.subjects || 0), 0);
  const totMarks = semesters.reduce((a, b) => a + Number(b.total_marks || 0), 0);
  const totObt = semesters.reduce((a, b) => a + Number(b.obtain_marks || 0), 0);
  const totCred = semesters.reduce((a, b) => a + Number(b.credits || 0), 0);
  const avgCgpa = totSem > 0 ? (semesters.reduce((a, b) => a + Number(b.gpa || 0), 0) / totSem).toFixed(2) : "4.00";

  return (
    <div className="bydo-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .bydo-root { font-family: "Inter", "Segoe UI", sans-serif; color: #1f2937; background: #fff; min-height: 100vh; display: flex; flex-direction: column; }
        .bydo-root * { box-sizing: border-box; }
        .bydo-root a { color: inherit; text-decoration: none; }
        .bydo-c { width: 100%; max-width: 1180px; margin: 0 auto; padding: 0 18px; }
        .bydo-topbar { background: #0a7355; color: #e6f6f0; font-size: 12.5px; padding: 6px 0; }
        .bydo-navbar { background: #fff; border-bottom: 1px solid #e5e7eb; box-shadow: 0 1px 4px rgba(15,23,42,0.04); position: sticky; top: 0; z-index: 40; }
        .bydo-nav-links { display: flex; align-items: center; gap: 18px; list-style: none; margin: 0; padding: 0; }
        .bydo-nav-links a { font-size: 13.5px; font-weight: 500; color: #374151; padding: 8px 2px; border-bottom: 2px solid transparent; cursor: pointer; }
        .bydo-nav-links a.active { color: #0a7355; font-weight: 600; border-bottom-color: #0a7355; }
        .bydo-menu-btn { display: none; border: 1px solid #d1d5db; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 18px; cursor: pointer; }
        .bydo-inst { background: linear-gradient(90deg, #066e50 0%, #0d946c 50%, #066e50 100%); color: #fff; padding: 12px 0; }
        .bydo-hero { background: linear-gradient(135deg, #065f46 0%, #0a7b5b 60%, #0d8d68 100%); color: #fff; padding: 58px 0 64px; text-align: center; }
        .bydo-stats { max-width: 760px; margin: 0 auto 28px; background: rgba(255,255,255,0.11); border: 1px solid rgba(255,255,255,0.2); border-radius: 14px; padding: 20px 18px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .bydo-g3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .bydo-g4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
        .bydo-partners { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
        .bydo-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 26px 22px; text-align: center; box-shadow: 0 4px 14px rgba(15,23,42,0.04); }
        .bydo-res-card { width: 100%; max-width: 470px; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 32px 28px 34px; box-shadow: 0 12px 32px rgba(15,23,42,0.08); }
        .bydo-info-t { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .bydo-info-t td { border: 1px solid #e5e7eb; padding: 9px 12px; }
        .bydo-info-t tr:nth-child(odd) { background: #f8fafc; }
        .bydo-as-t { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 12px; }
        .bydo-as-t th, .bydo-as-t td { border: 1px solid #e5e7eb; padding: 9px 10px; text-align: left; }
        .bydo-footer { margin-top: auto; background: #2f4051; color: #cbd5e1; }
        .bydo-fgrid { max-width: 1020px; margin: 0 auto; display: grid; grid-template-columns: 1.5fr 1fr 1.25fr 1fr; gap: 32px; padding-bottom: 36px; border-bottom: 1px solid rgba(255,255,255,0.12); }
        @media (max-width: 900px) {
          .bydo-g3, .bydo-stats, .bydo-g4, .bydo-fgrid { grid-template-columns: repeat(2, 1fr); }
          .bydo-partners { grid-template-columns: repeat(3, 1fr); }
          .bydo-menu-btn { display: inline-flex; }
          .bydo-nav-links { display: none; width: 100%; flex-direction: column; align-items: flex-start; padding: 8px 0; }
          .bydo-nav-links.open { display: flex; }
        }
        @media (max-width: 600px) {
          .bydo-g3, .bydo-fgrid { grid-template-columns: 1fr; }
          .bydo-partners { grid-template-columns: repeat(2, 1fr); }
        }
        @media print { .bydo-topbar, .bydo-navbar, .bydo-footer, .bydo-no-print { display: none !important; } }
      `}</style>

      <div className="bydo-topbar">
        <div className="bydo-c" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <span>☎ 01721320150</span><span>|</span><span>✉ info@bydo.org.bd</span><span>|</span><span>⏱ Sat-Thu: 9AM-6PM</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <a href="#result" onClick={(e) => { e.preventDefault(); setView("result"); }} style={{ padding: "4px 11px", borderRadius: 5, background: "#fff", color: "#0a7355", fontSize: 12, fontWeight: 700 }}>→ Result</a>
          </div>
        </div>
      </div>

      <header className="bydo-navbar">
        <div className="bydo-c" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 62, flexWrap: "wrap", gap: 12 }}>
          <a href="#home" onClick={(e) => { e.preventDefault(); setView("home"); }} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/bydo/bydo-logo.png" alt="BYDO Logo" style={{ height: 40 }} />
            <span style={{ fontSize: 18, fontWeight: 800, color: "#0e7c5d", borderBottom: "2px solid #0e7c5d", lineHeight: 1.05 }}>BYDO</span>
          </a>
          <button type="button" className="bydo-menu-btn" onClick={() => setNavOpen((v) => !v)}>☰</button>
          <ul className={`bydo-nav-links${navOpen ? " open" : ""}`}>
            <li><a className={view === "home" ? "active" : ""} onClick={() => { setView("home"); setNavOpen(false); }}>Home</a></li>
            <li><a onClick={() => { setView("home"); setNavOpen(false); }}>About</a></li>
            <li><a onClick={() => { setView("home"); setNavOpen(false); }}>Courses</a></li>
            <li><a className={view === "result" ? "active" : ""} onClick={() => { setView("result"); setNavOpen(false); }}>Result</a></li>
            <li><a href="#bydo-footer">Contact</a></li>
          </ul>
          <a href="#result" onClick={(e) => { e.preventDefault(); setView("result"); }} style={{ background: "#1d75f0", color: "#fff", fontSize: 13, fontWeight: 600, padding: "9px 16px", borderRadius: 6 }}>
            Check Result
          </a>
        </div>
      </header>

      {view === "home" ? (
        <>
          <div className="bydo-inst">
            <div className="bydo-c" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, flexWrap: "wrap", textAlign: "center" }}>
              <div style={{ background: "#fff", borderRadius: 10, padding: "6px 12px" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/bydo/bydo-logo.png" alt="BYDO Emblem" style={{ height: 58, display: "block" }} />
              </div>
              <div>
                <small style={{ display: "block", fontSize: 12 }}>Approved by The Government of The People&apos;s Republic of Bangladesh</small>
                <h2 style={{ margin: "2px 0", fontSize: 24, fontWeight: 800, color: "#fef08a" }}>BRIGHT FUTURE YOUTH DEVELOPMENT ORGANIZATION</h2>
                <span style={{ fontSize: 12 }}>Government Reg. No- Kuri-8/2017 • Nationwide Technical &amp; Vocational Training</span>
              </div>
            </div>
          </div>

          <section className="bydo-hero">
            <div className="bydo-c">
              <div style={{ display: "inline-flex", background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.25)", padding: "6px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600, marginBottom: 18 }}>
                ⭐ Approved by The Govt. of Bangladesh
              </div>
              <h1 style={{ margin: "0 auto 14px", maxWidth: 720, fontSize: 36, fontWeight: 800, lineHeight: 1.22 }}>
                Build Your Career with Industry-Recognized Skills
              </h1>
              <p style={{ margin: "0 auto 30px", maxWidth: 660, fontSize: 14.5, color: "#d1fae5" }}>
                Transform your future with practical training programs, government-recognized certification, and real-world job placement support across Bangladesh.
              </p>
              <div className="bydo-stats">
                {[["7,019","Trained Students"],["4,753","Certified Graduates"],["240","Affiliated Centers"],["5,308","Job Placements"]].map(([v, l]) => (
                  <div key={l}><div style={{ fontSize: 26, fontWeight: 800, color: "#fde047" }}>{v}</div><div style={{ fontSize: 12, color: "#ecfdf5" }}>{l}</div></div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
                <button type="button" onClick={() => setView("result")} style={{ background: "#ea580c", color: "#fff", padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer" }}>
                  Verify Result / Certificate
                </button>
                <a href="/images/bydo/sample-certificate.jpg" target="_blank" rel="noreferrer" style={{ border: "1px solid rgba(255,255,255,0.45)", color: "#fff", padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 600 }}>
                  See Sample Certificate
                </a>
              </div>
            </div>
          </section>

          <section style={{ padding: "56px 0" }}>
            <div className="bydo-c">
              <div style={{ textAlign: "center", maxWidth: 620, margin: "0 auto 36px" }}>
                <h2 style={{ fontSize: 27, fontWeight: 800, margin: "0 0 8px" }}>Most Popular Training Programs</h2>
                <p style={{ fontSize: 14, color: "#6b7280", margin: 0 }}>Choose from high-demand technical, IT, and vocational diploma programs.</p>
              </div>
              <div className="bydo-g3">
                {COURSES.map(([name, dur, icon, badge]) => (
                  <div key={name} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <div style={{ background: "linear-gradient(135deg, #fff7ed 0%, #eff6ff 100%)", height: 120, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", fontSize: 42 }}>
                      <span>{icon}</span>
                      <span style={{ position: "absolute", top: 10, right: 10, background: "#0a7355", color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 999 }}>{badge}</span>
                    </div>
                    <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                      <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700 }}>{name}</h3>
                      <div style={{ fontSize: 12, color: "#475569", display: "flex", justifyContent: "space-between", paddingTop: 8, borderTop: "1px solid #f1f5f9", marginTop: "auto" }}>
                        <span>Duration: <strong>{dur}</strong></span>
                      </div>
                      <button type="button" onClick={() => setView("result")} style={{ background: "#1d75f0", color: "#fff", padding: "8px 12px", borderRadius: 6, fontSize: 12.5, fontWeight: 700, border: "none", cursor: "pointer" }}>
                        Verify Certificate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section style={{ background: "#f8fafc", padding: "44px 0" }}>
            <div className="bydo-c">
              <h2 style={{ textAlign: "center", fontSize: 24, fontWeight: 800, margin: "0 0 24px" }}>Our Placement Partners</h2>
              <div className="bydo-partners">
                {["Dhaka Tech Hub","Green Agro BD","Bright Future Inst.","SkillNet Studio","Apex Engineering","Probashi Career"].map((p) => (
                  <div key={p} style={{ background: "#f0fdf4", border: "1px solid #d1fae5", borderRadius: 8, padding: "14px 10px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "#065f46" }}>{p}</div>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : record ? (
        <main style={{ maxWidth: 1020, width: "100%", margin: "22px auto 40px", padding: "0 18px" }}>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 4, padding: "18px 24px", display: "flex", alignItems: "center", gap: 24, marginBottom: 16, flexWrap: "wrap", justifyContent: "center", textAlign: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/bydo/bydo-logo.png" alt="BYDO Logo" style={{ width: 82 }} />
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontFamily: "Georgia, serif", fontSize: 13, color: "#4b5563", marginBottom: 6 }}>Approved by The Government of The People&apos;s Republic of Bangladesh</div>
              <h1 style={{ fontFamily: "Georgia, serif", fontSize: 22, fontWeight: 700, color: "#b9892f", margin: "0 0 8px", textTransform: "uppercase" }}>BRIGHT FUTURE YOUTH DEVELOPMENT ORGANIZATION</h1>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: "#1f2937" }}>Government Reg. No- {govtRegNo}</div>
            </div>
          </div>

          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ padding: 14, display: "flex", justifyContent: "center", borderBottom: "1px solid #e5e7eb" }}>
              <div style={{ width: 128, height: 150, border: "1px solid #d1d5db", background: "#f8fafc", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {photoUrl ? <img src={photoUrl} alt={fullName} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 12, color: "#94a3b8" }}>No Photo</span>}
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table className="bydo-info-t"><tbody>
                <tr><td><strong>Roll No</strong></td><td>:</td><td><strong>{rollNo}</strong></td><td><strong>Name</strong></td><td>:</td><td>{fullName}</td></tr>
                <tr><td><strong>Registration</strong></td><td>:</td><td><strong>{regNo}</strong></td><td><strong>Father&apos;s Name</strong></td><td>:</td><td>{fatherName}</td></tr>
                <tr><td><strong>Course</strong></td><td>:</td><td><strong>{courseName}</strong></td><td><strong>Mother&apos;s Name</strong></td><td>:</td><td>{motherName}</td></tr>
                <tr><td><strong>Duration</strong></td><td>:</td><td><strong>{duration}</strong></td><td><strong>Date of Birth</strong></td><td>:</td><td>{dob}</td></tr>
                <tr><td><strong>Result</strong></td><td>:</td><td><strong>{grade}</strong></td><td><strong>Code &amp; Institute</strong></td><td>:</td><td>{codeAndInstitute}</td></tr>
              </tbody></table>
            </div>

            <div style={{ padding: "16px 12px 6px" }}>
              <div style={{ border: "1px solid #e5e7eb", borderBottom: "none", textAlign: "center", padding: 10, fontSize: 14, fontWeight: 700 }}>Semester Wise Assessment</div>
              <div style={{ overflowX: "auto" }}>
                <table className="bydo-as-t">
                  <thead><tr><th>Semester</th><th>Total Subjects</th><th>Total Marks</th><th>Obtain Marks</th><th>Total Credits</th><th>GPA</th><th>Letter Grade</th></tr></thead>
                  <tbody>
                    {semesters.map((sem, i) => (
                      <tr key={i}>
                        <td>{sem.semester || String(i + 1)}</td>
                        <td>{sem.subjects}</td>
                        <td>{sem.total_marks}</td>
                        <td>{sem.obtain_marks}</td>
                        <td>{sem.credits}</td>
                        <td>{sem.gpa}</td>
                        <td>{sem.grade || grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ border: "1px solid #e5e7eb", borderBottom: "none", textAlign: "center", padding: 10, fontSize: 14, fontWeight: 700 }}>Final Assessment</div>
              <div style={{ overflowX: "auto" }}>
                <table className="bydo-as-t">
                  <thead><tr><th>Total Semester</th><th>Total Subjects</th><th>Total Marks</th><th>Obtain Marks</th><th>Total Credits</th><th>CGPA</th><th>Letter Grade</th></tr></thead>
                  <tbody>
                    <tr>
                      <td>{savedFinal?.total_semester || totSem}</td>
                      <td>{savedFinal?.total_subjects || totSub}</td>
                      <td>{savedFinal?.total_marks || totMarks}</td>
                      <td>{savedFinal?.obtain_marks || totObt}</td>
                      <td>{savedFinal?.total_credits || totCred.toFixed(2)}</td>
                      <td>{savedFinal?.cgpa || avgCgpa}</td>
                      <td>{savedFinal?.letter_grade || grade}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="bydo-no-print" style={{ display: "flex", justifyContent: "space-between", marginTop: 14, flexWrap: "wrap", gap: 10 }}>
            <button type="button" onClick={() => setRecord(null)} style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontWeight: 600 }}>← Check Another Result</button>
            <button type="button" onClick={() => window.print()} style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontWeight: 600 }}>🖨 Print Result</button>
          </div>
        </main>
      ) : (
        <main style={{ padding: "58px 18px 42px", display: "flex", justifyContent: "center" }}>
          <div className="bydo-res-card">
            <h1 style={{ margin: "0 0 22px", textAlign: "center", fontSize: 21, fontWeight: 600 }}>Check Your Result</h1>
            {searched && errorMsg && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 6, padding: "10px 12px", fontSize: 13, marginBottom: 14, textAlign: "center" }}>
                {errorMsg}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (regInput.trim()) runSearch({ q: regInput.trim() });
              }}
            >
              <label htmlFor="bydo-reg" style={{ display: "block", marginBottom: 8, fontSize: 13, fontWeight: 700, color: "#374151" }}>Registration Number</label>
              <input id="bydo-reg" type="text" value={regInput} onChange={(e) => setRegInput(e.target.value)} placeholder="Enter your registration number" required style={{ width: "100%", height: 44, border: "1px solid #d9534f", borderRadius: 6, padding: "0 14px", fontSize: 14, marginBottom: 16, color: "#000", background: "#fff" }} />
              <button type="submit" disabled={loading} style={{ width: "100%", height: 44, border: "none", borderRadius: 6, background: "#db3b4b", color: "#fff", fontSize: 14.5, fontWeight: 600, cursor: "pointer" }}>
                {loading ? "Checking..." : "Check Result"}
              </button>
            </form>
          </div>
        </main>
      )}

      <footer id="bydo-footer" className="bydo-footer">
        <div style={{ background: "#fff", lineHeight: 0 }}>
          <svg viewBox="0 0 1440 54" preserveAspectRatio="none" style={{ width: "100%", height: 54, display: "block" }}>
            <path fill="#2f4051" d="M0,22 C240,58 480,0 720,18 C960,36 1200,2 1440,26 L1440,54 L0,54 Z" />
          </svg>
        </div>
        <div className="bydo-c" style={{ paddingTop: 24 }}>
          <div className="bydo-fgrid">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/bydo/bydo-logo.png" alt="BYDO" style={{ height: 44, background: "#fff", borderRadius: 6, padding: "3px 6px", marginBottom: 10 }} />
              <h4 style={{ margin: "0 0 8px", color: "#fff" }}>Bangladesh Youth Development Organization</h4>
              <p style={{ fontSize: 12.5, margin: 0 }}>Empowering the youth of Bangladesh through industry-relevant skill development programs.</p>
            </div>
            <div><h4 style={{ color: "#fff", margin: "0 0 12px" }}>Quick Links</h4><div style={{ fontSize: 12.8, lineHeight: 2 }}>About Us<br />All Courses<br />Verify Centers<br />Contact Us</div></div>
            <div><h4 style={{ color: "#fff", margin: "0 0 12px" }}>Contact Info</h4><div style={{ fontSize: 12.8, lineHeight: 2 }}>Gulshan 2, Dhaka<br />01721320150<br />info@bydo.org.bd<br />Sat-Thu: 9AM - 6PM</div></div>
            <div><h4 style={{ color: "#fff", margin: "0 0 12px" }}>Important Links</h4><div style={{ fontSize: 12.8, lineHeight: 2 }}>Latest Notices<br />Student Results<br />Photo Gallery<br />Certificate Sample</div></div>
          </div>
          <div style={{ textAlign: "center", padding: "20px 0 26px", fontSize: 12 }}>
            &copy; 2026 Bangladesh Youth Development Organization. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

export function BydoVerify({ categorySlug = "bydo-certificate" }: { categorySlug?: string }) {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading...</div>}>
      <BydoVerifyInner categorySlug={categorySlug} />
    </Suspense>
  );
}
