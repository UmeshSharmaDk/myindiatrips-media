// Builds the static site into dist/. Usage: node build.js
// Prices, tours and itineraries come from data/tours.json and data/templates.json.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const PHOTOS = process.env.PHOTOS_DIR || '/mnt/project-files/agent/assets';
const { brand, tours, peak_season: peak } = require('./data/tours.json');
const { templates } = require('./data/templates.json');

const SITE = 'https://www.myindiatrips.com';
const GTM = 'GTM-M7FBLKBT';
const YEAR = new Date().getFullYear();
const WA = brand.whatsapp;
const TEL = '+' + WA;
const EMAIL = ''; // ponytail: add the business email here once the owner confirms it
const ADDRESS = 'Manali, Himachal Pradesh, India'; // owner to confirm full office address

// photo name -> source file. Small originals are swapped for better shots of the same place.
const PHOTO_SRC = {
  'manali-temple': 'photos-hd/kullu-manali/hadimba-temple-snow.jpg',
  kullu: 'photos-hd/kullu-manali/kullu-beas-rafting.jpg',
  mountains: 'photos/shimla/snow-peaks-blue-sky.jpg',
  'solang-skiing': 'photos-hd/kullu-manali/solang-skiing.jpg',
  rafting: 'photos-hd/kullu-manali/rafting-2.jpg',
  'mall-road-manali': 'photos-hd/kullu-manali/mall-road-manali.jpg',
  'toy-train': 'photos-hd/shimla/toy-train-snow-curve.jpg',
  'jakhoo-sunset': 'photos-hd/shimla/jakhoo-hanuman-sunset.jpg',
  'manikaran-gurudwara': 'photos-hd/kullu-manali/manikaran-gurudwara.jpg',
  'solang-ropeway': 'photos/kullu-manali/solang-ropeway-snow.jpg',
  'atal-tunnel-snow': 'photos-hd/kullu-manali/atal-tunnel-snow.jpg',
};
const used = new Set();
const img = (name) => { used.add(name); return `/img/${name}.jpg`; };
function photoFile(name) {
  if (PHOTO_SRC[name]) return path.join(PHOTOS, PHOTO_SRC[name]);
  for (const dir of ['photos-hd', 'photos']) {
    const f = path.join(PHOTOS, dir, name + '.jpg');
    if (fs.existsSync(f)) return f;
  }
  throw new Error('No photo for ' + name);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inr = (n) => '₹' + n.toLocaleString('en-IN');
const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const durations = { 'manali-4n': '4 Nights', 'manali-5n6d': '5 Nights / 6 Days', 'shimla-manali': '5 Nights / 6 Days' };

const ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
const ICON_CALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>';

const NAV = [['/', 'Home'], ['/tours/', 'Tour Packages'], ['/about/', 'About'], ['/faq/', 'FAQ'], ['/contact/', 'Contact']];

function layout({ title, desc, url, body, ogImage = img('manali-town-snow'), jsonld }) {
  const nav = NAV.map(([h, t]) => `<a href="${h}"${h === url ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}${ogImage}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#13285c">
<link rel="icon" href="/logo.jpg">
<link rel="preload" href="/fonts/poppins-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');</script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<div class="top"><div class="wrap"><span>Pickup from Delhi &amp; Chandigarh · Free breakfast &amp; dinner on every tour</span><a href="tel:${TEL}">📞 ${brand.phone}</a></div></div>
<header class="nav"><div class="wrap">
<a class="logo" href="/" aria-label="My India Trips home"><img src="/logo.jpg" alt="My India Trips" width="180" height="129"></a>
<button class="menu-btn" aria-label="Menu" onclick="this.nextElementSibling.classList.toggle('open')">☰</button>
<nav>${nav}<a class="btn btn-red" href="${waLink('Hi My India Trips, I want to plan a Himachal trip.')}" target="_blank" rel="noopener">Get a Quote</a></nav>
</div></header>
<main>${body}</main>
<footer><div class="wrap">
<div class="cols">
<div><img src="/logo.jpg" alt="" width="120" height="86" style="border-radius:8px;margin-bottom:12px"><p>Small Himachal tour operator. ${esc(brand.tagline)}: Manali, Shimla, Solang, Atal Tunnel and Sissu with pickup from Delhi and Chandigarh.</p></div>
<div><h4>Tours</h4>${tours.map((t) => `<a href="/tours/${t.id}/">${esc(t.short)}</a>`).join('')}</div>
<div><h4>Company</h4><a href="/about/">About us</a><a href="/faq/">FAQ</a><a href="/policies/">Booking &amp; cancellation</a><a href="/policies/#privacy">Privacy policy</a></div>
<div><h4>Contact</h4><a href="tel:${TEL}">📞 ${brand.phone}</a><a href="${waLink('Hi My India Trips')}" target="_blank" rel="noopener">💬 WhatsApp us</a>${EMAIL ? `<a href="mailto:${EMAIL}">✉️ ${EMAIL}</a>` : ''}<a href="https://www.instagram.com/myindiatrips1/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/myindiatrips1" target="_blank" rel="noopener">Facebook</a><p>📍 ${ADDRESS}</p></div>
</div>
<div class="copy">© ${YEAR} My India Trips. All rights reserved.</div>
</div></footer>
<div class="float"><a class="wa" href="${waLink('Hi My India Trips, I want to know about your Himachal packages.')}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${ICON_WA}</a><a class="call" href="tel:${TEL}" aria-label="Call us">${ICON_CALL}</a></div>
<script src="/app.js" defer></script>
</body>
</html>`;
}

const tourCard = (t) => `<article class="card">
<a class="ph" href="/tours/${t.id}/"><img src="${img(t.photos[0])}" alt="${esc(t.name)}" loading="lazy" width="800" height="600"><span class="badge">${durations[t.id]}</span></a>
<div class="body"><h3><a href="/tours/${t.id}/" style="text-decoration:none">${esc(t.name)}</a></h3>
<p class="places">${t.places.map(esc).join(' · ')}</p>
<ul>${t.inclusions.slice(0, 4).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
<div class="price"><div><small>Starting from</small><b>${inr(t.price_pp)}</b><small>per person</small></div><a class="btn btn-red" href="/tours/${t.id}/">View trip</a></div></div>
</article>`;

const enquiryForm = (selected = '') => `<form class="enquiry" data-wa="${WA}">
<div><label for="f-name">Your name</label><input id="f-name" name="name" required autocomplete="name"></div>
<div><label for="f-phone">Phone / WhatsApp</label><input id="f-phone" name="phone" type="tel" required pattern="[0-9+ ]{10,15}" autocomplete="tel"></div>
<div><label for="f-tour">Tour</label><select id="f-tour" name="tour">${tours.map((t) => `<option${t.id === selected ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}<option>Custom trip</option></select></div>
<div class="row2"><div><label for="f-date">Travel date</label><input id="f-date" name="date" type="date"></div><div><label for="f-people">People</label><input id="f-people" name="people" type="number" min="1" value="2"></div></div>
<div><label for="f-pickup">Pickup city</label><select id="f-pickup" name="pickup">${brand.pickup.map((p) => `<option>${p}</option>`).join('')}</select></div>
<button class="btn btn-wa" type="submit" style="justify-content:center">${ICON_WA.replace('<svg', '<svg width="20" height="20" fill="#fff"')} Send enquiry on WhatsApp</button>
<p class="note">Opens WhatsApp with your details filled in. We usually reply within an hour.</p>
</form>`;

const ACTIVITIES = [
  ['solang-snow', 'Solang Valley', 'Snow point, ropeway, paragliding'],
  ['atal-tunnel-winter', 'Atal Tunnel', '9 km tunnel under the Pir Panjal'],
  ['sissu-waterfall', 'Sissu', 'Waterfall and Chandra river views'],
  ['manali-temple', 'Hadimba Temple', 'Cedar forest temple in old Manali'],
  ['rafting', 'Beas River Rafting', 'Kullu (own cost, seasonal)'],
  ['shimla-ridge-snow', 'Shimla Ridge & Mall Road', 'Christ Church and colonial charm'],
  ['jakhoo-sunset', 'Jakhu Temple', 'Hanuman statue above Shimla'],
  ['solang-skiing', 'Skiing in Solang', 'Winter only, own cost'],
];

const WHY = [
  ['🍳', 'Free breakfast & dinner', 'Every package includes both meals at the hotel.'],
  ['🚐', 'Pickup from Delhi & Chandigarh', 'Airport, railway station or your area in either city.'],
  ['🏔️', 'Himachal specialists', 'We only do Himachal, so we know every road, hotel and season.'],
  ['💬', 'Quick WhatsApp support', 'Talk to a real person before and during your trip.'],
];

function home() {
  const minPrice = Math.min(...tours.map((t) => t.price_pp));
  const body = `
<section class="hero" style="background-image:url(${img('manali-town-snow')})"><div class="wrap">
<h1><span class="script">Discover the Real</span>Himachal with My India Trips</h1>
<p>Manali, Shimla, Solang, Atal Tunnel and Sissu. Packages from <b>${inr(minPrice)} per person</b> with pickup from Delhi and Chandigarh.</p>
<div class="cta"><a class="btn btn-red" href="#packages">See packages</a><a class="btn btn-wa" href="${waLink('Hi My India Trips, please send me your Himachal packages.')}" target="_blank" rel="noopener">${ICON_WA.replace('<svg', '<svg width="20" height="20" fill="#fff"')} WhatsApp us</a></div>
<ul class="chips"><li>✔ Free breakfast &amp; dinner</li><li>✔ Hotel stay</li><li>✔ Sightseeing</li><li>✔ Delhi / Chandigarh pickup</li></ul>
</div></section>

<section id="packages"><div class="wrap">
<div class="center"><span class="script" style="font-size:1.6rem">Our packages</span><h2>Himachal Tour Packages</h2><p class="lead">Simple, honest prices per person. Hotel, breakfast, dinner and sightseeing included.</p></div>
<div class="grid">${tours.map(tourCard).join('')}</div>
<p class="center note" style="margin-top:20px">Christmas &amp; New Year (${fmtDate(peak.from)} to ${fmtDate(peak.to)}): about ${inr(peak.extra_pp_min)} to ${inr(peak.extra_pp_max)} extra per person.</p>
</div></section>

<section class="alt"><div class="wrap">
<div class="center"><h2>Why travel with us</h2><p class="lead">A small local team that answers on WhatsApp and plans every trip by hand.</p></div>
<div class="why">${WHY.map(([i, h, p]) => `<div><span class="ic">${i}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>

<section><div class="wrap">
<div class="center"><span class="script" style="font-size:1.6rem">Places you will see</span><h2>Top things to do in Himachal</h2><p class="lead">Snow is never guaranteed, but December to February gives the best chance around Solang and the Atal Tunnel side.</p></div>
<div class="tiles">${ACTIVITIES.map(([p, h, e]) => `<div class="tile"><img src="${img(p)}" alt="${esc(h)}" loading="lazy" width="400" height="400"><span>${esc(h)}<em>${esc(e)}</em></span></div>`).join('')}</div>
</div></section>

<div class="strip"><div class="wrap"><h3>Planning a group, family or honeymoon trip? Get a custom quote in minutes.</h3><a class="btn" style="background:#fff;color:var(--red)" href="/contact/">Enquire now</a></div></div>

<section class="alt"><div class="wrap" style="display:grid;gap:40px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:center">
<div><h2>Tell us your dates, we will do the rest</h2><p class="lead" style="margin-left:0">Fill in the form and WhatsApp opens with your details ready to send. Prefer to talk? Call <a href="tel:${TEL}">${brand.phone}</a>.</p>
<ul class="ticks"><li>No booking fee</li><li>Pickup from Delhi or Chandigarh airport and railway station</li><li>Trips go as far as Sissu, just past the Atal Tunnel</li></ul></div>
<div class="form-card">${enquiryForm()}</div>
</div></section>`;
  return layout({
    title: 'Himachal Tour Packages from Delhi & Chandigarh | My India Trips',
    desc: `Manali and Shimla tour packages from ${inr(minPrice)} per person with free breakfast and dinner, hotel stay and pickup from Delhi or Chandigarh. Book on WhatsApp ${brand.phone}.`,
    url: '/',
    body,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'TravelAgency', name: brand.name, slogan: brand.tagline,
      url: SITE, telephone: brand.phone, image: SITE + img('manali-town-snow'), logo: SITE + '/logo.jpg',
      address: { '@type': 'PostalAddress', addressLocality: 'Manali', addressRegion: 'Himachal Pradesh', addressCountry: 'IN' },
      sameAs: ['https://www.instagram.com/myindiatrips1/', 'https://www.facebook.com/myindiatrips1'],
    },
  });
}

function fmtDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function tourPage(t) {
  const tpl = templates[t.id];
  const days = tpl.days.map((d, i) => `<div class="day"><img src="${img(d.photo)}" alt="${esc(d.title)}" loading="lazy" width="300" height="225">
<div><span class="n">Day ${i + 1}</span><h3>${esc(d.title)}</h3>${d.stay ? `<span class="stay">🛏 ${esc(d.stay)}</span>` : ''}<p>${esc(d.text)}</p></div></div>`).join('');
  const exclusions = ['Lunch and snacks', 'Adventure activities (paragliding, skiing, rafting, ropeway)', 'Entry tickets and permits', 'Anything not listed in inclusions'];
  const body = `
<section class="hero page-hero" style="background-image:url(${img(t.hero)})"><div class="wrap">
<span class="script">${durations[t.id]}</span><h1>${esc(t.name)}</h1>
<p>${esc(t.summary)}. Best for ${esc(t.best_for.toLowerCase())}.</p>
<div class="cta"><a class="btn btn-wa" href="${waLink(`Hi, I want to book the ${t.name} package (${inr(t.price_pp)} pp).`)}" target="_blank" rel="noopener">Book on WhatsApp</a><a class="btn btn-line" style="color:#fff" href="#itinerary">See itinerary</a></div>
</div></section>
<section><div class="wrap tour-layout">
<div>
<ul class="route">${tpl.route.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
<h2 id="itinerary">Day-by-day itinerary</h2>${days}
<div style="display:grid;gap:30px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:40px">
<div><h3>Included</h3><ul class="ticks">${t.inclusions.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>
<div><h3>Not included</h3><ul class="ticks no">${exclusions.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>
</div>
<p class="note">Snow is never guaranteed. Rohtang Pass is not part of any package; the trip goes as far as ${t.places.includes('Sissu') ? 'Sissu' : 'Solang Valley'}.</p>
</div>
<aside class="side">
<small class="note">Starting from</small><div class="big">${inr(t.price_pp)}</div><small class="note">per person · ${durations[t.id]}</small>
<p class="note" style="margin:10px 0 18px">Christmas &amp; New Year (${fmtDate(peak.from)} to ${fmtDate(peak.to)}): from ${inr(t.price_pp + peak.extra_pp_min)} per person.</p>
${enquiryForm(t.id)}
<p style="text-align:center;margin:14px 0 0"><a href="tel:${TEL}">or call ${brand.phone}</a></p>
</aside>
</div></section>`;
  return layout({
    title: `${t.name} Tour Package ${inr(t.price_pp)} pp | My India Trips`,
    desc: `${t.name}: ${t.summary}. ${inr(t.price_pp)} per person with free breakfast and dinner and pickup from Delhi or Chandigarh.`,
    url: `/tours/${t.id}/`,
    ogImage: img(t.hero),
    body,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'TouristTrip', name: t.name, description: t.summary,
      touristType: t.best_for, image: SITE + img(t.hero),
      itinerary: { '@type': 'ItemList', itemListElement: tpl.days.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.title })) },
      offers: { '@type': 'Offer', price: t.price_pp, priceCurrency: 'INR', url: `${SITE}/tours/${t.id}/`, availability: 'https://schema.org/InStock' },
      provider: { '@type': 'TravelAgency', name: brand.name, telephone: brand.phone },
    },
  });
}

