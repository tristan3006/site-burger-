/* ═══════════════════════════════════════════════════════════
   Family'zz — comportements du site
   Volontairement minimal : révélation d'ouverture, en-tête,
   tiroir mobile, apparitions au défilement, horaires du jour,
   photo de la carte et son agrandissement.
   ═══════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  /* ─────────── Révélation d'ouverture (≈1,1 s) ─────────── */

  var intro = $("#intro");
  var introDone = false;

  function endIntro() {
    if (introDone) return;
    introDone = true;
    document.body.classList.add("intro-done");
  }

  if (intro) {
    if (reduceMotion) {
      endIntro();
    } else {
      intro.classList.add("is-play");
      window.setTimeout(endIntro, 1100);
      window.setTimeout(endIntro, 4000); // filet de sécurité
    }
  }

  /* ─────────── En-tête au défilement ─────────── */

  var head = $("#head");

  function onScroll() {
    if (head) head.classList.toggle("is-stuck", window.scrollY > 24);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ─────────── Tiroir mobile ─────────── */

  var toggle = $("#headToggle");
  var drawer = $("#drawer");

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    window.setTimeout(function () { drawer.hidden = true; }, 280);
  }

  function openDrawer() {
    if (!drawer) return;
    drawer.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(function () { drawer.classList.add("is-open"); });
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      if (drawer.hidden) openDrawer(); else closeDrawer();
    });
    $$("#drawer a").forEach(function (a) {
      a.addEventListener("click", closeDrawer);
    });
  }

  /* ─────────── Apparitions au défilement ─────────── */

  var reveals = $$(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.filter.call(el.parentNode.children, function (n) {
          return n.classList && n.classList.contains("reveal");
        });
        var i = siblings.indexOf(el);
        el.style.transitionDelay = (i > 0 ? Math.min(i, 4) * 0.07 : 0) + "s";
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ─────────── Horaires ─────────── */

  // Indicatifs, à confirmer avec le restaurant. Index = jour JS (0 = dimanche).
  var SCHEDULE = [
    { open: 12 * 60, close: 22 * 60 + 30 },      // dimanche
    { open: 11 * 60 + 30, close: 22 * 60 + 30 }, // lundi
    { open: 11 * 60 + 30, close: 22 * 60 + 30 }, // mardi
    { open: 11 * 60 + 30, close: 22 * 60 + 30 }, // mercredi
    { open: 11 * 60 + 30, close: 22 * 60 + 30 }, // jeudi
    { open: 11 * 60 + 30, close: 23 * 60 },      // vendredi
    { open: 11 * 60 + 30, close: 23 * 60 }       // samedi
  ];

  function fmt(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return h + "h" + (m < 10 ? "0" + m : m);
  }

  function updateHours() {
    var now = new Date();
    var day = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();
    var today = SCHEDULE[day];
    var isOpen = mins >= today.open && mins < today.close;

    // Ligne du jour dans la liste
    $$("#hoursList li").forEach(function (li) {
      li.classList.toggle("is-today", Number(li.getAttribute("data-day")) === day);
    });

    // Pastille d'état
    var pill = $("#statusPill");
    if (pill) {
      var text;
      if (isOpen) {
        text = "Ouvert · ferme à " + fmt(today.close);
      } else if (mins < today.open) {
        text = "Fermé · ouvre à " + fmt(today.open);
      } else {
        text = "Fermé · ouvre demain à " + fmt(SCHEDULE[(day + 1) % 7].open);
      }
      pill.textContent = text;
      pill.classList.toggle("is-open", isOpen);
      pill.hidden = false;
    }

    // Bandeau de faits
    var value = $("#todayValue");
    if (value) value.textContent = fmt(today.open) + " – " + fmt(today.close);

    var note = $("#todayNote");
    if (note) note.textContent = isOpen ? "Ouvert en ce moment" : "Fermé en ce moment";
  }

  updateHours();
  window.setInterval(updateHours, 60000);

  /* ─────────── Photo de la carte ─────────── */

  var carteFig = $("#carteFig");
  var carteImg = $("#carteImg");

  function markCarteEmpty() {
    if (carteFig) carteFig.classList.add("is-empty");
  }

  if (carteImg && carteFig) {
    carteImg.addEventListener("error", markCarteEmpty);
    if (carteImg.complete && carteImg.naturalWidth === 0) markCarteEmpty();
  }

  /* ─────────── Carte en grand ─────────── */

  var lightbox = $("#lightbox");
  var lightboxImg = $("#lightboxImg");
  var carteOpen = $("#carteOpen");
  var lightboxClose = $("#lightboxClose");

  function openLightbox() {
    if (!lightbox || !carteImg) return;
    lightboxImg.src = carteImg.currentSrc || carteImg.src;
    lightbox.hidden = false;
    document.body.classList.add("is-locked");
    window.requestAnimationFrame(function () { lightbox.classList.add("is-open"); });
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    window.setTimeout(function () { lightbox.hidden = true; }, 300);
  }

  if (carteOpen) carteOpen.addEventListener("click", openLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeLightbox();
    closeDrawer();
  });
})();
