// Library lists: one OpenStreetMap map (drawn with Leaflet) with a pin for every library in the list.
// Clicking a name in the list zooms the map in on that library; clicking a pin shows its name.
(function () {
  if (!window.L) return;
  var pin = L.divIcon({ className: "pin", html: "<span></span>", iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24] });

  document.querySelectorAll(".places").forEach(function (list) {
    var box = list.parentNode, el = box.querySelector(".map");
    if (!el) return;
    var map = L.map(el, { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    var points = [];
    list.querySelectorAll("a.place").forEach(function (a) {
      var ll = [+a.dataset.lat, +a.dataset.lon];
      points.push(ll);
      a._marker = L.marker(ll, { icon: pin, title: a.textContent }).addTo(map)
        .bindPopup('<a href="' + a.href + '" target="_blank" rel="noopener">' + a.innerHTML + "</a>");
    });
    function showAll() {
      if (points.length === 1) map.setView(points[0], 15);
      else map.fitBounds(points, { padding: [36, 36], maxZoom: 15 });
    }
    showAll();

    list.addEventListener("click", function (e) {
      var a = e.target.closest("a.place");
      if (!a) return;
      e.preventDefault();
      list.querySelectorAll("a.place[aria-current]").forEach(function (b) { b.removeAttribute("aria-current"); });
      a.setAttribute("aria-current", "true");
      map.setView(a._marker.getLatLng(), 16);
      a._marker.openPopup();
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    var all = box.querySelector(".show-all");
    if (all && points.length < 2) all.hidden = true;
    else if (all) all.addEventListener("click", function () {
      map.closePopup();
      list.querySelectorAll("a.place[aria-current]").forEach(function (b) { b.removeAttribute("aria-current"); });
      showAll();
    });
  });
})();
