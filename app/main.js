// Deal Audit: an audited Black Friday deal finder, on hash routes. The deals are in data.js, so the site
// needs no network to show them; each deal links out to the page it was checked on.
//
//   #/             the audit board: proof strip, top verified deals, and the finder
//   #/fakes        the fakes wall: every deal whose anchor failed the cross-store check
//   #/breakdown    verdict counts by category, best true deal per category, totals
//   #/method       the three-step audit method, with the verdict counts at phone size
//   #/deal/<id>    one deal, with its street-check evidence
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script
// knows when to capture.

import { deals } from './data.js';
import { board, breakdown, card, dealPage, fakesWall, filterDeals, method, missing } from './views.js';

const app = document.getElementById('app');
const TITLES = {
  board: 'Deal Audit — Black Friday deals, checked',
  fakes: 'The fakes wall | Deal Audit',
  breakdown: 'The audit by category | Deal Audit',
  method: 'How the audit works | Deal Audit',
};

function wireFinder() {
  const form = app.querySelector('#controls');
  if (!form) return;
  const grid = app.querySelector('#grid');
  const showing = app.querySelector('#showing');
  const draw = () => {
    const shown = filterDeals(
      deals,
      form.querySelector('#q').value,
      form.querySelector('#cat').value,
      form.querySelector('#ver').value,
      form.querySelector('#sort').value,
    );
    grid.innerHTML = shown.length ? shown.map(card).join('') : '<p class="none">No checked deal matches. Loosen a filter.</p>';
    showing.textContent = `Showing ${shown.length} of ${deals.length} checked deals`;
  };
  form.addEventListener('input', draw);
  form.addEventListener('submit', (e) => e.preventDefault());
  draw();
}

function wireMiniFinder() {
  const input = app.querySelector('#mini-q');
  const list = app.querySelector('#mini-results');
  if (!input || !list) return;
  const draw = () => {
    const shown = filterDeals(deals, input.value, '', '', 'true').slice(0, 6);
    list.innerHTML = shown.length
      ? shown
          .map(
            (d) => `<li><a href="#/deal/${encodeURIComponent(d.id)}">${d.title.replace(/</g, '&lt;')}</a><span>$${d.price} &middot; ${d.truePct}% true off &middot; ${d.verdict} &middot; ${d.store.replace(/</g, '&lt;')}</span></li>`,
          )
          .join('')
      : '<li>No checked deal matches.</li>';
  };
  input.addEventListener('input', draw);
  draw();
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = found ? `${found.title} | Deal Audit` : 'Not found | Deal Audit';
    app.innerHTML = found ? dealPage(found) : missing();
  } else if (hash.startsWith('#/fakes')) {
    document.title = TITLES.fakes;
    app.innerHTML = fakesWall(deals);
  } else if (hash.startsWith('#/breakdown')) {
    document.title = TITLES.breakdown;
    app.innerHTML = breakdown(deals);
  } else if (hash.startsWith('#/method')) {
    document.title = TITLES.method;
    app.innerHTML = method(deals);
    wireMiniFinder();
  } else {
    document.title = TITLES.board;
    app.innerHTML = board(deals);
    wireFinder();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
