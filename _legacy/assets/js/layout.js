/* ============================================================
   Start50 — shared layout: nav, footer, cookie banner, chat.
   Injected on every page. Chatbot is a local smart-FAQ assistant;
   a real LLM can be wired at window.Start50.askAI (see ask()).
   ============================================================ */
(function () {
  "use strict";

  var MARK = '<img class="logo-mark" src="assets/img/logo.png" alt="Start50 logo" width="36" height="31" />';

  function brand(white) {
    return '<span class="brand' + (white ? ' on-dark' : '') + '">Start50<span class="tm">&trade;</span></span>';
  }

  var NAV = [
    { href: "index.html", label: "Home" },
    { href: "services.html", label: "Services" },
    { href: "templates.html", label: "Templates" },
    { href: "faq.html", label: "FAQ" },
    { href: "about.html", label: "About" },
    { href: "contact.html", label: "Contact" }
  ];
  var WA = "https://wa.me/6581635074";
  var EMAIL = "mailto:jb1232b@gmail.com";

  function currentPage() {
    var p = location.pathname.split("/").pop();
    return (!p || p === "") ? "index.html" : p;
  }

  function buildHeader() {
    var cur = currentPage();
    var links = NAV.map(function (n) {
      return '<a class="' + (n.href === cur ? "active" : "") + '" href="' + n.href + '">' + n.label + "</a>";
    }).join("");
    var mobile = NAV.map(function (n) {
      return '<a href="' + n.href + '">' + n.label + "</a>";
    }).join("") + '<a class="btn primary" style="margin-top:10px;justify-content:center" href="contact.html">Get Started</a>';

    var header = document.createElement("header");
    header.className = "site";
    header.innerHTML =
      '<div class="wrap navin">' +
        '<a class="logo" href="index.html" aria-label="Start50 home">' + MARK + brand(false) + "</a>" +
        '<nav class="navlinks" aria-label="Primary">' + links + "</nav>" +
        '<div class="nav-cta">' +
          '<a class="btn ghost sm" href="contact.html">Login</a>' +
          '<a class="btn primary sm" href="contact.html">Get Started</a>' +
          '<button class="burger" aria-label="Menu" aria-expanded="false">&#9776;</button>' +
        "</div>" +
      "</div>" +
      '<div class="mobile-menu">' + mobile + "</div>";
    document.body.insertBefore(header, document.body.firstChild);

    var burger = header.querySelector(".burger");
    var menu = header.querySelector(".mobile-menu");
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function buildFooter() {
    var footer = document.createElement("footer");
    footer.className = "site";
    footer.innerHTML =
      '<div class="wrap">' +
        '<div class="footcols">' +
          "<div>" +
            '<a class="logo" href="index.html">' + MARK + brand(true) + "</a>" +
            "<p>From idea to income. Launch your business, website, app and digital products in minutes &mdash; all on one AI-powered platform. Based in Singapore.</p>" +
          "</div>" +
          '<div><h4>Platform</h4>' +
            '<a href="services.html">Services</a><a href="templates.html">Templates</a>' +
            '<a href="services.html">Pricing</a><a href="contact.html">Get Started</a></div>' +
          '<div><h4>Company</h4>' +
            '<a href="about.html">About</a><a href="faq.html">FAQ</a>' +
            '<a href="contact.html">Contact</a><a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a></div>' +
          '<div><h4>Legal</h4>' +
            '<a href="privacy.html">Privacy Policy</a><a href="cookies.html">Cookie Policy</a>' +
            '<a href="' + EMAIL + '">Email us</a></div>' +
        "</div>" +
        '<div class="foot-bottom"><span>&copy; <span id="yr"></span> Start50 &middot; Singapore</span>' +
        "<span>From idea to income.</span></div>" +
      "</div>";
    document.body.appendChild(footer);
    var yr = footer.querySelector("#yr");
    if (yr) yr.textContent = new Date().getFullYear();
  }

  function buildCookie() {
    if (localStorage.getItem("start50_cookie")) return;
    var c = document.createElement("div");
    c.className = "cookie";
    c.innerHTML =
      "<p>We use cookies to run this site and understand what works. See our " +
      '<a href="cookies.html">Cookie Policy</a>.</p>' +
      '<div class="actions">' +
        '<button class="btn primary sm" data-c="accept">Accept all</button>' +
        '<button class="btn ghost sm" data-c="essential">Essential only</button>' +
      "</div>";
    document.body.appendChild(c);
    requestAnimationFrame(function () { c.classList.add("show"); });
    c.addEventListener("click", function (e) {
      var b = e.target.closest("[data-c]");
      if (!b) return;
      localStorage.setItem("start50_cookie", b.getAttribute("data-c"));
      c.classList.remove("show");
    });
  }

  var KB = [
    { k: ["49", "sites", "instant", "30 min", "fast site", "50"], a: "Start50 Sites gets you a live website for <b>S$49.99</b>. Pick a template, send your details, and we deploy it to a free <b>yourname.start50.site</b> address in about 30 minutes." },
    { k: ["price", "cost", "how much", "pricing", "rate"], a: "Quick anchors: instant site <b>S$49.99</b>, 5-page business site <b>S$600</b>, SEO from <b>S$220</b>, blog posts from <b>S$50</b>, apps from <b>S$3,200</b>. Full menu on the <a href='services.html'>Services</a> page." },
    { k: ["template", "theme", "design"], a: "We have templates for landing pages, business sites, portfolios, cafes/F&amp;B and startups &mdash; see <a href='templates.html'>Templates</a>." },
    { k: ["domain", "url", "web address"], a: "Your site launches free on <b>yourname.start50.site</b>. Bring your own domain, or buy one at cost through us, anytime." },
    { k: ["host", "hosting"], a: "Hosting is included &mdash; your site runs on our managed infrastructure, no separate bill for the basic site." },
    { k: ["seo", "google", "ai search", "geo", "aeo", "rank"], a: "We do SEO, GEO and AEO &mdash; Google, Bing and AI chat answers. Audits from <b>S$220</b>, monthly from <b>S$500</b>." },
    { k: ["app", "ios", "android", "mobile"], a: "Yes &mdash; cross-platform iOS + Android apps. MVPs from <b>S$3,200</b>." },
    { k: ["video", "animation", "reel"], a: "HD/4K social edits, animated explainers and real-footage promos. Short videos from <b>S$70</b>." },
    { k: ["contact", "whatsapp", "email", "talk", "reach", "human", "demo"], a: "Easiest is WhatsApp: <a href='" + WA + "' target='_blank' rel='noopener'>+65 8163 5074</a>, or email <a href='" + EMAIL + "'>jb1232b@gmail.com</a>." },
    { k: ["time", "turnaround", "how long"], a: "Instant sites: ~30 min. Business websites: ~a week. Apps: 3&ndash;5 weeks. Rush options available." },
    { k: ["pay", "payment", "deposit", "refund"], a: "Start50 Sites is paid upfront. Larger work is 50% to start, balance on delivery &mdash; always a fixed price up front." },
    { k: ["who", "about", "founder"], a: "Start50 is run by Ketan Mangal, a full-stack builder in Singapore &mdash; you work directly with the person doing the work." }
  ];

  function answer(text) {
    var t = text.toLowerCase(), best = null, score = 0;
    KB.forEach(function (i) {
      var s = 0; i.k.forEach(function (kw) { if (t.indexOf(kw) !== -1) s++; });
      if (s > score) { score = s; best = i; }
    });
    return (best && score > 0) ? best.a :
      "Happy to help! Ask about pricing, Start50 Sites, templates, domains, SEO or apps &mdash; or message us on <a href='" + WA + "' target='_blank' rel='noopener'>WhatsApp</a> for a real answer fast.";
  }

  function buildChat() {
    var fab = document.createElement("button");
    fab.className = "chat-fab";
    fab.setAttribute("aria-label", "Open chat assistant");
    fab.innerHTML = "&#128172;";
    document.body.appendChild(fab);

    var panel = document.createElement("div");
    panel.className = "chat-panel";
    panel.innerHTML =
      '<div class="chat-head"><div class="av"></div><div><b>Start50 Assistant</b><div class="st">&#9679; Online</div></div>' +
      '<button class="x" aria-label="Close">&times;</button></div>' +
      '<div class="chat-body"></div>' +
      '<div class="chips">' +
        '<button class="chip">What is Start50 Sites?</button>' +
        '<button class="chip">How much is a website?</button>' +
        '<button class="chip">Do you make apps?</button>' +
        '<button class="chip">Contact a human</button>' +
      "</div>" +
      '<form class="chat-input"><input type="text" placeholder="Ask a question&hellip;" aria-label="Message" autocomplete="off"><button type="submit" aria-label="Send">&#10148;</button></form>' +
      '<div class="chat-note">Smart assistant &middot; live AI chat coming soon</div>';
    document.body.appendChild(panel);

    var body = panel.querySelector(".chat-body");
    var input = panel.querySelector("input");
    function add(text, who) {
      var m = document.createElement("div");
      m.className = "msg " + who; m.innerHTML = text;
      body.appendChild(m); body.scrollTop = body.scrollHeight;
    }
    function ask(q) {
      add(q.replace(/</g, "&lt;"), "user");
      setTimeout(function () {
        if (window.Start50 && typeof window.Start50.askAI === "function") {
          window.Start50.askAI(q).then(function (r) { add(r, "bot"); });
        } else { add(answer(q), "bot"); }
      }, 320);
    }
    add("Hi! I'm the Start50 assistant 👋 Ask me about pricing, instant sites, templates or anything else.", "bot");
    fab.addEventListener("click", function () { panel.classList.toggle("open"); if (input) input.focus(); });
    panel.querySelector(".x").addEventListener("click", function () { panel.classList.remove("open"); });
    panel.querySelectorAll(".chip").forEach(function (c) { c.addEventListener("click", function () { ask(c.textContent); }); });
    panel.querySelector(".chat-input").addEventListener("submit", function (e) {
      e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ""; ask(v);
    });
  }

  function reveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || !els.length) {
      els.forEach(function (e) { e.classList.add("in"); }); return;
    }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  function init() { buildHeader(); buildFooter(); buildCookie(); buildChat(); reveal(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
