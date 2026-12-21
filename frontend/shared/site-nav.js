(function () {
  "use strict";

  function getConversionSource() {
    try {
      var qs = new URLSearchParams(window.location.search);
      return qs.get("utm_source") || qs.get("ref") || (document.referrer ? new URL(document.referrer).hostname : "direct");
    } catch (e) {
      return "direct";
    }
  }

  function trackEvent(name, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, Object.assign({ conversion_source: getConversionSource() }, params || {}));
    }
  }

  if (window.location.pathname === "/pricing") {
    trackEvent("pricing_view", { page_location: window.location.href });
  }

  window.voicelyTrackDemoSubmit = function (meta) {
    trackEvent("generate_lead", {
      event_category: "demo_request",
      use_case: (meta && meta.call_volume) || "general",
      page_location: window.location.href
    });
  };

  document.addEventListener("play", function (e) {
    if (e.target && e.target.tagName === "AUDIO") {
      trackEvent("audio_demo_play", { source_path: window.location.pathname });
    }
  }, true);

  document.addEventListener("click", function (e) {
    var target = e.target && e.target.closest ? e.target.closest("a, button") : null;
    if (!target) return;
    var href = (target.getAttribute("href") || "").trim();
    var text = (target.textContent || "").trim().toLowerCase();
    if (href === "/contact" || text.indexOf("book demo") !== -1 || text.indexOf("book a live demo") !== -1 || text.indexOf("book a free demo") !== -1 || text.indexOf("book a demo") !== -1) {
      trackEvent("book_demo_click", {
        link_text: (target.textContent || "").trim().slice(0, 64),
        source_path: window.location.pathname
      });
    } else if (href === "/login" || text.indexOf("sign in") !== -1 || text.indexOf("log in") !== -1) {
      trackEvent("signup_click", { source_path: window.location.pathname });
    } else if (href === "#hear-a-call" || text.indexOf("hear a real ai call") !== -1) {
      trackEvent("audio_demo_play", { source_path: window.location.pathname });
    }
  });

  // ── Header Dropdowns & Mobile Drawer ────────────────────────────────────────
  var header = document.querySelector("header.v-header, header");
  var nav = header && header.querySelector("nav[aria-label='Primary']");

  var MENUS = {
    "Product": [
      { label: "Platform Overview", desc: "Control tower, call engine & grounded knowledge", href: "/platform" },
      { label: "Use Cases Overview", desc: "EMI reminders, COD verification, leads & booking", href: "/use-cases" },
      { label: "10+ Indian Languages", desc: "Hindi, Hinglish, Telugu, Tamil, Marathi & more", href: "/languages" },
      { label: "Security & Isolation", desc: "Multi-tenant org_id, RLS & signed media URLs", href: "/security" },
      { label: "WebRTC Browser Sandbox", desc: "Test a browser voice call live", href: "/demo" }
    ],
    "Use Cases": [
      { label: "All Use Cases", desc: "Structured Indian calling workflows from ₹3.99/min", href: "/use-cases" },
      { label: "EMI Reminder Calls", desc: "Pre-due nudges with quiet hours & DND filtering", href: "/use-cases/emi-reminders" },
      { label: "COD Order Confirmation", desc: "Verify buyer intent & landmarks before dispatch", href: "/use-cases/cod-confirmation" },
      { label: "Lead Follow-Up", desc: "Qualify portal inquiries & book visits", href: "/use-cases/lead-followup" },
      { label: "Appointment Booking", desc: "Confirm and reschedule clinic & showroom slots", href: "/use-cases/appointment-booking" }
    ],
    "Company": [
      { label: "About Voicely", desc: "AI phone calling built for Indian businesses", href: "/about" },
      { label: "Workflow Blueprints", desc: "How industries configure voice workflows", href: "/customers" },
      { label: "Blog", desc: "DND checklists, COD verification & Hinglish guides", href: "/blog" },
      { label: "Careers", desc: "Engineering & voice infrastructure roles", href: "/careers" },
      { label: "Book a Live Demo", desc: "20-minute demo call on your phone number", href: "/contact" },
      { label: "Privacy Policy", desc: "How we protect phone numbers & call recordings", href: "/privacy" },
      { label: "Terms of Service", desc: "Calling compliance, numbers & billing terms", href: "/terms" }
    ]
  };

  if (header && nav) {
    var activePanel = null;
    var activeTrigger = null;

    function closeAllMenus() {
      if (activePanel) {
        activePanel.remove();
        activePanel = null;
      }
      if (activeTrigger) {
        activeTrigger.setAttribute("aria-expanded", "false");
        activeTrigger = null;
      }
      var drawer = document.getElementById("voicely-mobile-drawer");
      if (drawer) drawer.remove();
      var mBtn = header.querySelector("button[aria-label='Open menu'], button[aria-label='Close menu']");
      if (mBtn) {
        mBtn.setAttribute("aria-expanded", "false");
        mBtn.setAttribute("aria-label", "Open menu");
      }
    }

    function openMenuPanel(label, btn) {
      var items = MENUS[label];
      if (!items) return;
      if (activeTrigger === btn && activePanel) {
        closeAllMenus();
        return;
      }
      closeAllMenus();
      var panel = document.createElement("div");
      panel.className = "v-dropdown-panel";
      panel.setAttribute("role", "menu");
      var grid = document.createElement("div");
      grid.className = "v-dropdown-grid";
      items.forEach(function (it) {
        var a = document.createElement("a");
        a.href = it.href;
        a.className = "v-dropdown-link";
        a.setAttribute("role", "menuitem");
        var t = document.createElement("span");
        t.className = "v-dropdown-title";
        t.textContent = it.label;
        var d = document.createElement("span");
        d.className = "v-dropdown-desc";
        d.textContent = it.desc;
        a.appendChild(t);
        a.appendChild(d);
        grid.appendChild(a);
      });
      panel.appendChild(grid);
      header.appendChild(panel);
      activePanel = panel;
      activeTrigger = btn;
      btn.setAttribute("aria-expanded", "true");
    }

    var btns = nav.querySelectorAll("button[type='button']");
    btns.forEach(function (btn) {
      var label = btn.textContent.trim();
      if (MENUS[label]) {
        btn.setAttribute("aria-haspopup", "true");
        btn.setAttribute("aria-expanded", "false");
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          openMenuPanel(label, btn);
        });
      }
    });

    var mBtn = header.querySelector("button[aria-label='Open menu'], button[aria-label='Close menu']");
    if (mBtn) {
      mBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (document.getElementById("voicely-mobile-drawer")) {
          closeAllMenus();
          return;
        }
        closeAllMenus();
        var drawer = document.createElement("div");
        drawer.id = "voicely-mobile-drawer";
        drawer.className = "v-mobile-drawer";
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
          box.className = "v-mobile-group";
          var lbl = document.createElement("div");
          lbl.className = "v-mobile-label";
          lbl.textContent = grp[0];
          var links = document.createElement("div");
          links.className = "v-mobile-links";
          grp[1].forEach(function (pair) {
            var a = document.createElement("a");
            a.href = pair[1];
            a.className = "v-mobile-link";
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
        signIn.className = "v-btn-ghost";
        signIn.style.cssText = "flex:1;color:#fff;background:rgba(255,255,255,0.12);";
        var book = document.createElement("a");
        book.href = "/contact";
        book.textContent = "Book Demo";
        book.className = "v-btn-primary";
        book.style.cssText = "flex:1;";
        actions.appendChild(signIn);
        actions.appendChild(book);
        drawer.appendChild(actions);

        header.appendChild(drawer);
        mBtn.setAttribute("aria-expanded", "true");
        mBtn.setAttribute("aria-label", "Close menu");
      });
    }

    document.addEventListener("click", function (e) {
      if (!header.contains(e.target)) closeAllMenus();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAllMenus();
    });
  }

  // ── Audio Sample Player (Hero Card + Sample Cards) ────────────────────────
  var activeAudio = null;
  var activeAudioBtn = null;

  function stopAudio() {
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove("is-playing");
      var origLabel = activeAudioBtn.getAttribute("data-label") || "Listen sample";
      activeAudioBtn.textContent = "▶ " + origLabel;
      activeAudioBtn = null;
    }
    var heroWave = document.getElementById("v-hero-wave");
    if (heroWave) heroWave.classList.remove("is-playing");
  }

  document.querySelectorAll("[data-audio]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = btn.getAttribute("data-audio");
      var wasSame = activeAudioBtn === btn;
      stopAudio();
      if (wasSame || !src) return;

      var audio = new Audio(src);
      activeAudio = audio;
      activeAudioBtn = btn;
      btn.classList.add("is-playing");
      btn.textContent = "■ Stop sample";
      if (btn.id === "v-hero-audio-btn") {
        var hw = document.getElementById("v-hero-wave");
        if (hw) hw.classList.add("is-playing");
      }
      audio.addEventListener("ended", stopAudio);
      audio.play().catch(stopAudio);
    });
  });

  // ── Interactive Language Tabs ─────────────────────────────────────────────
  var langButtons = document.querySelectorAll(".v-tab-btn[data-lang]");
  if (langButtons.length > 0) {
    var langTitle = document.getElementById("v-lang-title");
    var langSub = document.getElementById("v-lang-sub");
    var langQuote = document.getElementById("v-lang-quote");
    var langLink = document.getElementById("v-lang-link");

    langButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        langButtons.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        if (langTitle) langTitle.textContent = btn.getAttribute("data-title") || "";
        if (langSub) langSub.textContent = btn.getAttribute("data-sub") || "";
        if (langQuote) langQuote.textContent = btn.getAttribute("data-quote") || "";
        if (langLink) {
          langLink.href = btn.getAttribute("data-href") || "/languages";
          langLink.textContent = "Explore " + (btn.getAttribute("data-title") || "language") + " guide →";
        }
      });
    });
  }

  // ── FAQ Accordion ─────────────────────────────────────────────────────────
  document.querySelectorAll(".v-faq-q").forEach(function (q) {
    q.addEventListener("click", function () {
      var item = q.closest(".v-faq-item");
      if (!item) return;
      var open = item.classList.toggle("is-open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
      var sign = q.querySelector(".v-faq-sign");
      if (sign) sign.textContent = open ? "−" : "+";
    });
  });

  // ── Pricing Minute Estimator (₹3.99/min) ──────────────────────────────────
  var slider = document.getElementById("v-minutes-slider");
  if (slider) {
    var minOut = document.getElementById("v-minutes-val");
    var costOut = document.getElementById("v-cost-val");
    function updateCalc() {
      var mins = parseInt(slider.value || "2000", 10);
      var total = Math.round(mins * 3.99);
      if (minOut) minOut.textContent = mins.toLocaleString("en-IN") + " connected min / mo";
      if (costOut) costOut.textContent = "₹" + total.toLocaleString("en-IN") + " / month";
    }
    slider.addEventListener("input", updateCalc);
    updateCalc();
  }
})();
