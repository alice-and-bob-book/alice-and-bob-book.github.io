// Library lists: clicking a name shows that place on an OpenStreetMap map under the list.
// Nothing is loaded from OpenStreetMap until a name is clicked.
(function () {
  document.querySelectorAll(".places").forEach(function (list) {
    var box = list.parentNode, map = box.querySelector(".map");
    if (!map) return;
    var frame = map.querySelector("iframe"), bigger = map.querySelector(".bigger");
    list.addEventListener("click", function (e) {
      var a = e.target.closest("a.place");
      if (!a) return;
      e.preventDefault();
      var lat = +a.dataset.lat, lon = +a.dataset.lon, dy = 0.004, dx = 0.007;
      frame.src = "https://www.openstreetmap.org/export/embed.html?bbox=" +
        [lon - dx, lat - dy, lon + dx, lat + dy].join(",") + "&layer=mapnik&marker=" + lat + "," + lon;
      bigger.href = a.href;
      list.querySelectorAll("a.place[aria-current]").forEach(function (b) { b.removeAttribute("aria-current"); });
      a.setAttribute("aria-current", "true");
      map.hidden = false;
      box.classList.add("map-open");
      map.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
})();