function toursIndex() {
  const body = `<section class="hero page-hero" style="background-image:url(${img('shimla-hills-view')})"><div class="wrap"><span class="script">Pick your trip</span><h1>Himachal Tour Packages</h1><p>Every package includes hotel stay, free breakfast and dinner, sightseeing and pickup from Delhi or Chandigarh.</p></div></section>
<section><div class="wrap"><div class="grid">${tours.map(tourCard).join('')}</div>
<div class="form-card" style="margin-top:40px;text-align:center"><h3>Want something different?</h3><p class="note">Different dates, more nights, a bigger group or a honeymoon setup: tell us and we will plan it.</p><a class="btn btn-wa" href="${waLink('Hi, I want a custom Himachal trip.')}" target="_blank" rel="noopener">Ask for a custom trip</a></div></div></section>`;
  return layout({ title: 'All Himachal Tour Packages | My India Trips', desc: 'Manali 4N, Manali 5N/6D and Shimla + Manali tour packages with free breakfast and dinner and pickup from Delhi or Chandigarh.', url: '/tours/', body });
}

function about() {
  const body = `<section class="hero page-hero" style="background-image:url(${img('sissu-waterfall')})"><div class="wrap"><span class="script">About us</span><h1>Local people, real Himachal</h1></div></section>
<section><div class="wrap prose">
<p>My India Trips is a small tour operator based in Manali. We plan simple, good-value trips to Manali, Shimla, Solang Valley, the Atal Tunnel and Sissu for students, friend groups, couples and families.</p>
<p>Every package includes a clean hotel stay, free breakfast and dinner, sightseeing and pickup from Delhi or Chandigarh, including the airport and railway station. You talk to the same small team on WhatsApp from your first question until you are back home.</p>
<h2>What we promise</h2>
<ul class="ticks"><li>Clear per-person prices with no hidden booking fee</li><li>Honest advice on weather and snow; we never promise what the mountains might not deliver</li><li>Experienced local drivers who know the Himachal roads in every season</li><li>Quick help on WhatsApp during your trip</li></ul>
<p style="margin-top:30px"><a class="btn btn-red" href="/tours/">See our packages</a></p>
</div></section>`;
  return layout({ title: 'About My India Trips | Himachal Tour Operator in Manali', desc: 'My India Trips is a small Manali-based tour operator offering Himachal packages with free breakfast and dinner and pickup from Delhi and Chandigarh.', url: '/about/', body });
}

