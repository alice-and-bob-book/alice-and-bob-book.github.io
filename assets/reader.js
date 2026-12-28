// The book reader. Shows the images in the "pages" folder of each language.
// On small screens, two-page spreads are shown one half at a time so the text stays readable.
(function () {
  var reader = document.querySelector(".reader");
  if (!reader) return;
  var stage = reader.querySelector(".stage"), leaf = reader.querySelector(".leaf"), img = leaf.querySelector("img");
  var prev = reader.querySelector(".prev"), next = reader.querySelector(".next"), full = reader.querySelector(".full");
  var count = reader.querySelector(".count");
  var total = +reader.dataset.pages, spreads = reader.dataset.spreads.split("-").map(Number);
  var label = reader.dataset.label;
  var views = [], at = 0, halves = null;

  function isSpread(p) { return p >= spreads[0] && p <= spreads[1]; }
  function src(p) { return "pages/" + (p < 10 ? "0" : "") + p + ".jpg"; }

  function layout() {
    var w = stage.clientWidth, h = stage.clientHeight;
    var fs = document.fullscreenElement === reader;
    var wantHalves = fs ? w < h : reader.clientWidth < 620;
    if (wantHalves !== halves) {
      var page = views.length ? views[at].page : 1, side = views.length ? views[at].side : "";
      halves = wantHalves;
      reader.classList.toggle("halves", halves);
      views = [];
      for (var p = 1; p <= total; p++) {
        if (halves && isSpread(p)) views.push({ page: p, side: "left" }, { page: p, side: "right" });
        else views.push({ page: p, side: "" });
      }
      at = 0;
      while (views[at].page !== page) at++;
      if (side === "right" && halves) at++;
    }
    show();
  }

  function show() {
    var v = views[at];
    leaf.className = "leaf" + (v.side ? " half " + v.side : "");
    // A half page is shown in the largest square that fits.
    var s = Math.min(stage.clientWidth, stage.clientHeight) + "px";
    leaf.style.width = leaf.style.height = v.side ? s : "";
    if (img.getAttribute("src") !== src(v.page)) img.src = src(v.page);
    img.alt = label + " " + (at + 1);
    count.textContent = (at + 1) + " / " + views.length;
    prev.disabled = at === 0;
    next.disabled = at === views.length - 1;
    [1, 2].forEach(function (d) { if (views[at + d]) new Image().src = src(views[at + d].page); });
  }

  function go(d) {
    var to = Math.max(0, Math.min(views.length - 1, at + d));
    if (to !== at) { at = to; show(); }
  }

  prev.addEventListener("click", function () { go(-1); });
  next.addEventListener("click", function () { go(1); });
  reader.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else return;
    e.preventDefault();
  });

  // Tap or click the left/right half to turn the page; swipe on touch screens.
  var startX = null, swiped = false;
  stage.addEventListener("touchstart", function (e) { swiped = false; startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) { swiped = true; go(dx < 0 ? 1 : -1); }
    startX = null;
  });
  stage.addEventListener("click", function (e) {
    if (swiped) { swiped = false; return; }
    var r = stage.getBoundingClientRect();
    go(e.clientX < r.left + r.width / 2 ? -1 : 1);
  });

  if (reader.requestFullscreen && document.fullscreenEnabled) {
    full.hidden = false;
    full.addEventListener("click", function () {
      if (document.fullscreenElement) document.exitFullscreen(); else reader.requestFullscreen();
    });
    document.addEventListener("fullscreenchange", layout);
  }
  window.addEventListener("resize", layout);
  layout();
})();
