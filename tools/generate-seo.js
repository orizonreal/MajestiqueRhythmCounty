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
function withGtm(page) {
  const id = /^[A-Z0-9]+$/.test(config.GTM_ID?.slice(4)) && config.GTM_ID.startsWith('GTM-') ? config.GTM_ID : '[[GTM-XXXXXXX]]';
  page = page.replace(/('dataLayer',')[^']+('\);<\/script>)/g, (_, left, right) => left + id + right);
  return page.replace(/<iframe\b[^>]*\bdata-gtm-src=""[^>]*>/gi, (tag) =>
    set(tag, 'src', configured(id) ? 'https://www.googletagmanager.com/ns.html?id=' + id : ''));
}
function updateMeta(page, selector, selectorValue, attr, value) {
  return page.replace(/<(?:meta|link)\b[^>]*>/gi, (tag) =>
    get(tag, selector) === selectorValue ? set(tag, attr, value) : tag);
}

let page = withGtm(resolveMedia(read('index.html')));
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
if (questions.length !== 10) throw Error('Expected ten visible FAQs.');
const description = decode(page.match(/<meta\b[^>]*name="description"[^>]*>/i)?.[0] ?
  get(page.match(/<meta\b[^>]*name="description"[^>]*>/i)[0], 'content') : '');
const id = (key) => site ? site.href + '#' + key : '#' + key;
const project = {
  '@type': 'ApartmentComplex', '@id': id('project'), name: config.projectName,
  description, ...(site ? { url: site.href } : {}),
  address: { '@type': 'PostalAddress', streetAddress: 'Handewadi Road, Survey No. 10/11 (Part), Hadapsar', addressLocality: 'Pune', addressRegion: 'Maharashtra', postalCode: '412308', addressCountry: 'IN' },
  geo: { '@type': 'GeoCoordinates', ...config.GEO }, hasMap: config.hasMap,
  identifier: config.phaseRegistrations,
  subjectOf: { '@id': id('starting-price') }
};
const graph = [
  project,
  { '@type': 'Organization', '@id': id('channel-partner'), name: 'Authorised channel partner for ' + config.projectName,
    ...(configured(config.AGENT_RERA) ? { identifier: config.AGENT_RERA } : {}), ...(site ? { url: site.href } : {}) },
  { '@type': 'Organization', '@id': id('developer'), name: config.developerName },
  { '@type': 'AggregateOffer', '@id': id('starting-price'), lowPrice: 6207500, priceCurrency: 'INR',
    itemOffered: { '@type': 'Apartment', name: config.startingConfiguration, containedInPlace: { '@id': id('project') } } },
  { '@type': 'FAQPage', '@id': id('faq'), mainEntity: questions },
  { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: config.projectName, ...(site ? { item: site.href } : {}) }
  ] }
];
const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
page = page.replace(/(<script\b[^>]*id="rhythm-structured-data"[^>]*>)[\s\S]*?(<\/script>)/i, (_, open, close) =>
  open + '\n' + schema + '\n' + close);
write('index.html', page);
write('404.html', withGtm(resolveMedia(read('404.html'))));

const manifest = JSON.parse(read('site.webmanifest'));
manifest.icons = [
  [32, '/assets/brand/favicon-32.png'], [192, '/assets/brand/icon-192.png'], [512, '/assets/brand/icon-512.png']
].filter(([, src]) => fileExists(src)).map(([size, src]) => ({ src, sizes: size + 'x' + size, type: 'image/png' }));
write('site.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
write('robots.txt', 'User-agent: *\nAllow: /\n' + (site ? 'Sitemap: ' + absolute('sitemap.xml') + '\n' : ''));
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  (site ? '<url><loc>' + escape(site.href) + '</loc><lastmod>' + config.LAST_UPDATED + '</lastmod></url>' : '') + '</urlset>\n');
write('llms.txt', '# ' + config.projectName + '\n\n' + description + '\n\n' +
  '- Developer: ' + config.developerName + '\n- Address: ' + config.address +
  '\n- MahaRERA: ' + config.phaseRegistrations.join(', ') + '\n' +
  (site ? '- Website: ' + site.href + '\n' : ''));
console.log('Updated media, SEO, and ' + questions.length + ' FAQ entries.');