function contact() {
  const body = `<section class="hero page-hero" style="background-image:url(${img('atal-tunnel-winter')})"><div class="wrap"><span class="script">Contact</span><h1>Plan your trip with us</h1><p>The fastest way to reach us is WhatsApp.</p></div></section>
<section><div class="wrap" style="display:grid;gap:40px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
<div><h2>Get in touch</h2>
<p><b>Call / WhatsApp</b><br><a href="tel:${TEL}">${brand.phone}</a></p>
${EMAIL ? `<p><b>Email</b><br><a href="mailto:${EMAIL}">${EMAIL}</a></p>` : ''}
<p><b>Office</b><br>${ADDRESS}</p>
<p><b>Pickup points</b><br>Delhi and Chandigarh (airport, railway station or your area)</p>
<p><b>Follow us</b><br><a href="https://www.instagram.com/myindiatrips1/" target="_blank" rel="noopener">Instagram @myindiatrips1</a> · <a href="https://www.facebook.com/myindiatrips1" target="_blank" rel="noopener">Facebook</a></p>
</div>
<div class="form-card"><h3>Send an enquiry</h3>${enquiryForm()}</div>
</div></section>`;
  return layout({ title: 'Contact My India Trips | Call or WhatsApp +91 73575 75724', desc: 'Contact My India Trips for Manali and Shimla tour packages. Call or WhatsApp +91 73575 75724.', url: '/contact/', body });
}

