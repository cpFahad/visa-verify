export function UsBanglaFooter() {
  return (
    <footer className="ubf-wrap">
      <style>{`
        .ubf-wrap { background: #1e1e1e; margin-top: auto; color: #d1d5db; border-top: 4px solid #cc0000; font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        .ubf-grid { max-width: 1280px; margin: 0 auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; padding: 48px 32px 36px; }
        .ubf-row-divider { max-width: 1280px; margin: 0 auto; border: none; border-top: 1px solid rgba(255,255,255,.1); }
        .ubf-grid-row2 { max-width: 1280px; margin: 0 auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; padding: 36px 32px 48px; }
        .ubf-col-title { font-size: 15px; font-weight: 700; color: #fff; margin: 0 0 16px; text-transform: uppercase; letter-spacing: .02em; }
        .ubf-col ul { list-style: none; padding: 0; margin: 0; }
        .ubf-col li { margin-bottom: 10px; }
        .ubf-col a { color: #9ca3af; text-decoration: none; font-size: 13.5px; line-height: 1.5; }
        .ubf-col a:hover { color: #fff; text-decoration: underline; }
        .ubf-sub-section { max-width: 1280px; margin: 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; padding: 40px 32px 44px; }
        .ubf-sub-title { font-size: 16px; font-weight: 700; color: #fff; margin: 0 0 10px; }
        .ubf-sub-desc { color: #9ca3af; font-size: 13.5px; margin: 0 0 18px; line-height: 1.55; }
        .ubf-sub-form { display: flex; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
        .ubf-sub-form input { flex: 1; min-width: 180px; padding: 10px 14px; font-size: 13.5px; border: 1px solid #4b5563; background: #fff; color: #111827; border-radius: 6px; outline: none; }
        .ubf-sub-form button { padding: 10px 22px; background: #cc0000; color: #fff; border: none; font-size: 13.5px; font-weight: 700; cursor: pointer; border-radius: 6px; }
        .ubf-privacy { color: #6b7280; font-size: 12px; line-height: 1.5; }
        .ubf-privacy a { color: #9ca3af; text-decoration: underline; }
        .ubf-apps { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
        .ubf-apps img { height: 40px; width: auto; border-radius: 6px; }
        .ubf-social { display: flex; gap: 10px; flex-wrap: wrap; }
        .ubf-social a { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border: 1px solid #374151; border-radius: 6px; color: #fff; background: #111827; }
        .ubf-social a:hover { background: #cc0000; border-color: #cc0000; }
        .ubf-social svg { width: 18px; height: 18px; fill: currentColor; }
        .ubf-bottom { background: #111827; border-top: 1px solid rgba(255,255,255,.08); }
        .ubf-bottom-in { max-width: 1280px; margin: 0 auto; padding: 20px 32px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; color: #9ca3af; font-size: 13.5px; }
        .ubf-bottom-in img { height: 32px; width: auto; }
        @media (max-width: 992px) { .ubf-grid, .ubf-grid-row2, .ubf-sub-section { grid-template-columns: repeat(2, 1fr); padding: 32px 24px; } }
        @media (max-width: 600px) { .ubf-grid, .ubf-grid-row2, .ubf-sub-section { grid-template-columns: 1fr; padding: 28px 20px; } .ubf-bottom-in { flex-direction: column; text-align: center; } }
        @media print { .ubf-wrap { display: none !important; } }
      `}</style>

      <div className="ubf-grid">
        <div className="ubf-col">
          <h3 className="ubf-col-title">About us</h3>
          <ul>
            <li><a href="#top">Career</a></li>
            <li><a href="#top">Media Center</a></li>
            <li><a href="#top" style={{ textDecoration: "underline" }}>ADM Policy</a></li>
            <li><a href="#top">Booking Policy</a></li>
            <li><a href="#top">Cancellation and Refund Policy</a></li>
            <li><a href="#top">Terms and Conditions</a></li>
          </ul>
        </div>
        <div className="ubf-col">
          <h3 className="ubf-col-title">Book</h3>
          <ul>
            <li><a href="#top">Book A Flight</a></li>
            <li><a href="#top">Airport Transfer</a></li>
            <li><a href="#top">US-Bangla Holidays</a></li>
          </ul>
        </div>
        <div className="ubf-col">
          <h3 className="ubf-col-title">Manage</h3>
          <ul>
            <li><a href="#top">Check-in</a></li>
            <li><a href="#top">Manage your booking</a></li>
          </ul>
        </div>
        <div className="ubf-col">
          <h3 className="ubf-col-title">Plan Your Travel</h3>
          <ul>
            <li><a href="#top">Baggage Information</a></li>
            <li><a href="#top">Purchase Extra Baggage</a></li>
            <li><a href="#top">Travel Requirements</a></li>
          </ul>
        </div>
      </div>

      <hr className="ubf-row-divider" />

      <div className="ubf-grid-row2">
        <div className="ubf-col">
          <h3 className="ubf-col-title">Loyalty</h3>
          <ul>
            <li><a href="#top">Log in to Sky Star</a></li>
            <li><a href="#top">Join Sky Star</a></li>
            <li><a href="#top">Rewards &amp; Benefits</a></li>
          </ul>
        </div>
        <div className="ubf-col">
          <h3 className="ubf-col-title">Experience</h3>
          <ul>
            <li><a href="#top">Explore Bangladesh</a></li>
            <li><a href="#top">Feedback</a></li>
          </ul>
        </div>
        <div className="ubf-col">
          <h3 className="ubf-col-title">Our Skies</h3>
          <ul>
            <li><a href="#top">Asia</a></li>
            <li><a href="#top">The Middle East</a></li>
          </ul>
        </div>
        <div className="ubf-col">
          <h3 className="ubf-col-title">Help</h3>
          <ul>
            <li><a href="#top">Help and contact</a></li>
            <li><a href="#top">Prohibited Items</a></li>
            <li><a href="#top">Airport Customer Care</a></li>
            <li><a href="#top">Sales Outlets</a></li>
            <li><a href="#top">Special Assistance</a></li>
            <li><a href="#top">Frequently asked questions</a></li>
            <li><a href="#top">Brand Asset</a></li>
          </ul>
        </div>
      </div>

      <hr className="ubf-row-divider" />

      <div className="ubf-sub-section">
        <div>
          <h3 className="ubf-sub-title">Subscribe to our special offers</h3>
          <p className="ubf-sub-desc">Save with our latest fares and offers.</p>
          <div className="ubf-sub-form">
            <input type="email" placeholder="Email Address" />
            <button type="button">Subscribe</button>
          </div>
          <p className="ubf-privacy">
            For details on how we use your information,<br />
            please see our <a href="#top">privacy policy.</a>
          </p>
        </div>
        <div>
          <h3 className="ubf-sub-title">US-Bangla App</h3>
          <p className="ubf-sub-desc">Book and manage your flight &amp; Get exclusive discounts</p>
          <div className="ubf-apps">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://cdn.usbair.com/website/public/HomePage/App-Store.png" alt="App Store" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://cdn.usbair.com/website/public/HomePage/Google-Play.png" alt="Google Play" />
          </div>
        </div>
        <div>
          <h3 className="ubf-sub-title">Stay Connected</h3>
          <p className="ubf-sub-desc">Share your Flight experience.</p>
          <div className="ubf-social">
            <a href="#top" aria-label="Facebook">
              <svg viewBox="0 0 24 24"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.791-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.269h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" /></svg>
            </a>
            <a href="#top" aria-label="Instagram">
              <svg viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg>
            </a>
            <a href="#top" aria-label="Twitter">
              <svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
            <a href="#top" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
            </a>
            <a href="#top" aria-label="YouTube">
              <svg viewBox="0 0 24 24"><path d="M23.495 6.205a3.007 3.007 0 00-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 00.527 6.205a31.247 31.247 0 00-.522 5.805 31.247 31.247 0 00.522 5.783 3.007 3.007 0 002.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 002.088-2.088 31.247 31.247 0 00.5-5.783 31.247 31.247 0 00-.5-5.805zM9.609 15.601V8.408l6.264 3.602z" /></svg>
            </a>
          </div>
        </div>
      </div>

      <div className="ubf-bottom">
        <div className="ubf-bottom-in">
          <span>&copy; {new Date().getFullYear()} US-Bangla Airlines Ltd. All rights reserved.</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://cdn.usbair.com/website/public/images/home_page/usbair_white_logo.png" alt="US-Bangla Logo" />
        </div>
      </div>
    </footer>
  );
}
