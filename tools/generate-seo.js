// Refresh the template's HTML and static SEO after adding media or editing project settings.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const write = (name, data) => fs.writeFileSync(path.join(root, name), data, 'utf8');
const context = { window: {} };
vm.runInNewContext(read('userassets/js/site-config.js'), context);
const config = context.window.RHYTHM_CONFIG;
const configured = (value) => value && !value.startsWith('[[');
const site = configured(config.SITE_URL) ? new URL('/', config.SITE_URL) : null;
if (site && !['https:', 'http:'].includes(site.protocol)) throw Error('SITE_URL must be an HTTP(S) URL.');
const absolute = (value) => site ? new URL(value, site).href : '/' + value.replace(/^\//, '');
const escape = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const decode = (value) => value.replace(/&(?:amp|lt|gt|quot|#39|apos|nbsp);/g, (entity) => ({
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' '
})[entity]);
const text = (value) => decode(value.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
const fileExists = (url) => url.startsWith('/') && fs.statSync(path.join(root, url.slice(1)), { throwIfNoEntry: false })?.isFile();
const get = (tag, name) => {
  const match = tag.match(new RegExp('\\s' + name + '="([^"]*)"'));
  return match ? decode(match[1]) : '';
};
function set(tag, name, value) {
  const body = tag.replace(new RegExp('\\s' + name + '="[^"]*"'), '');
  if (!value) return body;
  const endLength = body.endsWith('/>') ? 2 : 1;
  return body.slice(0, -endLength) + ' ' + name + '="' + escape(value) + '"' + body.slice(-endLength);
}

function resolveMedia(page) {
  return page.replace(/<(?:img|source|div|button|video|link)\b[^>]*\sdata-slot-[a-z-]+="[^"]*"[^>]*>/gi, (tag) => {
    const attrs = [...tag.matchAll(/\sdata-slot-([a-z-]+)="([^"]*)"/g)];
    for (const [, attr, raw] of attrs) {
      const fallback = get(tag, 'data-fallback-' + attr);
      const requested = decode(raw);
      if (!requested) continue;
      const isSet = attr.endsWith('srcset');
      const entries = requested.split(',').map((item) => item.trim());
      const available = entries.filter((item) => fileExists(item.split(/\s+/, 1)[0]));
      let resolved = isSet ? available.join(', ') : available[0];
      if (!resolved && !isSet) {
        const candidates = get(tag, 'data-slot-' + (attr === 'href' ? 'imagesrcset' : attr + 'set'));
        resolved = candidates.split(',').map((item) => item.trim().split(/\s+/, 1)[0]).filter(fileExists).at(-1);
      }
      tag = set(tag, attr, resolved || fallback);
    }
    return tag;
  });
}
function toggleRequestedMedia(page) {
  return page.replace(/<!--request-media:start-->[\s\S]*?<!--request-media:end-->/g, (block) => {
    const hasImage = /<img\b[^>]*\ssrc="[^"]+"/i.test(block);
    return block.replace(/<div\b[^>]*\bdata-media-(image|fallback)=""[^>]*>/gi, (tag, variant) =>
      set(tag, 'hidden', (variant === 'image') === hasImage ? '' : 'hidden'));
  });
}
function withGtm(page) {
  page = page.replace(/<!-- Google Tag Manager -->[\s\S]*?<!-- End Google Tag Manager -->/, '<!-- tracking-head:start --><!-- tracking-head:end -->');
  page = page.replace(/<!-- Google Tag Manager \(noscript\) -->[\s\S]*?<!-- End Google Tag Manager \(noscript\) -->/, '<!-- tracking-body:start --><!-- tracking-body:end -->');
  const id = /^GTM-[A-Z0-9]+$/.test(config.GTM_ID || '') ? config.GTM_ID : '';
  const loader = id ? '<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":Date.now(),event:"gtm.js"});var first=d.getElementsByTagName(s)[0],tag=d.createElement(s);tag.async=true;tag.src="https://www.googletagmanager.com/gtm.js?id="+i;first.parentNode.insertBefore(tag,first);})(window,document,"script","dataLayer","' + id + '");</script>' : '';
  const iframe = id ? '<noscript><iframe title="Google Tag Manager" src="https://www.googletagmanager.com/ns.html?id=' + id + '" width="0" height="0" hidden></iframe></noscript>' : '';
  return page.replace(/<!-- tracking-head:start -->[\s\S]*?<!-- tracking-head:end -->/, '<!-- tracking-head:start -->' + loader + '<!-- tracking-head:end -->')
    .replace(/<!-- tracking-body:start -->[\s\S]*?<!-- tracking-body:end -->/, '<!-- tracking-body:start -->' + iframe + '<!-- tracking-body:end -->');
}
function bindContact(page) {
  const outputDate = new Intl.DateTimeFormat('en-IN', {dateStyle:'long', timeZone:'UTC'}).format(new Date(config.LAST_UPDATED + 'T00:00:00Z'));
  return page
    .replace(/(<span\b[^>]*\bdata-phone-display=""[^>]*>)[\s\S]*?(<\/span>)/g, (_, open, close) => open + escape(config.PHONE_DISPLAY) + close)
    .replace(/<a\b[^>]*\bdata-phone-link=""[^>]*>/g, (tag) => set(set(tag, 'aria-disabled', ''), 'href', 'tel:' + config.PHONE_TEL))
    .replace(/<a\b[^>]*\bdata-wa-message="[^"]*"[^>]*>/g, (tag) => {
      const message = get(tag, 'data-wa-message');
      const href = 'https://wa.me/' + config.WHATSAPP + (message ? '?text=' + encodeURIComponent(message) : '');
      return set(set(set(tag, 'aria-disabled', ''), 'href', href), 'title', 'WhatsApp ' + config.PHONE_DISPLAY);
    })
    .replace(/<p\b[^>]*\bdata-agent-rera-line=""[^>]*>/g, (tag) => set(tag, 'hidden', configured(config.AGENT_RERA) ? '' : 'hidden'))
    .replace(/(<span\b[^>]*\bdata-agent-rera=""[^>]*>)[\s\S]*?(<\/span>)/g, (_, open, close) => open + escape(config.AGENT_RERA) + close)
    .replace(/<time\b[^>]*datetime="[^"]*"[^>]*>[^<]*<\/time>/g, '<time datetime="' + config.LAST_UPDATED + '">' + escape(outputDate) + '</time>');
}
function toggleVideo(page) {
  return page.replace(/<section\b[^>]*\bdata-video-section=""[^>]*>[\s\S]*?<\/section>/g, (section) =>
    section.replace(/<section\b[^>]*>/, (tag) => set(tag, 'hidden', /<source\b[^>]*\ssrc="/.test(section) ? '' : 'hidden')));
}

function updateMeta(page, selector, selectorValue, attr, value) {
  return page.replace(/<(?:meta|link)\b[^>]*>/gi, (tag) =>
    get(tag, selector) === selectorValue ? set(tag, attr, value) : tag);
}

let page = bindContact(toggleVideo(withGtm(toggleRequestedMedia(resolveMedia(read('index.html'))))));
page = updateMeta(page, 'rel', 'canonical', 'href', absolute('/'));
page = updateMeta(page, 'property', 'og:url', 'content', absolute('/'));
const socialPath = '/' + config.socialImage.replace(/^\//, '');
const hasSocialImage = fileExists(socialPath);
const socialImageTags = hasSocialImage ? [
  '<meta property="og:image" content="' + escape(absolute(socialPath)) + '">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta property="og:image:alt" content="' + escape(config.socialImageAlt || config.projectName) + '">',
  '<meta name="twitter:image" content="' + escape(absolute(socialPath)) + '">',
  '<meta name="twitter:image:alt" content="' + escape(config.socialImageAlt || config.projectName) + '">'
] : [];
page = updateMeta(page, 'name', 'twitter:card', 'content', hasSocialImage ? 'summary_large_image' : 'summary');
page = page.replace(/<!-- social-image:start -->[\s\S]*?<!-- social-image:end -->/, [
  '<!-- social-image:start -->', ...socialImageTags, '<!-- social-image:end -->'
].join('\n'));

const faqSection = page.match(/<section\b[^>]*id="rhythm-faq"[\s\S]*?<\/section>/i)?.[0] || '';
const questions = [...faqSection.matchAll(/<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>\s*<p\b[^>]*>([\s\S]*?)<\/p>\s*<\/details>/gi)]
  .map(([, q, a]) => ({ '@type': 'Question', name: text(q), acceptedAnswer: { '@type': 'Answer', text: text(a) } }));
if (questions.length < 12 || questions.length > 15) throw Error('Expected 12–15 visible FAQs.');
const definitionTag = page.match(/<meta\b[^>]*name="description"[^>]*>/i)?.[0] || '';
const description = get(definitionTag, 'content');
const pageTitle = text(page.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '');
const amenitiesBlock = page.match(/<details\b[^>]*class="rhythm-additional-amenities"[^>]*>[\s\S]*?<\/details>/i)?.[0] || '';
const amenities = [...amenitiesBlock.matchAll(/<li>([^<]+)<\/li>/g)].map((match) => text(match[1]));
if (amenities.length !== 34) throw Error('The 34 listed amenities must match the page and structured data.');
const id = (key) => site ? site.href + '#' + key : '#' + key;
const project = {
  '@type': 'ApartmentComplex', '@id': id('project'), name: config.projectName,
  description, url: absolute('/'),
  address: { '@type': 'PostalAddress', streetAddress: 'Handewadi Road, Survey No. 10/11 (Part), Hadapsar', addressLocality: 'Pune', addressRegion: 'Maharashtra', postalCode: '412308', addressCountry: 'IN' },
  geo: { '@type': 'GeoCoordinates', ...config.GEO }, hasMap: config.hasMap,
  identifier: config.phaseRegistrations,
  numberOfAccommodationUnits: { '@type': 'QuantitativeValue', minValue: 1400 },
  amenityFeature: amenities.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
  containsPlace: [669, 721, 892].map((area) => ({ '@id': id('apartment-' + area) }))
};
const units = [[669, 2], [721, 2], [892, 3]].map(([area, bedrooms]) => ({
  '@type': ['Apartment', 'Product'], '@id': id('apartment-' + area),
  name: config.projectName + ' ' + bedrooms + ' BHK – ' + area + ' sq ft',
  brand: { '@id': id('developer') },
  floorSize: { '@type': 'QuantitativeValue', value: area, unitCode: 'FTK', unitText: 'sq ft' },
  numberOfBedrooms: bedrooms,
  numberOfRooms: bedrooms + 2,
  containedInPlace: { '@id': id('project') }
}));
const graph = [
  { '@type': 'WebSite', '@id': id('website'), name: config.projectName, url: absolute('/'), inLanguage: 'en-IN', publisher: { '@id': id('channel-partner') } },
  { '@type': 'WebPage', '@id': id('webpage'), name: pageTitle, description, url: absolute('/'),
    inLanguage: 'en-IN', dateModified: config.LAST_UPDATED, isPartOf: { '@id': id('website') }, about: { '@id': id('project') },
    breadcrumb: { '@id': id('breadcrumb') }, ...(hasSocialImage ? {primaryImageOfPage: {'@id': id('primary-image')}} : {}) },
  ...(hasSocialImage ? [{ '@type': 'ImageObject', '@id': id('primary-image'), contentUrl: absolute(socialPath),
    width: 1200, height: 630, caption: config.socialImageAlt }] : []),
  { '@type': 'Organization', '@id': id('developer'), name: config.developerName, url: config.developerUrl },
  { '@type': 'RealEstateAgent', '@id': id('channel-partner'), name: 'Authorised channel partner for ' + config.projectName,
    url: absolute('/'), telephone: config.PHONE_TEL, areaServed: { '@type': 'City', name: 'Pune' },
    makesOffer: { '@id': id('starting-price') },
    ...(configured(config.AGENT_RERA) ? { identifier: config.AGENT_RERA } : {}) },
  project,
  ...units,
  { '@type': 'AggregateOffer', '@id': id('starting-price'), lowPrice: 6207500, priceCurrency: 'INR', url: absolute('/#configuration'),
    itemOffered: { '@id': id('apartment-669') } },
  { '@type': 'FAQPage', '@id': id('webpage'), mainEntity: questions },
  { '@type': 'BreadcrumbList', '@id': id('breadcrumb'), itemListElement: [
    { '@type': 'ListItem', position: 1, name: config.projectName, item: absolute('/') }
  ] }
];

const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
page = page.replace(/(<script\b[^>]*id="rhythm-structured-data"[^>]*>)[\s\S]*?(<\/script>)/i, (_, open, close) =>
  open + '\n' + schema + '\n' + close);
write('index.html', page);
write('404.html', withGtm(resolveMedia(read('404.html'))));

const manifest = JSON.parse(read('site.webmanifest'));
manifest.description = description;
manifest.icons = [
  [32, '/assets/brand/favicon-32.png'], [192, '/assets/brand/icon-192.png'], [512, '/assets/brand/icon-512.png']
].filter(([, src]) => fileExists(src)).map(([size, src]) => ({ src, sizes: size + 'x' + size, type: 'image/png' }));
write('site.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + absolute('sitemap.xml') + '\n# Project summary: ' + absolute('llms.txt') + '\n');
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  (site ? '<url><loc>' + escape(site.href) + '</loc><lastmod>' + config.LAST_UPDATED + '</lastmod></url>' : '') + '</urlset>\n');
write('llms.txt', [
  '# ' + config.projectName,
  '',
  '> Majestique Rhythm County by Majestique Landmarks is a 21-acre township on Handewadi Road, Hadapsar, Pune. It offers 2 and 3 BHK flats and lists 30+ amenities. The project is under construction.',
  '',
  '## Project facts',
  '',
  '| Item | Details |',
  '| --- | --- |',
  '| Developer | ' + config.developerName + ' |',
  '| Location | ' + config.address + ', Maharashtra, India |',
  '| Land area | 21 acres |',
  '| Apartments | 1,400+ |',
  '| 2 BHK carpet areas | 669 and 721 sq ft |',
  '| 3 BHK carpet area | 892 sq ft |',
  '| Status | Under construction |',
  '',
  '## Prices',
  '',
  '| Configuration | Agreement value | Agreement value plus government charges |',
  '| --- | --- | --- |',
  '| 2 BHK · 669 sq ft | ₹62,07,500 (₹62.08 Lacs*) | ₹69,82,400 |',
  '| 2 BHK · 721 sq ft | ₹66,94,665 | ₹75,28,025 |',
  '| 3 BHK · 892 sq ft | Available on request from the sales team | Available on request from the sales team |',
  '',
  'Parking and maintenance are extra. Prices are subject to change and terms apply.',
  '',
  '## MahaRERA',
  '',
  ...config.phaseRegistrations.map((number, i) => '- [' + ['Phase I/III', 'Phase IV', 'Phase V'][i] + ' ' + number + '](' + config.reraPortal + ')'),
  '',
  '## Amenities',
  '',
  amenities.join(', ') + '.',
  '',
  '## Location and contact',
  '',
  'The township is on Handewadi Road and has access to Hadapsar, Magarpatta and NIBM Road. Amanora Mall is listed at approximately 24 minutes.',
  '',
  '- [Project page](' + absolute('/') + ')',
  '- [Call ' + config.PHONE_DISPLAY + '](tel:' + config.PHONE_TEL + ')',
  '- [WhatsApp ' + config.PHONE_DISPLAY + '](https://wa.me/' + config.WHATSAPP + ')',
  '- Last updated: ' + config.LAST_UPDATED,
  '',
  'This website is managed by an authorised channel partner and is not the official website of the developer.',
  ''
].join('\n'));

console.log('Updated media, SEO, and ' + questions.length + ' FAQ entries.');