const FAQ = [
  ['What is included in every package?', 'Hotel stay, free breakfast and dinner, sightseeing as per the itinerary and travel from and back to Delhi or Chandigarh.'],
  ['Where do you pick up from?', 'Delhi and Chandigarh only, including the airport and railway station in both cities.'],
  ['How do I book?', 'Send us a WhatsApp message or fill in the enquiry form. We confirm availability and share payment details. Your booking is confirmed once the advance is received and we send the confirmation.'],
  ['Which payment methods do you accept?', 'UPI and bank transfer. We share the details after confirming your dates.'],
  ['Will there be snow?', 'Snow is never guaranteed. December to February gives the best chance around Solang Valley and the Atal Tunnel side.'],
  ['Do you go to Rohtang Pass?', 'No. Rohtang needs permits and is often closed. We go through the Atal Tunnel to Sissu instead, which is the farthest point on our trips.'],
  ['Are activities like paragliding included?', 'No. Paragliding, skiing, ropeway and rafting are paid directly at the spot, at your own cost.'],
  ['Are prices different at Christmas and New Year?', `Yes. From ${fmtDate(peak.from)} to ${fmtDate(peak.to)} prices are about ${inr(peak.extra_pp_min)} to ${inr(peak.extra_pp_max)} more per person.`],
  ['Can I customise the trip?', 'Yes. Tell us your dates, group size and budget, and we will adjust the plan.'],
  ['What ID do I need?', 'A valid government photo ID such as Aadhaar for every traveller.'],
];

