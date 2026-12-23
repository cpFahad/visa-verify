"use client";

import type { UbSessionUser } from "@/lib/us-bangla/auth";
import { UsBanglaHeader } from "./UsBanglaHeader";
import { UsBanglaFooter } from "./UsBanglaFooter";

interface Props {
  user: UbSessionUser | null;
  onLogin: () => void;
  onVerify: () => void;
  onLogout: () => void;
}

const DESTINATIONS = [
  { city: "Kolkata", country: "India", price: "BDT 14,500*", img: "https://cdn.usbair.com/website/public/images/home_page/destination/kolkata.png" },
  { city: "Doha", country: "Qatar", price: "BDT 38,200*", img: "https://cdn.usbair.com/website/public/images/home_page/destination/doha.png" },
  { city: "Dubai", country: "United Arab Emirates", price: "BDT 42,900*", img: "https://cdn.usbair.com/website/public/images/home_page/destination/dubai.png" },
  { city: "Sharjah", country: "United Arab Emirates", price: "BDT 41,500*", img: "https://cdn.usbair.com/website/public/images/home_page/destination/sharjah.png" },
  { city: "Muscat", country: "Oman", price: "BDT 36,800*", img: "https://cdn.usbair.com/website/public/images/home_page/destination/muscat.png" },
  { city: "Singapore", country: "Singapore", price: "BDT 32,400*", img: "https://cdn.usbair.com/website/public/images/home_page/destination/singapore.png" },
];

