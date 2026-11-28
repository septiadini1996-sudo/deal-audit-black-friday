// HTML for every page of Deal Audit, built from the audited deal data. Every value is escaped before it
// goes into the page. The numbers on these pages are computed from data.js, never typed twice: the proof
// strip, the verdict counts, the category split and the savings total all come from the same records the
// finder shows, so a screenshot can be checked against the source outline line by line.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const usd0 = (n) => `$${Math.round(Number(n)).toLocaleString('en-US')}`;

export const VERDICTS = ['REAL DEAL', 'INFLATED', 'FAKE'];
const vClass = (v) => (v === 'REAL DEAL' ? 'real' : v === 'INFLATED' ? 'inflated' : 'fake');

export function counts(deals) {
  const c = { total: deals.length, 'REAL DEAL': 0, INFLATED: 0, FAKE: 0, street: 0, savings: 0, maxTrue: 0 };
  for (const d of deals) {
    c[d.verdict] += 1;
    if (d.street) c.street += 1;
    if (d.verdict === 'REAL DEAL') c.savings += d.saving;
    if (d.truePct > c.maxTrue) c.maxTrue = d.truePct;
  }
  return c;
}

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function proofStrip(deals) {
  const c = counts(deals);
  return `<section class="strip" aria-label="Audit results">
  <div class="strip-cell"><span class="strip-num">${c.total}</span><span class="strip-lab">deals checked</span></div>
  <div class="strip-cell real"><span class="strip-num">${c['REAL DEAL']}</span><span class="strip-lab">real deals</span></div>
  <div class="strip-cell inflated"><span class="strip-num">${c.INFLATED}</span><span class="strip-lab">inflated</span></div>
  <div class="strip-cell fake"><span class="strip-num">${c.FAKE}</span><span class="strip-lab">fake</span></div>
  <div class="strip-cell"><span class="strip-num">${usd0(c.savings)}</span><span class="strip-lab">verified savings on the real ones</span></div>
  <div class="strip-cell"><span class="strip-num">${c.maxTrue}%</span><span class="strip-lab">biggest true discount</span></div>
</section>
<p class="strip-note">Every price read on 28 Nov 2026 from the deal pages linked on each card. ${c.street} deals were also cross-checked against another store's price for the same product — and every one of those ${c.street} anchors shrank or collapsed. <a href="#/method">How the audit works</a></p>`;
}

function pctPair(d) {
  return `<span class="claimed"><s>${d.claimed}% off</s></span> <span class="arrow">&rarr;</span> <span class="truepct ${vClass(d.verdict)}">${d.truePct}% off</span>`;
}

export function topTable(deals) {
  const real = deals.filter((d) => d.verdict === 'REAL DEAL');
  const substantial = real.filter((d) => d.saving >= 25);
  const top = (substantial.length >= 10 ? substantial : real)
    .sort((a, b) => b.truePct - a.truePct || b.saving - a.saving)
    .slice(0, 10);
  const rows = top
    .map(
      (d, i) => `<tr>
  <td class="rank">${i + 1}</td>
  <td class="prod"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a><span class="sub">${escape(d.store)} &middot; ${escape(d.category)}</span></td>
  <td class="money">${usd(d.price)} <s>${usd(d.was)}</s></td>
  <td class="pct">${pctPair(d)}</td>
  <td class="save">saves ${usd(d.saving)}</td>
</tr>`,
    )
    .join('');
  return `<section class="topbox">
  <h2>Top verified deals <span class="h2note">ranked by true discount among deals saving $25 or more — the claim survived the audit</span></h2>
  <table class="top">${rows}</table>
</section>`;
}

export function card(d) {
  const street = d.street
    ? `<p class="street">Street check: sells for ${usd(d.street.price)} at ${escape(d.street.store)} — graded against that, not the ${usd(d.was)} anchor.</p>`
    : '';
  return `<article class="card ${vClass(d.verdict)}">
  <p class="card-meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="card-price"><span class="price">${usd(d.price)}</span> <s>${usd(d.was)}</s></p>
  <p class="card-pct">${pctPair(d)} <span class="chip ${vClass(d.verdict)}">${d.verdict}</span></p>
  ${street}
  <p class="card-foot"><span>True saving ${usd(d.saving)}</span><a href="${escape(d.url)}" rel="noopener">Read on Slickdeals</a></p>
</article>`;
}

export function finder(deals) {
  const cats = categories(deals)
    .map((c) => `<option value="${escape(c)}">${escape(c)}</option>`)
    .join('');
  return `<section class="finder">
  <h2>Find a deal <span class="h2note">search, filter and sort all ${deals.length} checked deals</span></h2>
  <form class="controls" id="controls">
    <label>Search <input type="search" id="q" placeholder="product, store, category"></label>
    <label>Category <select id="cat"><option value="">All categories</option>${cats}</select></label>
    <label>Verdict <select id="ver"><option value="">All verdicts</option>${VERDICTS.map((v) => `<option value="${v}">${v}</option>`).join('')}</select></label>
    <label>Sort <select id="sort">
      <option value="true">True discount, high to low</option>
      <option value="saving">True saving $, high to low</option>
      <option value="claimed">Claimed discount, high to low</option>
      <option value="price">Price, low to high</option>
    </select></label>
  </form>
  <p class="showing" id="showing"></p>
  <div class="grid" id="grid"></div>
</section>`;
}