function faq() {
  const body = `<section class="hero page-hero" style="background-image:url(${img('solang-snow')})"><div class="wrap"><span class="script">FAQ</span><h1>Questions travellers ask</h1></div></section>
<section class="alt"><div class="wrap prose">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
<p>Still have a question? <a href="${waLink('Hi, I have a question about your tours.')}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p></div></section>`;
  return layout({
    title: 'FAQ | My India Trips', desc: 'Answers about pickup, meals, payments, snow and cancellations for My India Trips Himachal packages.', url: '/faq/', body,
    jsonld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  });
}

function policies() {
  // ponytail: cancellation tiers copied from the current site's FAQ; replace when the owner sends final terms.
  const body = `<section class="hero page-hero" style="background-image:url(${img('shimla-church-snow')})"><div class="wrap"><span class="script">Policies</span><h1>Booking, cancellation &amp; privacy</h1></div></section>
<section><div class="wrap prose">
<h2 id="booking">Booking</h2>
<p>A booking is confirmed once the advance payment is received and we send you a confirmation on WhatsApp. Prices are per person and depend on travel dates, group size and hotel availability.</p>
<h2 id="cancellation">Cancellation &amp; refunds</h2>
<ul><li>More than 30 days before departure: 20% of the package cost</li><li>15 to 30 days before departure: 40%</li><li>7 to 14 days before departure: 60%</li><li>Less than 7 days or no-show: 100%</li></ul>
<p>Refunds are processed within 7 to 21 working days. Changes due to weather, road closures or landslides are handled case by case to keep you safe.</p>
<h2 id="privacy">Privacy policy</h2>
<p>We collect only the details needed to plan and book your trip (name, phone number, travel dates and ID for hotel check-in). We share them only with hotels and drivers involved in your trip and never sell them. This website uses Google Tag Manager for anonymous visitor statistics.</p>
<h2 id="terms">Terms</h2>
<p>Itineraries may change because of weather, traffic or government restrictions. Activities at sightseeing points are paid directly by travellers. Disputes are subject to the courts of Himachal Pradesh.</p>
<p>Questions? Call or WhatsApp <a href="tel:${TEL}">${brand.phone}</a>.</p>
</div></section>`;
  return layout({ title: 'Booking, Cancellation & Privacy Policy | My India Trips', desc: 'Booking, cancellation, refund and privacy policy of My India Trips.', url: '/policies/', body });
}

