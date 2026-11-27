/* Friday Finds — main: state, filters, sorting, hash routing. */

var state = { q: "", category: "All", store: "All", minDisc: 0, sort: "pct" };

var CATEGORIES = ["All", "Audio", "TVs", "Laptops", "Smart Home", "Kitchen", "Gaming", "Toys", "Fitness & Beauty", "Home"];

function $(id) { return document.getElementById(id); }

function storeList() {
  var seen = {};
  var list = ["All"];
  DEALS.forEach(function (d) {
    if (!seen[d.store]) { seen[d.store] = true; list.push(d.store); }
  });
  return list;
}

function filteredDeals() {
  var q = state.q.trim().toLowerCase();
  var out = DEALS.filter(function (d) {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (pctOff(d) < state.minDisc) return false;
    if (q) {
      var hay = (d.title + " " + d.store + " " + d.category).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
  var s = state.sort;
  out.sort(function (a, b) {
    if (s === "pct") return pctOff(b) - pctOff(a);
    if (s === "saved") return saved(b) - saved(a);
    if (s === "price") return a.price - b.price;
    if (s === "name") return a.title.localeCompare(b.title);
    return 0;
  });
  return out;
}

function renderList() {
  var deals = filteredDeals();
  $("stats").innerHTML = statsHtml(DEALS);
  $("count").textContent = deals.length + " of " + DEALS.length + " deals shown";
  $("grid").innerHTML = dealListHtml(deals);
  $("grid").hidden = false;
  $("detail").hidden = true;
  $("detail").innerHTML = "";
  document.querySelectorAll(".controls, .count, .how").forEach(function (el) { el.hidden = false; });
}

function renderDetail(id) {
  var d = null;
  DEALS.forEach(function (x) { if (x.id === id) d = x; });
  if (!d) { renderList(); return; }
  $("stats").innerHTML = statsHtml(DEALS);
  $("grid").hidden = true;
  $("detail").hidden = false;
  $("detail").innerHTML = detailHtml(d);
  document.querySelectorAll(".controls, .count, .how").forEach(function (el) { el.hidden = true; });
  window.scrollTo(0, 0);
}

function route() {
  var hash = window.location.hash || "#/";
  var m = hash.match(/^#\/deal\/(.+)$/);
  if (m) renderDetail(decodeURIComponent(m[1]));
  else renderList();
}

function buildControls() {
  var chips = $("catChips");
  chips.innerHTML = CATEGORIES.map(function (c) {
    return '<button type="button" class="chip" data-cat="' + c + '" aria-pressed="' + (c === state.category) + '">' + c + '</button>';
  }).join("");
  chips.addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    state.category = btn.getAttribute("data-cat");
    chips.querySelectorAll(".chip").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b === btn));
    });
    renderList();
  });

  var storeSel = $("storeSel");
  storeSel.innerHTML = storeList().map(function (s) {
    return '<option value="' + s + '">' + (s === "All" ? "All stores" : s) + '</option>';
  }).join("");
  storeSel.addEventListener("change", function () { state.store = storeSel.value; renderList(); });
  $("discSel").addEventListener("change", function (e) { state.minDisc = parseInt(e.target.value, 10); renderList(); });
  $("sortSel").addEventListener("change", function (e) { state.sort = e.target.value; renderList(); });
  $("q").addEventListener("input", function (e) { state.q = e.target.value; renderList(); });
}

buildControls();
window.addEventListener("hashchange", route);
route();
