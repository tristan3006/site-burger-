/* ═══════════════════════════════════════════════════════════
   Family'zz — mouvement
   Une seule boucle d'animation pilote le bandeau, les rails
   horizontaux, le montage du burger et la jauge de lecture.
   ═══════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ─────────── Ouverture : la photo recule à sa place ───────────
     On arrive sur la photo en plein cadre. Elle recule ensuite très
     exactement sur le panneau du hero : la fenêtre se referme sur le
     rectangle du panneau pendant que l'image, elle, se recadre pour
     que le cliché affiché corresponde au pixel près à la vraie photo.
     La page se compose dessous ; l'effacement final ne se voit pas. */

  var open = $("#open");
  var openBox = $("#openBox");
  var openImg = $("#openImg");
  var introDone = false;
  var openOver = false;

  function endIntro() {
    if (introDone) return;
    introDone = true;
    document.body.classList.add("intro-done");
  }

  function dropOpen() {
    if (openOver) return;
    openOver = true;
    if (open) {
      open.classList.add("is-gone");
      window.setTimeout(function () { document.body.classList.add("open-off"); }, 240);
    }
    endIntro();
  }

  /* Recadrage « cover » : l'image dessinée dans une boîte donnée. */
  function coverIn(w, h, nw, nh) {
    var s = Math.max(w / nw, h / nh);
    return { s: s, x: (w - nw * s) / 2, y: (h - nh * s) / 2 };
  }

  function pullBack() {
    var view = $("#heroView");
    var nw = openImg.naturalWidth;
    var nh = openImg.naturalHeight;
    if (!view || !nw || !nh) { dropOpen(); return; }

    /* Le cadre fixe, et non la fenêtre : innerWidth compte la barre de
       défilement, pas le cadre. Quelques pixels d'écart suffiraient à
       faire sauter la photo au moment de la bascule. */
    var ob = open.getBoundingClientRect();
    var r = view.getBoundingClientRect();
    /* Le panneau doit rester visible : sinon la photo se refermerait sur rien. */
    if (r.width < 8 || r.height < 8 || r.top > ob.bottom - 40 || r.bottom < ob.top + 40) {
      dropOpen(); return;
    }

    var px = r.left - ob.left;
    var py = r.top - ob.top;
    var from = coverIn(ob.width, ob.height, nw, nh);
    var to = coverIn(r.width, r.height, nw, nh);
    var k = to.s / from.s;
    var cut = function (v) { return Math.max(0, v).toFixed(2) + "px"; };

    /* La fenêtre se referme sur le panneau… */
    openBox.style.clipPath = "inset(" + cut(py) + " " + cut(ob.right - r.right) + " " +
      cut(ob.bottom - r.bottom) + " " + cut(px) + ")";

    /* …et l'image, posée au pixel près sur son cadrage plein écran, glisse
       vers celui du panneau. Rien ne la rogne : le cadre s'en charge. */
    openImg.style.width = (nw * from.s).toFixed(2) + "px";
    openImg.style.height = (nh * from.s).toFixed(2) + "px";
    openImg.style.left = from.x.toFixed(2) + "px";
    openImg.style.top = from.y.toFixed(2) + "px";
    openImg.style.objectFit = "fill";
    openImg.style.willChange = "transform";
    openImg.style.transform =
      "translate(" + ((px + to.x) - from.x).toFixed(2) + "px, " +
      ((py + to.y) - from.y).toFixed(2) + "px) scale(" + k.toFixed(5) + ")";
    open.classList.add("is-back");

    window.setTimeout(dropOpen, 860);
  }

  if (open && !reduce) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.body.classList.add("open-run");

    /* La page se compose sous la photo : tout est en place à l'arrivée. */
    endIntro();

    var started = false;
    var start = function () {
      if (started || openOver) return;
      started = true;
      window.setTimeout(pullBack, 260);
    };

    if (openImg.complete && openImg.naturalWidth) start();
    else {
      openImg.addEventListener("load", start, { once: true });
      openImg.addEventListener("error", dropOpen, { once: true });
      window.setTimeout(function () { if (!started) dropOpen(); }, 900);
    }

    /* Si l'on bouge pendant le recul, la cible n'est plus valable. */
    window.addEventListener("resize", dropOpen, { once: true });
    window.addEventListener("wheel", dropOpen, { once: true, passive: true });
    window.addEventListener("touchstart", dropOpen, { once: true, passive: true });
  } else {
    endIntro();
    openOver = true;
  }

  /* ─────────── En-tête ─────────── */

  var head = $("#head");
  var toggle = $("#headToggle");
  var drawer = $("#drawer");
  var lastHeadY = 0;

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
    $$("#drawer a").forEach(function (a) { a.addEventListener("click", closeDrawer); });
  }

  function updateHead(y) {
    if (!head) return;
    head.classList.toggle("is-stuck", y > 24);
    if (y > 260 && y > lastHeadY + 4 && (!drawer || drawer.hidden)) head.classList.add("is-hidden");
    else if (y < lastHeadY - 4 || y < 120) head.classList.remove("is-hidden");
    lastHeadY = y;
  }

  /* ─────────── Apparitions ─────────── */

  var revealEls = $$(".rv, .lines, .wall");

  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var sibs = Array.prototype.filter.call(el.parentNode.children, function (n) {
          return n.classList && n.classList.contains("rv");
        });
        var i = sibs.indexOf(el);
        if (i > 0) el.style.transitionDelay = Math.min(i, 4) * 0.08 + "s";
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ─────────── Compteurs ─────────── */

  function runCount(el) {
    var to = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = clamp((t - t0) / 1500, 0, 1);
      el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec).replace(".", ",");
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  var counters = $$("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    counters.forEach(function (el) {
      var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
      el.textContent = parseFloat(el.getAttribute("data-count")).toFixed(dec).replace(".", ",");
    });
  } else {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        runCount(e.target);
        cio.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ─────────── Mot tournant ─────────── */

  var rotor = $("#rotor");
  if (rotor && !reduce) {
    var words = Array.prototype.slice.call(rotor.children);
    var wi = 0;
    window.setInterval(function () {
      var prev = words[wi];
      wi = (wi + 1) % words.length;
      prev.classList.remove("is-on");
      prev.classList.add("is-out");
      words[wi].classList.remove("is-out");
      words[wi].classList.add("is-on");
    }, 2800);
  }

  /* ─────────── Bandeau : duplication ─────────── */

  var bandTrack = $("#bandTrack");
  var bandSetW = 0;

  function buildBand() {
    if (!bandTrack) return;
    var set = bandTrack.firstElementChild;
    if (!set) return;
    bandSetW = set.getBoundingClientRect().width;
    if (!bandSetW) return;
    var needed = Math.ceil((window.innerWidth * 2) / bandSetW) + 1;
    while (bandTrack.children.length < needed) bandTrack.appendChild(set.cloneNode(true));
  }

  /* ─────────── Boutons magnétiques ─────────── */

  if (fine && !reduce) {
    $$("[data-mag]").forEach(function (el) {
      el.style.transition = "transform .35s cubic-bezier(.19,1,.22,1), background .3s, color .3s, border-color .3s";
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = "translate(" +
          (e.clientX - (r.left + r.width / 2)) * 0.22 + "px," +
          (e.clientY - (r.top + r.height / 2)) * 0.3 + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ─────────── Hero : le panneau photo ─────────── */

  var heroView = $("#heroView");

  if (heroView) {
    var shots = $$("#heroView .hero__shot");
    var dots = $$("#heroDots button");
    var cap = $("#heroCap");
    var CAPS = [
      "Un burger Family’zz, en main",
      "Le mur végétal et son néon",
      "Les frites, coupées sur place",
      "La terrasse, à l'ombre"
    ];
    // Les premières photos tournent toutes seules ; les suivantes
    // n'apparaissent qu'au survol d'un burger de la liste.
    var loop = dots.length || shots.length;
    var si = 0, home = 0, shotTimer = null;

    var show = function (n, text) {
      if (!shots[n] || n === si) return;
      shots[si].classList.remove("is-on");
      if (dots[si]) dots[si].classList.remove("is-on");
      si = n;
      shots[si].classList.add("is-on");
      if (dots[si]) dots[si].classList.add("is-on");
      if (!cap) return;
      var next = text || CAPS[n] || "";
      cap.classList.add("is-swap");
      window.setTimeout(function () {
        cap.textContent = next;
        cap.classList.remove("is-swap");
      }, 340);
    };

    var stop = function () { window.clearTimeout(shotTimer); };

    var queue = function () {
      stop();
      if (reduce || loop < 2) return;
      shotTimer = window.setTimeout(function () {
        home = (home + 1) % loop;
        show(home);
        queue();
      }, 4600);
    };

    dots.forEach(function (b, n) {
      b.addEventListener("click", function () { home = n; show(n); queue(); });
    });

    // Survol d'un burger : la grande photo prend sa place, puis revient.
    $$(".pick__list a").forEach(function (a) {
      var n = parseInt(a.getAttribute("data-shot"), 10);
      var text = a.getAttribute("data-cap") || "";
      if (isNaN(n) || !shots[n]) return;
      var enter = function () { stop(); show(n, text); };
      var leave = function () { show(home); queue(); };
      a.addEventListener("mouseenter", enter);
      a.addEventListener("focus", enter);
      a.addEventListener("mouseleave", leave);
      a.addEventListener("blur", leave);
    });

    if (!reduce && shots.length > 1) {
      // Dérive lente sur la première photo, puis défilement.
      shots[0].style.transition = "none";
      shots[0].style.transform = "scale(1.05)";
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          shots[0].style.transition = "";
          shots[0].style.transform = "";
        });
      });
      queue();
    }
  }

  /* ─────────── Horaires ─────────── */

  // Service en deux temps, dimanche fermé. Source : familyzz.fr
  var MIDI = [11 * 60 + 30, 14 * 60];
  var SOIR = [18 * 60 + 30, 22 * 60];
  var SOIR_WE = [18 * 60 + 30, 23 * 60];
  var SEMAINE = [MIDI, SOIR];
  var WEEKEND = [MIDI, SOIR_WE];
  var SCHEDULE = [[], SEMAINE, SEMAINE, SEMAINE, SEMAINE, WEEKEND, WEEKEND];
  var DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

  function fmt(m) {
    var h = Math.floor(m / 60), r = m % 60;
    return r ? h + "h" + (r < 10 ? "0" + r : r) : h + "h";
  }

  function getStatus(day, mins) {
    var today = SCHEDULE[day], i;
    for (i = 0; i < today.length; i++) {
      if (mins >= today[i][0] && mins < today[i][1]) {
        return { open: true, text: "Ouvert · ferme à " + fmt(today[i][1]) };
      }
    }
    for (i = 0; i < today.length; i++) {
      if (mins < today[i][0]) return { open: false, text: "Fermé · ouvre à " + fmt(today[i][0]) };
    }
    for (i = 1; i <= 7; i++) {
      var d = (day + i) % 7;
      if (SCHEDULE[d].length) {
        return {
          open: false,
          text: "Fermé · ouvre " + (i === 1 ? "demain" : DAYS[d]) + " à " + fmt(SCHEDULE[d][0][0])
        };
      }
    }
    return { open: false, text: "Fermé" };
  }

  function updateHours() {
    var now = new Date();
    var day = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();
    var st = getStatus(day, mins);

    $$("#hoursList li").forEach(function (li) {
      li.classList.toggle("is-today", Number(li.getAttribute("data-day")) === day);
    });

    var pill = $("#statusPill");
    if (pill) {
      pill.textContent = st.text;
      pill.classList.toggle("is-open", st.open);
      pill.hidden = false;
    }

    var dot = $("#liveDot");
    if (dot) dot.classList.toggle("is-open", st.open);

    var live = $("#liveText");
    if (live) live.textContent = st.text;

    var value = $("#todayValue");
    if (value) {
      value.textContent = SCHEDULE[day].length
        ? SCHEDULE[day].map(function (r) { return fmt(r[0]) + "–" + fmt(r[1]); }).join(" · ")
        : "Fermé le dimanche";
    }
  }

  updateHours();
  window.setInterval(updateHours, 60000);

  /* ─────────── Visuel en grand ─────────── */

  var lightbox = $("#lightbox");
  var lightboxImg = $("#lightboxImg");
  var lightboxClose = $("#lightboxClose");

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    window.setTimeout(function () { lightbox.hidden = true; }, 300);
  }

  document.addEventListener("click", function (e) {
    if (!lightbox || !e.target.closest) return;
    var img = e.target.closest("[data-zoom]");
    if (!img) return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || "";
    lightbox.hidden = false;
    document.body.classList.add("is-locked");
    window.requestAnimationFrame(function () { lightbox.classList.add("is-open"); });
  });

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

  /* ─────────── Boucle d'animation ─────────── */

  var progress = $("#progress");
  var bandX = 0;
  var lastY = window.scrollY, smoothVel = 0;
  // Sur écran tactile, les rails se parcourent au doigt.
  var swipeRails = !fine || reduce;
  var rails = $$("[data-rail]").map(function (el) {
    return { el: el, track: el.querySelector(".rail__track"), x: 0 };
  });

  function frame() {
    var y = window.scrollY;
    var winH = window.innerHeight;
    var dy = y - lastY;
    lastY = y;
    smoothVel += (dy - smoothVel) * 0.12;

    updateHead(y);

    if (progress) {
      var max = document.documentElement.scrollHeight - winH;
      progress.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0) + ")";
    }

    // Bandeau : dérive constante, accélérée par le défilement
    if (bandTrack && bandSetW) {
      bandX -= 0.55 + smoothVel * 0.75;
      if (bandX <= -bandSetW) bandX += bandSetW;
      if (bandX > 0) bandX -= bandSetW;
      bandTrack.style.transform = "translate3d(" + bandX + "px,0,0)";
    }

    // Rails : glissement horizontal piloté par le défilement
    if (!swipeRails) {
      rails.forEach(function (r) {
        if (!r.track) return;
        var rect = r.el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > winH + 200) return;
        var p = clamp((winH - rect.top) / (winH + rect.height), 0, 1);
        var dist = r.track.scrollWidth - window.innerWidth;
        var target = dist > 0 ? -p * dist : 0;
        r.x += (target - r.x) * 0.09;
        r.track.style.transform = "translate3d(" + r.x + "px,0,0)";
      });
    }


    window.requestAnimationFrame(frame);
  }

  function boot() {
    buildBand();
    if (swipeRails) rails.forEach(function (r) { r.el.classList.add("is-swipe"); });

    if (!reduce) {
      window.requestAnimationFrame(frame);
    } else {
      updateHead(window.scrollY);
      window.addEventListener("scroll", function () { updateHead(window.scrollY); }, { passive: true });
    }
  }

  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);

  var rt;
  window.addEventListener("resize", function () {
    window.clearTimeout(rt);
    rt = window.setTimeout(buildBand, 250);
  });
})();
