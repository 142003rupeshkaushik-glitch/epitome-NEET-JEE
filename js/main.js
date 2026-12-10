/* =========================================================
   EPITOME IIT NEET — Site interactions (vanilla JS)
   ========================================================= */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  /* ---------- Business constants (single source of truth) ---------- */
  var BUSINESS = {
    name: "EPITOME IIT NEET",
    phoneE164: "+919599423443",
    whatsapp: "919599423443",
    // Weekly hours (24h, institute local time, Asia/Kolkata). null = closed.
    // Index: 0 = Sunday ... 6 = Saturday
    hours: [
      [11.5, 19.5], // Sunday
      [11.5, 19.5], // Monday
      null,         // Tuesday — closed
      [11.5, 19.5], // Wednesday
      [11.5, 19.5], // Thursday
      [11.5, 19.5], // Friday
      [11.5, 19.5]  // Saturday
    ]
  };

  /*
   * Enquiry delivery adapter.
   * Demo build: enquiries are handed to WhatsApp as a prefilled message.
   * Nothing is stored on a server. To integrate Supabase, Formspree,
   * EmailJS or a custom API later, set ENQUIRY_ENDPOINT and implement
   * sendToEndpoint() — the payload object is already structured for it.
   */
  var ENQUIRY_ENDPOINT = null; // e.g. "https://<project>.supabase.co/rest/v1/enquiries"

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Header: scrolled state ---------- */
  var header = $(".site-header");
  var onScroll = function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  var toggle = $(".nav-toggle");
  var nav = $("#primary-nav");
  function setNav(open) {
    document.body.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(!document.body.classList.contains("nav-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        setNav(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980 && document.body.classList.contains("nav-open")) setNav(false);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Tabs (course subject previews) ---------- */
  $$("[data-tabs]").forEach(function (wrap) {
    var tabs = $$('[role="tab"]', wrap);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* ---------- FAQ accordion ---------- */
  $$(".faq-item").forEach(function (item) {
    var btn = $(".faq-q", item);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      item.classList.toggle("is-open", !open);
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      if (panel) panel.setAttribute("aria-hidden", String(open));
    });
  });

  /* ---------- Preparation framework: gentle auto-highlight ---------- */
  var steps = $$(".framework .step");
  if (steps.length) {
    var active = 0, timer = null;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var paint = function (i) { steps.forEach(function (s, j) { s.classList.toggle("is-active", j === i); }); };
    var start = function () {
      if (reduce || timer) return;
      timer = setInterval(function () { active = (active + 1) % steps.length; paint(active); }, 2400);
    };
    var stop = function () { clearInterval(timer); timer = null; };
    paint(0);
    steps.forEach(function (s, i) {
      s.addEventListener("mouseenter", function () { stop(); active = i; paint(i); });
      s.addEventListener("mouseleave", start);
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0.3 })
        .observe($(".framework"));
    }
  }

  /* ---------- Gallery lightbox ---------- */
  var items = $$(".gallery__item");
  var lb = $("#lightbox");
  if (items.length && lb) {
    var lbImg = $(".lightbox__stage img", lb);
    var lbCap = $(".lightbox__caption span", lb);
    var lbCount = $("[data-lb-count]", lb);
    var current = 0, lastFocus = null;

    var show = function (i) {
      current = (i + items.length) % items.length;
      var it = items[current];
      lbImg.src = it.getAttribute("data-full");
      lbImg.alt = $("img", it).alt;
      lbCap.textContent = it.getAttribute("data-caption");
      lbCount.textContent = (current + 1) + " / " + items.length;
    };
    var open = function (i) {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add("is-open");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      $(".lb-close", lb).focus();
    };
    var close = function () {
      lb.classList.remove("is-open");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    };
    items.forEach(function (it, i) { it.addEventListener("click", function () { open(i); }); });
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", function () { show(current - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lightbox__stage")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
      if (e.key === "Tab") {
        var f = $$("button", lb);
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // Touch swipe
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- Opening hours: today + open/closed (IST) ---------- */
  function istNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { day: days[map.weekday], hour: (parseInt(map.hour, 10) % 24) + parseInt(map.minute, 10) / 60 };
    } catch (err) {
      var d = new Date();
      return { day: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 };
    }
  }
  var now = istNow();
  $$(".hours tr[data-day]").forEach(function (row) {
    if (parseInt(row.getAttribute("data-day"), 10) === now.day) row.classList.add("is-today");
  });
  $$("[data-open-status]").forEach(function (el) {
    var h = BUSINESS.hours[now.day];
    var isOpen = !!h && now.hour >= h[0] && now.hour < h[1];
    el.classList.add(isOpen ? "is-open" : "is-closed");
    if (isOpen) {
      el.textContent = "Open now · until 7:30 PM (IST)";
    } else {
      // find next opening day
      var label = "Closed now";
      for (var k = 0; k < 7; k++) {
        var day = (now.day + k) % 7;
        var hh = BUSINESS.hours[day];
        if (!hh) continue;
        if (k === 0 && now.hour < hh[0]) { label = "Closed now · opens today at 11:30 AM (IST)"; break; }
        if (k > 0) {
          var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
          label = "Closed now · opens " + (k === 1 ? "tomorrow" : names[day]) + " at 11:30 AM (IST)";
          break;
        }
      }
      el.textContent = label;
    }
  });

  /* ---------- Enquiry form ---------- */
  var form = $("#enquiry-form");

  function prefillCourse(course, intent) {
    if (!form) return;
    if (course) {
      var map = { jee: "JEE", neet: "NEET", notsure: "Not Sure" };
      var val = map[String(course).toLowerCase()] || course;
      var radio = $('input[name="course"][value="' + val + '"]', form);
      if (radio) {
        radio.checked = true;
        clearError(radio.closest(".choice-group"));
      }
    }
    if (intent === "demo") {
      var msg = $("#f-message", form);
      var demoText = "I would like to know about attending a free demo class.";
      if (msg && msg.value.indexOf(demoText) === -1) msg.value = (msg.value ? msg.value + "\n" : "") + demoText;
    }
  }

  // In-page CTAs: <a href="#enquiry" data-course="JEE" data-intent="demo">
  $$("[data-course], [data-intent]").forEach(function (el) {
    el.addEventListener("click", function () {
      if (!form) return; // other pages link to contact.html with query params
      prefillCourse(el.getAttribute("data-course"), el.getAttribute("data-intent"));
      setTimeout(function () {
        var first = $("#f-student", form);
        if (first) first.focus({ preventScroll: true });
      }, 650);
    });
  });

  // Query string prefill: contact.html?course=jee&intent=demo#enquiry
  try {
    var qs = new URLSearchParams(window.location.search);
    if (qs.get("course") || qs.get("intent")) prefillCourse(qs.get("course"), qs.get("intent"));
  } catch (e) { /* older browsers: ignore */ }

  function fieldWrap(input) { return input.closest(".field") || input.closest(".choice-group"); }
  function setError(wrap, message) {
    if (!wrap) return;
    wrap.classList.add("has-error");
    var err = $(".field__error", wrap);
    if (err) err.textContent = message;
    $$("input, select, textarea", wrap).forEach(function (i) { i.setAttribute("aria-invalid", "true"); });
  }
  function clearError(wrap) {
    if (!wrap) return;
    wrap.classList.remove("has-error");
    $$("input, select, textarea", wrap).forEach(function (i) { i.removeAttribute("aria-invalid"); });
  }

  function normalisePhone(v) {
    var digits = String(v).replace(/[^\d]/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);
    if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);
    return digits;
  }

  var validators = {
    student: function (v) {
      v = v.trim();
      if (!v) return "Please enter the student's name.";
      if (v.length < 2) return "Name looks too short.";
      if (!/^[A-Za-zऀ-ॿ .'-]+$/.test(v)) return "Please use letters only.";
      return "";
    },
    parent: function (v) {
      v = v.trim();
      if (v && !/^[A-Za-zऀ-ॿ .'-]{2,}$/.test(v)) return "Please use letters only.";
      return "";
    },
    mobile: function (v) {
      var d = normalisePhone(v);
      if (!d) return "Please enter a mobile number.";
      if (!/^[6-9]\d{9}$/.test(d)) return "Enter a valid 10-digit Indian mobile number.";
      return "";
    },
    email: function (v) {
      v = v.trim();
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Please enter a valid email address.";
      return "";
    },
    currentClass: function (v) { return v ? "" : "Please select the current class."; },
    message: function (v) { return v.length > 600 ? "Please keep the message under 600 characters." : ""; }
  };

  function validateField(input) {
    var name = input.name;
    if (name === "course") return validateCourse();
    var fn = validators[name];
    if (!fn) return true;
    var msg = fn(input.value);
    var wrap = fieldWrap(input);
    if (msg) { setError(wrap, msg); return false; }
    clearError(wrap);
    return true;
  }
  function validateCourse() {
    var group = $(".choice-group[data-group='course']", form);
    var checked = $('input[name="course"]:checked', form);
    if (!checked) { setError(group, "Please choose a course."); return false; }
    clearError(group);
    return true;
  }

  function buildMessage(d) {
    var lines = [
      "Hello Epitome IIT NEET, I would like to enquire about admission.",
      "",
      "*Student name:* " + d.student,
      d.parent ? "*Parent name:* " + d.parent : null,
      "*Mobile:* +91 " + d.mobile,
      d.email ? "*Email:* " + d.email : null,
      "*Course interested in:* " + d.course,
      "*Current class:* " + d.currentClass,
      d.message ? "*Message:* " + d.message : null,
      "",
      "(Sent from the website enquiry form)"
    ];
    return lines.filter(function (l) { return l !== null; }).join("\n");
  }

  function sendToEndpoint(payload) {
    // Placeholder for future integration. Must return a Promise.
    return fetch(ENQUIRY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { if (!r.ok) throw new Error("Request failed"); return r; });
  }

  if (form) {
    var status = $(".form-status", form);
    var msgField = $("#f-message", form);
    var counter = $("[data-count]", form);

    if (msgField && counter) {
      var upd = function () { counter.textContent = msgField.value.length + " / 600"; };
      msgField.addEventListener("input", upd); upd();
    }

    $$("input, select, textarea", form).forEach(function (input) {
      input.addEventListener("blur", function () {
        if (input.type === "radio") return;
        if (input.value || fieldWrap(input).classList.contains("has-error")) validateField(input);
      });
      input.addEventListener("input", function () {
        if (fieldWrap(input) && fieldWrap(input).classList.contains("has-error")) validateField(input);
      });
      if (input.type === "radio") input.addEventListener("change", validateCourse);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form-status";
      status.textContent = "";

      // Honeypot (bots fill hidden fields)
      var hp = $('input[name="website"]', form);
      if (hp && hp.value) return;

      var ok = true, firstBad = null;
      ["student", "parent", "mobile", "email", "currentClass", "message"].forEach(function (n) {
        var el = form.elements[n];
        if (el && !validateField(el)) { ok = false; firstBad = firstBad || el; }
      });
      if (!validateCourse()) { ok = false; firstBad = firstBad || $('input[name="course"]', form); }

      if (!ok) {
        status.className = "form-status form-status--err is-visible";
        status.textContent = "Please correct the highlighted fields and try again.";
        if (firstBad) firstBad.focus();
        return;
      }

      var data = {
        student: form.elements.student.value.trim(),
        parent: form.elements.parent.value.trim(),
        mobile: normalisePhone(form.elements.mobile.value),
        email: form.elements.email.value.trim(),
        course: $('input[name="course"]:checked', form).value,
        currentClass: form.elements.currentClass.value,
        message: form.elements.message.value.trim(),
        source: window.location.pathname,
        createdAt: new Date().toISOString()
      };

      var url = "https://wa.me/" + BUSINESS.whatsapp + "?text=" + encodeURIComponent(buildMessage(data));

      if (ENQUIRY_ENDPOINT) {
        // Future: store first, then offer WhatsApp as a fallback.
        sendToEndpoint(data).catch(function () { /* fall through to WhatsApp */ });
      }

      var win = window.open(url, "_blank");
      if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
      status.className = "form-status form-status--ok is-visible";
      status.innerHTML = win
        ? "WhatsApp has opened with your enquiry details. <strong>Please press Send in WhatsApp</strong> to deliver your message to the institute. Nothing has been saved on this website."
        : "Your browser blocked the new window. <a href=\"" + url + "\" target=\"_blank\" rel=\"noopener\">Open WhatsApp with your enquiry</a>, then press Send. Nothing has been saved on this website.";
    });
  }
})();
