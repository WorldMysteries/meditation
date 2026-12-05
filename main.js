/* ============================================================
   Медитация: основы теории и практики — скрипты сайта
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Год в подвале ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Шапка: тень при прокрутке ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector(".burger");
  var nav = document.querySelector(".main-nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Активная ссылка навигации ---------- */
  var path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".main-nav a").forEach(function (a) {
    var href = (a.getAttribute("href") || "").toLowerCase();
    if (href === path || (path === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  /* ---------- Появление блоков при прокрутке ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Фильтр каталога медитаций ---------- */
  var chips = document.querySelectorAll(".chip[data-filter]");
  var cards = document.querySelectorAll(".med-card");
  var searchInput = document.getElementById("med-search");
  var countEl = document.getElementById("med-count");
  function applyFilter() {
    var active = document.querySelector(".chip.active[data-filter]");
    var cat = active ? active.getAttribute("data-filter") : "all";
    var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var shown = 0;
    cards.forEach(function (card) {
      var okCat = cat === "all" || card.getAttribute("data-cat") === cat;
      var text = card.textContent.toLowerCase();
      var okText = q === "" || text.indexOf(q) !== -1;
      var show = okCat && okText;
      card.classList.toggle("hidden", !show);
      if (show) shown++;
    });
    if (countEl) {
      countEl.textContent = "Показано: " + shown + " из " + cards.length;
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      applyFilter();
    });
  });
  if (searchInput) searchInput.addEventListener("input", applyFilter);
  if (chips.length && cards.length) applyFilter();

  /* ---------- Ссылки вида practice.html#breath активируют фильтр ---------- */
  if (chips.length && location.hash) {
    var hashCat = decodeURIComponent(location.hash.replace("#", "")).toLowerCase();
    var targetChip = null;
    chips.forEach(function (c) {
      if (c.getAttribute("data-filter") === hashCat) targetChip = c;
    });
    if (targetChip) {
      chips.forEach(function (c) { c.classList.remove("active"); });
      targetChip.classList.add("active");
      applyFilter();
      var catalog = document.getElementById("catalog");
      if (catalog) {
        setTimeout(function () {
          catalog.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    }
  }

  /* ---------- Аккордеон шагов ---------- */
  document.querySelectorAll(".med-steps .toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var list = document.getElementById(btn.getAttribute("data-target"));
      if (!list) return;
      var open = list.classList.toggle("show");
      btn.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Виджет дыхания ---------- */
  var circle = document.getElementById("breath-circle");
  var phaseEl = document.getElementById("breath-phase");
  var startBtn = document.getElementById("breath-start");
  var stopBtn = document.getElementById("breath-stop");
  var breathTimer = null;
  var breathState = { phase: 0, secs: 0, running: false };
  var phases = [
    { name: "Вдох", text: "Вдох", scale: 1.06, secs: 4 },
    { name: "Задержка", text: "Задержка", scale: 1.06, secs: 4 },
    { name: "Выдох", text: "Выдох", scale: 0.82, secs: 4 }
  ];

  function breathTick() {
    var p = phases[breathState.phase];
    breathState.secs++;
    if (phaseEl) {
      phaseEl.textContent = p.name + " — " + Math.max(0, p.secs - breathState.secs) + " с";
    }
    if (breathState.secs >= p.secs) {
      breathState.phase = (breathState.phase + 1) % phases.length;
      breathState.secs = 0;
      p = phases[breathState.phase];
      if (circle) circle.style.transform = "scale(" + p.scale + ")";
      if (circle) {
        var label = circle.querySelector("p");
        if (label) label.textContent = p.text;
      }
    }
  }

  function breathStop() {
    breathState.running = false;
    clearInterval(breathTimer);
    if (circle) circle.style.transform = "scale(0.82)";
    if (phaseEl) phaseEl.textContent = "Сессия завершена";
    var label = circle && circle.querySelector("p");
    if (label) label.textContent = "Отдохните";
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
  }

  function breathStart() {
    breathState.phase = 0;
    breathState.secs = 0;
    breathState.running = true;
    var p = phases[0];
    if (circle) circle.style.transform = "scale(" + p.scale + ")";
    var label = circle && circle.querySelector("p");
    if (label) label.textContent = p.text;
    if (phaseEl) phaseEl.textContent = p.name + " — 4 с";
    if (startBtn) startBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = false;
    breathTimer = setInterval(breathTick, 1000);
  }

  if (startBtn) startBtn.addEventListener("click", breathStart);
  if (stopBtn) stopBtn.addEventListener("click", breathStop);

  /* ---------- Тон «ОМ» (Web Audio) ---------- */
  var omBtn = document.getElementById("om-play");
  var omCtx = null;
  var omNodes = null;

  function omStop() {
    if (omNodes) {
      try {
        omNodes.gain.gain.setTargetAtTime(0.0001, omCtx.currentTime, 0.4);
        omNodes.osc.forEach(function (o) {
          o.stop(omCtx.currentTime + 1.6);
        });
      } catch (e) { /* ignore */ }
      omNodes = null;
    }
    if (omBtn) {
      omBtn.textContent = "▶ Слушать вибрацию ОМ";
      omBtn.setAttribute("aria-pressed", "false");
    }
  }

  function omStart() {
    if (!omCtx) omCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (omCtx.state === "suspended") omCtx.resume();

    var master = omCtx.createGain();
    master.gain.setValueAtTime(0.0001, omCtx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.22, omCtx.currentTime + 0.8);
    master.connect(omCtx.destination);

    var freqs = [68.05, 136.1, 204.15]; // гармоника 136,1 Гц — «частота ОМ»
    var osc = freqs.map(function (f, i) {
      var o = omCtx.createOscillator();
      var g = omCtx.createGain();
      o.type = i === 0 ? "sine" : "triangle";
      o.frequency.value = f;
      g.gain.value = [1, 0.45, 0.18][i];
      o.connect(g);
      g.connect(master);
      o.start();
      return o;
    });

    omNodes = { gain: master, osc: osc };
    if (omBtn) {
      omBtn.textContent = "■ Остановить звук";
      omBtn.setAttribute("aria-pressed", "true");
    }
  }

  if (omBtn) {
    omBtn.addEventListener("click", function () {
      if (omNodes) { omStop(); } else { omStart(); }
    });
  }
})();
