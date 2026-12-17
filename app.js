const $ = s => document.querySelector(s);

const tabs = [...document.querySelectorAll('.tab')];
const links = [...document.querySelectorAll('nav a')];
const menu = $('#menu');
function setMenu(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  solid();
}
const solid = () => $('header').classList.toggle('solid', scrollY > 30 || $('#nav').classList.contains('open'));
menu.onclick = () => setMenu(!$('#nav').classList.contains('open'));
addEventListener('scroll', solid, { passive: true });

function show() {
  const id = tabs.some(t => t.id === location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  tabs.forEach(t => { t.hidden = t.id !== id; });
  links.forEach(a => {
    if (a.hash === '#' + id && !a.classList.contains('cta') && !a.dataset.offer) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $(id === 'book' ? '#book-slot' : '#hero-slot').append($('#form'));
  setMenu(false);
  scrollTo(0, 0);
}
addEventListener('hashchange', show);
show();

const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
}));
document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

const form = $('#form'), field = form.elements, status = $('#status');
let offers = [];
const option = (value, text) => new Option(text, value);
const current = () => offers.find(o => o.id === field.offer.value);
const price = () => current().price ?? Math.round(current().perHour * Number(field.minutes.value) / 60 * 100) / 100;
const length = n => [n >= 60 && `${Math.floor(n / 60)} hr`, n % 60 && `${n % 60} min`].filter(Boolean).join(' ');

function setLengths() {
  field.minutes.replaceChildren(...current().minutes.map(n => option(n, length(n))));
  $('#price').textContent = `${current().name}: ${current().priceText || '$' + price()}`;
  field.start.replaceChildren(option('', 'Booking is off in this sample'));
}

function init() {
  const config = ({"offers":[{"id":"wash","name":"Premium Wash","price":120,"priceText":"$120 cars, $140 trucks/SUVs","tag":"Trucks/SUVs $140","minutes":[180],"note":"Rims, fender wells, foam bath, clay bar, glass and spray wax."},{"id":"one-step","name":"One Step Correction","price":300,"priceText":"$300 cars, $450 trucks/SUVs","tag":"Trucks/SUVs $450","minutes":[180],"note":"Removes 30 to 40% of defects."},{"id":"two-step","name":"Two Step Correction","price":350,"priceText":"$350 cars, $500 to $550 trucks/SUVs","tag":"Trucks/SUVs $500 to $550","minutes":[180],"note":"Removes 40 to 60% of defects, sealant up to 6 months."},{"id":"three-step","name":"Three Step Correction","price":450,"priceText":"$450 cars, $600 to $650 trucks/SUVs","tag":"Trucks/SUVs $600 to $650","minutes":[180],"note":"Removes 75 to 90% of defects."},{"id":"ceramic-3","name":"3 Year Ceramic Coating","price":700,"priceText":"$700 cars, $800 trucks/SUVs","tag":"Trucks/SUVs $800","minutes":[180],"note":"With wash and paint correction. $100 deposit."},{"id":"ceramic-5","name":"5 Year Ceramic Coating","price":850,"priceText":"$850 cars, $900 to $1,000 trucks/SUVs","tag":"Trucks/SUVs $900 to $1,000","minutes":[180],"note":"With wash and paint correction. $200 deposit."}]});
  offers = config.offers;
  $('#preview').textContent = 'Sample website: view only, booking is turned off.';
  $('#preview').hidden = false;
  form.querySelectorAll('input, select, textarea, button').forEach(el => { el.disabled = true; });
  status.textContent = 'This is a sample. Booking is turned off.';
  form.querySelector('button').textContent = 'Booking is off in this sample';
  document.querySelectorAll('.offers').forEach(list => list.replaceChildren(...offers.map(o => {
    const li = document.createElement('li');
    li.className = 'card offer';
    const add = (tag, text, cls) => { const el = li.appendChild(document.createElement(tag)); el.textContent = text; if (cls) el.className = cls; return el; };
    add('h3', o.name);
    const row = add('p', '', 'price');
    row.appendChild(document.createElement('b')).textContent = `$${o.price}`;
    row.appendChild(document.createElement('span')).textContent = o.tag || length(o.minutes[0]);
    add('p', o.note || '');
    const link = add('a', 'Request this \u2192', 'btn outline');
    link.href = '#book';
    link.dataset.offer = o.id;
    // The whole price card is a button to the booking tab, not just the link.
    li.addEventListener('click', e => { if (!e.target.closest('a')) link.click(); });
    return li;
  })));
  field.offer.replaceChildren(...offers.map(o => option(o.id, o.name)));
  setLengths();
}

form.addEventListener('submit', event => event.preventDefault());
init();

document.addEventListener('click', e => {
  const link = e.target.closest('a[data-offer]');
  if (!link || !offers.length) return;
  field.offer.value = link.dataset.offer;
  setLengths();
});
