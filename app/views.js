/* Friday Finds — views: turns deal data into HTML. No network calls. */

var VERDICT_LABELS = {
  "new-low": "New low",
  "strong": "Strong deal",
  "routine": "Routine sale",
  "weak": "Weak \u2014 inflated was-price"
};

/* One-line plain-language meaning of each verdict, shown under the chip. */
var VERDICT_WHY = {
  "new-low": "Lowest price ever tracked for this item.",
  "strong": "A genuine cut off the price it actually sold at.",
  "routine": "Real saving, but small — this price comes around often.",
  "weak": "The advertised saving rests on a strike price it never really sold at."
};

function pctOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}
function saved(d) {
  return d.was - d.price;
}
function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function verdictChip(d) {
  return '<span class="v v-' + d.verdict + '">' + VERDICT_LABELS[d.verdict] + '</span>';
}

function dealCard(d) {
  return '<article class="card">' +
    '<h3><a href="#/deal/' + d.id + '">' + esc(d.title) + '</a></h3>' +
    '<div class="meta"><span class="store">' + esc(d.store) + '</span>' +
    '<span class="cat">' + esc(d.category) + '</span></div>' +
    '<div class="prices"><span class="now">' + money(d.price) + '</span>' +
    '<span class="was">' + money(d.was) + '</span>' +
    '<span class="off">-' + pctOff(d) + '%</span></div>' +
    '<div>' + verdictChip(d) + ' <span class="verdict-why">' + VERDICT_WHY[d.verdict] + '</span></div>' +
    '<p class="evidence">' + esc(d.evidence) + '</p>' +
    '<p class="checked">Checked ' + CHECKED_LABEL + ' &middot; ' + esc(d.source) + '</p>' +
    '<a class="shop" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + ' &rarr;</a>' +
    '</article>';
}

function dealListHtml(deals) {
  if (!deals.length) {
    return '<div class="empty"><strong>No deals match.</strong><br>Try a different search or loosen the filters.</div>';
  }
  return deals.map(dealCard).join("");
}

function statsHtml(deals) {
  var totalSaved = deals.reduce(function (sum, d) { return sum + saved(d); }, 0);
  var newLows = deals.filter(function (d) { return d.verdict === "new-low"; }).length;
  var avgPct = deals.length
    ? Math.round(deals.reduce(function (sum, d) { return sum + pctOff(d); }, 0) / deals.length)
    : 0;
  var stores = {};
  deals.forEach(function (d) { stores[d.store] = true; });
  return '<div class="stat"><b>' + deals.length + '</b><span>verified deals</span></div>' +
    '<div class="stat"><b>' + Object.keys(stores).length + '</b><span>stores</span></div>' +
    '<div class="stat"><b>' + avgPct + '%</b><span>average discount</span></div>' +
    '<div class="stat"><b>' + newLows + '</b><span>new all-time lows</span></div>' +
    '<div class="stat"><b>' + money(totalSaved) + '</b><span>total savings if you bought one of each</span></div>';
}

function detailHtml(d) {
  var same = DEALS.filter(function (x) { return x.title === d.title && x.id !== d.id; });
  var compare = "";
  if (same.length) {
    compare = '<dt>Same product elsewhere</dt><dd>' + same.map(function (x) {
      return '<a href="#/deal/' + x.id + '">' + esc(x.store) + ' &mdash; ' + money(x.price) + '</a>';
    }).join(" &middot; ") + '</dd>';
  }
  var note = d.note ? '<dt>Deal condition</dt><dd><strong>' + esc(d.note) + '</strong></dd>' : "";
  return '<a class="back" href="#/">&larr; Back to all deals</a>' +
    '<h2>' + esc(d.title) + '</h2>' +
    '<div class="meta"><span class="store">' + esc(d.store) + '</span>' +
    '<span class="cat">' + esc(d.category) + '</span></div>' +
    '<div class="prices"><span class="now">' + money(d.price) + '</span>' +
    '<span class="was">' + money(d.was) + '</span>' +
    '<span class="off">-' + pctOff(d) + '% &middot; save ' + money(saved(d)) + '</span></div>' +
    '<p>' + verdictChip(d) + '</p>' +
    '<p>' + esc(d.evidence) + '</p>' +
    '<dl>' +
    '<dt>Sale price</dt><dd>' + money(d.price) + '</dd>' +
    '<dt>Usual price</dt><dd>' + money(d.was) + '</dd>' +
    '<dt>Discount</dt><dd>' + pctOff(d) + '% off, saving ' + money(saved(d)) + '</dd>' +
    '<dt>Checked</dt><dd>' + CHECKED_LABEL + '</dd>' +
    '<dt>Source</dt><dd>' + esc(d.source) + '</dd>' +
    note + compare +
    '</dl>' +
    '<p><a class="shop" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + ' &rarr;</a></p>' +
    '<p class="fine">Prices move all day on Black Friday — confirm the price at checkout before you buy. The link opens the store&rsquo;s own search for this exact product.</p>';
}
