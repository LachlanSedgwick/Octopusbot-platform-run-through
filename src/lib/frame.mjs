// The one site frame: top bar, header, product bar, breadcrumbs, phone menu and footer.
// Used by every page of the main site and published as HTML snippets (site/frame/) so the
// OctoFarm grower guide (served at /farm/) renders exactly the same frame. Styles: site/css/frame.css.

export const LINKS = {
  trialMarket: '/start/market/',
  trialFarm: 'https://www.octopusbotai.com/sign-up',
  trialChoose: '/start/',
  login: 'https://www.octopusbotai.com/',
  email: 'info@octopusbot.com.au',
  corp: 'https://octopusbot.ai/',
};

// Product bars: the guide's own pages, shown under the header inside each product.
export const SUB = {
  market: { name: 'OctoMarket', home: '/market/', links: [
    ['/market/australia/', 'Australia', ['/market/australia-regions/', '/market/weather-satellite/', '/market/supply-demand/']],
    ['/market/prices/', 'Prices'], ['/market/world-production/', 'World production'],
    ['/market/world-regions/', 'World regions'], ['/market/shipping-stems/', 'Shipping Stems'],
    ['/market/crop-nowcast/', 'Tools', ['/market/protein/', '/market/octi/']],
    ['/market/accuracy/', 'Accuracy'], ['/market/worked-example/', 'Worked example'], ['/market/glossary/', 'Glossary'], ['/market/faq/', 'FAQ'], ['/market/help/', 'Help'],
  ] },
  farm: { name: 'OctoFarm', home: '/farm/', links: [
    ['/farm/farm-report/', 'Farm Dashboard'], ['/farm/farm-water-data/', 'Water Dashboard'], ['/farm/pasture-livestock/', 'Pasture & Livestock'],
    ['/farm/videos/', 'All videos'], ['/farm/worked-example/', 'Worked example'], ['/farm/glossary/', 'Glossary'], ['/farm/faq/', 'FAQ'], ['/farm/help/', 'Help'],
  ] },
};

const arrow = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11m-4-4.5L15.5 10 11 14.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const amp = (s) => s.replace(/&(?!amp;)/g, '&amp;');

// Which part of the site a path belongs to.
export function sectionOf(path) {
  if (path.startsWith('/market/accuracy/')) return 'record';
  if (path.startsWith('/market/')) return 'market';
  if (path.startsWith('/farm/')) return 'farm';
  if (path.startsWith('/case-studies/')) return 'cases';
  if (path.startsWith('/start/')) return 'trial';
  if (path.startsWith('/our-story/')) return 'story';
  return 'home';
}
const productOf = (path) => (path.startsWith('/market/') ? 'market' : path.startsWith('/farm/') ? 'farm' : null);

export function topbar(path) {
  return productOf(path) === 'farm'
    ? `<div class="of-top"><a href="${LINKS.trialFarm}">New to OctoFarm? Start your free week.</a> <span>One week free on the weather dashboard with 1 pin.</span></div>`
    : `<div class="of-top"><a href="/market/octi/">Meet Octi, the AI analyst inside OctoMarket.</a> <span>Ask about production, prices, weather and trade.</span></div>`;
}

// Header. over=true sits transparent over a hero photo; otherwise a solid navy bar.
export function header(path, { over = true } = {}) {
  const sec = sectionOf(path);
  const cur = (s) => (sec === s ? ' aria-current="page"' : '');
  const nav = [['/market/', 'OctoMarket', 'market'], ['/farm/', 'OctoFarm', 'farm'], ['/case-studies/', 'Case studies', 'cases'], ['/market/accuracy/', 'Track record', 'record'], ['/our-story/', 'Our story', 'story']];
  let n = 0;
  const group = (label, links) => `<div class="of-mm-group"><p class="of-mm-label">${label}</p><ul>${links.map(([h, t]) => `<li style="--i:${n++}"><a href="${h}"${h === path ? ' aria-current="page"' : ''}>${amp(t)}${arrow}</a></li>`).join('')}</ul></div>`;
  const mobile = group('OctoMarket', [[SUB.market.home, 'OctoMarket guide'], ...SUB.market.links.slice(0, 5)])
    + group('OctoFarm', [[SUB.farm.home, 'OctoFarm guide'], ...SUB.farm.links.slice(0, 4)])
    + group('Octopusbot', [['/', 'Home'], ['/our-story/', 'Our story'], ['/case-studies/', 'Case studies'], ['/market/accuracy/', 'Track record'], ['/start/', 'Which free trial?']]);
  return `<header class="of-hdr${over ? ' over' : ''}" role="banner"><div class="of-wrap">
<a class="of-brand" href="/" aria-label="Octopusbot home"><img src="/brand/octopusbot-logo-white.png" alt="Octopusbot" width="151" height="28"></a>
<nav class="of-nav" aria-label="Main"><ul>${nav.map(([h, t, s]) => `<li><a href="${h}"${cur(s)}>${t}</a></li>`).join('')}</ul></nav>
<a class="of-login" href="${LINKS.login}">Sign in</a>
<a class="of-btn of-btn-green of-cta" href="${LINKS.trialChoose}">Free trial ${arrow}</a>
<details class="of-menu"><summary aria-label="Menu"><span class="of-mm-open"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>Menu</span><span class="of-mm-close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>Close</span></summary>
<div class="of-mm-panel"><nav aria-label="Mobile">${mobile}</nav><div class="of-mm-actions"><a class="of-btn of-btn-green" href="${LINKS.trialMarket}">Try OctoMarket free ${arrow}</a><a class="of-btn of-btn-ghost" href="${LINKS.trialFarm}">Try OctoFarm free ${arrow}</a><a class="of-mm-login" href="${LINKS.login}">Already a customer? Sign in</a></div></div></details>
</div></header>`;
}