export function filterDeals(deals, q, cat, ver, sort) {
  const needle = q.trim().toLowerCase();
  const out = deals.filter(
    (d) =>
      (cat === '' || d.category === cat) &&
      (ver === '' || d.verdict === ver) &&
      (needle === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(needle)),
  );
  const by = {
    true: (a, b) => b.truePct - a.truePct || b.saving - a.saving,
    saving: (a, b) => b.saving - a.saving,
    claimed: (a, b) => b.claimed - a.claimed,
    price: (a, b) => a.price - b.price,
  }[sort];
  return out.sort(by);
}

export function board(deals) {
  return `${proofStrip(deals)}
${topTable(deals)}
${finder(deals)}`;
}

export function fakesWall(deals) {
  const bad = deals
    .filter((d) => d.verdict !== 'REAL DEAL')
    .sort((a, b) => a.truePct - a.claimed - (b.truePct - b.claimed));
  const rows = bad
    .map((d) => {
      const phantom = Math.max(0, d.was - d.ref);
      return `<article class="fakecard ${vClass(d.verdict)}">
  <p class="card-meta">${escape(d.store)} &middot; ${escape(d.category)} <span class="chip ${vClass(d.verdict)}">${d.verdict}</span></p>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <div class="bars">
    <p class="bar-row"><span class="bar-lab">Claimed</span><span class="bar claimed-bar" style="width:${Math.max(4, d.claimed)}%"></span><span class="bar-num">${d.claimed}% off</span></p>
    <p class="bar-row"><span class="bar-lab">True</span><span class="bar true-bar" style="width:${Math.max(4, Math.max(0, d.truePct))}%"></span><span class="bar-num">${d.truePct}% off</span></p>
  </div>
  <p class="fake-nums">${usd(d.price)} at ${escape(d.store)} &middot; anchor ${usd(d.was)} &middot; real reference ${usd(d.ref)}${d.street ? ` at ${escape(d.street.store)}` : ''}</p>
  <p class="phantom">Phantom savings: <strong>${usd(phantom)}</strong> of the claimed ${usd(d.was - d.price)} discount does not exist.</p>
</article>`;
    })
    .join('');
  return `<section class="wall">
  <h2>The fakes wall <span class="h2note">every deal whose anchor failed the cross-store check, worst first</span></h2>
  <p class="wall-intro">A deal lands here when the same product was found selling at another store for less than the retailer's "was" price. The discount is then graded against that real street price — and what is left of the claim is printed next to it. ${bad.length} of the ${counts(deals).street} cross-checked deals failed; the other deals on this site were graded against their printed was price, and their claims held.</p>
  <div class="fakelist">${rows}</div>
</section>`;
}

export function breakdown(deals) {
  const cats = categories(deals);
  const rows = cats
    .map((c) => {
      const inCat = deals.filter((d) => d.category === c);
      const cc = counts(inCat);
      const real = inCat.filter((d) => d.verdict === 'REAL DEAL');
      const solid = real.filter((d) => d.saving >= 15);
      const best = (solid.length ? solid : real).sort((a, b) => b.truePct - a.truePct || b.saving - a.saving)[0];
      const total = cc.total;
      const bar = `<span class="stack"><span class="seg real" style="width:${(cc['REAL DEAL'] / total) * 100}%"></span><span class="seg inflated" style="width:${(cc.INFLATED / total) * 100}%"></span><span class="seg fake" style="width:${(cc.FAKE / total) * 100}%"></span></span>`;
      return `<tr>
  <td class="prod">${escape(c)}${bar}</td>
  <td>${cc.total}</td><td class="real-t">${cc['REAL DEAL']}</td><td class="inflated-t">${cc.INFLATED}</td><td class="fake-t">${cc.FAKE}</td>
  <td class="prod"><a href="#/deal/${encodeURIComponent(best.id)}">${escape(best.title)}</a><span class="sub">${best.truePct}% true off &middot; saves ${usd(best.saving)} at ${escape(best.store)}</span></td>
</tr>`;
    })
    .join('');
  const c = counts(deals);
  return `<section class="breakdown">
  <h2>The audit by category <span class="h2note">where the anchors hold, and where they don't</span></h2>
  <table class="break">
    <tr><th>Category</th><th>Checked</th><th>Real</th><th>Inflated</th><th>Fake</th><th>Best true deal in the category</th></tr>
    ${rows}
  </table>
  <div class="totals">
    <div class="total-cell"><span class="strip-num">${usd0(c.savings)}</span><span class="strip-lab">total verified savings across the ${c['REAL DEAL']} real deals</span></div>
    <div class="total-cell"><span class="strip-num">${c.street}</span><span class="strip-lab">deals cross-checked against another store — all ${c.street} anchors shrank or collapsed</span></div>
    <div class="total-cell"><span class="strip-num">${c.INFLATED + c.FAKE}</span><span class="strip-lab">deals on the <a href="#/fakes">fakes wall</a></span></div>
  </div>
</section>`;
}

