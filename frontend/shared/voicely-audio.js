(function () {
  "use strict";

  var SAMPLES = [
    {
      id: "emi",
      tabKey: "emi",
      title: "EMI Due-Date Reminder",
      tag: "BFSI & Lending · Hinglish",
      duration: "0:31",
      desc: "Polite due-date reminder with identity check, WhatsApp payment-link prompt, and calm interruption handling.",
      src: "/audio/usecases/emi-due-date-reminders.mp3",
      workflow: "/use-cases/emi-reminders"
    },
    {
      id: "cod",
      tabKey: "cod",
      title: "COD Order Confirmation",
      tag: "E-commerce & D2C · Pan-India",
      duration: "0:38",
      desc: "Verifies cash-on-delivery purchase intent, confirms street landmarks, and flags invalid orders before dispatch.",
      src: "/audio/usecases/abandoned-cart-recovery.mp3",
      workflow: "/use-cases/cod-confirmation"
    },
    {
      id: "lead",
      tabKey: "lead",
      title: "Portal Lead Qualification",
      tag: "Real Estate & Sales · Bilingual",
      duration: "0:34",
      desc: "Answers inquiries in seconds, qualifies budget and locality, and schedules site-visit callbacks automatically.",
      src: "/audio/usecases/instant-portal-lead-response.mp3",
      workflow: "/use-cases/lead-followup"
    },
    {
      id: "opd",
      tabKey: "appointment",
      title: "24x7 OPD Appointment Booking",
      tag: "Healthcare & Clinics · Regional",
      duration: "0:36",
      desc: "Books and confirms clinic slots, shares prep notes, and routes urgent medical questions to desk staff.",
      src: "/audio/usecases/opd-appointment-booking-24-7.mp3",
      workflow: "/use-cases/appointment-booking"
    },
    {
      id: "support",
      tabKey: "support",
      title: "Support Ticket Hotline",
      tag: "Customer Desk · Grounded KB",
      duration: "0:32",
      desc: "Resolves inbound order status queries from approved knowledge bases and logs structured CRM tickets.",
      src: "/audio/usecases/ticket-logging-status-hotline.mp3",
      workflow: "/subpages/features.html"
    },
    {
      id: "csat",
      tabKey: "csat",
      title: "Post-Delivery CSAT Call",
      tag: "Feedback & QA · Multi-language",
      duration: "0:28",
      desc: "Captures concise customer satisfaction scores after delivery or visit and tags escalations for follow-up.",
      src: "/audio/usecases/csat-nps-surveys.mp3",
      workflow: "/subpages/customers.html"
    }
  ];

  // Smooth-scroll #hear-a-call CTAs in the same tab (window capture phase + stopImmediatePropagation so Framer never reloads) and keep /login + /contact on localhost during local preview.
  window.addEventListener("click", function (event) {
    var anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!anchor) return;
    var rawHref = (anchor.getAttribute("href") || "").trim();
    if (rawHref === "#hear-a-call" || rawHref.indexOf("voicelyai.in/#hear-a-call") !== -1) {
      event.preventDefault();
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
      var sec = document.getElementById("hear-a-call");
      if (sec) {
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
        try { history.replaceState(null, "", "#hear-a-call"); } catch (_) {}
      }
      return;
    }
    if (
      (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      rawHref.indexOf("https://voicelyai.in/") === 0
    ) {
      try {
        var u = new URL(rawHref);
        if (u.pathname === "/login" || u.pathname === "/contact") {
          event.preventDefault();
          event.stopPropagation();
          if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
          window.location.assign(u.pathname + u.search + u.hash);
        }
      } catch (_) {}
    }
  }, true);

  var audio = new Audio();
  audio.preload = "none";
  var activeSrc = null;

  function fmt(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    var s = Math.floor(sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function getActiveHeroSample() {
    var selectedTabs = document.querySelectorAll('#main [role="tab"][aria-selected="true"]');
    var label = "";
    for (var t = 0; t < selectedTabs.length; t++) {
      if (selectedTabs[t].offsetParent !== null) {
        label = (selectedTabs[t].textContent || "").toLowerCase();
        break;
      }
    }
    if (!label && selectedTabs.length) {
      label = (selectedTabs[0].textContent || "").toLowerCase();
    }
    if (!label) {
      var tabBtns = document.querySelectorAll("#main button");
      for (var i = 0; i < tabBtns.length; i++) {
        var b = tabBtns[i];
        if (b.offsetParent === null) continue;
        var txt = (b.textContent || "").trim();
        if (/^(EMI reminder|COD confirmation|Appointment)$/i.test(txt)) {
          var bg = window.getComputedStyle(b).backgroundColor || "";
          if (bg.indexOf("10, 37, 64") !== -1 || bg.indexOf("10, 31, 77") !== -1) {
            label = txt.toLowerCase();
            break;
          }
        }
      }
    }
    if (label.indexOf("cod") !== -1) return SAMPLES[1];
    if (label.indexOf("appoint") !== -1) return SAMPLES[3];
    return SAMPLES[0];
  }

  function syncPlayerUI() {
    var playing = !audio.paused && !!audio.src && !audio.ended;

    var heroBars = document.querySelectorAll(".va-hero-audio-bar");
    var activeHero = getActiveHeroSample();
    var heroPlaying = playing && activeSrc === activeHero.src;
    for (var h = 0; h < heroBars.length; h++) {
      var heroBtn = heroBars[h].querySelector(".va-hero-audio-btn");
      var heroTitle = heroBars[h].querySelector(".va-hero-audio-title");
      var heroLabel = heroBars[h].querySelector(".va-hero-audio-label");
      if (heroLabel) heroLabel.textContent = "Real MP3 sample · " + activeHero.duration;
      if (heroTitle) heroTitle.textContent = activeHero.title;
      if (heroBtn) {
        heroBtn.setAttribute("aria-pressed", heroPlaying ? "true" : "false");
        heroBtn.innerHTML = heroPlaying
          ? "&#10074;&#10074; Pause (" + fmt(audio.currentTime) + ")"
          : "&#9654; Play real call";
      }
    }

    var cards = document.querySelectorAll(".va-audio-card[data-audio-src]");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var src = card.getAttribute("data-audio-src");
      var isThis = playing && activeSrc === src;
      card.classList.toggle("is-playing", isThis);
      var btn = card.querySelector(".va-play-btn");
      var fill = card.querySelector(".va-progress-fill");
      var cur = card.querySelector(".va-time-cur");
      if (btn) {
        btn.setAttribute("aria-pressed", isThis ? "true" : "false");
        btn.innerHTML = isThis ? "&#10074;&#10074;" : "&#9654;";
      }
      if (activeSrc === src && audio.duration) {
        var pct = Math.min(100, Math.max(0, (audio.currentTime / audio.duration) * 100));
        if (fill) fill.style.width = pct.toFixed(1) + "%";
        if (cur) cur.textContent = fmt(audio.currentTime);
      } else {
        if (fill) fill.style.width = "0%";
        if (cur) cur.textContent = "0:00";
      }
    }
  }

  function togglePlay(src) {
    if (activeSrc === src && !audio.paused && !audio.ended) {
      audio.pause();
      syncPlayerUI();
      return;
    }
    if (activeSrc !== src) {
      activeSrc = src;
      audio.src = src;
    }
    var playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {
        syncPlayerUI();
      });
    }
    syncPlayerUI();
  }

  audio.addEventListener("timeupdate", syncPlayerUI);
  audio.addEventListener("ended", function () {
    audio.currentTime = 0;
    syncPlayerUI();
  });
  audio.addEventListener("pause", syncPlayerUI);
  audio.addEventListener("play", syncPlayerUI);

  function mountHeroAudioBar() {
    var tablists = document.querySelectorAll('#main [role="tablist"]');
    var attachedCount = 0;
    for (var i = 0; i < tablists.length; i++) {
      var tl = tablists[i];
      var card = (tl.closest && tl.closest('[style*="border-radius: 27px"], [style*="border-radius:27px"]')) ||
        (tl.parentElement && tl.parentElement.parentElement);
      if (!card) continue;
      if (card.querySelector(".va-hero-audio-bar")) {
        attachedCount++;
        continue;
      }
      var bar = document.createElement("div");
      bar.className = "va-hero-audio-bar";
      if (!document.getElementById("va-hero-audio-bar")) {
        bar.id = "va-hero-audio-bar";
      }
      bar.innerHTML =
        '<div class="va-hero-audio-meta">' +
          '<span class="va-hero-audio-label">Real MP3 sample · 0:31</span>' +
          '<span class="va-hero-audio-title">EMI Due-Date Reminder</span>' +
        "</div>" +
        '<button type="button" class="va-hero-audio-btn" aria-pressed="false">&#9654; Play real call</button>';
      card.appendChild(bar);
      var playBtn = bar.querySelector(".va-hero-audio-btn");
      if (playBtn) {
        playBtn.addEventListener("click", function () {
          togglePlay(getActiveHeroSample().src);
        });
      }
      attachedCount++;
    }
    if (attachedCount > 0) syncPlayerUI();
  }

  function isHomeRoute() {
    var p = window.location.pathname || "/";
    return p === "/" || p === "/index.html";
  }

  function mountHearACallSection() {
    var existing = document.getElementById("hear-a-call");
    if (!isHomeRoute()) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    if (existing) return;
    var main = document.getElementById("main");
    if (!main) return;
    var footer = main.querySelector("footer");

    var section = document.createElement("section");
    section.id = "hear-a-call";
    section.className = "va-showcase";
    section.setAttribute("aria-label", "Real Voicely AI call recordings");

    var cardsHtml = SAMPLES.map(function (item) {
      return (
        '<article class="va-audio-card" data-audio-src="' + item.src + '">' +
          '<div>' +
            '<p class="va-card-tag">' + item.tag + "</p>" +
            '<h3 class="va-card-title">' + item.title + "</h3>" +
            '<p class="va-card-desc">' + item.desc + "</p>" +
          "</div>" +
          '<div class="va-player-row">' +
            '<button type="button" class="va-play-btn" aria-label="Play ' + item.title + '" aria-pressed="false">&#9654;</button>' +
            '<div class="va-progress-wrap">' +
              '<div class="va-progress-track"><div class="va-progress-fill"></div></div>' +
              '<div class="va-time-row"><span class="va-time-cur">0:00</span><span>' + item.duration + "</span></div>" +
            "</div>" +
            '<a class="va-card-link" href="' + item.workflow + '">Workflow &#8594;</a>' +
          "</div>" +
        "</article>"
      );
    }).join("");

    section.innerHTML =
      '<div class="va-showcase-inner">' +
        '<div class="va-showcase-head">' +
          '<div>' +
            '<span class="va-kicker"><span class="va-kicker-dot"></span>Hear Voicely Live · 6 Sample Calls</span>' +
            '<h2 class="va-showcase-title">Listen to real Indian calling scenarios.</h2>' +
            '<p class="va-showcase-sub">Unedited voice demos across EMI collection, cash-on-delivery confirmation, real-estate leads, clinic bookings, and customer support — starting from &#8377;3.99/min.</p>' +
          "</div>" +
          '<a class="va-showcase-cta" href="/contact">Book Live Phone Walkthrough &#8594;</a>' +
        "</div>" +
        '<div class="va-audio-grid">' + cardsHtml + "</div>" +
      "</div>";

    var startAnchor = document.getElementById("start");
    if (startAnchor && startAnchor.parentNode) {
      startAnchor.parentNode.insertBefore(section, startAnchor);
    } else if (footer) {
      var wrapper = (footer.closest && footer.closest(".ssr-variant")) || footer.parentNode;
      if (wrapper && wrapper.parentNode) {
        wrapper.parentNode.insertBefore(section, wrapper);
      } else {
        main.appendChild(section);
      }
    } else {
      main.appendChild(section);
    }

    section.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest(".va-play-btn") : null;
      if (btn) {
        var card = btn.closest(".va-audio-card[data-audio-src]");
        if (card) togglePlay(card.getAttribute("data-audio-src"));
        return;
      }
      var track = e.target && e.target.closest ? e.target.closest(".va-progress-track") : null;
      if (track) {
        var card2 = track.closest(".va-audio-card[data-audio-src]");
        var src2 = card2 ? card2.getAttribute("data-audio-src") : null;
        if (!src2) return;
        if (activeSrc !== src2) {
          togglePlay(src2);
          return;
        }
        if (audio.duration) {
          var rect = track.getBoundingClientRect();
          var ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
          audio.currentTime = ratio * audio.duration;
          syncPlayerUI();
        }
      }
    });
  }

  function cleanSameTabAnchors() {
    var anchors = document.querySelectorAll('#main a[href*="#hear-a-call"]');
    for (var i = 0; i < anchors.length; i++) {
      anchors[i].removeAttribute("target");
      if ((anchors[i].getAttribute("href") || "").indexOf("voicelyai.in/#hear-a-call") !== -1) {
        anchors[i].setAttribute("href", "#hear-a-call");
      }
    }
  }

  function init() {
    mountHeroAudioBar();
    mountHearACallSection();
    cleanSameTabAnchors();
  }

  var remountTimer = null;
  function scheduleRemount() {
    if (remountTimer) return;
    remountTimer = window.setTimeout(function () {
      remountTimer = null;
      if (!isHomeRoute() && document.getElementById("hear-a-call")) {
        mountHearACallSection();
        return;
      }
      if ((isHomeRoute() && !document.getElementById("hear-a-call")) || (isHomeRoute() && !document.querySelector(".va-hero-audio-bar"))) {
        init();
      } else {
        cleanSameTabAnchors();
      }
    }, 100);
  }
  window.addEventListener("popstate", function () { window.setTimeout(init, 150); });

  function startObserver() {
    var main = document.getElementById("main");
    if (!main || typeof MutationObserver === "undefined") return;
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var tgt = mutations[i].target;
        if (tgt && tgt.closest && (tgt.closest(".va-showcase") || tgt.closest(".va-hero-audio-bar"))) {
          continue;
        }
        scheduleRemount();
        break;
      }
    });
    observer.observe(main, { childList: true, subtree: true });
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("#main button")) {
      window.setTimeout(function () {
        mountHeroAudioBar();
        syncPlayerUI();
      }, 60);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      window.setTimeout(init, 150);
      window.setTimeout(init, 700);
      startObserver();
    });
  } else {
    window.setTimeout(init, 150);
    window.setTimeout(init, 700);
    startObserver();
  }
  window.addEventListener("load", function () {
    window.setTimeout(init, 120);
  });
})();
