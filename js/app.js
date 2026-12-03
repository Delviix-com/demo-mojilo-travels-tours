/* ==========================================================================
   Mojilo Travels & Tours — Multi-Page Application, Auth & Booking Engine
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.MOJILO_CONFIG;
  const TOURS = window.MOJILO_TOURS || [];
  const REELS = window.MOJILO_REELS || [];
  const BLOGS = window.MOJILO_BLOGS || [];
  const GALLERY = window.MOJILO_GALLERY || [];

  const STORAGE_USER = "mojilo_user_v1";
  const STORAGE_BOOKINGS = "mojilo_bookings_v1";
  const STORAGE_WISHLIST = "mojilo_wishlist_v1";

  const formatINR = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const buildWA = (msg) => `https://wa.me/${CFG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  const activeNav = document.body.dataset.nav || "home";

  /* ------------------------------------------------------------------------
     Client-Side Account & Booking Store (localStorage)
     ------------------------------------------------------------------------ */
  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_USER) || "null");
    } catch {
      return null;
    }
  }

  function saveUser(user) {
    localStorage.setItem(STORAGE_USER, JSON.stringify(user));
  }

  function logoutUser() {
    localStorage.removeItem(STORAGE_USER);
  }

  function getBookings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_BOOKINGS) || "[]");
    } catch {
      return [];
    }
  }

  function saveBookings(list) {
    localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify(list));
  }

  function addBookingRecord(record) {
    const list = getBookings();
    list.unshift(record);
    saveBookings(list);
  }

  function getWishlist() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_WISHLIST) || "[]");
    } catch {
      return [];
    }
  }

  function toggleWishlist(slug) {
    const list = getWishlist();
    const idx = list.indexOf(slug);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(slug);
    localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(list));
    return idx < 0;
  }

  /* ------------------------------------------------------------------------
     1. Shared Shell: Shortened Top Strip, Header, Login Modal, Footer
     ------------------------------------------------------------------------ */
  let pendingLoginCallback = null;
  let generatedOtp = "4829";

  const ACCOUNT_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="9.5" r="3"/><path d="M6.8 18.2a6 6 0 0 1 10.4 0"/></svg>`;

  function refreshHeaderAccountUI() {
    const user = getUser();
    const btn = document.getElementById("headerAuthBtn");
    const drawerAuth = document.getElementById("drawerAuthBtn");
    const shortLabel = user ? (user.name ? user.name.split(" ")[0] : `+91 ${user.phone.slice(-4)}`) : "";
    if (btn) {
      if (user) {
        btn.classList.add("account-pill--logged");
        btn.innerHTML = `${ACCOUNT_ICON_SVG}<span>Hi, ${shortLabel}</span>`;
        btn.title = "My Account & Bookings";
        btn.href = "./account.html";
      } else {
        btn.classList.remove("account-pill--logged");
        btn.innerHTML = `${ACCOUNT_ICON_SVG}<span>Account</span>`;
        btn.title = "Login with Mobile Number";
        btn.href = "#login";
      }
    }
    if (drawerAuth) {
      drawerAuth.innerHTML = user
        ? `${ACCOUNT_ICON_SVG}<span>My Account (${user.name || "+91 " + user.phone})</span>`
        : `${ACCOUNT_ICON_SVG}<span>Login with Mobile Number</span>`;
      drawerAuth.href = user ? "./account.html" : "#login";
    }
  }

  function openLoginModal(prefillPhone = "", onSuccess = null) {
    pendingLoginCallback = onSuccess;
    const modal = document.getElementById("authModal");
    if (!modal) return;
    document.getElementById("authStep1").hidden = false;
    document.getElementById("authStep2").hidden = true;
    document.getElementById("authStep3").hidden = true;
    document.getElementById("authModalBadge").textContent = "Instant Account Access";
    document.getElementById("authModalTitle").textContent = "Login with Mobile Number";
    document.getElementById("authModalSub").textContent = "Enter only your 10-digit mobile number to log in via OTP.";
    document.getElementById("authPhoneInput").value = prefillPhone.replace(/\D/g, "").slice(-10);
    document.getElementById("authError").hidden = true;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("authPhoneInput").focus();
  }

  function closeLoginModal() {
    const modal = document.getElementById("authModal");
    if (modal) modal.hidden = true;
    document.body.style.overflow = "";
  }

  function renderSharedChrome() {
    const topTarget = document.getElementById("sharedTopHeader");
    if (topTarget) {
      topTarget.innerHTML = `
        <div class="top-strip">
          <div class="container top-strip__inner">
            <div class="top-strip__left">
              <span class="top-strip__star">★ 5.0 Google Rated</span>
              <span class="hide-sm">• Pure Veg &amp; Jain Tours</span>
            </div>
            <div class="top-strip__right">
              <a href="${CFG.phones[0].href}">${CFG.phones[0].display}</a>
              <a href="${CFG.instagramUrl}" target="_blank" rel="noopener noreferrer" class="hide-sm">${CFG.instagramHandle}</a>
            </div>
          </div>
        </div>

        <header class="site-header" id="siteHeader">
          <div class="container navbar">
            <a href="./index.html" class="brand" aria-label="Mojilo Travels Home">
              <img src="./assets/mojilo-logo.jpg" alt="Mojilo Logo" class="brand__logo" width="42" height="42" />
              <div class="brand__text">
                <span class="brand__name">MOJILO</span>
                <span class="brand__sub">TRAVELS &amp; TOURS</span>
              </div>
            </a>

            <nav class="nav-links" aria-label="Main Navigation">
              <a href="./index.html" class="${activeNav === "home" ? "is-active" : ""}">Home</a>
              <a href="./tours.html" class="${activeNav === "tours" ? "is-active" : ""}">Tours</a>
              <a href="./tickets.html" class="${activeNav === "tickets" ? "is-active" : ""}">Tickets &amp; Fleet</a>
              <a href="./gallery.html" class="${activeNav === "gallery" ? "is-active" : ""}">Gallery</a>
              <a href="./blog.html" class="${activeNav === "blog" ? "is-active" : ""}">Blog</a>
              <a href="./about.html" class="${activeNav === "about" ? "is-active" : ""}">About Us</a>
              <a href="./contact.html" class="${activeNav === "contact" ? "is-active" : ""}">Contact</a>
            </nav>

            <div class="nav-actions">
              <a href="#login" class="account-pill" id="headerAuthBtn">Mobile Login</a>
              <a href="./custom-trip.html" class="btn btn--gold btn--sm">Plan Trip</a>
              <button type="button" class="menu-toggle" id="mobileMenuOpen" aria-label="Open menu" aria-expanded="false">
                <span></span><span></span><span></span>
              </button>
            </div>
          </div>
        </header>

        <div class="drawer-backdrop" id="drawerBackdrop" hidden></div>
        <aside class="mobile-drawer" id="mobileDrawer" aria-label="Mobile Navigation" aria-hidden="true">
          <div class="mobile-drawer__head">
            <div class="brand">
              <img src="./assets/mojilo-logo.jpg" alt="Mojilo Logo" class="brand__logo" width="38" height="38" />
              <div class="brand__text">
                <span class="brand__name">MOJILO</span>
                <span class="brand__sub">TRAVELS &amp; TOURS</span>
              </div>
            </div>
            <button type="button" class="icon-close" id="mobileMenuClose" aria-label="Close menu">✕</button>
          </div>
          <nav class="mobile-drawer__nav">
            <a href="./index.html" class="${activeNav === "home" ? "is-active" : ""}">Home</a>
            <a href="./tours.html" class="${activeNav === "tours" ? "is-active" : ""}">All Tour Packages (25)</a>
            <a href="./tickets.html" class="${activeNav === "tickets" ? "is-active" : ""}">Tickets &amp; Fleet</a>
            <a href="./custom-trip.html" class="${activeNav === "custom" ? "is-active" : ""}">Custom Trip Builder</a>
            <a href="./gallery.html" class="${activeNav === "gallery" ? "is-active" : ""}">Photo Gallery</a>
            <a href="./blog.html" class="${activeNav === "blog" ? "is-active" : ""}">Travel Blog</a>
            <a href="./about.html" class="${activeNav === "about" ? "is-active" : ""}">About Us &amp; Team</a>
            <a href="./contact.html" class="${activeNav === "contact" ? "is-active" : ""}">Contact &amp; Map</a>
          </nav>
          <div class="mobile-drawer__footer">
            <a href="#login" id="drawerAuthBtn" class="btn btn--primary btn--full">Login with Mobile Number</a>
            <a href="${CFG.phones[0].href}" class="btn btn--outline btn--full">Call ${CFG.phones[0].display}</a>
          </div>
        </aside>

        <!-- Global Mobile-Number-Only Login Modal + Post-Login Profile Completion -->
        <div class="modal-backdrop" id="authModal" role="dialog" aria-modal="true" aria-labelledby="authModalTitle" hidden>
          <div class="modal-card">
            <button type="button" class="modal-x" id="authCloseBtn" aria-label="Close login">✕</button>
            <span class="badge badge--soft-blue" id="authModalBadge">Instant Account Access</span>
            <h2 id="authModalTitle" style="margin:8px 0 6px;font-family:var(--font-display);color:var(--navy);">Login with Mobile Number</h2>
            <p id="authModalSub" style="margin:0 0 16px;font-size:0.86rem;color:var(--muted);">Enter only your 10-digit mobile number to log in via OTP.</p>

            <!-- Step 1: Mobile Number Only -->
            <form id="authStep1" style="display:flex;flex-direction:column;gap:12px;">
              <div class="form-field">
                <label for="authPhoneInput">10-Digit Mobile Number (+91)</label>
                <input type="tel" id="authPhoneInput" class="input-ctl" placeholder="e.g., 9537035333" maxlength="10" required />
              </div>
              <button type="submit" class="btn btn--primary btn--full">Send Verification OTP</button>
            </form>

            <!-- Step 2: OTP Only -->
            <form id="authStep2" hidden style="display:flex;flex-direction:column;gap:12px;">
              <div class="ref-alert" id="authOtpDemoBanner"></div>
              <div class="form-field">
                <label for="authOtpInput">Enter 4-Digit OTP</label>
                <input type="text" id="authOtpInput" class="input-ctl" placeholder="4-digit OTP" maxlength="4" required />
              </div>
              <button type="submit" class="btn btn--gold btn--full">Verify &amp; Login</button>
            </form>

            <!-- Step 3: Post-Login Personal & Required Details -->
            <form id="authStep3" hidden style="display:flex;flex-direction:column;gap:11px;">
              <div class="ref-alert" id="authLoggedBanner"></div>
              <div class="form-field">
                <label for="authNameInput">Full Name *</label>
                <input type="text" id="authNameInput" class="input-ctl" placeholder="e.g., Aarav Patel" required />
              </div>
              <div class="form-grid-2">
                <div class="form-field">
                  <label for="authEmailInput">Email Address</label>
                  <input type="email" id="authEmailInput" class="input-ctl" placeholder="you@example.com" />
                </div>
                <div class="form-field">
                  <label for="authCityInput">City *</label>
                  <input type="text" id="authCityInput" class="input-ctl" placeholder="e.g., Vadodara" required />
                </div>
              </div>
              <div class="form-grid-2">
                <div class="form-field">
                  <label for="authEmergencyInput">Emergency Contact</label>
                  <input type="tel" id="authEmergencyInput" class="input-ctl" placeholder="+91 98XXX XXXXX" />
                </div>
                <div class="form-field">
                  <label for="authMealInput">Meal Preference</label>
                  <select id="authMealInput" class="input-ctl">
                    <option value="Pure Veg">100% Pure Veg</option>
                    <option value="Jain">Strict Jain</option>
                    <option value="Swaminarayan">Swaminarayan</option>
                  </select>
                </div>
              </div>
              <button type="submit" class="btn btn--primary btn--full">Save Details &amp; Continue</button>
              <button type="button" class="btn btn--outline btn--sm" id="authSkipProfileBtn">Skip for Now</button>
            </form>

            <p id="authError" hidden style="margin:10px 0 0;color:var(--coral);font-size:0.82rem;font-weight:600;"></p>
          </div>
        </div>
      `;
    }

    const footerTarget = document.getElementById("sharedFooter");
    if (footerTarget) {
      footerTarget.innerHTML = `
        <footer class="site-footer">
          <div class="footer-sky-backdrop" aria-hidden="true">
            <div class="footer-cloud footer-cloud--1"></div>
            <div class="footer-cloud footer-cloud--2"></div>
            <div class="footer-moon"></div>
            <svg class="footer-mountains" viewBox="0 0 1440 185" preserveAspectRatio="none">
              <path d="M0,185 L0,130 L170,82 L340,122 L530,68 L740,118 L940,56 L1160,112 L1320,76 L1440,108 L1440,185 Z" fill="#0d1c33" />
              <path d="M0,185 L0,148 L220,116 L430,144 L650,100 L890,142 L1110,98 L1310,138 L1440,118 L1440,185 Z" fill="#07101f" />
            </svg>
          </div>

          <div class="container footer-top-wrap">
            <div class="footer-top-banner">
              <div class="footer-top-call">
                <a href="${buildWA("Namaste Mojilo Travels! I would like to enquire about a tour package.")}" target="_blank" rel="noopener noreferrer" class="footer-wa-tile" aria-label="Chat on WhatsApp">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12.04 2.5A9.5 9.5 0 0 0 3.8 16.75L2.5 21.5l4.9-1.28A9.5 9.5 0 1 0 12.04 2.5Z" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/>
                    <path d="M9.1 8.4c-.2-.45-.41-.46-.6-.47h-.51c-.18 0-.47.07-.72.34-.25.27-.95.92-.95 2.25s.97 2.61 1.11 2.79c.14.18 1.88 3 4.64 4.08 2.29.9 2.76.72 3.26.67.5-.04 1.6-.65 1.83-1.28.22-.63.22-1.17.16-1.28-.07-.12-.25-.18-.52-.32-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.47.14-.16.18-.27.27-.45.09-.18.04-.34-.02-.47-.07-.14-.59-1.46-.83-1.99Z" fill="currentColor"/>
                  </svg>
                </a>
                <div>
                  <small>Don’t wait — contact us today!</small>
                  <a href="${CFG.phones[0].href}" class="footer-call-number">${CFG.phones[0].display}</a>
                </div>
              </div>

              <div class="footer-top-social">
                <span class="footer-social-label">Be part of our social media journey!</span>
                <div class="footer-social-icons">
                  <a href="${CFG.instagramUrl}" target="_blank" rel="noopener noreferrer" class="footer-social-btn footer-social-btn--ig" aria-label="Instagram @mojilotravels">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                    </svg>
                  </a>
                  <a href="${buildWA("Namaste Mojilo Travels!")}" target="_blank" rel="noopener noreferrer" class="footer-social-btn footer-social-btn--wa" aria-label="WhatsApp Mojilo Travels">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12.04 2.5A9.5 9.5 0 0 0 3.8 16.75L2.5 21.5l4.9-1.28A9.5 9.5 0 1 0 12.04 2.5Z" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/>
                      <path d="M9.1 8.4c-.2-.45-.41-.46-.6-.47h-.51c-.18 0-.47.07-.72.34-.25.27-.95.92-.95 2.25s.97 2.61 1.11 2.79c.14.18 1.88 3 4.64 4.08 2.29.9 2.76.72 3.26.67.5-.04 1.6-.65 1.83-1.28.22-.63.22-1.17.16-1.28-.07-.12-.25-.18-.52-.32-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.47.14-.16.18-.27.27-.45.09-.18.04-.34-.02-.47-.07-.14-.59-1.46-.83-1.99Z" fill="currentColor"/>
                    </svg>
                  </a>
                  <a href="${CFG.instagramUrl}" target="_blank" rel="noopener noreferrer" class="footer-social-btn footer-social-btn--yt" aria-label="Travel Reels">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.64.49A2.75 2.75 0 0 0 2.42 7.2 28.7 28.7 0 0 0 1.93 12a28.7 28.7 0 0 0 .49 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.49 7.64.49 7.64.49s5.93 0 7.64-.49a2.75 2.75 0 0 0 1.94-1.95A28.7 28.7 0 0 0 22.07 12a28.7 28.7 0 0 0-.49-4.81zM10 15V9l5.2 3-5.2 3z"/>
                    </svg>
                  </a>
                  <a href="./contact.html" class="footer-social-btn footer-social-btn--fb" aria-label="Branches and Map">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div class="container footer-grid">
            <div class="footer-col">
              <a href="./index.html" class="footer-logo-only" aria-label="Mojilo Travels & Tours">
                <img src="./assets/mojilo-logo.jpg" alt="Mojilo Travels Logo" />
              </a>
              <p class="footer-desc">Crafting memorable Pure Veg &amp; Jain journeys across India and beyond.</p>
              <div class="footer-address">
                <span style="color:#f24d61;font-size:0.95rem;line-height:1.2;" aria-hidden="true">📍</span>
                <span>Akshar Pavallion, Vasna Bhayli Rd, Vadodara — 391410</span>
              </div>
              <div class="footer-stats-row">
                <div class="footer-stat"><strong>5000+</strong><span>Travellers</span></div>
                <div class="footer-stat"><strong>39+</strong><span>Tours</span></div>
                <div class="footer-stat"><strong>5.0 ★</strong><span>Rated</span></div>
              </div>
            </div>

            <div class="footer-col">
              <h4>Explore</h4>
              <ul>
                <li><a href="./index.html">Home</a></li>
                <li><a href="./tours.html">Tours</a></li>
                <li><a href="./tickets.html">Tickets &amp; Fleet</a></li>
                <li><a href="./gallery.html">Gallery</a></li>
                <li><a href="./blog.html">Blog</a></li>
                <li><a href="./about.html">About Us</a></li>
                <li><a href="./contact.html">Contact</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="./account.html">Account</a></li>
                <li><a href="./custom-trip.html">Plan Trip</a></li>
                <li><a href="./tours.html?category=gujarat">Gujarat &amp; Saurashtra</a></li>
                <li><a href="./tours.html?category=spiritual">Spiritual Yatras</a></li>
                <li><a href="./tours.html?category=international">Global Trips</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Contact</h4>
              <div class="footer-contact-cards">
                <a href="${CFG.phones[0].href}" class="footer-contact-card">
                  <span class="footer-contact-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                    </svg>
                  </span>
                  <div>
                    <small>Call Us</small>
                    <strong>${CFG.phones[0].display}</strong>
                  </div>
                </a>
                <a href="${CFG.phones[1].href}" class="footer-contact-card">
                  <span class="footer-contact-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                    </svg>
                  </span>
                  <div>
                    <small>Helpline</small>
                    <strong>${CFG.phones[1].display}</strong>
                  </div>
                </a>
                <a href="${buildWA("Namaste Mojilo Travels! Please share tour packages.")}" target="_blank" rel="noopener noreferrer" class="footer-contact-card">
                  <span class="footer-contact-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                      <path d="M12.04 2.5A9.5 9.5 0 0 0 3.8 16.75L2.5 21.5l4.9-1.28A9.5 9.5 0 1 0 12.04 2.5Z" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/>
                      <path d="M9.1 8.4c-.2-.45-.41-.46-.6-.47h-.51c-.18 0-.47.07-.72.34-.25.27-.95.92-.95 2.25s.97 2.61 1.11 2.79c.14.18 1.88 3 4.64 4.08 2.29.9 2.76.72 3.26.67.5-.04 1.6-.65 1.83-1.28.22-.63.22-1.17.16-1.28-.07-.12-.25-.18-.52-.32-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.47.14-.16.18-.27.27-.45.09-.18.04-.34-.02-.47-.07-.14-.59-1.46-.83-1.99Z" fill="currentColor"/>
                    </svg>
                  </span>
                  <div>
                    <small>WhatsApp</small>
                    <strong>Chat with us</strong>
                  </div>
                </a>
              </div>
            </div>

            <div class="footer-col">
              <h4>Get Updates!</h4>
              <div class="footer-newsletter-card">
                <h5>Stay in the loop</h5>
                <p>Travel ideas, deals &amp; trip updates — straight to your inbox.</p>
                <form id="footerSubscribeForm">
                  <input type="email" id="footerEmailInput" class="footer-sub-input" placeholder="Your Email" required />
                  <button type="submit" class="footer-sub-btn">Subscribe</button>
                  <p id="footerSubMsg" hidden style="margin:8px 0 0;font-size:0.75rem;color:#7ee2a8;font-weight:600;"></p>
                </form>
              </div>
            </div>
          </div>

          <div class="container footer-bottom">
            <span>© 2026 Mojilo Travels &amp; Tours. All rights reserved. | Designed &amp; Developed by <a href="https://delviix.com/?utm_source=chatgpt.com" target="_blank" rel="noopener noreferrer" class="footer-credit-link">Delviix</a></span>
          </div>
        </footer>

        <button type="button" class="ai-bot-fab" id="aiBotFab" aria-label="Open Mojilo Travel Assistant">
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="botShellGrad" x1="14" y1="12" x2="50" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#ffffff" />
                <stop offset="55%" stop-color="#dce8fb" />
                <stop offset="100%" stop-color="#9db7e0" />
              </linearGradient>
              <linearGradient id="botVisorGrad" x1="16" y1="24" x2="48" y2="44" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#0b1f3a" />
                <stop offset="100%" stop-color="#173d70" />
              </linearGradient>
              <radialGradient id="botOrbGrad" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stop-color="#fff4b8" />
                <stop offset="55%" stop-color="#e5b54f" />
                <stop offset="100%" stop-color="#b57914" />
              </radialGradient>
            </defs>
            <rect x="30" y="9" width="4" height="7" rx="2" fill="#c6d8f5" />
            <circle cx="32" cy="8" r="4.5" fill="url(#botOrbGrad)" />
            <rect x="7" y="27" width="6" height="13" rx="3" fill="#e5b54f" />
            <rect x="51" y="27" width="6" height="13" rx="3" fill="#c89027" />
            <rect x="12" y="16" width="40" height="34" rx="14" fill="url(#botShellGrad)" />
            <ellipse cx="26" cy="20" rx="10" ry="2.2" fill="#ffffff" opacity="0.85" />
            <rect x="17" y="23" width="30" height="18" rx="8" fill="url(#botVisorGrad)" />
            <circle cx="25.5" cy="31.5" r="3" fill="#5ce1e6" />
            <circle cx="38.5" cy="31.5" r="3" fill="#5ce1e6" />
            <circle cx="24.5" cy="30.5" r="1" fill="#ffffff" />
            <circle cx="37.5" cy="30.5" r="1" fill="#ffffff" />
            <path d="M27.5 36.5c2.2 2 6.8 2 9 0" stroke="#7ef4f8" stroke-width="2" stroke-linecap="round" />
            <path d="M22 50c0-3 4.5-5 10-5s10 2 10 5v4H22v-4z" fill="url(#botShellGrad)" />
          </svg>
        </button>

        <section class="ai-bot-window" id="aiBotWindow" hidden aria-label="Mojilo Travel Assistant">
          <div class="ai-bot-head">
            <div class="ai-bot-head-info">
              <div class="ai-bot-head-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 64 64" fill="none">
                  <circle cx="32" cy="8" r="4.5" fill="#e5b54f" />
                  <rect x="30" y="10" width="4" height="6" rx="2" fill="#dce8fb" />
                  <rect x="12" y="16" width="40" height="34" rx="14" fill="#eef4ff" />
                  <rect x="17" y="23" width="30" height="18" rx="8" fill="#0b1f3a" />
                  <circle cx="25.5" cy="31.5" r="3" fill="#5ce1e6" />
                  <circle cx="38.5" cy="31.5" r="3" fill="#5ce1e6" />
                  <path d="M27.5 36.5c2.2 2 6.8 2 9 0" stroke="#7ef4f8" stroke-width="2.2" stroke-linecap="round" />
                </svg>
              </div>
              <div>
                <strong>Mojilo Travel Concierge</strong>
                <span class="ai-bot-status"><i aria-hidden="true"></i> Online • Instant Tour Help</span>
              </div>
            </div>
            <div class="ai-bot-head-actions">
              <a href="${buildWA("Namaste Mojilo Travels! I would like live assistance.")}" target="_blank" rel="noopener noreferrer" class="ai-bot-wa-mini" title="Chat on WhatsApp" aria-label="Chat on WhatsApp">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <path d="M12.04 2.5A9.5 9.5 0 0 0 3.8 16.75L2.5 21.5l4.9-1.28A9.5 9.5 0 1 0 12.04 2.5Z" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/>
                  <path d="M9.1 8.4c-.2-.45-.41-.46-.6-.47h-.51c-.18 0-.47.07-.72.34-.25.27-.95.92-.95 2.25s.97 2.61 1.11 2.79c.14.18 1.88 3 4.64 4.08 2.29.9 2.76.72 3.26.67.5-.04 1.6-.65 1.83-1.28.22-.63.22-1.17.16-1.28-.07-.12-.25-.18-.52-.32-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.47.14-.16.18-.27.27-.45.09-.18.04-.34-.02-.47-.07-.14-.59-1.46-.83-1.99Z" fill="currentColor"/>
                </svg>
              </a>
              <button type="button" class="ai-bot-close" id="aiBotReset" title="New Conversation" aria-label="Reset Chat">↻</button>
              <button type="button" class="ai-bot-close" id="aiBotClose" aria-label="Close Chat">&times;</button>
            </div>
          </div>

          <div class="ai-bot-msgs" id="aiBotMsgs"></div>

          <div class="ai-bot-chips-wrap">
            <div class="ai-bot-chips" id="aiBotChips">
              <button type="button" class="ai-chip" data-q="Dwarka Somnath tour">🕌 Dwarka Somnath</button>
              <button type="button" class="ai-chip" data-q="Tours under 10000">💰 Under ₹10,000</button>
              <button type="button" class="ai-chip" data-q="Jain and Pure Veg meals">🥗 Pure Veg / Jain</button>
              <button type="button" class="ai-chip" data-q="Himalaya Manali Kedarnath">🏔️ Himalayas</button>
              <button type="button" class="ai-chip" data-q="International Dubai Bali">✈️ International</button>
              <button type="button" class="ai-chip" data-q="Tempo Traveller cab ticket">🚕 Fleet &amp; Cabs</button>
            </div>
          </div>

          <form class="ai-bot-form" id="aiBotForm">
            <div class="ai-bot-input-pill">
              <input type="text" id="aiBotInput" placeholder="Ask destination, budget, cab or yatra..." autocomplete="off" />
              <button type="submit" class="ai-send-btn" aria-label="Send message">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </div>
          </form>
        </section>
      `;

      const subForm = document.getElementById("footerSubscribeForm");
      if (subForm) {
        subForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const emailIn = document.getElementById("footerEmailInput");
          const msgEl = document.getElementById("footerSubMsg");
          if (emailIn && msgEl && emailIn.value.trim()) {
            msgEl.textContent = `Subscribed! Updates will reach ${emailIn.value.trim()}.`;
            msgEl.hidden = false;
            emailIn.value = "";
          }
        });
      }
    }

    refreshHeaderAccountUI();

    // Header Scroll & Drawer
    const header = document.getElementById("siteHeader");
    const openBtn = document.getElementById("mobileMenuOpen");
    const closeBtn = document.getElementById("mobileMenuClose");
    const drawer = document.getElementById("mobileDrawer");
    const backdrop = document.getElementById("drawerBackdrop");

    if (header) {
      window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", window.scrollY > 18));
    }

    if (openBtn && drawer && backdrop && closeBtn) {
      const toggleDrawer = (open) => {
        drawer.classList.toggle("is-open", open);
        drawer.setAttribute("aria-hidden", open ? "false" : "true");
        openBtn.setAttribute("aria-expanded", open ? "true" : "false");
        backdrop.hidden = !open;
        document.body.style.overflow = open ? "hidden" : "";
      };
      openBtn.addEventListener("click", () => toggleDrawer(true));
      closeBtn.addEventListener("click", () => toggleDrawer(false));
      backdrop.addEventListener("click", () => toggleDrawer(false));
    }

    // Login Button Handlers
    const headerAuthBtn = document.getElementById("headerAuthBtn");
    const drawerAuthBtn = document.getElementById("drawerAuthBtn");
    [headerAuthBtn, drawerAuthBtn].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        if (!getUser()) {
          e.preventDefault();
          if (drawer) drawer.classList.remove("is-open");
          if (backdrop) backdrop.hidden = true;
          openLoginModal("", () => {
            refreshHeaderAccountUI();
            if (window.location.pathname.endsWith("account.html")) window.location.reload();
          });
        }
      });
    });

    // Auth Modal Form Logic (Mobile-Only Login -> OTP -> Post-Login Profile Collection)
    const authModal = document.getElementById("authModal");
    const authCloseBtn = document.getElementById("authCloseBtn");
    const step1 = document.getElementById("authStep1");
    const step2 = document.getElementById("authStep2");
    const step3 = document.getElementById("authStep3");
    const phoneIn = document.getElementById("authPhoneInput");
    const otpIn = document.getElementById("authOtpInput");
    const nameIn = document.getElementById("authNameInput");
    const emailIn = document.getElementById("authEmailInput");
    const cityIn = document.getElementById("authCityInput");
    const emergencyIn = document.getElementById("authEmergencyInput");
    const mealIn = document.getElementById("authMealInput");
    const skipProfileBtn = document.getElementById("authSkipProfileBtn");
    const errEl = document.getElementById("authError");

    if (authCloseBtn) authCloseBtn.addEventListener("click", closeLoginModal);
    if (authModal) {
      authModal.addEventListener("click", (e) => {
        if (e.target === authModal) closeLoginModal();
      });
    }

    function finishAuthFlow(finalUser) {
      closeLoginModal();
      if (typeof pendingLoginCallback === "function") {
        const cb = pendingLoginCallback;
        pendingLoginCallback = null;
        cb(finalUser);
      }
    }

    if (step1) {
      step1.addEventListener("submit", (e) => {
        e.preventDefault();
        const digits = phoneIn.value.replace(/\D/g, "");
        if (digits.length !== 10) {
          errEl.textContent = "Please enter a valid 10-digit Indian mobile number.";
          errEl.hidden = false;
          return;
        }
        errEl.hidden = true;
        generatedOtp = String(Math.floor(1000 + Math.random() * 9000));
        document.getElementById("authOtpDemoBanner").innerHTML = `OTP sent to <strong>+91 ${digits}</strong> (Demo OTP: <strong>${generatedOtp}</strong>)`;
        otpIn.value = generatedOtp;
        step1.hidden = true;
        step2.hidden = false;
        otpIn.focus();
      });
    }

    if (step2) {
      step2.addEventListener("submit", (e) => {
        e.preventDefault();
        const digits = phoneIn.value.replace(/\D/g, "");
        if (otpIn.value.trim() !== generatedOtp) {
          errEl.textContent = `Invalid OTP. Please enter ${generatedOtp}.`;
          errEl.hidden = false;
          return;
        }
        errEl.hidden = true;
        const existing = getUser();
        const isReturning = existing && existing.phone === digits && existing.profileComplete;

        if (isReturning) {
          refreshHeaderAccountUI();
          finishAuthFlow(existing);
          return;
        }

        // Log user in immediately with ONLY their mobile number
        const minimalUser = {
          phone: digits,
          name: "",
          email: "",
          city: "",
          emergencyPhone: "",
          mealPref: "Pure Veg",
          profileComplete: false,
          joinedAt: new Date().toLocaleDateString("en-IN"),
        };
        saveUser(minimalUser);
        refreshHeaderAccountUI();

        // After successful login, collect remaining personal & required details
        step2.hidden = true;
        step3.hidden = false;
        document.getElementById("authModalBadge").textContent = "Login Successful";
        document.getElementById("authModalTitle").textContent = "Complete Your Profile";
        document.getElementById("authModalSub").textContent = "Add your personal details for tour vouchers & emergency contact.";
        document.getElementById("authLoggedBanner").innerHTML = `Verified Mobile: <strong>+91 ${digits}</strong> ✓`;
        nameIn.focus();
      });
    }

    if (step3) {
      step3.addEventListener("submit", (e) => {
        e.preventDefault();
        const current = getUser() || { phone: phoneIn.value.replace(/\D/g, ""), joinedAt: new Date().toLocaleDateString("en-IN") };
        const completedUser = {
          ...current,
          name: nameIn.value.trim(),
          email: emailIn.value.trim(),
          city: cityIn.value.trim(),
          emergencyPhone: emergencyIn.value.trim(),
          mealPref: mealIn.value,
          profileComplete: true,
        };
        saveUser(completedUser);
        refreshHeaderAccountUI();
        finishAuthFlow(completedUser);
      });
    }

    if (skipProfileBtn) {
      skipProfileBtn.addEventListener("click", () => {
        const current = getUser();
        finishAuthFlow(current);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Card Renderers (Trending Overlay vs Category Clean White Cards)
     ------------------------------------------------------------------------ */
  function renderTrendingCard(tour) {
    const fb = tour.fallbackImage || "./assets/pkg-saurashtra.svg";
    return `
      <a href="./tour.html?slug=${encodeURIComponent(tour.slug)}" class="tour-card tour-card--trending">
        <div class="tour-card__media">
          <img src="${tour.image}" alt="${tour.title}" loading="lazy" onerror="this.onerror=null;this.src='${fb}'" />
          <div class="tour-card__scrim">
            <h3 class="tour-card__title">${tour.title}</h3>
            <span class="tour-card__loc">${tour.location}</span>
          </div>
        </div>
        <div class="tour-card__foot">
          <div>
            <span class="tour-card__start">Starting From</span>
            <span class="tour-card__price">${formatINR(tour.basePrice)}</span>
            <span class="tour-card__per">/person</span>
          </div>
          <span class="tour-card__dur">${tour.durationBadge}</span>
        </div>
      </a>
    `;
  }

  function renderCleanCard(tour) {
    const fb = tour.fallbackImage || "./assets/pkg-saurashtra.svg";
    return `
      <a href="./tour.html?slug=${encodeURIComponent(tour.slug)}" class="tour-card">
        <div class="tour-card__media">
          <img src="${tour.image}" alt="${tour.title}" loading="lazy" onerror="this.onerror=null;this.src='${fb}'" />
        </div>
        <div class="tour-card__clean-body">
          <span class="tour-card__clean-loc">${tour.durationFull || tour.durationBadge}</span>
          <h3 class="tour-card__clean-title">${tour.title}</h3>
          <p class="tour-card__clean-route">${tour.route}</p>
        </div>
        <div class="tour-card__foot">
          <div>
            <span class="tour-card__start">Starting From</span>
            <span class="tour-card__price">${formatINR(tour.basePrice)}</span>
            <span class="tour-card__per">/person</span>
          </div>
          <span class="tour-card__dur">${tour.durationBadge}</span>
        </div>
      </a>
    `;
  }

  /* Horizontal Scroll Rail Initializer (Right arrow initially; Left arrow appears after scrolling right) */
  function attachRailButtons(root = document) {
    root.querySelectorAll(".rail-wrap").forEach((wrap) => {
      const track = wrap.querySelector(".rail-track");
      const prev = wrap.querySelector(".rail-nav-btn--prev");
      const next = wrap.querySelector(".rail-nav-btn--next");
      if (!track) return;

      const updateArrows = () => {
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        if (prev) prev.classList.toggle("is-hidden", track.scrollLeft <= 12);
        if (next) next.classList.toggle("is-hidden", maxScroll <= 12 || track.scrollLeft >= maxScroll - 12);
      };

      const step = () => Math.max(280, track.clientWidth * 0.72);
      if (prev) prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
      if (next) next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

      track.addEventListener("scroll", updateArrows, { passive: true });
      window.addEventListener("resize", updateArrows);
      requestAnimationFrame(updateArrows);
    });
  }

  /* ------------------------------------------------------------------------
     3. Home Page (index.html): Slider, Category Rows & Instagram Reels
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const slides = Array.from(document.querySelectorAll(".hero-slide"));
    const dots = Array.from(document.querySelectorAll(".slider-dot"));
    const prevBtn = document.getElementById("sliderPrev");
    const nextBtn = document.getElementById("sliderNext");
    const sliderWrap = document.getElementById("heroSlider");

    if (slides.length > 0) {
      let current = 0;
      let timer = null;
      const showSlide = (idx) => {
        current = (idx + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle("is-active", i === current));
        dots.forEach((d, i) => d.classList.toggle("is-active", i === current));
      };
      const startAuto = () => { stopAuto(); timer = setInterval(() => showSlide(current + 1), 4500); };
      const stopAuto = () => { if (timer) clearInterval(timer); };

      if (prevBtn) prevBtn.addEventListener("click", () => { showSlide(current - 1); startAuto(); });
      if (nextBtn) nextBtn.addEventListener("click", () => { showSlide(current + 1); startAuto(); });
      dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); startAuto(); }));
      if (sliderWrap) {
        sliderWrap.addEventListener("mouseenter", stopAuto);
        sliderWrap.addEventListener("mouseleave", startAuto);
      }
      startAuto();
    }

    const homeSearchForm = document.getElementById("homeSearchForm");
    if (homeSearchForm) {
      homeSearchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = document.getElementById("homeQuery").value.trim();
        const cat = document.getElementById("homeCategory").value;
        const p = new URLSearchParams();
        if (q) p.set("q", q);
        if (cat !== "all") p.set("category", cat);
        window.location.href = `./tours.html${p.toString() ? "?" + p.toString() : ""}`;
      });
    }

    // Trending Horizontal Row (5 trending tours -> 4 visible + horizontal scroll!)
    const trendingRail = document.getElementById("homeTrendingRail");
    if (trendingRail) {
      const trendingList = TOURS.filter((t) => t.trending).concat(
        TOURS.filter((t) => !t.trending).slice(0, 2)
      );
      trendingRail.innerHTML = trendingList.map(renderTrendingCard).join("");
    }

    // Category-Wise Horizontal Rows (Matching Reference Screenshot Categories + Peeking 5th Card)
    const catContainer = document.getElementById("homeCategoryRows");
    if (catContainer) {
      const CATEGORIES = window.MOJILO_CATEGORIES || [];

      catContainer.innerHTML = CATEGORIES.map((cat) => {
        const tours = TOURS.filter((t) =>
          Array.isArray(t.collections) ? t.collections.includes(cat.key) : t.category === cat.key
        );
        return `
          <div style="margin-bottom:34px;">
            <div class="cat-row-head">
              <div class="cat-row-title">
                <img src="${cat.thumb}" alt="${cat.title}" class="cat-row-thumb" onerror="this.onerror=null;this.src='${cat.fallbackThumb || "./assets/pkg-saurashtra.svg"}'" />
                <div>
                  <h3>${cat.title}</h3>
                  <span>${cat.sub}</span>
                </div>
              </div>
              <a href="./tours.html?category=${cat.key}" class="btn btn--outline btn--sm">View All</a>
            </div>
            <div class="rail-wrap">
              <button type="button" class="rail-nav-btn rail-nav-btn--prev is-hidden" aria-label="Scroll left">‹</button>
              <div class="rail-track">${tours.map(renderCleanCard).join("")}</div>
              <button type="button" class="rail-nav-btn rail-nav-btn--next" aria-label="Scroll right">›</button>
            </div>
          </div>
        `;
      }).join("");
    }

    // Instagram Reels Section + Interactive Reel Player Modal (Live IG Embed Ready)
    const reelsRow = document.getElementById("homeReelsRow");
    if (reelsRow) {
      reelsRow.innerHTML = REELS.map(
        (r) => `
        <button type="button" class="reel-card" data-reel-id="${r.id}" aria-label="Play live reel: ${r.title}">
          <img src="${r.poster}" alt="${r.title}" loading="lazy" onerror="this.onerror=null;this.src='${r.fallbackPoster || "./assets/pkg-saurashtra.svg"}'" />
          <div class="reel-card__overlay">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
              <span class="reel-card__tag">${r.tag}</span>
              <span class="reel-live-badge"><i aria-hidden="true"></i> LIVE</span>
            </div>
            <span class="reel-card__play" aria-hidden="true">▶</span>
            <div class="reel-card__meta">
              <span class="reel-handle">@mojilotravels</span>
              <strong>${r.title}</strong>
              <span>${r.views}</span>
            </div>
          </div>
        </button>
      `
      ).join("");

      const reelModal = document.getElementById("reelModal");
      const reelClose = document.getElementById("reelCloseBtn");
      const reelEmbedWrap = document.getElementById("reelEmbedWrap");
      const reelPlayerImg = document.getElementById("reelPlayerImg");
      const reelPlayerOverlay = reelModal ? reelModal.querySelector(".reel-card__overlay") : null;
      const reelPlayerProgress = reelModal ? reelModal.querySelector(".reel-player-progress") : null;

      function closeReelModal() {
        if (!reelModal) return;
        reelModal.hidden = true;
        document.body.style.overflow = "";
        if (reelEmbedWrap) {
          reelEmbedWrap.innerHTML = "";
          reelEmbedWrap.hidden = true;
        }
      }

      reelsRow.addEventListener("click", (e) => {
        const card = e.target.closest("[data-reel-id]");
        if (!card || !reelModal) return;
        const reel = REELS.find((x) => x.id === card.dataset.reelId);
        if (!reel) return;

        if (reel.embedCode && reelEmbedWrap) {
          reelEmbedWrap.innerHTML = `<iframe src="https://www.instagram.com/reel/${encodeURIComponent(reel.embedCode)}/embed" title="${reel.title}" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
          reelEmbedWrap.hidden = false;
          if (reelPlayerImg) reelPlayerImg.hidden = true;
          if (reelPlayerOverlay) reelPlayerOverlay.hidden = true;
          if (reelPlayerProgress) reelPlayerProgress.hidden = true;
        } else {
          if (reelEmbedWrap) {
            reelEmbedWrap.innerHTML = "";
            reelEmbedWrap.hidden = true;
          }
          if (reelPlayerImg) {
            reelPlayerImg.hidden = false;
            reelPlayerImg.src = reel.poster;
            reelPlayerImg.onerror = function () {
              this.onerror = null;
              this.src = reel.fallbackPoster || "./assets/pkg-saurashtra.svg";
            };
          }
          if (reelPlayerOverlay) reelPlayerOverlay.hidden = false;
          if (reelPlayerProgress) reelPlayerProgress.hidden = false;
          document.getElementById("reelPlayerTag").textContent = reel.tag;
          document.getElementById("reelPlayerTitle").textContent = reel.title;
          document.getElementById("reelPlayerCaption").textContent = reel.caption;
          document.getElementById("reelTourLink").href = `./tour.html?slug=${reel.tourSlug}`;
        }

        reelModal.hidden = false;
        document.body.style.overflow = "hidden";
      });
      if (reelClose) reelClose.addEventListener("click", closeReelModal);
      if (reelModal) {
        reelModal.addEventListener("click", (e) => {
          if (e.target === reelModal) closeReelModal();
        });
      }
    }

    const faqList = document.getElementById("homeFaqList");
    if (faqList) {
      faqList.addEventListener("click", (e) => {
        const tr = e.target.closest(".day-trigger");
        if (!tr) return;
        const exp = tr.getAttribute("aria-expanded") === "true";
        tr.setAttribute("aria-expanded", exp ? "false" : "true");
        const icon = tr.querySelector(".day-toggle");
        if (icon) icon.textContent = exp ? "+" : "−";
        if (tr.nextElementSibling) tr.nextElementSibling.hidden = exp;
      });
    }

    attachRailButtons(document);
  }

  /* ------------------------------------------------------------------------
     4. Tours Directory (tours.html) — Mobile Clean Filters & Tabs
     ------------------------------------------------------------------------ */
  function initToursDirectory() {
    const gridEl = document.getElementById("toursDirectoryGrid");
    if (!gridEl) return;

    const params = new URLSearchParams(window.location.search);
    const searchInput = document.getElementById("dirSearch");
    const departureSelect = document.getElementById("dirDeparture");
    const budgetSelect = document.getElementById("dirBudget");
    const sortSelect = document.getElementById("dirSort");
    const resetBtn = document.getElementById("dirResetBtn");
    const countLabel = document.getElementById("dirCountLabel");
    const emptyBox = document.getElementById("dirEmptyState");
    const catChips = document.querySelectorAll("[data-dir-cat]");
    const mobileToggle = document.getElementById("mobileFilterToggle");
    const filterControls = document.getElementById("dirFilterControls");

    let activeCategory = params.get("category") || "all";
    if (params.get("q")) searchInput.value = params.get("q");
    if (params.get("departure")) departureSelect.value = params.get("departure");

    if (mobileToggle && filterControls) {
      mobileToggle.addEventListener("click", () => {
        const collapsed = filterControls.classList.toggle("is-collapsed-mobile");
        mobileToggle.textContent = collapsed ? "Filters & Sort ▾" : "Hide Filters ▴";
      });
    }

    function applyFilters() {
      const q = searchInput.value.trim().toLowerCase();
      const dep = departureSelect.value;
      const maxBudget = Number(budgetSelect.value) || 0;
      const sortBy = sortSelect.value;

      catChips.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.dirCat === activeCategory));

      let filtered = TOURS.filter((t) => {
        if (activeCategory !== "all") {
          const matchesCat = Array.isArray(t.collections)
            ? t.collections.includes(activeCategory)
            : t.category === activeCategory;
          if (!matchesCat) return false;
        }
        if (dep !== "all" && !t.departures[dep]) return false;
        if (maxBudget > 0 && t.basePrice > maxBudget) return false;
        if (q) {
          const hay = `${t.title} ${t.location} ${t.route} ${t.categoryLabel}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      filtered = [...filtered].sort((a, b) => {
        if (sortBy === "price-asc") return a.basePrice - b.basePrice;
        if (sortBy === "price-desc") return b.basePrice - a.basePrice;
        if (sortBy === "duration-asc") return a.nights - b.nights;
        return (b.trending ? 1 : 0) - (a.trending ? 1 : 0);
      });

      countLabel.textContent = `Showing ${filtered.length} of ${TOURS.length} packages`;
      if (filtered.length === 0) {
        gridEl.innerHTML = "";
        emptyBox.hidden = false;
      } else {
        emptyBox.hidden = true;
        gridEl.innerHTML = filtered.map(renderCleanCard).join("");
      }
    }

    catChips.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.dirCat;
        applyFilters();
      });
    });

    [searchInput, departureSelect, budgetSelect, sortSelect].forEach((el) => {
      el.addEventListener("input", applyFilters);
      el.addEventListener("change", applyFilters);
    });

    const resetAll = () => {
      activeCategory = "all";
      searchInput.value = "";
      departureSelect.value = "all";
      budgetSelect.value = "0";
      sortSelect.value = "recommended";
      applyFilters();
    };
    resetBtn.addEventListener("click", resetAll);
    const emptyReset = document.getElementById("dirEmptyReset");
    if (emptyReset) emptyReset.addEventListener("click", resetAll);

    applyFilters();
  }

  /* ------------------------------------------------------------------------
     5. Single-Tour Detail Page (tour.html — Reference Layout & Responsive Slider)
     ------------------------------------------------------------------------ */
  function initTourDetailPage() {
    const titleEl = document.getElementById("detailTitle");
    if (!titleEl) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug") || "dholavira-road-to-heaven";
    const tour = TOURS.find((t) => t.slug === slug) || TOURS[0];

    document.title = `${tour.title} | ${CFG.brandName}`;
    document.getElementById("crumbCategory").textContent = tour.categoryLabel;
    document.getElementById("crumbCategory").href = `./tours.html?category=${encodeURIComponent(tour.category)}`;
    document.getElementById("crumbTitle").textContent = tour.title;

    titleEl.textContent = tour.title;
    document.getElementById("detailRoute").textContent = tour.route;
    document.getElementById("sliderDurationPill").textContent = `${tour.days} Days - ${tour.nights} Nights`;
    document.getElementById("sliderTypePill").textContent = `${tour.categoryLabel} • Pure Veg & Jain`;

    // Save / Wishlist Toggle
    const saveBtn = document.getElementById("saveWishlistBtn");
    if (saveBtn) {
      const syncSaveBtn = () => {
        const saved = getWishlist().includes(tour.slug);
        saveBtn.textContent = saved ? "♥ Saved" : "♡ Save Tour";
      };
      syncSaveBtn();
      saveBtn.addEventListener("click", () => {
        toggleWishlist(tour.slug);
        syncSaveBtn();
      });
    }

    // Auto-Scrolling Responsive Image Slider
    const slidesWrap = document.getElementById("detailSlides");
    const dotsWrap = document.getElementById("detailSlideDots");
    const sliderBox = document.getElementById("detailSlider");
    const gallery = tour.gallery && tour.gallery.length ? tour.gallery : [tour.image];

    slidesWrap.innerHTML = gallery
      .map((src, i) => `<div class="detail-slide ${i === 0 ? "is-active" : ""}"><img src="${src}" alt="${tour.title} photo ${i + 1}" onerror="this.onerror=null;this.src='${tour.fallbackImage || "./assets/pkg-saurashtra.svg"}'" /></div>`)
      .join("");
    dotsWrap.innerHTML = gallery
      .map((_, i) => `<button type="button" class="slider-dot ${i === 0 ? "is-active" : ""}" aria-label="Slide ${i + 1}"></button>`)
      .join("");

    const dSlides = Array.from(slidesWrap.querySelectorAll(".detail-slide"));
    const dDots = Array.from(dotsWrap.querySelectorAll(".slider-dot"));
    let dIdx = 0;
    let dTimer = null;

    function showDetailSlide(i) {
      dIdx = (i + dSlides.length) % dSlides.length;
      dSlides.forEach((s, k) => s.classList.toggle("is-active", k === dIdx));
      dDots.forEach((d, k) => d.classList.toggle("is-active", k === dIdx));
    }
    function startDetailAuto() {
      if (dTimer) clearInterval(dTimer);
      dTimer = setInterval(() => showDetailSlide(dIdx + 1), 4200);
    }

    document.getElementById("detailSlidePrev").addEventListener("click", () => { showDetailSlide(dIdx - 1); startDetailAuto(); });
    document.getElementById("detailSlideNext").addEventListener("click", () => { showDetailSlide(dIdx + 1); startDetailAuto(); });
    dDots.forEach((dot, i) => dot.addEventListener("click", () => { showDetailSlide(i); startDetailAuto(); }));
    sliderBox.addEventListener("mouseenter", () => { if (dTimer) clearInterval(dTimer); });
    sliderBox.addEventListener("mouseleave", startDetailAuto);
    startDetailAuto();

    // About Card + Read More Toggle
    const overviewEl = document.getElementById("detailOverview");
    const readMoreBtn = document.getElementById("aboutReadMoreBtn");
    overviewEl.textContent = tour.overview;
    readMoreBtn.addEventListener("click", () => {
      const clamped = overviewEl.classList.toggle("is-clamped");
      readMoreBtn.textContent = clamped ? "Read More" : "Show Less";
    });

    // 6 Fact Tiles
    document.getElementById("factDuration").textContent = `${tour.days}D - ${tour.nights}N`;
    document.getElementById("factPace").textContent = tour.difficulty;
    document.getElementById("factSeason").textContent = tour.bestSeason;
    document.getElementById("factRegion").textContent = tour.location;
    document.getElementById("factStay").textContent = tour.stayType;
    document.getElementById("factMeals").textContent = tour.meals;

    // Itinerary Accordion + Expand All
    const itineraryEl = document.getElementById("detailItinerary");
    itineraryEl.innerHTML = tour.itinerary
      .map(
        (d, idx) => `
        <div class="day-card">
          <button type="button" class="day-trigger" aria-expanded="${idx === 0 ? "true" : "false"}">
            <span><span class="day-badge">${d.day}</span>${d.title}${d.meals ? `<span class="day-meals">${d.meals}</span>` : ""}</span>
            <span class="day-toggle">${idx === 0 ? "−" : "+"}</span>
          </button>
          <div class="day-panel" ${idx === 0 ? "" : "hidden"}>${d.detail}</div>
        </div>
      `
      )
      .join("");
    itineraryEl.addEventListener("click", (e) => {
      const tr = e.target.closest(".day-trigger");
      if (!tr) return;
      const exp = tr.getAttribute("aria-expanded") === "true";
      tr.setAttribute("aria-expanded", exp ? "false" : "true");
      tr.querySelector(".day-toggle").textContent = exp ? "+" : "−";
      tr.nextElementSibling.hidden = exp;
    });
    document.getElementById("detailExpandAll").addEventListener("click", (e) => {
      const expand = e.target.textContent.includes("Expand");
      itineraryEl.querySelectorAll(".day-trigger").forEach((tr) => {
        tr.setAttribute("aria-expanded", expand ? "true" : "false");
        tr.querySelector(".day-toggle").textContent = expand ? "−" : "+";
        tr.nextElementSibling.hidden = !expand;
      });
      e.target.textContent = expand ? "Collapse All" : "Expand All";
    });

    // More Information 6-Tab Switcher
    const infoTabs = document.querySelectorAll("[data-info-tab]");
    const infoPanels = document.querySelectorAll("[data-info-panel]");
    infoTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.infoTab;
        infoTabs.forEach((b) => b.classList.toggle("is-active", b === btn));
        infoPanels.forEach((p) => (p.hidden = p.dataset.infoPanel !== key));
      });
    });

    document.getElementById("detailHighlights").innerHTML = tour.highlights.map((h) => `<li>${h}</li>`).join("");
    document.getElementById("detailCarry").innerHTML = tour.thingsToCarry.map((i) => `<li>${i}</li>`).join("");
    document.getElementById("detailInclusions").innerHTML = tour.inclusions.map((i) => `<li>${i}</li>`).join("");
    document.getElementById("detailExclusions").innerHTML = tour.exclusions.map((i) => `<li>${i}</li>`).join("");

    const faqsEl = document.getElementById("detailFaqs");
    faqsEl.innerHTML = (tour.faqs || [])
      .map(
        (f, i) => `
        <div class="day-card">
          <button type="button" class="day-trigger" aria-expanded="${i === 0 ? "true" : "false"}">
            <span>${f.q}</span><span class="day-toggle">${i === 0 ? "−" : "+"}</span>
          </button>
          <div class="day-panel" ${i === 0 ? "" : "hidden"}>${f.a}</div>
        </div>
      `
      )
      .join("");
    faqsEl.addEventListener("click", (e) => {
      const tr = e.target.closest(".day-trigger");
      if (!tr) return;
      const exp = tr.getAttribute("aria-expanded") === "true";
      tr.setAttribute("aria-expanded", exp ? "false" : "true");
      tr.querySelector(".day-toggle").textContent = exp ? "+" : "−";
      tr.nextElementSibling.hidden = exp;
    });

    // Visual Departure City Cards, Years, Dates, Sharing & BOOK YOUR TRIP Sidebar
    const depKeys = Object.keys(tour.departures);
    const years = [...new Set(tour.batches.map((b) => b.split(" ").pop()))];
    const calcState = {
      dep: depKeys[0],
      year: years[0] || "2026",
      batch: tour.batches[0],
      transport: "AC Pushback / Tempo",
      sharing: "Quad",
      pax: 2,
      mode: "full",
      ref: "",
    };
    const SHARING_ADD = { Quad: 0, Triple: 1000, Twin: 2200 };

    const depCardsEl = document.getElementById("detailDepCards");
    const yearPillsEl = document.getElementById("detailYearPills");
    const batchPillsEl = document.getElementById("detailBatchPills");
    const transportPills = document.querySelectorAll("[data-transport]");
    const sharingPills = document.querySelectorAll("[data-side-share]");
    const modeBtns = document.querySelectorAll("[data-side-mode]");
    const paxInput = document.getElementById("sidePax");
    const refAlert = document.getElementById("sideRefAlert");

    function renderDepCards() {
      depCardsEl.innerHTML = depKeys
        .map((k, idx) => {
          const thumb = gallery[idx % gallery.length];
          const active = k === calcState.dep ? "is-active" : "";
          return `
            <button type="button" class="dep-visual-card ${active}" data-dep="${k}">
              <span class="dep-visual-card__check">✓</span>
              <img src="${thumb}" alt="${k}" class="dep-visual-card__img" onerror="this.onerror=null;this.src='${tour.fallbackImage || "./assets/pkg-saurashtra.svg"}'" />
              <strong>${k.replace("Ex-", "")}</strong>
              <small>${tour.days}D-${tour.nights}N</small>
              <span>${formatINR(tour.departures[k].price)}/p</span>
            </button>
          `;
        })
        .join("");
    }

    function renderDatePills() {
      yearPillsEl.innerHTML = years
        .map((y) => `<button type="button" class="date-pill ${y === calcState.year ? "is-active" : ""}" data-year="${y}">${y}</button>`)
        .join("");
      const matchingBatches = tour.batches.filter((b) => b.includes(calcState.year));
      const showBatches = matchingBatches.length ? matchingBatches : tour.batches;
      if (!showBatches.includes(calcState.batch)) calcState.batch = showBatches[0];
      batchPillsEl.innerHTML = showBatches
        .map((b) => `<button type="button" class="date-pill ${b === calcState.batch ? "is-active" : ""}" data-batch="${b}">${b}</button>`)
        .join("");
    }

    function getCalculated() {
      const rate = tour.departures[calcState.dep];
      const add = SHARING_ADD[calcState.sharing] || 0;
      const perPerson = rate.price + add;
      const total = perPerson * calcState.pax;
      const tokenAmt = Math.min(total, 2000 * calcState.pax);
      let payNow = total;
      if (calcState.mode === "token") payNow = tokenAmt;
      if (calcState.mode === "hold") payNow = 0;
      return { perPerson, total, tokenAmt, payNow, balance: Math.max(0, total - payNow) };
    }

    function syncSidebar() {
      const c = getCalculated();
      document.getElementById("sideBookTitle").textContent = tour.title;
      document.getElementById("sidePerPersonBadge").textContent = `${formatINR(c.perPerson)} /person`;
      document.getElementById("sumDepCity").textContent = calcState.dep;
      document.getElementById("sumBatchDate").textContent = calcState.batch;
      document.getElementById("sumDuration").textContent = `${tour.days}D - ${tour.nights}N`;
      document.getElementById("sumConfig").textContent = `${calcState.sharing} • ${calcState.transport}`;
      paxInput.value = calcState.pax;

      document.getElementById("amtFull").textContent = formatINR(c.total);
      document.getElementById("amtToken").textContent = formatINR(c.tokenAmt);

      transportPills.forEach((b) => b.classList.toggle("is-active", b.dataset.transport === calcState.transport));
      sharingPills.forEach((b) => b.classList.toggle("is-active", b.dataset.sideShare === calcState.sharing));
      modeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.sideMode === calcState.mode));

      // Package Cost Tab inside More Information
      const baseRate = tour.departures[calcState.dep].price;
      document.getElementById("infoPanelCost").innerHTML = `
        <p class="pkg-cost-heading">Package Cost — ${calcState.dep} (${calcState.transport})</p>
        <ul class="cost-list">
          <li><span>Quad Sharing (4 in a room)</span><strong>${formatINR(baseRate)} / person</strong></li>
          <li><span>Triple Sharing (3 in a room)</span><strong>${formatINR(baseRate + SHARING_ADD.Triple)} / person</strong></li>
          <li><span>Twin / Couple Sharing (2 in a room)</span><strong>${formatINR(baseRate + SHARING_ADD.Twin)} / person</strong></li>
          <li><span>Seat Lock Token Amount</span><strong style="color:var(--pine);">₹2,000 / person</strong></li>
        </ul>
      `;

      const loggedUser = getUser();
      const guestStr = loggedUser ? `Traveler: ${loggedUser.name || "Guest"} (+91 ${loggedUser.phone}) | ` : "";
      const refStr = calcState.ref ? `Ref: ${calcState.ref} | ` : "";
      const modeName = calcState.mode === "full" ? "Full Payment" : calcState.mode === "token" ? "₹2,000 Token/Pax" : "24h ₹0 Seat Hold";
      const waText = `Namaste Mojilo Travels! ${refStr}${guestStr}Tour: ${tour.title} | Batch: ${calcState.batch} | ${calcState.dep} | ${calcState.sharing} Sharing | ${calcState.pax} Pax | Mode: ${modeName} | Total: ${formatINR(c.total)} | Payable Now: ${formatINR(c.payNow)}.`;

      document.getElementById("sideWaBtn").href = buildWA(waText);
      document.getElementById("miniQueryWa").href = buildWA(`Namaste Mojilo Travels! Query about ${tour.title} (${calcState.dep}).`);

      // Mobile Sticky Booking Bar (ONLY present on tour.html)
      const tourMobBar = document.getElementById("tourMobileStickyBar");
      if (tourMobBar) {
        tourMobBar.innerHTML = `
          <div class="tour-mob-price">
            <span>Starting From</span>
            <strong>${formatINR(c.perPerson)} <small>/p</small></strong>
          </div>
          <button type="button" class="btn btn--outline btn--sm" id="tourMobPdfBtn">Get PDF</button>
          <a href="#bookTripCard" class="btn btn--whatsapp btn--sm">Proceed to Book</a>
        `;
        const mobPdf = document.getElementById("tourMobPdfBtn");
        if (mobPdf) mobPdf.addEventListener("click", triggerPdfPrint);
      }
    }

    function saveBookingToAccount(activeUser) {
      const c = getCalculated();
      calcState.ref = `MJL-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const statusMap = { full: "Confirmed (Full Paid)", token: "Token Locked (₹2,000/p)", hold: "24h Seat Hold (₹0)" };

      addBookingRecord({
        ref: calcState.ref,
        phone: activeUser.phone,
        travelerName: activeUser.name || `+91 ${activeUser.phone}`,
        slug: tour.slug,
        title: tour.title,
        image: tour.image,
        location: tour.location,
        departure: calcState.dep,
        batch: calcState.batch,
        sharing: calcState.sharing,
        pax: calcState.pax,
        payMode: calcState.mode,
        status: statusMap[calcState.mode],
        total: c.total,
        payNow: c.payNow,
        balance: c.balance,
        createdAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      });

      refAlert.hidden = false;
      refAlert.innerHTML = `<strong>Booking Saved!</strong> Ref: <strong>${calcState.ref}</strong> • <a href="./account.html" style="text-decoration:underline;font-weight:700;">Manage in My Account →</a>`;
      syncSidebar();
    }

    depCardsEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-dep]");
      if (!b) return;
      calcState.dep = b.dataset.dep;
      renderDepCards();
      syncSidebar();
    });
    yearPillsEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-year]");
      if (!b) return;
      calcState.year = b.dataset.year;
      renderDatePills();
      syncSidebar();
    });
    batchPillsEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-batch]");
      if (!b) return;
      calcState.batch = b.dataset.batch;
      renderDatePills();
      syncSidebar();
    });
    transportPills.forEach((b) => b.addEventListener("click", () => { calcState.transport = b.dataset.transport; syncSidebar(); }));
    sharingPills.forEach((b) => b.addEventListener("click", () => { calcState.sharing = b.dataset.sideShare; syncSidebar(); }));
    modeBtns.forEach((b) => b.addEventListener("click", () => { calcState.mode = b.dataset.sideMode; syncSidebar(); }));
    document.getElementById("sideMinus").addEventListener("click", () => { if (calcState.pax > 1) { calcState.pax -= 1; syncSidebar(); } });
    document.getElementById("sidePlus").addEventListener("click", () => { if (calcState.pax < 30) { calcState.pax += 1; syncSidebar(); } });

    document.getElementById("sideLockBtn").addEventListener("click", () => {
      const loggedUser = getUser();
      if (loggedUser) {
        saveBookingToAccount(loggedUser);
      } else {
        openLoginModal("", (newUser) => {
          saveBookingToAccount(newUser);
        });
      }
    });

    function triggerPdfPrint() {
      itineraryEl.querySelectorAll(".day-trigger").forEach((tr) => {
        tr.setAttribute("aria-expanded", "true");
        tr.nextElementSibling.hidden = false;
      });
      window.print();
    }
    document.getElementById("downloadPdfHeroBtn").addEventListener("click", triggerPdfPrint);
    document.getElementById("downloadPdfSideBtn").addEventListener("click", triggerPdfPrint);

    // Still Got Queries -> Request Call Back Modal
    const cbModal = document.getElementById("callbackModal");
    const cbOpenBtn = document.getElementById("openCallbackBtn");
    const cbCloseBtn = document.getElementById("cbCloseBtn");
    const cbForm = document.getElementById("callbackForm");
    const cbSuccess = document.getElementById("cbSuccessMsg");
    if (cbOpenBtn && cbModal) {
      cbOpenBtn.addEventListener("click", () => {
        const u = getUser();
        if (u) {
          document.getElementById("cbName").value = u.name || "";
          document.getElementById("cbPhone").value = u.phone || "";
        }
        cbSuccess.hidden = true;
        cbModal.hidden = false;
        document.body.style.overflow = "hidden";
      });
      cbCloseBtn.addEventListener("click", () => { cbModal.hidden = true; document.body.style.overflow = ""; });
      cbModal.addEventListener("click", (e) => { if (e.target === cbModal) { cbModal.hidden = true; document.body.style.overflow = ""; } });
      cbForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("cbName").value.trim();
        const phone = document.getElementById("cbPhone").value.trim();
        const slot = document.getElementById("cbSlot").value;
        cbSuccess.hidden = false;
        cbSuccess.innerHTML = `Call Back scheduled for <strong>${name}</strong> (+91 ${phone}) — <strong>${slot}</strong>. <a href="${buildWA(`Namaste Mojilo Travels! Requesting Call Back (${slot}) for ${tour.title}. Name: ${name}, Phone: ${phone}`)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">Also ping on WhatsApp →</a>`;
      });
    }

    renderDepCards();
    renderDatePills();
    syncSidebar();

    // Recommended Trips Rail
    const relatedEl = document.getElementById("relatedToursGrid");
    if (relatedEl) {
      const related = TOURS.filter((t) => t.slug !== tour.slug && t.category === tour.category)
        .concat(TOURS.filter((t) => t.slug !== tour.slug && t.category !== tour.category))
        .slice(0, 6);
      relatedEl.innerHTML = related.map(renderCleanCard).join("");
      attachRailButtons(document);
    }
  }

  /* ------------------------------------------------------------------------
     6. User Account Dashboard (account.html)
     ------------------------------------------------------------------------ */
  function initAccountPage() {
    const accountRoot = document.getElementById("accountRoot");
    if (!accountRoot) return;

    const user = getUser();
    const guestGate = document.getElementById("accountGuestGate");
    const loggedView = document.getElementById("accountLoggedView");

    if (!user) {
      guestGate.hidden = false;
      loggedView.hidden = true;
      document.getElementById("accountGateLoginBtn").addEventListener("click", () => {
        openLoginModal("", () => window.location.reload());
      });
      return;
    }

    guestGate.hidden = true;
    loggedView.hidden = false;

    // Populate Header, Avatar, Profile Completeness & Form
    const getInitials = (nm) => {
      if (!nm) return "MJ";
      const parts = nm.trim().split(/\s+/);
      return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : parts[0].slice(0, 2).toUpperCase();
    };
    const accAvatar = document.getElementById("accAvatar");
    const accSummaryEl = document.getElementById("accProfileSummary");
    const accEditQuick = document.getElementById("accEditProfileQuick");
    const pctText = document.getElementById("accProfilePct");
    const pctBar = document.getElementById("accProfileBar");

    function renderProfileSummary(u) {
      if (accAvatar) accAvatar.textContent = getInitials(u.name);
      document.getElementById("accGreeting").textContent = `Welcome, ${u.name || "+91 " + u.phone}`;
      document.getElementById("accSub").textContent = `+91 ${u.phone} • Boarding: ${u.city || "Vadodara"} • Member since ${u.joinedAt || "Today"}`;

      const checks = [Boolean(u.phone), Boolean(u.name), Boolean(u.city), Boolean(u.email), Boolean(u.emergencyPhone), Boolean(u.idNum)];
      const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
      if (pctText) pctText.textContent = `${pct}% Complete`;
      if (pctBar) pctBar.style.width = `${pct}%`;

      if (accSummaryEl) {
        accSummaryEl.innerHTML = `
          <div class="acc-summary-row"><span>Full Name</span><strong>${u.name || "Not added"}</strong></div>
          <div class="acc-summary-row"><span>Mobile</span><strong>+91 ${u.phone}</strong></div>
          <div class="acc-summary-row"><span>Boarding City</span><strong>${u.city || "Vadodara"}</strong></div>
          <div class="acc-summary-row"><span>Email</span><strong>${u.email || "Not added"}</strong></div>
          <div class="acc-summary-row"><span>Emergency Contact</span><strong>${u.emergencyPhone || "Not added"}</strong></div>
          <div class="acc-summary-row"><span>Meal Preference</span><strong>${u.mealPref || "Pure Veg"}</strong></div>
          <div class="acc-summary-row"><span>ID Reference</span><strong>${u.idNum ? `${u.idType || "Aadhaar"} (${u.idNum})` : "Not added"}</strong></div>
          <div class="acc-summary-row"><span>Senior Priority</span><strong>${u.seniorCitizen ? "Yes (Enabled)" : "Standard"}</strong></div>
        `;
      }
    }

    renderProfileSummary(user);

    const incompleteBanner = document.getElementById("accIncompleteBanner");
    const completeNowBtn = document.getElementById("accCompleteNowBtn");
    if (incompleteBanner) {
      incompleteBanner.hidden = Boolean(user.profileComplete && user.name && user.email);
    }

    const profName = document.getElementById("profName");
    const profPhone = document.getElementById("profPhone");
    const profEmail = document.getElementById("profEmail");
    const profCity = document.getElementById("profCity");
    const profEmergency = document.getElementById("profEmergency");
    const profMeal = document.getElementById("profMeal");
    const profIdType = document.getElementById("profIdType");
    const profIdNum = document.getElementById("profIdNum");
    const profSenior = document.getElementById("profSenior");
    const profNotes = document.getElementById("profNotes");

    profName.value = user.name || "";
    profPhone.value = user.phone || "";
    profEmail.value = user.email || "";
    profCity.value = user.city || "Vadodara";
    if (profEmergency) profEmergency.value = user.emergencyPhone || "";
    profMeal.value = user.mealPref || "Pure Veg";
    if (profIdType) profIdType.value = user.idType || "Aadhaar Card";
    if (profIdNum) profIdNum.value = user.idNum || "";
    if (profSenior) profSenior.checked = Boolean(user.seniorCitizen);
    if (profNotes) profNotes.value = user.notes || "";

    document.getElementById("accountProfileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const updated = {
        ...getUser(),
        name: profName.value.trim(),
        email: profEmail.value.trim(),
        city: profCity.value,
        emergencyPhone: profEmergency ? profEmergency.value.trim() : "",
        mealPref: profMeal.value,
        idType: profIdType ? profIdType.value : "Aadhaar Card",
        idNum: profIdNum ? profIdNum.value.trim() : "",
        seniorCitizen: profSenior ? profSenior.checked : false,
        notes: profNotes ? profNotes.value.trim() : "",
        profileComplete: Boolean(profName.value.trim()),
      };
      saveUser(updated);
      refreshHeaderAccountUI();
      if (incompleteBanner) incompleteBanner.hidden = Boolean(updated.profileComplete && updated.email);
      renderProfileSummary(updated);
      const msg = document.getElementById("profSavedMsg");
      msg.hidden = false;
      setTimeout(() => (msg.hidden = true), 3000);
    });

    const openProfileTab = () => {
      const btn = document.querySelector('[data-acc-tab="profile"]');
      if (btn) btn.click();
      profName.focus();
    };
    if (completeNowBtn) completeNowBtn.addEventListener("click", openProfileTab);
    if (accEditQuick) accEditQuick.addEventListener("click", openProfileTab);

    document.getElementById("accountLogoutBtn").addEventListener("click", () => {
      logoutUser();
      window.location.reload();
    });

    // Account Tabs (Bookings / Saved / Profile)
    const tabBtns = document.querySelectorAll("[data-acc-tab]");
    const panels = document.querySelectorAll("[data-acc-panel]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.accTab;
        tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        panels.forEach((p) => (p.hidden = p.dataset.accPanel !== key));
      });
    });

    // Bookings Search, Filtering & Structured Cards
    const bookingsEl = document.getElementById("accBookingsList");
    const statusFilterBtns = document.querySelectorAll("[data-bk-filter]");
    const searchInput = document.getElementById("accBookingSearch");
    let bkFilter = "all";
    let bkQuery = "";

    function renderBookings() {
      const activeUser = getUser() || user;
      const all = getBookings().filter((b) => b.phone === activeUser.phone || !b.phone);
      const list = all.filter((b) => {
        if (bkFilter === "hold" && !b.status.includes("Hold")) return false;
        if (bkFilter === "confirmed" && !(b.status.includes("Confirmed") || b.status.includes("Token"))) return false;
        if (bkFilter === "cancelled" && b.status !== "Cancelled") return false;
        if (bkQuery) {
          const hay = `${b.ref} ${b.title} ${b.departure} ${b.batch}`.toLowerCase();
          if (!hay.includes(bkQuery)) return false;
        }
        return true;
      });

      document.getElementById("accBookingCount").textContent = `${all.length} Booking${all.length === 1 ? "" : "s"}`;
      const kpiTotal = document.getElementById("kpiTotalBk");
      const kpiConf = document.getElementById("kpiConfirmedBk");
      const kpiHold = document.getElementById("kpiHoldBk");
      const kpiSaved = document.getElementById("kpiSavedBk");
      if (kpiTotal) kpiTotal.textContent = all.length;
      if (kpiConf) kpiConf.textContent = all.filter((b) => b.status.includes("Confirmed") || b.status.includes("Token")).length;
      if (kpiHold) kpiHold.textContent = all.filter((b) => b.status.includes("Hold")).length;
      if (kpiSaved) kpiSaved.textContent = getWishlist().length;

      if (list.length === 0) {
        bookingsEl.innerHTML = `
          <div class="detail-box" style="text-align:center;">
            <h3 style="margin:0 0 6px;font-family:var(--font-display);">No matching bookings found</h3>
            <p style="margin:0 0 14px;color:var(--muted);font-size:0.88rem;">Explore our 39 Gujarat, Himalayan &amp; International tours and lock a seat with ₹2,000 token or ₹0 24-hour hold.</p>
            <a href="./tours.html" class="btn btn--primary btn--sm">Browse All Tours</a>
          </div>
        `;
        return;
      }

      bookingsEl.innerHTML = list
        .map((b) => {
          const badgeClass = b.status === "Cancelled" ? "badge--coral" : b.status.includes("Hold") ? "badge--gold" : "badge--green";
          const waMsg = `Namaste Mojilo Travels! Query regarding Booking Ref ${b.ref} (${b.title}, Batch ${b.batch}, ${b.pax} Pax).`;
          const linkedTour = TOURS.find((t) => t.slug === b.slug);
          const fb = (linkedTour && linkedTour.fallbackImage) || "./assets/pkg-saurashtra.svg";
          const balanceAmt = typeof b.balance === "number" ? b.balance : Math.max(0, (b.total || 0) - (b.payNow || 0));
          return `
            <article class="detail-box booking-row-card">
              <img src="${b.image}" alt="${b.title}" class="booking-row-card__img" onerror="this.onerror=null;this.src='${fb}'" />
              <div style="min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <span style="font-size:0.78rem;font-weight:700;color:var(--sapphire);">Ref: ${b.ref} • Booked ${b.createdAt}</span>
                  <span class="badge ${badgeClass}">${b.status}</span>
                </div>
                <h3 style="margin:0 0 4px;font-family:var(--font-display);font-size:1.05rem;">
                  <a href="./tour.html?slug=${encodeURIComponent(b.slug)}">${b.title}</a>
                </h3>

                <div class="booking-meta-grid">
                  <div class="booking-meta-cell">
                    <span>Departure Hub</span>
                    <strong>${b.departure}</strong>
                  </div>
                  <div class="booking-meta-cell">
                    <span>Batch Date</span>
                    <strong>${b.batch}</strong>
                  </div>
                  <div class="booking-meta-cell">
                    <span>Room &amp; Guests</span>
                    <strong>${b.sharing} Sharing • ${b.pax} Pax</strong>
                  </div>
                  <div class="booking-meta-cell">
                    <span>Total &amp; Paid</span>
                    <strong>${formatINR(b.total)} <small style="font-weight:500;color:var(--pine);">(Paid: ${formatINR(b.payNow)}${balanceAmt > 0 ? ` • Bal: ${formatINR(balanceAmt)}` : ""})</small></strong>
                  </div>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn btn--primary btn--sm js-view-voucher" data-ref="${b.ref}">Download Voucher</button>
                  <a href="./tour.html?slug=${encodeURIComponent(b.slug)}" class="btn btn--outline btn--sm">View Tour</a>
                  <a href="${buildWA(waMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">WhatsApp</a>
                  ${b.status.includes("Hold") ? `<button type="button" class="btn btn--gold btn--sm js-upgrade-bk" data-ref="${b.ref}">Lock with ₹2,000 Token</button>` : ""}
                  ${b.status !== "Cancelled" ? `<button type="button" class="btn btn--outline btn--sm js-cancel-bk" data-ref="${b.ref}">Cancel</button>` : ""}
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    statusFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        bkFilter = btn.dataset.bkFilter;
        statusFilterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderBookings();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        bkQuery = searchInput.value.trim().toLowerCase();
        renderBookings();
      });
    }

    const vModal = document.getElementById("voucherModal");
    const vClose = document.getElementById("voucherCloseBtn");
    const vPrint = document.getElementById("voucherPrintBtn");
    if (vClose && vModal) {
      vClose.addEventListener("click", () => { vModal.hidden = true; document.body.style.overflow = ""; });
      vModal.addEventListener("click", (e) => { if (e.target === vModal) { vModal.hidden = true; document.body.style.overflow = ""; } });
    }
    if (vPrint) vPrint.addEventListener("click", () => window.print());

    bookingsEl.addEventListener("click", (e) => {
      const voucherBtn = e.target.closest(".js-view-voucher");
      const cancelBtn = e.target.closest(".js-cancel-bk");
      const upgBtn = e.target.closest(".js-upgrade-bk");
      const list = getBookings();

      if (voucherBtn && vModal) {
        const b = list.find((x) => x.ref === voucherBtn.dataset.ref);
        if (!b) return;
        const activeUser = getUser() || user;
        const bal = typeof b.balance === "number" ? b.balance : Math.max(0, (b.total || 0) - (b.payNow || 0));
        document.getElementById("voucherModalTitle").textContent = b.title;
        const badge = document.getElementById("vStatusBadge");
        badge.textContent = b.status;
        badge.className = `badge ${b.status === "Cancelled" ? "badge--coral" : b.status.includes("Hold") ? "badge--gold" : "badge--green"}`;
        document.getElementById("voucherDetailsGrid").innerHTML = `
          <div class="booking-meta-cell"><span>Booking Ref</span><strong>${b.ref}</strong></div>
          <div class="booking-meta-cell"><span>Lead Traveler</span><strong>${activeUser.name || "Guest"} (+91 ${activeUser.phone})</strong></div>
          <div class="booking-meta-cell"><span>Departure &amp; Batch</span><strong>${b.departure} • ${b.batch}</strong></div>
          <div class="booking-meta-cell"><span>Room &amp; Pax</span><strong>${b.sharing} Sharing • ${b.pax} Travelers</strong></div>
          <div class="booking-meta-cell"><span>Total Package</span><strong>${formatINR(b.total)}</strong></div>
          <div class="booking-meta-cell"><span>Paid / Balance Due</span><strong>${formatINR(b.payNow)} / ${formatINR(bal)}</strong></div>
        `;
        document.getElementById("voucherTravelerNote").innerHTML = `
          <strong>Meal Preference:</strong> ${activeUser.mealPref || "Pure Veg"} &nbsp;•&nbsp;
          <strong>Senior Assistance:</strong> ${activeUser.seniorCitizen ? "Requested" : "Standard"}<br>
          <span style="display:inline-block;margin-top:4px;">Support: +91 95370 35333 / +91 86909 01018 (Mon–Sun, 9:30 AM – 8:30 PM)</span>
        `;
        document.getElementById("voucherWaBtn").href = buildWA(`Namaste Mojilo Travels! Sharing Booking Voucher ${b.ref} for ${b.title} (${b.batch}, ${b.pax} Pax).`);
        vModal.hidden = false;
        document.body.style.overflow = "hidden";
      } else if (cancelBtn) {
        const item = list.find((x) => x.ref === cancelBtn.dataset.ref);
        if (item) { item.status = "Cancelled"; saveBookings(list); renderBookings(); }
      } else if (upgBtn) {
        const item = list.find((x) => x.ref === upgBtn.dataset.ref);
        if (item) {
          item.status = "Token Locked (₹2,000/p)";
          item.payNow = Math.min(item.total, 2000 * item.pax);
          item.balance = Math.max(0, item.total - item.payNow);
          saveBookings(list);
          renderBookings();
        }
      }
    });

    // Wishlist Tab (with instant Remove option)
    const wishEl = document.getElementById("accWishlistGrid");
    function renderSavedWishlist() {
      if (!wishEl) return;
      const wishSlugs = getWishlist();
      const wishTours = TOURS.filter((t) => wishSlugs.includes(t.slug));
      wishEl.innerHTML = wishTours.length
        ? wishTours
            .map(
              (t) => `
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${renderCleanCard(t)}
                <button type="button" class="btn btn--outline btn--sm js-remove-wish" data-slug="${t.slug}">Remove from Saved</button>
              </div>
            `
            )
            .join("")
        : `<div class="detail-box" style="grid-column:1 / -1;text-align:center;"><p style="margin:0 0 12px;color:var(--muted);">No saved tours yet. Tap <strong>♡ Save Tour</strong> on any package detail page.</p><a href="./tours.html" class="btn btn--primary btn--sm">Browse All Tours</a></div>`;
    }
    if (wishEl) {
      wishEl.addEventListener("click", (e) => {
        const rm = e.target.closest(".js-remove-wish");
        if (!rm) return;
        toggleWishlist(rm.dataset.slug);
        renderSavedWishlist();
        renderBookings();
      });
    }

    renderSavedWishlist();
    renderBookings();
  }

  /* ------------------------------------------------------------------------
     7. Blog Page (blog.html), Gallery (gallery.html), Contact (contact.html)
     ------------------------------------------------------------------------ */
  function initBlogPage() {
    const grid = document.getElementById("blogGrid");
    if (!grid) return;

    const tabs = document.querySelectorAll("[data-blog-cat]");
    let cat = "all";

    const renderBlogCard = (b) => {
      const href = `./blog-detail.html?slug=${encodeURIComponent(b.slug)}`;
      const fb = b.fallbackImage || "./assets/pkg-saurashtra.svg";
      return `
        <article class="blog-card">
          <a href="${href}" aria-label="${b.title}">
            <img src="${b.image}" alt="${b.title}" class="blog-card__img" loading="lazy" onerror="this.onerror=null;this.src='${fb}'" />
          </a>
          <div class="blog-card__body">
            <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--muted);">
              <span class="badge badge--soft-blue">${b.category}</span>
              <span>${b.date} • ${b.readTime}</span>
            </div>
            <h3><a href="${href}">${b.title}</a></h3>
            <p>${b.excerpt}</p>
            <a href="${href}" class="btn btn--outline btn--sm" style="align-self:flex-start;margin-top:auto;">Read Full Article →</a>
          </div>
        </article>
      `;
    };

    function renderBlogs() {
      const list = BLOGS.filter((b) => cat === "all" || b.category === cat);
      tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.blogCat === cat));
      grid.innerHTML = list.map(renderBlogCard).join("");
    }

    tabs.forEach((t) => t.addEventListener("click", () => { cat = t.dataset.blogCat; renderBlogs(); }));
    renderBlogs();
  }

  function initBlogDetailPage() {
    const main = document.getElementById("blogDetailMain");
    if (!main) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");
    const art = BLOGS.find((b) => b.slug === slug) || BLOGS[0];
    if (!art) return;

    document.title = `${art.title} | Mojilo Travel Blog`;
    document.getElementById("blogDetailCrumb").textContent = art.title;
    document.getElementById("bdCategory").textContent = art.category;
    document.getElementById("bdMeta").textContent = `${art.date} • ${art.readTime}`;
    document.getElementById("bdAuthor").textContent = `By ${art.author || "Mojilo Travel Desk"}`;
    document.getElementById("bdTitle").textContent = art.title;
    document.getElementById("bdExcerpt").textContent = art.excerpt;

    const imgEl = document.getElementById("bdImage");
    imgEl.src = art.image;
    imgEl.alt = art.title;
    imgEl.onerror = function () {
      this.onerror = null;
      this.src = art.fallbackImage || "./assets/pkg-saurashtra.svg";
    };

    document.getElementById("bdBody").innerHTML = (art.body || []).map((p) => `<p>${p}</p>`).join("");

    const takeaways = art.takeaways || [];
    const twWrap = document.getElementById("bdTakeawaysWrap");
    if (takeaways.length) {
      document.getElementById("bdTakeaways").innerHTML = takeaways.map((t) => `<li>${t}</li>`).join("");
      twWrap.hidden = false;
    } else {
      twWrap.hidden = true;
    }

    const relTour = art.relatedTourSlug ? TOURS.find((t) => t.slug === art.relatedTourSlug) : null;
    const relWrap = document.getElementById("bdRelatedTourWrap");
    if (relTour && relWrap) {
      const rImg = document.getElementById("bdRelTourImg");
      rImg.src = relTour.image;
      rImg.alt = relTour.title;
      rImg.onerror = function () {
        this.onerror = null;
        this.src = relTour.fallbackImage || "./assets/pkg-saurashtra.svg";
      };
      document.getElementById("bdRelTourTitle").textContent = relTour.title;
      document.getElementById("bdRelTourMeta").textContent = `${relTour.durationBadge} • ${relTour.location} • Starting ${formatINR(relTour.basePrice)}/p`;
      document.getElementById("bdRelTourLink").href = `./tour.html?slug=${encodeURIComponent(relTour.slug)}`;
      relWrap.hidden = false;
    }

    const waBtn = document.getElementById("bdWaBtn");
    if (waBtn) {
      waBtn.href = buildWA(`Namaste Mojilo Travels! I just read "${art.title}" and would like tour details.`);
    }

    const others = BLOGS.filter((b) => b.slug !== art.slug);
    const sideLinks = document.getElementById("bdSidebarLinks");
    if (sideLinks) {
      sideLinks.innerHTML = others
        .slice(0, 4)
        .map(
          (b) => `
          <a href="./blog-detail.html?slug=${encodeURIComponent(b.slug)}" class="ai-tour-link" style="margin-top:0;">
            <strong>${b.title}</strong>
            <span>${b.category} • ${b.readTime}</span>
          </a>
        `
        )
        .join("");
    }

    const relGrid = document.getElementById("relatedBlogsGrid");
    if (relGrid) {
      relGrid.innerHTML = others
        .slice(0, 3)
        .map((b) => {
          const href = `./blog-detail.html?slug=${encodeURIComponent(b.slug)}`;
          const fb = b.fallbackImage || "./assets/pkg-saurashtra.svg";
          return `
            <article class="blog-card">
              <a href="${href}">
                <img src="${b.image}" alt="${b.title}" class="blog-card__img" loading="lazy" onerror="this.onerror=null;this.src='${fb}'" />
              </a>
              <div class="blog-card__body">
                <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--muted);">
                  <span class="badge badge--soft-blue">${b.category}</span>
                  <span>${b.date}</span>
                </div>
                <h3><a href="${href}">${b.title}</a></h3>
                <p>${b.excerpt}</p>
                <a href="${href}" class="btn btn--outline btn--sm" style="align-self:flex-start;margin-top:auto;">Read Full Article →</a>
              </div>
            </article>
          `;
        })
        .join("");
    }
  }

  function initGalleryPage() {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;

    const tabs = document.querySelectorAll("[data-gal-cat]");
    let cat = "all";
    let currentItems = GALLERY;
    let lbIndex = 0;

    function renderGallery() {
      currentItems = GALLERY.filter((g) => cat === "all" || g.category === cat);
      tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.galCat === cat));
      grid.innerHTML = currentItems
        .map(
          (g, idx) => `
          <button type="button" class="gallery-item" data-gal-idx="${idx}" aria-label="View ${g.title}">
            <img src="${g.src}" alt="${g.title}" loading="lazy" onerror="this.onerror=null;this.src='${g.fallbackSrc || "./assets/pkg-saurashtra.svg"}'" />
            <div class="gallery-item__cap">
              <strong style="font-size:0.88rem;font-family:var(--font-display);">${g.title}</strong>
              <span style="font-size:0.72rem;opacity:0.84;">${g.location}</span>
            </div>
          </button>
        `
        )
        .join("");
    }

    tabs.forEach((t) => t.addEventListener("click", () => { cat = t.dataset.galCat; renderGallery(); }));

    const lb = document.getElementById("galleryLightbox");
    function showLb(idx) {
      lbIndex = (idx + currentItems.length) % currentItems.length;
      const item = currentItems[lbIndex];
      const lbImg = document.getElementById("lbImg");
      lbImg.src = item.src;
      lbImg.onerror = function () { this.onerror = null; this.src = item.fallbackSrc || "./assets/pkg-saurashtra.svg"; };
      document.getElementById("lbTitle").textContent = `${item.title} — ${item.location}`;
      lb.hidden = false;
      document.body.style.overflow = "hidden";
    }

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-gal-idx]");
      if (btn) showLb(Number(btn.dataset.galIdx));
    });

    document.getElementById("lbClose").addEventListener("click", () => { lb.hidden = true; document.body.style.overflow = ""; });
    document.getElementById("lbPrev").addEventListener("click", () => showLb(lbIndex - 1));
    document.getElementById("lbNext").addEventListener("click", () => showLb(lbIndex + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) { lb.hidden = true; document.body.style.overflow = ""; } });

    renderGallery();
  }

  function initContactPage() {
    const form = document.getElementById("contactPageForm");
    if (!form) return;

    const mapFrame = document.getElementById("officeMapFrame");
    const mapBtns = document.querySelectorAll("[data-map-loc]");
    const MAPS = {
      vadodara: "https://maps.google.com/maps?q=Akshar%20Pavallion%20Vasna%20Bhayli%20Main%20Rd%20Vadodara%20Gujarat%20391410&t=&z=15&ie=UTF8&iwloc=&output=embed",
      veraval: "https://maps.google.com/maps?q=Veraval%20Somnath%20Gujarat&t=&z=13&ie=UTF8&iwloc=&output=embed",
    };

    mapBtns.forEach((b) => {
      b.addEventListener("click", () => {
        mapBtns.forEach((x) => x.classList.toggle("is-active", x === b));
        if (mapFrame) mapFrame.src = MAPS[b.dataset.mapLoc];
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("cntName").value.trim();
      const phone = document.getElementById("cntPhone").value.trim();
      const branch = document.getElementById("cntBranch").value;
      const msg = document.getElementById("cntMsg").value.trim();

      const fb = document.getElementById("cntFeedback");
      fb.hidden = false;
      fb.innerHTML = `Thank you, <strong>${name}</strong>! Your message for our <strong>${branch}</strong> desk is ready. <a href="${buildWA(`Namaste Mojilo Travels (${branch})! Name: ${name} (${phone}) | Query: ${msg}`)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">Send directly on WhatsApp →</a>`;
    });
  }

  /* ------------------------------------------------------------------------
     8. Tickets Desk & Custom Trip Builder
     ------------------------------------------------------------------------ */
  function initTicketsPage() {
    const deskForm = document.getElementById("ticketsPageForm");
    if (!deskForm) return;
    const CONFIG = {
      taxi: { label: "Taxi & Tempo Traveller", from: "Vadodara", to: "Somnath – Dwarka – Diu", optLabel: "Select Vehicle", options: ["Sedan (Swift Dzire - 4 Seater)", "SUV (Ertiga - 6 Seater)", "Innova Crysta (7 Seater)", "17-Seater AC Tempo Traveller", "26-Seater Maharaja Tempo Traveller"] },
      flight: { label: "Flight Tickets", from: "Ahmedabad (AMD) / Vadodara (BDQ)", to: "Delhi / Srinagar / Dubai", optLabel: "Cabin & Fare Type", options: ["Economy Saver (Domestic)", "Economy Flexi", "Group Airfare (10+ Pax)", "International Return Fare"] },
      train: { label: "Train Bookings", from: "Vadodara Jn (BRC)", to: "Veraval (VRL) / Haridwar / Delhi", optLabel: "Class Preference", options: ["2AC (Two Tier AC)", "3AC (Three Tier AC)", "3E (AC 3 Economy)", "Sleeper Class (SL)", "Vande Bharat Chair Car"] },
      bus: { label: "AC Bus & Group Coach", from: "Vadodara / Ahmedabad", to: "Somnath / Udaipur / Mount Abu / Manali", optLabel: "Coach Type", options: ["2x1 AC Sleeper Berth", "2x2 AC Volvo Seater", "35-Seater Luxury AC Bus", "45-Seater Volvo Charter"] },
    };

    const params = new URLSearchParams(window.location.search);
    let currentTab = CONFIG[params.get("tab")] ? params.get("tab") : "taxi";
    let tripMode = "Round Trip";
    const tabs = document.querySelectorAll("[data-ticket-tab]");
    const modeBtns = document.querySelectorAll("[data-trip-mode]");
    const fromIn = document.getElementById("tkFrom");
    const toIn = document.getElementById("tkTo");
    const swapBtn = document.getElementById("tkSwapBtn");
    const dateIn = document.getElementById("tkDate");
    const retWrap = document.getElementById("tkReturnWrap");
    const retIn = document.getElementById("tkReturnDate");
    const optSel = document.getElementById("tkOption");
    const optLbl = document.getElementById("tkOptLabel");
    const paxIn = document.getElementById("tkPax");
    const phoneIn = document.getElementById("tkGuestPhone");
    const notesIn = document.getElementById("tkNotes");
    const quickWrap = document.getElementById("tkQuickRoutes");
    const previewEl = document.getElementById("tkPreview");

    const d = new Date();
    d.setDate(d.getDate() + 7);
    dateIn.value = d.toISOString().split("T")[0];
    if (retIn) {
      const rd = new Date(d);
      rd.setDate(rd.getDate() + 3);
      retIn.value = rd.toISOString().split("T")[0];
    }

    function setTab(key) {
      currentTab = key;
      const c = CONFIG[key];
      tabs.forEach((b) => b.classList.toggle("is-active", b.dataset.ticketTab === key));
      fromIn.value = c.from;
      toIn.value = c.to;
      optLbl.textContent = c.optLabel;
      optSel.innerHTML = c.options.map((o) => `<option value="${o}">${o}</option>`).join("");
      updatePreview();
    }

    function buildMsg() {
      const c = CONFIG[currentTab];
      const retStr = tripMode === "Round Trip" && retIn && retIn.value ? ` | Return: ${retIn.value}` : "";
      const phoneStr = phoneIn && phoneIn.value.trim() ? ` | Callback: ${phoneIn.value.trim()}` : "";
      const extra = notesIn.value.trim() ? ` | Notes: ${notesIn.value.trim()}` : "";
      return `Namaste Mojilo Travels! ${c.label} (${tripMode}): From ${fromIn.value} to ${toIn.value} on ${dateIn.value}${retStr} | ${optSel.value} | Passengers: ${paxIn.value}${phoneStr}${extra}`;
    }

    function updatePreview() { previewEl.textContent = buildMsg(); }
    tabs.forEach((b) => b.addEventListener("click", () => setTab(b.dataset.ticketTab)));
    modeBtns.forEach((b) => {
      b.addEventListener("click", () => {
        tripMode = b.dataset.tripMode || "Round Trip";
        modeBtns.forEach((x) => x.classList.toggle("is-active", x === b));
        if (retWrap) retWrap.hidden = tripMode === "One Way";
        updatePreview();
      });
    });
    if (swapBtn) {
      swapBtn.addEventListener("click", () => {
        const tmp = fromIn.value;
        fromIn.value = toIn.value;
        toIn.value = tmp;
        updatePreview();
      });
    }
    if (quickWrap) {
      quickWrap.addEventListener("click", (e) => {
        const pill = e.target.closest("[data-qfrom]");
        if (!pill) return;
        quickWrap.querySelectorAll(".date-pill").forEach((p) => p.classList.toggle("is-active", p === pill));
        fromIn.value = pill.dataset.qfrom;
        toIn.value = pill.dataset.qto;
        updatePreview();
      });
    }
    [fromIn, toIn, dateIn, retIn, optSel, paxIn, phoneIn, notesIn].filter(Boolean).forEach((el) => {
      el.addEventListener("input", updatePreview);
      el.addEventListener("change", updatePreview);
    });
    deskForm.addEventListener("submit", (e) => { e.preventDefault(); window.open(buildWA(buildMsg()), "_blank", "noopener,noreferrer"); });
    setTab(currentTab);
  }

  function initCustomTripPage() {
    const form = document.getElementById("customPageForm");
    if (!form) return;

    const styleIn = document.getElementById("cpStyle");
    const destIn = document.getElementById("cpDest");
    const depIn = document.getElementById("cpDep");
    const nightsIn = document.getElementById("cpNights");
    const nightsTxt = document.getElementById("cpNightsTxt");
    const paxIn = document.getElementById("cpPax");
    const nameIn = document.getElementById("cpName");
    const phoneIn = document.getElementById("cpPhone");
    const rangeEl = document.getElementById("cpRange");
    const perEl = document.getElementById("cpPerPax");
    const feedbackEl = document.getElementById("cpFeedback");

    const TIERS = {
      budget: { label: "Budget Deluxe + Pure Veg", min: 2100, max: 2600 },
      premium: { label: "3★ / 4★ + Pure Veg / Jain", min: 2900, max: 3600 },
      luxury: { label: "Luxury Heritage & 5★", min: 4800, max: 6200 },
    };

    function calc() {
      const n = Math.max(2, Number(nightsIn.value) || 5);
      const pax = Math.max(1, Number(paxIn.value) || 4);
      const tierKey = document.querySelector('input[name="cpTier"]:checked')?.value || "premium";
      const tier = TIERS[tierKey];
      const disc = pax >= 10 ? 0.85 : pax >= 6 ? 0.92 : pax === 1 ? 1.25 : 1;
      const pMin = Math.round((n * tier.min * disc) / 100) * 100;
      const pMax = Math.round((n * tier.max * disc) / 100) * 100;
      const tMin = pMin * pax;
      const tMax = pMax * pax;
      nightsTxt.textContent = `${n}N / ${n + 1}D`;
      rangeEl.textContent = `${formatINR(tMin)} – ${formatINR(tMax)}`;
      perEl.textContent = `Approx. ${formatINR(pMin)} – ${formatINR(pMax)} per person • ${tier.label}`;
      return { n, pax, tier, tMin, tMax };
    }

    function msg() {
      const e = calc();
      const guest = nameIn.value.trim() ? `Name: ${nameIn.value.trim()} (${phoneIn.value.trim() || "NA"}) | ` : "";
      return `Namaste Mojilo Travels! Custom Trip: ${guest}Style: ${styleIn.value} | Destination: ${destIn.value} | ${depIn.value} | ${e.n}N/${e.n + 1}D | Travelers: ${e.pax} | Tier: ${e.tier.label} | Est. Budget: ${formatINR(e.tMin)}–${formatINR(e.tMax)}.`;
    }

    [styleIn, destIn, depIn, nightsIn, paxIn].forEach((el) => {
      el.addEventListener("input", calc);
      el.addEventListener("change", calc);
    });
    document.querySelectorAll('input[name="cpTier"]').forEach((r) => r.addEventListener("change", calc));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const est = calc();
      const ref = `MJL-CST-${Math.floor(1000 + Math.random() * 9000)}`;
      feedbackEl.hidden = false;
      feedbackEl.innerHTML = `Inquiry <strong>${ref}</strong> saved! Estimated budget: <strong>${formatINR(est.tMin)} – ${formatINR(est.tMax)}</strong>.`;
    });
    document.getElementById("cpWaBtn").addEventListener("click", () => window.open(buildWA(msg()), "_blank", "noopener,noreferrer"));
    calc();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  renderSharedChrome();
  /* ------------------------------------------------------------------------
     9. Mojilo AI Travel Assistant Chatbot (Floating Bottom-Right Widget)
     ------------------------------------------------------------------------ */
  function initAiChatbot() {
    const fab = document.getElementById("aiBotFab");
    const win = document.getElementById("aiBotWindow");
    const closeBtn = document.getElementById("aiBotClose");
    const msgsEl = document.getElementById("aiBotMsgs");
    const chipsEl = document.getElementById("aiBotChips");
    const form = document.getElementById("aiBotForm");
    const input = document.getElementById("aiBotInput");
    if (!fab || !win || !msgsEl || !form) return;

    const resetBtn = document.getElementById("aiBotReset");
    const miniRobotSvg = `<svg width="16" height="16" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="8" r="5" fill="#e5b54f"/><rect x="12" y="16" width="40" height="34" rx="14" fill="#eef4ff"/><rect x="17" y="23" width="30" height="18" rx="8" fill="#0b1f3a"/><circle cx="25.5" cy="31.5" r="3" fill="#5ce1e6"/><circle cx="38.5" cy="31.5" r="3" fill="#5ce1e6"/></svg>`;

    const nowTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const appendMsg = (sender, html) => {
      const row = document.createElement("div");
      row.className = `ai-msg-row ai-msg-row--${sender}`;
      if (sender === "bot") {
        row.innerHTML = `
          <div class="ai-msg-avatar" aria-hidden="true">${miniRobotSvg}</div>
          <div class="ai-msg-col">
            <div class="ai-msg ai-msg--bot">${html}</div>
            <span class="ai-msg-time">Concierge • ${nowTime()}</span>
          </div>
        `;
      } else {
        row.innerHTML = `
          <div class="ai-msg-col" style="align-items:flex-end;">
            <div class="ai-msg ai-msg--user">${html}</div>
            <span class="ai-msg-time">${nowTime()}</span>
          </div>
        `;
      }
      msgsEl.appendChild(row);
      msgsEl.scrollTop = msgsEl.scrollHeight;
    };

    const showWelcome = () => {
      msgsEl.innerHTML = "";
      appendMsg(
        "bot",
        `Namaste! Welcome to <strong>Mojilo Travels</strong>.<br>Ask me about <em>Dwarka Somnath</em>, <em>Manali</em>, <em>Kashmir</em>, <em>Dubai</em>, tours under ₹10,000, Pure Veg / Jain dining, or Tempo Traveller &amp; cab fares.`
      );
    };
    showWelcome();

    const buildBotReply = (raw) => {
      const q = raw.toLowerCase().trim();

      if (/^(hi|hello|namaste|hey|hii)\b/.test(q)) {
        return `Namaste! How can I help plan your next yatra or holiday? Try asking for <strong>Dwarka Somnath</strong>, <strong>Tours under ₹10,000</strong>, or <strong>Pure Veg / Jain packages</strong>.`;
      }

      if (q.includes("jain") || q.includes("veg") || q.includes("food") || q.includes("meal")) {
        return `All Mojilo group tours serve freshly cooked <strong>100% Pure Veg</strong> meals with dedicated <strong>Jain &amp; Swaminarayan options</strong> (no onion/garlic/root vegetables on request).<br><br><a href="./tours.html" class="ai-tour-link"><strong>Explore Pure Veg Group Tours →</strong><span>Book with ₹2,000 token or ₹0 24h hold</span></a>`;
      }

      if (q.includes("cab") || q.includes("taxi") || q.includes("tempo") || q.includes("flight") || q.includes("train") || q.includes("bus") || q.includes("ticket")) {
        return `Our Vadodara &amp; Veraval desks handle sanitized AC cabs (Dzire, Ertiga, Innova Crysta), 17/26-seater Tempo Travellers, flights, trains &amp; AC sleeper buses.<br><br><a href="./tickets.html" class="ai-tour-link"><strong>Open Tickets &amp; Fleet Desk →</strong><span>Instant WhatsApp fare quote</span></a>`;
      }

      if (q.includes("contact") || q.includes("office") || q.includes("address") || q.includes("phone") || q.includes("call") || q.includes("vadodara") || q.includes("veraval")) {
        return `<strong>Vadodara Head Office:</strong> Akshar Pavallion, A1-36, Vasna Bhayli Main Rd (9:30 AM – 8:30 PM Daily)<br><strong>Veraval Hub:</strong> Saurashtra Operations<br><strong>Helpline:</strong> +91 95370 35333 / +91 86909 01018<br><br><a href="./contact.html" class="ai-tour-link"><strong>View Offices &amp; Google Map →</strong><span>Direct callback &amp; directions</span></a>`;
      }

      // Budget extraction e.g. "under 10000" / "below 15k"
      const budgetMatch = q.match(/(?:under|below|less than|budget|max)\s*₹?\s*(\d{4,6})/);
      const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;

      let matches = TOURS.slice();
      if (maxBudget) {
        matches = matches.filter((t) => t.basePrice <= maxBudget);
      }

      const stopWords = new Set(["tour", "tours", "package", "packages", "trip", "trips", "under", "below", "less", "than", "budget", "for", "with", "and", "the", "from", "ex", "price", "cost", "show", "me", "best", "in"]);
      const tokens = q.replace(/[₹,]/g, "").split(/\s+/).filter((w) => w.length > 2 && !stopWords.has(w) && !/^\d+$/.test(w));

      if (tokens.length > 0) {
        const kwMatches = matches.filter((t) => {
          const hay = `${t.title} ${t.location} ${t.route} ${t.category} ${(t.collections || []).join(" ")}`.toLowerCase();
          return tokens.some((tok) => hay.includes(tok));
        });
        if (kwMatches.length > 0) matches = kwMatches;
        else if (!maxBudget) matches = [];
      }

      if (matches.length > 0) {
        const top = matches.slice(0, 3);
        const cards = top
          .map(
            (t) =>
              `<a href="./tour.html?slug=${encodeURIComponent(t.slug)}" class="ai-tour-link"><strong>${t.title}</strong><span>${t.durationBadge} • Starting ${formatINR(t.basePrice)}/p • ${t.location}</span></a>`
          )
          .join("");
        return `Here ${top.length === 1 ? "is our best match" : `are ${top.length} matching Mojilo tours`}:${cards}<div style="margin-top:8px;"><a href="${buildWA(`Namaste Mojilo AI! Enquiry for: ${raw}`)}" target="_blank" rel="noopener noreferrer" style="color:var(--whatsapp);font-weight:700;">Chat with Trip Specialist on WhatsApp →</a></div>`;
      }

      return `I couldn't find an exact package match for "<strong>${raw.replace(/</g, "&lt;")}</strong>", but we customize any Gujarat, India, or International itinerary!<br><br><a href="./custom-trip.html" class="ai-tour-link"><strong>Build a Custom Itinerary →</strong><span>Estimate budget for Family, Couple or Group</span></a><div style="margin-top:6px;"><a href="${buildWA(`Namaste Mojilo Travels! Custom enquiry: ${raw}`)}" target="_blank" rel="noopener noreferrer" style="color:var(--whatsapp);font-weight:700;">Ask directly on WhatsApp (+91 95370 35333) →</a></div>`;
    };

    const handleSend = (text) => {
      const clean = text.trim();
      if (!clean) return;
      appendMsg("user", clean.replace(/</g, "&lt;"));

      const typing = document.createElement("div");
      typing.className = "ai-msg-row ai-msg-row--bot";
      typing.innerHTML = `
        <div class="ai-msg-avatar" aria-hidden="true">${miniRobotSvg}</div>
        <div class="ai-msg ai-msg--bot ai-typing"><span></span><span></span><span></span></div>
      `;
      msgsEl.appendChild(typing);
      msgsEl.scrollTop = msgsEl.scrollHeight;

      setTimeout(() => {
        typing.remove();
        appendMsg("bot", buildBotReply(clean));
      }, 280);
    };

    fab.addEventListener("click", () => {
      const open = win.hidden;
      win.hidden = !open;
      if (open && input) input.focus();
    });
    if (resetBtn) resetBtn.addEventListener("click", showWelcome);
    if (closeBtn) closeBtn.addEventListener("click", () => { win.hidden = true; });
    if (chipsEl) {
      chipsEl.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-q]");
        if (chip) handleSend(chip.dataset.q);
      });
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      handleSend(input.value);
      input.value = "";
    });
  }

  function initCustomCursor() {
    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (document.getElementById("cursorDot")) return;

    const dot = document.createElement("div");
    dot.id = "cursorDot";
    dot.className = "cursor-dot";
    const ring = document.createElement("div");
    ring.id = "cursorRing";
    ring.className = "cursor-ring";
    document.body.append(ring, dot);

    let mx = -100, my = -100;
    let rx = -100, ry = -100;
    let visible = false;

    const interactiveSel = "a, button, input, select, textarea, .tour-card, .reel-card, .blog-card, .gallery-item, .dep-visual-card";

    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
        dot.classList.add("is-visible");
        ring.classList.add("is-visible");
      }
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      const overInteractive = Boolean(e.target.closest(interactiveSel));
      ring.classList.toggle("is-hover", overInteractive);
      dot.classList.toggle("is-hover", overInteractive);
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      visible = false;
      dot.classList.remove("is-visible");
      ring.classList.remove("is-visible");
    });

    document.addEventListener("mousedown", () => ring.classList.add("is-click"));
    document.addEventListener("mouseup", () => ring.classList.remove("is-click"));

    function tick() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initAboutTimeline() {
    const row = document.getElementById("aboutJourneyRow");
    const detailBox = document.getElementById("aboutJourneyDetail");
    if (!row || !detailBox) return;

    const STEPS = [
      {
        title: "Saurashtra Roots — Dedicated Veraval Operations",
        desc: "Our dedicated Veraval ground hub oversees Dwarka, Nageshwar, Somnath, Sasan Gir & Diu departures with senior-friendly hotel vetting, darshan guidance, and punctual AC transport.",
      },
      {
        title: "Himalayan Group Expeditions — Fixed Departures",
        desc: "Value-packed group journeys across Shimla, Manali, Kasol, Amritsar, Spiti Valley, Ladakh, and Kashmir led by trained mountain trip captains.",
      },
      {
        title: "100% Pure Veg & Strict Jain Kitchen Care",
        desc: "Every circuit coordinates hygienic Pure Veg meals with dedicated Jain (no onion/garlic/root) and Swaminarayan dining options prepared for Indian families.",
      },
      {
        title: "Senior-Citizen & Spiritual Yatra Expertise",
        desc: "Unhurried temple darshan schedules, Tourist Care registration guidance for Kedarnath & Char Dham, lift-equipped stays, and frequent comfort halts.",
      },
      {
        title: "In-House Tickets & Sanitized Fleet Desk",
        desc: "One-stop reservations for Dzire, Ertiga, Innova Crysta, 17/26-seater AC Tempo Travellers, Volvo buses, confirmed train berths, and air tickets.",
      },
      {
        title: "Global Holidays With Indian Comfort",
        desc: "Guided Dubai & Abu Dhabi, Thailand, Vietnam, Bali, and Baku tours curated with Indian vegetarian dining and smooth flight-to-hotel coordination.",
      },
    ];

    row.addEventListener("click", (e) => {
      const btn = e.target.closest(".journey-step");
      if (!btn) return;
      const idx = Number(btn.dataset.step) || 0;
      row.querySelectorAll(".journey-step").forEach((s) => s.classList.toggle("is-active", s === btn));
      const item = STEPS[idx];
      if (item) {
        detailBox.innerHTML = `<h3>${item.title}</h3><p>${item.desc}</p>`;
      }
    });
  }

  initCustomCursor();
  initAiChatbot();
  initAboutTimeline();
  initHomePage();
  initToursDirectory();
  initTourDetailPage();
  initAccountPage();
  initBlogPage();
  initBlogDetailPage();
  initGalleryPage();
  initContactPage();
  initTicketsPage();
  initCustomTripPage();
})();