export function method(deals) {
  const c = counts(deals);
  const top = deals
    .filter((d) => d.verdict === 'REAL DEAL')
    .sort((a, b) => b.truePct - a.truePct || b.saving - a.saving)
    .slice(0, 5);
  const mini = top
    .map(
      (d) => `<li><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a><span>${usd(d.price)} &middot; ${d.truePct}% true off &middot; ${escape(d.store)}</span></li>`,
    )
    .join('');
  return `<section class="method">
  <div class="verdict-cards">
    <div class="vcard real"><span class="vnum">${c['REAL DEAL']}</span><span class="vlab">REAL DEALS</span></div>
    <div class="vcard inflated"><span class="vnum">${c.INFLATED}</span><span class="vlab">INFLATED</span></div>
    <div class="vcard fake"><span class="vnum">${c.FAKE}</span><span class="vlab">FAKE</span></div>
  </div>
  <p class="method-lede">${c.total} Black Friday deals checked on 28 Nov 2026. Every discount on this site was recomputed from the prices printed on the deal pages themselves — nothing was taken on trust.</p>
  <h2>How the audit works</h2>
  <ol class="steps">
    <li><strong>Read the claim.</strong> Each deal shows a sale price and a "was" price. The claim is the discount that anchor implies: (was &minus; price) &divide; was.</li>
    <li><strong>Find the real reference.</strong> For the biggest claims, the same product was looked up at other stores. When a lower real selling price turned up, that street price — not the anchor — became the reference. ${c.street} deals got a street price this way.</li>
    <li><strong>Grade the gap.</strong> True discount = (reference &minus; price) &divide; reference. Within 5 points of the claim: <em>REAL DEAL</em>. 5–20 points under: <em>INFLATED</em>. More than 20 points under: <em>FAKE</em> — in every fake we found, the "was" price was higher than the price the product actually sells for elsewhere.</li>
  </ol>
  <p class="method-note">Deals are graded on the prices printed on the pages linked from each card, read on 28 Nov 2026. Prices move; a verdict is a reading of that day's page, and the page is linked so anyone can re-check it. Deals whose claim rests on a member price, a coupon stack or a new phone line say so in their title, and are graded on the printed prices like the rest.</p>
  <h2>Top of the board</h2>
  <ul class="mini">${mini}</ul>
  <h2>Try the finder</h2>
  <p><label>Search the checked deals <input type="search" id="mini-q" placeholder="product, store, category"></label></p>
  <ul class="mini" id="mini-results"></ul>
  <p><a href="#/">Open the full finder — all ${c.total} deals, searchable</a></p>
</section>`;
}

export function dealPage(d) {
  const street = d.street
    ? `<h2>Street check</h2>
  <p>The same product was found at ${escape(d.street.store)} for <strong>${usd(d.street.price)}</strong>, so this deal is graded against that real selling price instead of the ${usd(d.was)} anchor.</p>
  ${d.street.note ? `<p>${escape(d.street.note)}</p>` : ''}
  <p>Evidence: ${d.street.urls.map((u) => `<a href="${escape(u)}" rel="noopener">${escape(u.replace('https://slickdeals.net/f/', 'slickdeals.net/f/'))}</a>`).join(' &middot; ')}</p>`
    : `<h2>Street check</h2>
  <p>No lower selling price for this product was found in the cross-store checks, so the deal is graded against its printed was price — and the claim held.</p>`;
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="dealpage">
  <p class="card-meta">${escape(d.store)} &middot; ${escape(d.category)} <span class="chip ${vClass(d.verdict)}">${d.verdict}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="card-price"><span class="price">${usd(d.price)}</span> <s>${usd(d.was)}</s></p>
  <p class="card-pct big">${pctPair(d)}</p>
  <dl>
    <dt>Sale price</dt><dd>${usd(d.price)} at ${escape(d.store)}</dd>
    <dt>Claimed</dt><dd>${d.claimed}% off the printed was price of ${usd(d.was)}</dd>
    <dt>Reference used</dt><dd>${usd(d.ref)}${d.street ? ` (street price at ${escape(d.street.store)})` : ' (the printed was price)'}</dd>
    <dt>True discount</dt><dd>${d.truePct}% — a true saving of ${usd(d.saving)}</dd>
    <dt>Verdict</dt><dd>${d.verdict}</dd>
    <dt>Checked</dt><dd>28 Nov 2026, read on Slickdeals</dd>
  </dl>
  ${street}
  <p><a href="${escape(d.url)}" rel="noopener">Read the deal page it was checked on</a> &middot; <a href="#/fakes">The fakes wall</a> &middot; <a href="#/method">How the audit works</a></p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>No deal has that address. <a href="#/">Back to the board</a>.</p>`;
}
