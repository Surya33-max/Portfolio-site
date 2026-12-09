/* Renders SITE_CONTENT (defined inline in surya-portfolio-v2.html) */
(function(){
const C = SITE_CONTENT;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

$('nav-name').textContent = C.name;
$('hero-status-text').textContent = C.hero.status;
$('hero-sub').textContent = C.hero.subtitle;
$('hero-roles').innerHTML = C.hero.roles.map(r => `<span>${esc(r.label)}</span>`).join('');
$('about-stats').innerHTML = C.about.stats.map(s => `<li><b>${esc(s.number)}</b><span>${esc(s.label)}</span></li>`).join('');
$('about-quote').innerHTML = C.about.quoteHtml;
$('about-p2').textContent = C.about.paragraph2;
$('skills-marketing').innerHTML = C.skills.marketing.map(s => `<span class="tag">${esc(s)}</span>`).join('');
$('skills-design').innerHTML = C.skills.design.map(s => `<span class="tag">${esc(s)}</span>`).join('');
$('trust-list').innerHTML = C.experience.map(e => `<li>${esc(e.org.split(',')[0])}</li>`).join('');

/* Work: one card per project group */
const root = $('projects-root');
const groups = [];
['marketing','design'].forEach(cat => C.work.filter(w => w.category === cat).forEach(item => {
  let g = groups.find(x => x.name === item.group);
  if (!g) { g = { name:item.group, category:cat, items:[] }; groups.push(g); }
  g.items.push(item);
}));
groups.forEach((g, i) => {
  const f = g.items[0];
  const live = g.items.find(x => x.liveUrl);
  const tags = [...new Set(g.items.flatMap(x => x.tags || []))].slice(0,4);
  const years = [...new Set(g.items.map(x => x.year))].sort().join('–');
  const card = document.createElement('article');
  const rem = (groups.length - 2) % 3, last = groups.length - 1;
  const size = i < 2 || (rem === 2 && i >= last - 1) ? ' feature' : (rem === 1 && i === last ? ' wide' : '');
  card.className = 'wcard reveal' + size;
  card.dataset.cat = g.category;
  card.tabIndex = 0;
  card.setAttribute('role','button');
  card.setAttribute('aria-label', `${g.name}: view ${g.items.length} screen${g.items.length>1?'s':''}`);
  card.innerHTML = `
    <div class="wmedia">
      <img src="${f.coverImage || f.image}" alt="${esc(f.title)}" loading="${i<2?"eager":"lazy"}">
      <span class="wbadge ${g.category==='marketing'?'mk':''}">${esc(f.categoryLabel)}</span>
      ${g.items.length>1?`<span class="wcount">${g.items.length} screens</span>`:''}
    </div>
    <div class="wbody">
      <span class="wmeta">${esc(g.name)} · ${years}</span>
      <h3>${esc(g.items.length>1 ? g.name : f.title)}</h3>
      <p>${esc(f.description)}</p>
      <div class="wtags">${tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>
      <div class="wfoot"><span class="view">View screens →</span>${live?`<a class="live" href="${live.liveUrl}" target="_blank" rel="noopener">Live site ↗</a>`:''}</div>
    </div>`;
  const open = () => openGallery(g.items.map(x => ({src:x.image, title:x.title})));
  card.addEventListener('click', e => { if (!e.target.closest('a')) open(); });
  card.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' ') { e.preventDefault(); open(); } });
  root.appendChild(card);
});
const promo = document.createElement('a');
promo.className = 'promo reveal'; promo.dataset.cat = 'marketing';
promo.href = 'https://suryas-portfolio-site-77.webflow.io/'; promo.target = '_blank'; promo.rel = 'noopener';
promo.innerHTML = `<div class="promo-l"><span class="pill">Live site</span><div><b>Visit my Webflow demo site</b><small>Templates and experiments, built and hosted on Webflow.</small></div></div><span class="btn btn-light">Open ↗</span>`;
root.appendChild(promo);

document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(x => x.setAttribute('aria-pressed', x===b));
  const f = b.dataset.f;
  root.querySelectorAll('[data-cat]').forEach(el => { el.hidden = !(f==='all' || el.dataset.cat===f); });
}));

/* Lightbox */
let gal = [], gi = 0, lastFocus = null;
const lb = $('lightbox');
function show(){ const it = gal[gi]; $('lightbox-img').src = it.src; $('lightbox-img').alt = it.title; $('lb-cap').textContent = `${it.title} · ${gi+1}/${gal.length}`;
  $('lightbox-prev').hidden = $('lightbox-next').hidden = gal.length < 2; }
function openGallery(items){ gal = items; gi = 0; lastFocus = document.activeElement; show(); lb.classList.add('open'); document.body.style.overflow='hidden'; $('lightbox-close').focus(); }
function close(){ lb.classList.remove('open'); document.body.style.overflow=''; if (lastFocus) lastFocus.focus(); }
const step = d => { gi = (gi + d + gal.length) % gal.length; show(); };
$('lightbox-close').onclick = close;
$('lightbox-prev').onclick = () => step(-1);
$('lightbox-next').onclick = () => step(1);
lb.addEventListener('click', e => { if (e.target === lb) close(); });
document.addEventListener('keydown', e => { if (!lb.classList.contains('open')) return;
  if (e.key==='Escape') close(); if (e.key==='ArrowRight') step(1); if (e.key==='ArrowLeft') step(-1); });

/* Experience */
$('exp-list').innerHTML = C.experience.map((e,i) => `<div class="exp-item"><div class="exp-date">${esc(e.date)}</div><div><div class="exp-role">${esc(e.role)}</div><div class="exp-org">${esc(e.org)}</div><div class="exp-desc">${esc(e.description)}</div></div><div class="exp-n" aria-hidden="true">0${i+1}</div></div>`).join('');

/* Contact */
$('contact-title').innerHTML = C.contact.titleHtml;
const mail = $('contact-email-link');
mail.href = 'mailto:' + C.contact.email + '?subject=' + encodeURIComponent('Hello Surya');
mail.innerHTML = `${esc(C.contact.email)} <span class="ar" aria-hidden="true">↗</span>`;
$('copyEmail').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(C.contact.email); e.currentTarget.textContent = 'Copied ✓'; }
  catch { location.href = mail.href; }
});
$('social-row').innerHTML = C.social.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.label)} ↗</a>`).join('');
$('footer-left').textContent = C.footer.left;
$('footer-right').textContent = '© ' + C.footer.right;

/* Nav */
const tog = $('navToggle'), links = $('navLinks');
tog.addEventListener('click', () => { const o = links.classList.toggle('open'); tog.setAttribute('aria-expanded', o); tog.setAttribute('aria-label', o?'Close menu':'Open menu'); });
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); tog.setAttribute('aria-expanded', false); }));
const nav = $('nav'), mcta = $('mcta'), contact = $('contact');
const onScroll = () => {
  nav.classList.toggle('scrolled', scrollY > 8);
  const cTop = contact.getBoundingClientRect().top;
  mcta.classList.toggle('show', scrollY > innerHeight * .7 && cTop > innerHeight * .6);
};
addEventListener('scroll', onScroll, { passive:true }); onScroll();

/* Reveal */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold:.08, rootMargin:'0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
})();