// Sticky product bar under the hero: home mark, product name, the guide's pages, free trial.
export function subnav(path) {
  const p = productOf(path);
  if (!p) return '';
  const s = SUB[p];
  const owns = ([h, , also = []]) => [h, ...also].filter((x) => path.startsWith(x)).reduce((m, x) => Math.max(m, x.length), 0);
  const active = s.links.map((l) => [l, owns(l)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([l]) => l)[0];
  const isHome = path === s.home;
  const trial = p === 'farm' ? [LINKS.trialFarm, 'Try OctoFarm free'] : [LINKS.trialMarket, 'Try OctoMarket free'];
  return `<nav class="of-sub of-sub-${p}" aria-label="${s.name} guide"><div class="of-wrap">
<a class="of-sub-home" href="/" aria-label="Octopusbot home"><img src="/brand/octopusbot-mark.png" alt="" width="22" height="22"></a>
<a class="of-sub-name" href="${s.home}"${isHome ? ' aria-current="page"' : ''}>${s.name} <span>guide</span></a>
<ul>${s.links.map(([h, t]) => `<li><a href="${h}"${active && active[0] === h ? ' aria-current="page"' : ''}>${amp(t)}</a></li>`).join('')}</ul>
<a class="of-sub-cta" href="${trial[0]}">${trial[1]} ${arrow}</a>
</div><script>(()=>{const u=document.currentScript.closest("nav").querySelector("ul"),a=u&&u.querySelector("[aria-current]");if(a)u.scrollLeft=a.offsetLeft-u.offsetLeft-u.clientWidth/2+a.clientWidth/2})()</script></nav>`;
}

// Breadcrumbs for a hero: Home > section > page.
export function crumbs(path, here) {
  const parts = [['/', 'Home']];
  const label = { market: 'OctoMarket', farm: 'OctoFarm', 'case-studies': 'Case studies', start: 'Free trial', 'our-story': 'Our story' };
  const segs = path.split('/').filter(Boolean);
  let acc = '/';
  segs.forEach((seg, i) => {
    acc += seg + '/';
    const last = i === segs.length - 1;
    parts.push([last ? null : acc, last ? here : label[seg] || seg]);
  });
  return `<nav class="of-crumbs" aria-label="Breadcrumb"><ol>${parts.map(([h, t]) => (h ? `<li><a href="${h}">${amp(t)}</a></li>` : `<li><span aria-current="page">${amp(t)}</span></li>`)).join('')}</ol></nav>`;
}

export function footer() {
  const col = (title, links) => `<div><h2>${title}</h2><ul>${links.map(([h, t]) => `<li><a href="${h}">${amp(t)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="of-ftr"><div class="of-wrap">
<div class="of-ftr-top"><a class="of-brand" href="/" aria-label="Octopusbot home"><img src="/brand/octopusbot-logo-white.png" alt="Octopusbot" width="162" height="30" loading="lazy"></a>
<p>AI forecasts for agriculture. OctoMarket for the grain trade, OctoFarm for growers.</p>
<a class="of-btn of-btn-green" href="${LINKS.trialChoose}">Start a free trial ${arrow}</a></div>
<div class="of-cols">
${col('OctoMarket', [[SUB.market.home, 'OctoMarket guide'], ['/market/australia/', 'Australia'], ['/market/prices/', 'Price forecasts'], ['/market/world-production/', 'World production'], ['/market/shipping-stems/', 'Shipping Stems'], ['/market/worked-example/', 'Worked example'], ['/market/help/', 'Help']])}
${col('OctoFarm', [[SUB.farm.home, 'OctoFarm guide'], ['/farm/farm-report/', 'Farm Dashboard'], ['/farm/farm-water-data/', 'Water Dashboard'], ['/farm/pasture-livestock/', 'Pasture & Livestock'], ['/farm/videos/', 'All videos'], ['/farm/worked-example/', 'Worked example'], ['/farm/help/', 'Help']])}
${col('Octopusbot', [['/', 'Home'], ['/our-story/', 'Our story'], ['/case-studies/', 'Case studies'], ['/market/accuracy/', 'Track record'], [`mailto:${LINKS.email}`, LINKS.email], [LINKS.corp, 'octopusbot.ai']])}
${col('Free trials', [[LINKS.trialChoose, 'Which free trial?'], [LINKS.trialMarket, 'OctoMarket free trial'], [LINKS.trialFarm, 'OctoFarm free trial'], [LINKS.login, 'Sign in']])}
</div>
<div class="of-note"><b>A note on forecasts</b> Forecasts are probabilities built from data, not guarantees or advice. Use them alongside your own analysis and records.</div>
<div class="of-base"><span>© 2026 Octopusbot. Sydney, Australia.</span><a href="${LINKS.login}">octopusbotai.com</a></div>
</div></footer>`;
}
