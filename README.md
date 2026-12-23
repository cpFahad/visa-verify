# Visaguro Verify (Multi-Domain on Vercel)

Standalone Next.js project with **2 starter verify services** (`albania` and `australia`) controlled from a **single file**.

## 1. Change Domains (Single File)
Open **`src/config/domains.ts`** and replace the placeholder domains with your real domains:

```ts
export const DOMAIN_SERVICES = [
  {
    key: "albania",
    domain: "your-albania-domain.com",
    categorySlug: "albania",
    title: "Albania e-Visa Verification",
    route: "/verify/albania",
  },
  {
    key: "australia",
    domain: "your-australia-domain.com",
    categorySlug: "australia",
    title: "Australia Visa Verification",
    route: "/verify/australia",
  },
];
```

## 2. Local Run
```bash
cd visaguro-verify
npm install
# Create .env.local with MONGODB_URI=...
npm run dev
```
- Albania: http://localhost:3000/verify/albania
- Andorra: http://localhost:3000/verify/andorra
- Armenia: http://localhost:3000/verify/armenia
- Australia: http://localhost:3000/verify/australia
- Australia Immi Work Permit: http://localhost:3000/verify/australia-immi
- Australia Job Letter (RTS): http://localhost:3000/verify/australiarts
- Belarus Work Permit: http://localhost:3000/verify/belarus-work-permit
- BMET EC Card: http://localhost:3000/verify/bmet-card
- BYDO Certificate: http://localhost:3000/verify/bydo-certificate
- Certificate Verification (PACC): http://localhost:3000/verify/certificate
- Cyprus Permit: http://localhost:3000/verify/cyprus-permit
- Civil Residence in Cyprus: http://localhost:3000/verify/cyprus-residence
- Denmark Work Permit (VFS): http://localhost:3000/verify/denmark-permit
- Dubai / UAE Visa: http://localhost:3000/verify/dubai
- Mauritius Business Licensing (EDB): http://localhost:3000/verify/edbmauritius
- Fiji Work Permit: http://localhost:3000/verify/fiji-visa
- Republic Fiji Work Permit: http://localhost:3000/verify/fiji-immi
- Fiji Permit Validation V2: http://localhost:3000/verify/fiji-immi2
- Italy Visa: http://localhost:3000/verify/italy
- Jordan e-Visa: http://localhost:3000/verify/jordan
- Kyrgyzstan Uniform Permit: http://localhost:3000/verify/kyrgyzstan (modular `kg` project: `/qr/printStatusQr2`, `/qr/printStatusQr2/[token]`, `/qr/mc-verify`, `/qr/ss-verify`, `.php` aliases, `/api/kg/public-pdf`, `/api/kg/qr-link`)
- Kuwait e-Visa: http://localhost:3000/verify/kuwait
- North Macedonia Visa: http://localhost:3000/verify/macedonia
- Malaysia eVISA: http://localhost:3000/verify/malaysia
- Malaysia-Colling (MC / VDR): http://localhost:3000/verify/malaysia-colling (also supports `/cip/validate?id=...`)
- Maldives Work Permit: http://localhost:3000/verify/maldives
- IGM Moldova Decision: http://localhost:3000/verify/ministry-work-verify
- Republic of Moldova Visa: http://localhost:3000/verify/moldova
- eVisa Moldova Check Portal: http://localhost:3000/verify/moldova-probasi
- Montenegro eVisa: http://localhost:3000/verify/montenegro
- Morocco eVisa (VisaHQ): http://localhost:3000/verify/morocco
- New Zealand Immigration (`zn`): http://localhost:3000/verify/newzealand (landing + `/check-status.php` + 4-page A4 `/verified-visa.php`)
- Kingdom of Norway Visa: http://localhost:3000/verify/norway
- Republic of Portugal Visa: http://localhost:3000/verify/portugal
- Romania Visa Sticker Check: http://localhost:3000/verify/romania
- Serbia eVisa: http://localhost:3000/verify/serbia-evisa
- Social Security Pre-Permit: http://localhost:3000/verify/social-security
- Thailand e-Visa: http://localhost:3000/verify/thai-evisa
- Transguard Offer Letter: http://localhost:3000/verify/transguard
- US-Bangla Airlines e-Ticket: http://localhost:3000/verify/us-bangla (full `us-bangla/` portal: landing + `login.php`/`register.php` via `ub-users` + 2-page A4 `verified-ticket.php`)

## 3. Deploy to Vercel
1. Push `visaguro-verify` to GitHub (or run `npx vercel`).
2. Add environment variable **`MONGODB_URI`** in Vercel → Project Settings → Environment Variables.
3. Add **both** custom domains in Vercel → Project Settings → Domains.
4. Update those exact domains in **`src/config/domains.ts`** and redeploy.
5. Each domain will automatically open its own verify page without changing the URL in the browser.


## 4. Modular Kyrgyzstan (`kg`) Project Structure
The Kyrgyzstan portal mirrors the multi-file `kg/` PHP project inside `visaguro-verify`:

