(function () {
  "use strict";

  function trackEvent(name, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params || {});
    }
  }

  window.voicelyTrackDemoSubmit = function (meta) {
    trackEvent("generate_lead", {
      event_category: "demo_request",
      use_case: (meta && meta.call_volume) || "general",
      page_location: window.location.href
    });
  };

  // Track any "Book Demo" / "Book a free demo" / /contact CTA clicks across the site
  document.addEventListener("click", function (e) {
    var target = e.target && e.target.closest ? e.target.closest("a, button") : null;
    if (!target) return;
    var href = (target.getAttribute("href") || "").trim();
    var text = (target.textContent || "").trim().toLowerCase();
    if (href === "/contact" || text.indexOf("book demo") !== -1 || text.indexOf("book a free demo") !== -1) {
      trackEvent("book_demo_click", {
        link_text: (target.textContent || "").trim().slice(0, 64),
        source_path: window.location.pathname
      });
    }
  });

  var header = document.querySelector("header");
  var nav = header && header.querySelector('nav[aria-label="Primary"]');
  if (!header || !nav) return;

  var MENUS = {
    "Product": [
      { label: "Platform Overview", desc: "Control tower, call orchestration & native tools", href: "/platform" },
      { label: "Use Cases Overview", desc: "EMI reminders, COD confirmation, leads & booking", href: "/use-cases" },
      { label: "Multilingual Voices", desc: "10+ Indic languages with natural code-switching", href: "/languages" },
      { label: "Security & Isolation", desc: "Tenant org_id isolation, RLS & signed media", href: "/security" },
      { label: "Live WebRTC Sandbox", desc: "Try an interactive browser voice call", href: "/demo" }
    ],
    "Industry Intelligence": [
      { label: "All Solutions", desc: "Pre-built industry voice playbooks", href: "/solutions" },
      { label: "EMI Reminder Calls", desc: "Polite pre-due and overdue reminders", href: "/use-cases/emi-reminders" },
      { label: "COD Order Confirmation", desc: "Verify buyer intent & address before dispatch", href: "/use-cases/cod-confirmation" },
      { label: "Lead Follow-Up", desc: "Qualify inbound inquiries & book visits", href: "/use-cases/lead-followup" },
      { label: "Appointment Booking", desc: "Schedule and reschedule visits 24x7", href: "/use-cases/appointment-booking" },
      { label: "Real Estate · BFSI · D2C · Health", desc: "Browse all supported verticals", href: "/solutions/real-estate" }
    ],
    "Company": [
      { label: "About Voicely", desc: "Voice AI for Indian businesses from ₹3.99/min", href: "/about" },
      { label: "Workflow Blueprints", desc: "How teams structure voice workflows", href: "/customers" },
      { label: "Blog", desc: "Compliance, COD verification & Hinglish guides", href: "/blog" },
      { label: "Careers", desc: "Engineering & voice AI openings", href: "/careers" },
      { label: "Book a Demo", desc: "20-minute live call on your number", href: "/contact" },
      { label: "Privacy Policy", desc: "Phone number & recording data safeguards", href: "/privacy" },
      { label: "Terms of Service", desc: "Calling compliance & billing terms", href: "/terms" }
    ]
  };

  var DIRECT_LINKS = {
    "Solutions": "/solutions",
    "Pricing": "/pricing",
    "Product": "/platform",
    "Use Cases": "/use-cases",
    "Languages": "/languages",
    "Industry Intelligence": "/solutions",
    "Company": "/about"
  };

  if (!document.getElementById("voicely-nav-enhancer-styles")) {
    var style = document.createElement("style");
    style.id = "voicely-nav-enhancer-styles";
    style.textContent = [
      "header nav[aria-label='Primary'] button, header nav[aria-label='Primary'] a { cursor: pointer; }",
      ".voicely-nav-dropdown {",
      "  margin-top: 10px; width: min(640px, calc(100vw - 24px));",
      "  border-radius: 20px; padding: 14px;",
      "  background: rgba(9, 14, 12, 0.94); backdrop-filter: blur(20px);",
      "  border: 1px solid rgba(255, 255, 255, 0.12);",
      "  box-shadow: 0 24px 60px -18px rgba(0, 0, 0, 0.55);",
      "  color: #ffffff; z-index: 65;",
      "}",
      ".voicely-nav-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px; }",
      ".voicely-nav-item {",
      "  display: block; padding: 10px 12px; border-radius: 12px;",
      "  text-decoration: none; transition: background 0.15s ease;",
      "  border: 1px solid transparent;",
      "}",
      ".voicely-nav-item:hover, .voicely-nav-item:focus-visible {",
      "  background: rgba(34, 197, 94, 0.14); border-color: rgba(74, 222, 128, 0.28); outline: none;",
      "}",
      ".voicely-nav-item-title { display: block; font-size: 13.5px; font-weight: 600; color: #f8fafc; }",
      ".voicely-nav-item-desc { display: block; font-size: 12px; color: rgba(226, 232, 240, 0.72); margin-top: 2px; line-height: 1.4; }",
      ".voicely-mobile-drawer {",
      "  margin-top: 10px; width: calc(100vw - 24px); max-width: 520px;",
      "  max-height: calc(100vh - 96px); overflow-y: auto;",
      "  border-radius: 22px; padding: 16px;",
      "  background: rgba(9, 14, 12, 0.96); backdrop-filter: blur(20px);",
      "  border: 1px solid rgba(255, 255, 255, 0.12);",
      "  box-shadow: 0 24px 60px -18px rgba(0, 0, 0, 0.6); color: #ffffff;",
      "}",
      ".voicely-mobile-group { margin-bottom: 14px; }",
      ".voicely-mobile-label { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #86efac; padding: 4px 10px; }",
      ".voicely-mobile-links { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin-top: 4px; }",
      ".voicely-mobile-link { display: block; padding: 8px 10px; border-radius: 10px; font-size: 13px; font-weight: 500; color: #f1f5f9; background: rgba(255,255,255,0.06); text-decoration: none; }",
      ".voicely-mobile-link:hover { background: rgba(34, 197, 94, 0.2); }"
    ].join("\n");
    document.head.appendChild(style);
  }

  var activeDropdown = null;
  var activeTrigger = null;

  function closePanels() {
    if (activeDropdown) {
      activeDropdown.remove();
      activeDropdown = null;
    }
    if (activeTrigger) {
      activeTrigger.setAttribute("aria-expanded", "false");
      var chev = activeTrigger.querySelector("svg");
      if (chev) chev.classList.remove("rotate-180");
      activeTrigger = null;
    }
    var mDrawer = document.getElementById("voicely-mobile-drawer");
    if (mDrawer) mDrawer.remove();
    var mBtn = nav.querySelector('button[aria-label="Open menu"], button[aria-label="Close menu"]');
    if (mBtn) {
      mBtn.setAttribute("aria-expanded", "false");
      mBtn.setAttribute("aria-label", "Open menu");
    }
  }

  function openDropdown(label, triggerEl) {
    var items = MENUS[label];
    if (!items) {
      var target = DIRECT_LINKS[label];
      if (target) window.location.href = target;
      return;
    }
    if (activeTrigger === triggerEl && activeDropdown) {
      closePanels();
      return;
    }
    closePanels();

    var panel = document.createElement("div");
    panel.className = "voicely-nav-dropdown";
    panel.setAttribute("role", "menu");
    var grid = document.createElement("div");
    grid.className = "voicely-nav-grid";

    items.forEach(function (item) {
      var a = document.createElement("a");
      a.href = item.href;
      a.className = "voicely-nav-item";
      a.setAttribute("role", "menuitem");
      var t = document.createElement("span");
      t.className = "voicely-nav-item-title";
      t.textContent = item.label;
      var d = document.createElement("span");
      d.className = "voicely-nav-item-desc";
      d.textContent = item.desc;
      a.appendChild(t);
      a.appendChild(d);
      grid.appendChild(a);
    });

    panel.appendChild(grid);
    header.appendChild(panel);
    activeDropdown = panel;
    activeTrigger = triggerEl;
    triggerEl.setAttribute("aria-expanded", "true");
    var chev = triggerEl.querySelector("svg");
    if (chev) chev.classList.add("rotate-180");
  }

  var buttons = nav.querySelectorAll("button[type='button']");
  buttons.forEach(function (btn) {
    var aria = (btn.getAttribute("aria-label") || "").trim();
    if (aria === "Open menu" || aria === "Close menu") {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var existing = document.getElementById("voicely-mobile-drawer");
        if (existing) {
          closePanels();
          return;
        }
        closePanels();
        var drawer = document.createElement("div");
        drawer.id = "voicely-mobile-drawer";
        drawer.className = "voicely-mobile-drawer";

        var groups = [
          ["Platform & Use Cases", [
            ["Platform", "/platform"],
            ["All Use Cases", "/use-cases"],
            ["EMI Reminders", "/use-cases/emi-reminders"],
            ["COD Confirmation", "/use-cases/cod-confirmation"],
            ["Lead Follow-up", "/use-cases/lead-followup"],
            ["Appointments", "/use-cases/appointment-booking"],
            ["Languages", "/languages"],
            ["Pricing", "/pricing"]
          ]],
          ["Industries", [
            ["All Solutions", "/solutions"],
            ["Real Estate", "/solutions/real-estate"],
            ["E-commerce", "/solutions/ecommerce"],
            ["BFSI & Lending", "/solutions/bfsi-lending"],
            ["Healthcare", "/solutions/healthcare"],
            ["Insurance", "/solutions/insurance"]
          ]],
          ["Company & Legal", [
            ["About", "/about"],
            ["Security", "/security"],
            ["Blog", "/blog"],
            ["Careers", "/careers"],
            ["Contact", "/contact"],
            ["Privacy Policy", "/privacy"],
            ["Terms of Service", "/terms"]
          ]]
        ];

        groups.forEach(function (grp) {
          var box = document.createElement("div");
          box.className = "voicely-mobile-group";
          var lbl = document.createElement("div");
          lbl.className = "voicely-mobile-label";
          lbl.textContent = grp[0];
          var links = document.createElement("div");
          links.className = "voicely-mobile-links";
          grp[1].forEach(function (pair) {
            var a = document.createElement("a");
            a.href = pair[1];
            a.className = "voicely-mobile-link";
            a.textContent = pair[0];
            links.appendChild(a);
          });
          box.appendChild(lbl);
          box.appendChild(links);
          drawer.appendChild(box);
        });

        var actions = document.createElement("div");
        actions.style.cssText = "display:flex;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.12);";
        var signIn = document.createElement("a");
        signIn.href = "/login";
        signIn.textContent = "Sign In";
        signIn.style.cssText = "flex:1;text-align:center;padding:10px 14px;border-radius:999px;font-size:13.5px;font-weight:600;color:#fff;background:rgba(255,255,255,0.12);text-decoration:none;";
        var book = document.createElement("a");
        book.href = "/contact";
        book.textContent = "Book Demo";
        book.className = "brand-pill";
        book.style.cssText = "flex:1;text-align:center;padding:10px 14px;border-radius:999px;font-size:13.5px;font-weight:600;color:#fff;text-decoration:none;";
        actions.appendChild(signIn);
        actions.appendChild(book);
        drawer.appendChild(actions);

        header.appendChild(drawer);
        btn.setAttribute("aria-expanded", "true");
        btn.setAttribute("aria-label", "Close menu");
      });
      return;
    }

    var label = btn.textContent.trim();
    if (!label) return;
    if (MENUS[label]) {
      btn.setAttribute("aria-haspopup", "true");
      btn.setAttribute("aria-expanded", "false");
    }
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (MENUS[label]) {
        openDropdown(label, btn);
      } else if (DIRECT_LINKS[label]) {
        window.location.href = DIRECT_LINKS[label];
      }
    });
  });

  var platformChev = nav.querySelector("button svg.rotate-180");
  if (platformChev) platformChev.classList.remove("rotate-180");

  document.addEventListener("click", function (e) {
    if (!header.contains(e.target)) closePanels();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePanels();
  });
})();