export function UsBanglaLanding({ user, onLogin, onVerify, onLogout }: Props) {
  const today = new Date();
  const tomorrow = new Date(Date.now() + 86400000);
  const fmtLbl = (d: Date) =>
    `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleString("en-GB", { month: "short" })}'${String(d.getFullYear()).slice(-2)}`;
  const fmtDay = (d: Date) => d.toLocaleString("en-GB", { weekday: "long" });

  return (
    <div id="top" className="ubl-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap');
        .ubl-root * { box-sizing: border-box; }
        .ubl-root { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #334155; background: #f8fafc; min-height: 100vh; display: flex; flex-direction: column; overflow-x: hidden; }
        .ubl-hero { position: relative; width: 100%; height: 480px; overflow: hidden; background: linear-gradient(135deg, #060e33 0%, #0b1953 50%, #162878 100%); }
        .ubl-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 25%; opacity: 0.95; }

        .ubl-bw-wrap { max-width: 1280px; width: 92%; margin: -90px auto 0; position: relative; z-index: 20; }
        .ubl-bw { background: #fff; box-shadow: 0 20px 50px -10px rgba(11,25,83,.18); border-radius: 20px; overflow: hidden; border: 1px solid rgba(226,232,240,.8); }
        .ubl-tabs { display: flex; background: #060e33; overflow-x: auto; }
        .ubl-tab { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 18px 26px; font-size: 14.5px; font-weight: 700; color: #94a3b8; background: transparent; border: none; border-bottom: 4px solid transparent; cursor: pointer; flex: 1; white-space: nowrap; text-transform: uppercase; letter-spacing: .03em; min-width: 170px; font-family: inherit; }
        .ubl-tab:hover { background: rgba(255,255,255,.06); color: #fff; }
        .ubl-tab.active { background: #fff; color: #060e33; border-bottom-color: #cc0000; font-weight: 800; }
        .ubl-bw-body { padding: 28px 36px 32px; }
        .ubl-label { font-size: 18px; font-weight: 800; color: #0b1953; display: inline-flex; align-items: center; gap: 10px; text-transform: uppercase; margin-bottom: 20px; }
        .ubl-label::after { content: ''; width: 40px; height: 3px; background: #cc0000; border-radius: 2px; }
        .ubl-row { display: grid; grid-template-columns: 2.2fr 40px 2.2fr 1.3fr 1.2fr 1.2fr 1.3fr; align-items: center; border: 2px solid #e2e8f0; border-radius: 14px; background: #fff; overflow: hidden; }
        .ubl-field { padding: 14px 18px; border-right: 1px solid #e2e8f0; min-width: 0; }
        .ubl-field:last-child { border-right: none; }
        .ubl-fl { font-size: 11px; color: #64748b; font-weight: 700; margin-bottom: 4px; text-transform: uppercase; letter-spacing: .05em; }
        .ubl-fv { font-size: 15px; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ubl-fs { font-size: 12px; color: #64748b; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ubl-swap { display: flex; align-items: center; justify-content: center; background: #f1f5f9; border-right: 1px solid #e2e8f0; height: 100%; color: #0b1953; }
        .ubl-actions { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 24px; flex-wrap: wrap; }
        .ubl-promo { font-size: 14px; font-weight: 700; color: #0b1953; display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 20px; background: #f1f5f9; }
        .ubl-search-btn { display: inline-flex; align-items: center; justify-content: center; gap: 12px; padding: 15px 40px; background: linear-gradient(135deg, #cc0000, #a80000); color: #fff; border: none; border-radius: 10px; font-size: 15.5px; font-weight: 800; cursor: pointer; text-transform: uppercase; letter-spacing: .04em; box-shadow: 0 10px 30px rgba(204,0,0,.25); font-family: inherit; }

        .ubl-skystar-wrap { max-width: 1280px; width: 92%; margin: 54px auto 0; }
        .ubl-skystar { background: linear-gradient(135deg, #09133a 0%, #152466 60%, #1e308a 100%); border-radius: 20px; display: flex; align-items: center; padding: 28px 40px; gap: 32px; box-shadow: 0 16px 40px -10px rgba(11,25,83,.3); }
        .ubl-skystar img { height: 130px; width: auto; flex-shrink: 0; }
        .ubl-skystar-info { flex: 1; color: #fff; }
        .ubl-skystar-info h3 { font-size: 26px; font-weight: 900; margin: 0 0 10px; }
        .ubl-skystar-info p { font-size: 14.5px; color: #cbd5e1; margin: 0; line-height: 1.65; }
        .ubl-join-btn { padding: 15px 36px; background: #fff; color: #060e33; border-radius: 10px; font-size: 15px; font-weight: 800; text-decoration: none; white-space: nowrap; text-transform: uppercase; }

        .ubl-miles { max-width: 1280px; width: 92%; margin: 36px auto 0; height: 400px; border-radius: 20px; overflow: hidden; position: relative; background: #0284c7; }
        .ubl-miles img { width: 100%; height: 100%; object-fit: cover; }
        .ubl-miles-ov { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(6,14,51,.2), rgba(6,14,51,.8)); }
        .ubl-miles-txt { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; text-align: center; padding: 24px; }
        .ubl-eyebrow { font-size: 13px; font-weight: 900; letter-spacing: .25em; color: #38bdf8; background: rgba(6,14,51,.7); padding: 7px 20px; border-radius: 30px; }
        .ubl-miles-h { font-size: clamp(26px, 4.5vw, 46px); font-weight: 900; color: #fff; line-height: 1.2; margin: 0; }
        .ubl-miles-btn { padding: 15px 44px; background: #fff; color: #060e33; border-radius: 10px; font-weight: 800; text-decoration: none; text-transform: uppercase; }

        .ubl-dest { background: #fff; padding: 64px 0; margin-top: 60px; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
        .ubl-dest-in { max-width: 1280px; width: 92%; margin: 0 auto; }
        .ubl-dest-hdr { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 32px; flex-wrap: wrap; gap: 12px; }
        .ubl-dest-title { font-size: 32px; font-weight: 900; color: #060e33; margin: 0; }
        .ubl-dest-title::after { content: ''; display: block; width: 60px; height: 4px; background: #cc0000; border-radius: 2px; margin-top: 8px; }
        .ubl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; }
        .ubl-card { background: #fff; border-radius: 14px; overflow: hidden; border: 1.5px solid #e2e8f0; box-shadow: 0 4px 20px rgba(11,25,83,.06); display: flex; flex-direction: column; }
        .ubl-cimg { position: relative; height: 215px; overflow: hidden; }
        .ubl-cimg img { width: 100%; height: 100%; object-fit: cover; }
        .ubl-cbadge { position: absolute; top: 14px; left: 14px; background: #cc0000; color: #fff; font-size: 12px; font-weight: 800; padding: 5px 14px; border-radius: 30px; text-transform: uppercase; }
        .ubl-cbody { padding: 20px 22px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
        .ubl-cbody h3 { font-size: 21px; font-weight: 800; color: #060e33; margin: 0 0 4px; }
        .ubl-cloc { font-size: 13.5px; color: #64748b; margin-bottom: 14px; }
        .ubl-cfoot { display: flex; align-items: center; justify-content: space-between; padding-top: 12px; border-top: 1px solid #f1f5f9; }
        .ubl-price { font-size: 12px; color: #64748b; }
        .ubl-price strong { display: block; font-size: 16px; color: #0b1953; font-weight: 800; }
        .ubl-book { font-size: 14px; font-weight: 800; color: #cc0000; padding: 8px 14px; background: #fff5f5; border-radius: 8px; text-decoration: none; }
        .ubl-more { text-align: center; margin-top: 40px; }
        .ubl-more a { display: inline-block; padding: 15px 48px; border: 2px solid #0b1953; color: #0b1953; font-weight: 800; border-radius: 10px; text-decoration: none; text-transform: uppercase; }

        .ubl-nl { max-width: 1280px; width: 92%; margin: 60px auto 70px; border-radius: 20px; overflow: hidden; display: grid; grid-template-columns: 1fr 1.1fr; background: #060e33; box-shadow: 0 20px 50px -10px rgba(11,25,83,.2); }
        .ubl-nl-img { background: url('https://cdn.usbair.com/website/public/images/home_page/subscribe/subscribe.png') center/cover no-repeat; min-height: 360px; position: relative; }
        .ubl-nl-img::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent 40%, rgba(6,14,51,.95) 100%); }
        .ubl-nl-form { padding: 52px 48px; display: flex; flex-direction: column; justify-content: center; color: #fff; }
        .ubl-nl-form h2 { font-size: 32px; font-weight: 900; margin: 0 0 10px; }
        .ubl-nl-inputs { display: grid; grid-template-columns: 1.2fr 1fr; gap: 14px; margin: 22px 0 18px; }
        .ubl-nl-inputs input { padding: 14px 16px; border-radius: 10px; border: none; font-size: 14.5px; color: #0f172a; }
        .ubl-nl-btn { align-self: flex-start; padding: 14px 42px; background: linear-gradient(135deg, #cc0000, #a80000); color: #fff; border: none; border-radius: 10px; font-size: 15px; font-weight: 800; text-transform: uppercase; cursor: pointer; }

        @media (max-width: 1024px) {
          .ubl-hero { height: 390px; }
          .ubl-row { grid-template-columns: 1fr 40px 1fr; }
          .ubl-field { border-bottom: 1px solid #e2e8f0; }
          .ubl-grid { grid-template-columns: repeat(2, 1fr); }
          .ubl-nl { grid-template-columns: 1fr; }
          .ubl-nl-img { min-height: 220px; }
        }
        @media (max-width: 768px) {
          .ubl-hero { height: 300px; }
          .ubl-row, .ubl-grid, .ubl-nl-inputs { grid-template-columns: 1fr; }
          .ubl-swap { height: 36px; border-right: none; border-bottom: 1px solid #e2e8f0; }
          .ubl-skystar { flex-direction: column; text-align: center; padding: 24px 18px; }
          .ubl-skystar img { height: 95px; }
          .ubl-nl-form { padding: 32px 22px; }
          .ubl-nl-btn, .ubl-search-btn { width: 100%; }
        }
      `}</style>

      <UsBanglaHeader user={user} activeNav="book" onHome={() => {}} onLogin={onLogin} onVerify={onVerify} onLogout={onLogout} />

      <section className="ubl-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/us-bangla/us-hero2.png" alt="US-Bangla Airlines Hero Banner" />
      </section>

      <div className="ubl-bw-wrap">
        <div className="ubl-bw">
          <div className="ubl-tabs">
            <button type="button" className="ubl-tab active">Book Flight</button>
            <button type="button" className="ubl-tab" onClick={onVerify}>Manage Booking</button>
            <button type="button" className="ubl-tab" onClick={onVerify}>Check-in</button>
            <button type="button" className="ubl-tab" onClick={onVerify}>Travel Requirements</button>
          </div>
          <div className="ubl-bw-body">
            <div className="ubl-label">Search Flights</div>
            <div className="ubl-row">
              <div className="ubl-field">
                <div className="ubl-fl">From (Origin)</div>
                <div className="ubl-fv">Dhaka (DAC)</div>
                <div className="ubl-fs">Hazrat Shahjalal Intl Airport</div>
              </div>
              <div className="ubl-swap">&#8644;</div>
              <div className="ubl-field">
                <div className="ubl-fl">To (Destination)</div>
                <div className="ubl-fv" style={{ color: "#94a3b8", fontWeight: 600 }}>Select Destination</div>
                <div className="ubl-fs">Select city or airport</div>
              </div>
              <div className="ubl-field">
                <div className="ubl-fl">Trip Type</div>
                <div className="ubl-fv">Round Trip</div>
                <div className="ubl-fs">Return Included</div>
              </div>
              <div className="ubl-field">
                <div className="ubl-fl">Departing</div>
                <div className="ubl-fv">{fmtLbl(today)}</div>
                <div className="ubl-fs">{fmtDay(today)}</div>
              </div>
              <div className="ubl-field">
                <div className="ubl-fl">Returning</div>
                <div className="ubl-fv">{fmtLbl(tomorrow)}</div>
                <div className="ubl-fs">{fmtDay(tomorrow)}</div>
              </div>
              <div className="ubl-field">
                <div className="ubl-fl">Passengers</div>
                <div className="ubl-fv">1 Passenger</div>
                <div className="ubl-fs">Economy Class</div>
              </div>
            </div>
            <div className="ubl-actions">
              <span className="ubl-promo">+ Add Promo Code</span>
              <button type="button" className="ubl-search-btn" onClick={onVerify}>
                Verify Ticket &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="ubl-skystar-wrap">
        <div className="ubl-skystar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://cdn.usbair.com/website/public/HomePage/Join-Sky-Star-02.svg" alt="Sky Star Tiers" />
          <div className="ubl-skystar-info">
            <h3>Join Sky Star Loyalty Program</h3>
            <p>Explore a new world of endless privileges every time you travel with US-Bangla. Earn Sky Star Miles and enjoy reward flights, complimentary lounge access, priority check-in, extra baggage allowance, and partner discounts.</p>
          </div>
          <a href="#top" className="ubl-join-btn">Join Now</a>
        </div>
      </section>

      <div className="ubl-miles">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://cdn.usbair.com/website/upload/650c4372308a1131d41a6904_imagesrc_homepage2-1700658786064.png" alt="Enjoy your favorite holiday destination" />
        <div className="ubl-miles-ov" />
        <div className="ubl-miles-txt">
          <span className="ubl-eyebrow">US-BANGLA SKYSTAR</span>
          <h2 className="ubl-miles-h">Enjoy your favorite holiday destination<br />and Earn Reward Miles!</h2>
          <a href="#top" className="ubl-miles-btn">Make Memories</a>
        </div>
      </div>

      <section className="ubl-dest">
        <div className="ubl-dest-in">
          <div className="ubl-dest-hdr">
            <h2 className="ubl-dest-title">Popular Destinations from Dhaka</h2>
            <span style={{ color: "#64748b", fontSize: 15 }}>Direct &amp; Connecting Flights at Best Fares</span>
          </div>
          <div className="ubl-grid">
            {DESTINATIONS.map((d) => (
              <div className="ubl-card" key={d.city}>
                <div className="ubl-cimg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.img} alt={d.city} />
                  <span className="ubl-cbadge">{d.city}</span>
                </div>
                <div className="ubl-cbody">
                  <div>
                    <h3>{d.city}</h3>
                    <div className="ubl-cloc">{d.country}</div>
                  </div>
                  <div className="ubl-cfoot">
                    <div className="ubl-price">Starting from<strong>{d.price}</strong></div>
                    <a href="#top" className="ubl-book">Book &rarr;</a>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="ubl-more">
            <a href="#top">Explore All Destinations</a>
          </div>
        </div>
      </section>

      <section className="ubl-nl">
        <div className="ubl-nl-img" />
        <div className="ubl-nl-form">
          <h2>Never Miss an Exclusive Offer</h2>
          <p style={{ color: "#94a3b8", fontSize: 15, margin: 0, lineHeight: 1.6 }}>
            Subscribe to US-Bangla Airlines newsletter &amp; be the first to receive promotional fares, new route announcements, and Sky Star bonus miles.
          </p>
          <div className="ubl-nl-inputs">
            <input type="email" placeholder="Your Email Address" />
            <input type="text" placeholder="Preferred departure city" />
          </div>
          <button type="button" className="ubl-nl-btn">Subscribe Now</button>
        </div>
      </section>

      <UsBanglaFooter />
    </div>
  );
}