- `src/lib/kyrgyzstan/public-qr.ts` — HMAC-SHA256 signed QR payload & `base64url` token utilities (`KG_QR_SECRET` or fallback `JWT_SECRET`, optional `KG_QR_TTL_SECONDS`)
- `src/lib/kyrgyzstan/format.ts` — shared types, date formatting, photo URL, and validity resolvers
- `src/lib/kyrgyzstan/public-data.ts` — MongoDB `visarecords` resolver (supports signed `token`, signed `id+exp+sig`, unsigned `id`, and search `q`)
- `src/components/kyrgyzstan/KyrgyzstanLanding.tsx` — `e-gov.com.kg Public PDF Service` landing & quick search
- `src/components/kyrgyzstan/KyrgyzstanPermitPdf.tsx` — A4 Uniform Permit sheet with QR code and Print/Save PDF
- `src/components/kyrgyzstan/KyrgyzstanMcVerifyCard.tsx` — Malaysia-Colling VDR verification card (`mc-verify`)
- `src/components/kyrgyzstan/KyrgyzstanSsVerifyCard.tsx` — Social Security Pre-Permit card (`ss-verify`)
- `src/components/verify/KyrgyzstanVerify.tsx` — entry component combining landing + permit sheet
- Routes: `/verify/kyrgyzstan`, `/qr/printStatusQr2`, `/qr/printStatusQr2/[token]`, `/qr/mc-verify`, `/qr/ss-verify` (plus `.php` aliases via `[...path]/page.tsx`)
- APIs: `/api/kg/public-pdf`, `/api/kg/qr-link`

> Optional env vars in Vercel / `.env.local`: `KG_QR_SECRET` (or reuse `JWT_SECRET`) enables HMAC-signed QR URLs; `KG_QR_TTL_SECONDS` sets token expiry (default 1 year).

albania (✅ visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
andorra-verification (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
armenia (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
aus (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
australia-immi-work-permit (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
australiarts (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
belarus-work-permit-verify (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
bmet-verify (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
bydo-verify (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
certificate-verification (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
check-verify (↪️ Redirect — romania/CheckVisaSticker.php-তে রিডাইরেক্ট করে)

  
civilresidenceincyprus (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
cypash-parmit (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
cypash-parmitsssss (⚠️ ডুপ্লিকেট/ব্যাকআপ — cypash-parmit-এর Drupal কপি)

  
denmark-verify (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
dubai-verify (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
edbmauritius (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
fiji (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
fiji-immi (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
fiji-immi2 (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
italy-verification (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
italy-verification copy (⚠️ কপি/ব্যাকআপ — italy-verification-এর ডুপ্লিকেট)

  
jordan (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
kg (Kyrgyzstan) (✅ Completed — `visaguro-verify`-তে পূর্ণাঙ্গ মাল্টি-ফাইল `kg` প্রজেক্ট, QR টোকেন, `printStatusQr2`, `mc-verify`, `ss-verify` ও `.php` অ্যালিয়াসসহ তৈরি করা হয়েছে)

  
kuite-verify (Kuwait) (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
macedonia (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
macedonia-verify (⚠️ ডুপ্লিকেট/ব্যাকআপ — macedonia-এর আগের ভার্সন)

  
malaysia (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
mc (Malaysia-Colling VDR) (✅ Completed — `visaguro-verify`-তে `/verify/malaysia-colling` ও `/cip/validate?id=...` হুবহু ডিজাইন করা হয়েছে)

  
maldives (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
mauritius (✅ Covered — edbmauritius টেমপ্লেট দিয়ে কাভার করা হয়েছে)

  
mauritus2 (✅ Covered — edbmauritius টেমপ্লেট দিয়ে কাভার করা হয়েছে)

  
ministry-work-verify (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
moldova (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
moldova-probasi (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
montenegro-verification (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
morocco (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
zn (New Zealand Immigration) (✅ Completed — `visaguro-verify`-তে `/verify/newzealand` ল্যান্ডিং, RealMe `login.php`, `register.php` (`us-user` MongoDB কালেকশন), লগইন-সুরক্ষিত `check-status.php` এবং ৪-পেজ A4 `verified-visa.php` হুবহু ডিজাইন করা হয়েছে)

  
norway (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
portugal (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
romania (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
romaniya-portogal (✅ Covered — romania ও portugal টেমপ্লেট দিয়ে কাভার করা হয়েছে)

  
serbia-admin (✅ Covered — serbia-evisa পোর্টালের অ্যাডমিন প্যানেল)

  
serbia-evisa-verification (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
serbia-user (✅ Covered — serbia-evisa টেমপ্লেট দিয়ে কাভার করা হয়েছে)

  
singapore-verification (✅ Covered — Australia Subclass 600 টেমপ্লেটের সমতুল্য, /verify/australia)

  
social-security (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
thaievisa (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
transguard (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
us-bangla (✅ Completed — `visaguro-verify`-তে `/verify/us-bangla` পূর্ণাঙ্গ ল্যান্ডিং, `login.php`, `register.php` (`ub-users` কালেকশন) এবং ২-পেজ A4 `verified-ticket.php` হুবহু ডিজাইন করা হয়েছে)