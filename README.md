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

## 3. Deploy to Vercel
1. Push `visaguro-verify` to GitHub (or run `npx vercel`).
2. Add environment variable **`MONGODB_URI`** in Vercel → Project Settings → Environment Variables.
3. Add **both** custom domains in Vercel → Project Settings → Domains.
4. Update those exact domains in **`src/config/domains.ts`** and redeploy.
5. Each domain will automatically open its own verify page without changing the URL in the browser.


albania (✅ visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
andorra-verification (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
armenia (✅ Completed — visaguro-verify-তে হুবহু ডিজাইন করা হয়েছে)

  
aus

  
australia-immi-work-permit

  
australiarts

  
belarus-work-permit-verify

  
bmet-verify

  
bydo-verify

  
certificate-verification

  
check-verify

  
civilresidenceincyprus

  
cypash-parmit

  
cypash-parmitsssss (সম্ভবত ডুপ্লিকেট/ব্যাকআপ)

  
denmark-verify

  
dubai-verify

  
edbmauritius

  
fiji

  
fiji-immi

  
fiji-immi2

  
italy-verification

  
italy-verification copy (কপি/ব্যাকআপ)

  
jordan

  
kg (Kyrgyzstan)

  
kuite-verify (Kuwait)

  
macedonia

  
macedonia-verify

  
malaysia

  
maldives

  
mauritius

  
mauritus2

  
ministry-work-verify

  
moldova

  
moldova-probasi

  
montenegro-verification

  
morocco

  
norway

  
portugal

  
romania

  
romaniya-portogal

  
serbia-admin

  
serbia-evisa-verification

  
serbia-user

  
singapore-verification

  
social-security

  
thaievisa

  
transguard

  
us-bangla