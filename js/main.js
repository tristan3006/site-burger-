/* ═══════════════════════════════════════════════════════════
   Family'zz — mouvement
   Une seule boucle d'animation pilote le bandeau, les rails
   horizontaux et la jauge de lecture.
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
  var openTone = $("#openTone");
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
    var view = $("#cut");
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
    /* L'arrivée : le cadrage exact du titre, lu dans sa feuille de style. */
    var line = getComputedStyle($("#cutA"));
    var at = line.backgroundPosition.split(" ").map(parseFloat);
    var ts = r.width * parseFloat(line.backgroundSize) / 100 / nw;
    var to = { s: ts, x: (r.width - nw * ts) * at[0] / 100, y: (r.height - nh * ts) * at[1] / 100 };
    var k = to.s / from.s;
    var cut = function (v) { return Math.max(0, v).toFixed(2) + "px"; };

    /* La fenêtre se referme sur le panneau… */
    openBox.style.clipPath = "inset(" + cut(py) + " " + cut(ob.right - r.right) + " " +
      cut(ob.bottom - r.bottom) + " " + cut(px) + ")";

    /* …et l'image, posée au pixel près sur son cadrage plein écran, glisse
       vers celui du panneau. Rien ne la rogne : le cadre s'en charge. */
    [openImg, openTone].forEach(function (im) {
      if (!im) return;
      im.style.width = (nw * from.s).toFixed(2) + "px";
      im.style.height = (nh * from.s).toFixed(2) + "px";
      im.style.left = from.x.toFixed(2) + "px";
      im.style.top = from.y.toFixed(2) + "px";
      im.style.objectFit = "fill";
      im.style.willChange = "transform";
      im.style.transform =
        "translate(" + ((px + to.x) - from.x).toFixed(2) + "px, " +
        ((py + to.y) - from.y).toFixed(2) + "px) scale(" + k.toFixed(5) + ")";
    });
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

  /* Ce qui est ouvert par-dessus la page la fige, et la retire du clavier. */
  function hold(on, withHead) {
    document.documentElement.classList.toggle("is-locked", on);
    ["#top", ".foot", "#callbar"].concat(withHead ? ["#head"] : []).forEach(function (s) {
      var el = $(s);
      if (el) el.inert = on;
    });
  }

  var drawerTimer;

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    head.classList.remove("is-menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");
    hold(false);
    drawerTimer = window.setTimeout(function () { drawer.hidden = true; }, 280);
  }

  function openDrawer() {
    window.clearTimeout(drawerTimer);
    drawer.hidden = false;
    void drawer.offsetWidth; // pour que la transition parte bien de l'état fermé
    drawer.classList.add("is-open");
    head.classList.add("is-menu");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Fermer le menu");
    hold(true);
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      if (drawer.classList.contains("is-open")) closeDrawer(); else openDrawer();
    });
    $$("#drawer a").forEach(function (a) { a.addEventListener("click", closeDrawer); });
    /* L'écran s'élargit : le bouton de fermeture disparaît, le menu aussi. */
    window.addEventListener("resize", function () {
      if (getComputedStyle(toggle).display === "none") closeDrawer();
    });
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

  /* ─────────── Le titre découpé dans la photo ───────────
     Deux couches du même mot se relaient : on charge la photo sur la
     couche cachée, puis on la fait apparaître. Le changement se fond,
     et les lettres restent les seules fenêtres sur l'image. */

  var cut = $("#cut");
  if (cut) {
    var cutA = $("#cutA"), cutB = $("#cutB"), cutCap = $("#heroCap");
    var onTop = false, cutTimer = null, cutHome = 0, turn = 0;

    /* Une url() passée par propriété personnalisée se résout depuis la
       feuille de style, pas depuis la page : on la rend absolue. */
    var shot = function (src, cap, pos) {
      var n = pos.split(" ");
      return { src: new URL(src, document.baseURI).href, cap: cap,
        zoom: n[0] + "%", at: n[1] + "% " + n[2] + "%" };
    };

    var SHOTS = (cut.getAttribute("data-shots") || "").split("\n")
      .map(function (l) { return l.trim().split("|"); })
      .filter(function (l) { return l.length === 3; })
      .map(function (l) { return shot(l[0], l[1], l[2]); });

    var dress = function (el, s) {
      el.style.setProperty("--img", 'url("' + s.src + '")');
      el.style.setProperty("--zoom", s.zoom);
      el.style.setProperty("--at", s.at);
    };

    /* On ne change de photo qu'une fois la suivante chargée : le mot ne
       clignote jamais, et rien n'est téléchargé avant d'être utile. */
    var paint = function (s) {
      var mine = ++turn;
      var im = new Image();
      im.onload = function () {
        if (mine !== turn) return;
        dress(onTop ? cutA : cutB, s);
        cutB.classList.toggle("is-on", !onTop);
        onTop = !onTop;
        if (!cutCap) return;
        cutCap.classList.add("is-swap");
        window.setTimeout(function () {
          if (mine === turn) cutCap.textContent = s.cap;
          cutCap.classList.remove("is-swap");
        }, 300);
      };
      im.src = s.src;
    };

    var stopCut = function () { window.clearTimeout(cutTimer); };

    var queueCut = function () {
      stopCut();
      if (reduce || SHOTS.length < 2) return;
      cutTimer = window.setTimeout(function () {
        cutHome = (cutHome + 1) % SHOTS.length;
        paint(SHOTS[cutHome]);
        queueCut();
      }, 5200);
    };

    queueCut();

    /* Survoler un best-seller remplit le titre de ce burger-là. */
    $$(".pick__list a").forEach(function (a) {
      var s = shot(a.getAttribute("data-img"), a.getAttribute("data-cap"), a.getAttribute("data-pos"));
      var enter = function () { stopCut(); paint(s); };
      var leave = function () { paint(SHOTS[cutHome]); queueCut(); };
      a.addEventListener("mouseenter", enter);
      a.addEventListener("focus", enter);
      a.addEventListener("mouseleave", leave);
      a.addEventListener("blur", leave);
      if (fine) window.addEventListener("load", function () { new Image().src = s.src; });
    });
  }

  /* ─────────── Barre de commande ───────────
     Sur téléphone, elle prend le relais dès que le bouton du hero est
     passé, et s'efface devant l'appel final, qui porte déjà le numéro. */

  var callbar = $("#callbar");
  if (callbar) {
    var heroAct = $(".hero__act"), end = $(".end");
    if ("IntersectionObserver" in window) {
      var passed = false, atEnd = false;
      var sync = function () { callbar.classList.toggle("is-on", passed && !atEnd); };
      new IntersectionObserver(function (es) {
        var e = es[es.length - 1];
        passed = !e.isIntersecting && e.boundingClientRect.top < 0;
        sync();
      }).observe(heroAct);
      new IntersectionObserver(function (es) {
        var e = es[es.length - 1];
        atEnd = e.isIntersecting || e.boundingClientRect.top < 0;
        sync();
      }, { rootMargin: "0px 0px -120px 0px" }).observe(end);
    } else callbar.classList.add("is-on");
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

  /* Jours fériés : les horaires de la semaine n'y valent plus rien, et on ne
     connaît pas ceux du restaurant. On invite à appeler plutôt que d'annoncer
     « Ouvert » le 25 décembre. */
  var FERIES = ["1/1", "1/5", "8/5", "14/7", "15/8", "1/11", "11/11", "25/12"];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet",
    "août", "septembre", "octobre", "novembre", "décembre"];

  function paques(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100;
    var h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    var l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    var n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  }

  function isFerie(d) {
    if (FERIES.indexOf(d.getDate() + "/" + (d.getMonth() + 1)) > -1) return true;
    var n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - paques(d.getFullYear())) / 864e5);
    return n === 1 || n === 39 || n === 50; // lundi de Pâques, Ascension, lundi de Pentecôte
  }

  function inDays(now, i) { return new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); }

  function getStatus(now) {
    var day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    var today = SCHEDULE[day], i;
    if (today.length && isFerie(now)) return { open: false, text: "Jour férié · appelez avant de venir" };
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
        if (isFerie(inDays(now, i))) {
          return { open: false, text: "Fermé · " + (i === 1 ? "demain" : DAYS[d]) + " férié, appelez avant de venir" };
        }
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
    var st = getStatus(now);

    $$("#hoursList li").forEach(function (li) {
      var on = Number(li.getAttribute("data-day")) === day, v = li.lastElementChild;
      if (!li.hasAttribute("data-h")) li.setAttribute("data-h", v.textContent);
      li.classList.toggle("is-today", on);
      v.textContent = on && SCHEDULE[day].length && isFerie(now) ? "Férié, à vérifier" : li.getAttribute("data-h");
    });

    var pill = $("#statusPill");
    if (pill) {
      pill.textContent = st.text;
      pill.classList.toggle("is-open", st.open);
      pill.hidden = false;
    }

    $$("[data-now]").forEach(function (el) { el.textContent = st.text; });

    /* Un férié dans la semaine qui vient, un jour où l'on ouvre d'habitude. */
    var note = $("#ferieNote");
    if (note) {
      note.hidden = true;
      for (var i = 0; i < 7; i++) {
        var d = inDays(now, i);
        if (!SCHEDULE[d.getDay()].length || !isFerie(d)) continue;
        var n = d.getDate(), name = DAYS[d.getDay()];
        note.textContent = name.charAt(0).toUpperCase() + name.slice(1) + " " + (n === 1 ? "1er" : n) + " " +
          MOIS[d.getMonth()] + ", jour férié : appelez avant de venir.";
        note.hidden = false;
        break;
      }
    }
  }

  updateHours();
  window.setInterval(updateHours, 60000);

  /* ─────────── Visuel en grand ─────────── */

  var lightbox = $("#lightbox");
  var lightboxImg = $("#lightboxImg");
  var lightboxClose = $("#lightboxClose");

  var zoomFrom = null, zoomTimer;

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    hold(false, true);
    if (zoomFrom) zoomFrom.focus({ preventScroll: true });
    zoomTimer = window.setTimeout(function () { lightbox.hidden = true; }, 300);
  }

  function openLightbox(img, from) {
    window.clearTimeout(zoomTimer);
    zoomFrom = from || img;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || "";
    lightbox.hidden = false;
    void lightbox.offsetWidth;
    lightbox.classList.add("is-open");
    hold(true, true);
    lightboxClose.focus({ preventScroll: true });
  }

  if (lightbox && lightboxClose) {
    /* Les photos s'ouvrent à la souris, au doigt et au clavier. */
    $$("[data-zoom]").forEach(function (img) {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", "Agrandir la photo : " + img.alt);
      img.addEventListener("click", function () { openLightbox(img); });
      img.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        openLightbox(img);
      });
    });
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeLightbox();
    closeDrawer();
  });

  /* ─────────── La carte : une photo qui suit la liste ───────────
     Sur grand écran, les vignettes laissent la place à une seule grande photo,
     fixe à côté de la liste. Elle montre le burger survolé ou, à défaut, celui
     qui passe au milieu de l'écran. Rien ne glisse sur le côté. */

  var carte = $("#carteFull");
  var wideScreen = window.matchMedia("(min-width: 900px)");

  function buildView() {
    if (!carte || !wideScreen.matches || carte.classList.contains("has-view") || !("IntersectionObserver" in window)) return;
    var items = Array.prototype.slice.call(carte.querySelectorAll("li"));
    var view = document.createElement("button");
    view.type = "button";
    view.className = "carte__view";

    var photos = items.map(function (li) {
      var t = li.querySelector(".carte__t"), im = new Image();
      im.loading = "lazy";
      im.decoding = "async";
      im.alt = "";
      im.src = t.src;
      view.appendChild(im);
      return im;
    });

    var cur = -1, z = 1, hovered = false;

    function show(i) {
      if (i === cur) return;
      var down = i > cur, first = cur < 0;
      if (!first) items[cur].classList.remove("is-on");
      cur = i;
      items[i].classList.add("is-on");
      view.setAttribute("aria-label", "Agrandir la photo : " + items[i].querySelector(".carte__t").alt);
      photos[i].style.zIndex = ++z;
      /* La nouvelle photo se déroule par-dessus l'autre, dans le sens où l'on va. */
      if (!first && !reduce && photos[i].animate) {
        photos[i].animate([
          { clipPath: down ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)", transform: "scale(1.14)" },
          { clipPath: "inset(0 0 0 0)", transform: "none" }
        ], { duration: 640, easing: "cubic-bezier(.19,1,.22,1)" });
      }
    }

    var mid = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !hovered) show(items.indexOf(e.target)); });
    }, { rootMargin: "-50% 0px -50% 0px" });

    items.forEach(function (li, i) {
      mid.observe(li);
      if (fine) li.addEventListener("mouseenter", function () { hovered = true; show(i); });
      li.addEventListener("click", function () { show(i); });
    });
    carte.querySelector("ol").addEventListener("mouseleave", function () { hovered = false; });
    view.addEventListener("click", function () {
      if (lightbox && lightboxClose) openLightbox(items[cur].querySelector(".carte__t"), view);
    });

    carte.insertBefore(view, carte.firstChild);
    carte.classList.add("has-view");
    show(0);
  }

  buildView();
  if (wideScreen.addEventListener) wideScreen.addEventListener("change", buildView);

  /* ─────────── Boucle d'animation ─────────── */

  var progress = $("#progress");
  var bandX = 0;
  var lastY = window.scrollY, smoothVel = 0;

  /* À la souris, le défilement de la page fait glisser les photos du lieu.
     Au doigt, on les parcourt à la main. */
  var rows = [];
  if (fine && !reduce) {
    $$("[data-rail]").forEach(function (rail) {
      rail.classList.add("is-drive");
      rows.push({ el: rail.querySelector(".rail__track"), photo: rail.querySelector("img"), x: null });
    });
  }

  var endBurger = $("#endBurger");

  /* La course d'une rangée se joue pendant que ses photos sont entières à
     l'écran : la première est encore là quand elles finissent d'entrer, la
     dernière est arrivée avant qu'elles ne sortent. Aucune n'est perdue. */
  function driveRow(r, winH, ease) {
    var top = r.el.getBoundingClientRect().top;
    var h = r.el.offsetHeight;
    if (top + h < -200 || top > winH + 200) return;
    var wide = document.documentElement.clientWidth;
    var dist = r.el.offsetWidth - wide;
    var target = 0;
    if (dist > 0) {
      var low = winH - r.photo.offsetHeight - 56; // la photo et son nom
      var p = (low * 0.94 - top) / Math.max(low * 0.6, winH * 0.2); // un temps d'arrêt à chaque bout
      /* Avant et après, la rangée continue sur son élan, sans à-coup. */
      if (p < 0) p *= 0.4; else if (p > 1) p = 1 + (p - 1) * 0.4;
      target = -p * dist;

      /* Au clavier, la photo choisie vient au milieu. */
      var f = document.activeElement;
      if (f && f !== document.body && r.el.contains(f) && f.matches(":focus-visible")) {
        var card = f.closest(".shot");
        target = clamp((wide - card.offsetWidth) / 2 - card.offsetLeft, -dist, 0);
      }
    }
    r.x = r.x === null ? target : r.x + (target - r.x) * ease;
    r.el.style.transform = "translate3d(" + r.x.toFixed(2) + "px,0,0)";
  }

  var lastT = 0;

  function frame(now) {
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

    // Même inertie à 30, 60 ou 120 images par seconde
    var ease = 1 - Math.exp(-Math.min(now - lastT, 200) / 120);
    lastT = now;
    rows.forEach(function (r) { driveRow(r, winH, ease); });

    // Le burger de la fin monte et se redresse en arrivant
    if (endBurger) {
      var er = endBurger.parentNode.getBoundingClientRect();
      if (er.top < winH + 200) {
        var q = 1 - clamp((winH - er.top) / Math.min(er.height, winH), 0, 1);
        endBurger.style.transform = "translate3d(0," + (q * 90).toFixed(1) + "px,0) rotate(" + (q * 9).toFixed(2) + "deg)";
      }
    }

    window.requestAnimationFrame(frame);
  }

  function boot() {
    buildBand();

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