// --- write files
fs.rmSync(DIST, { recursive: true, force: true });
const pages = { '': home(), tours: toursIndex(), about: about(), contact: contact(), faq: faq(), policies: policies() };
for (const t of tours) pages[`tours/${t.id}`] = tourPage(t);
// Root links become relative so the site works from any folder (and from file:// with PREVIEW=1).
const PREVIEW = !!process.env.PREVIEW;
function relativize(html, depth) {
  const up = '../'.repeat(depth) || './';
  const fix = (u) => up + u + (PREVIEW && (u === '' || u.endsWith('/')) ? 'index.html' : '');
  return html.replace(/(href|src)="\/(?!\/)([^"#]*)/g, (_, a, u) => `${a}="${fix(u)}`).replace(/url\(\/(?!\/)/g, `url(${up}`);
}
for (const [p, html] of Object.entries(pages)) {
  fs.mkdirSync(path.join(DIST, p), { recursive: true });
  fs.writeFileSync(path.join(DIST, p, 'index.html'), relativize(html, p ? p.split('/').length : 0));
}
fs.cpSync(path.join(ROOT, 'src'), DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(pages).map((p) => `<url><loc>${SITE}/${p ? p + '/' : ''}</loc></url>`).join('\n')}\n</urlset>\n`);

// photos: resize to 1600px wide, ~80% quality (cached in .imgcache so rebuilds are fast)
const cache = path.join(ROOT, '.imgcache');
fs.mkdirSync(cache, { recursive: true });
fs.mkdirSync(path.join(DIST, 'img'), { recursive: true });
for (const name of used) {
  const out = path.join(cache, name + '.jpg');
  if (!fs.existsSync(out)) execFileSync('convert', [photoFile(name), '-auto-orient', '-strip', '-resize', '1600x1600>', '-quality', '78', '-interlace', 'Plane', out]);
  fs.copyFileSync(out, path.join(DIST, 'img', name + '.jpg'));
}
console.log(`Built ${Object.keys(pages).length} pages, ${used.size} photos -> ${DIST}`);
