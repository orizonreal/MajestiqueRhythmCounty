/* Update these settings, then run node tools/generate-seo.js. */
(function () {
  const SITE_URL = '[[https://www.yourdomain.in]]';
  const PHONE = '[[+91 XXXXX XXXXX]]';
  const WHATSAPP = '[[91XXXXXXXXXX]]';
  const AGENT_RERA = '[[agent no.]]';
  const GTM_ID = '[[GTM-XXXXXXX]]';

  window.RHYTHM_CONFIG = Object.freeze({
    SITE_URL, PHONE, WHATSAPP, AGENT_RERA, GTM_ID,
    GA4_ID: '',
    META_PIXEL_ID: '',
    GEO: Object.freeze({ latitude: 18.4632548, longitude: 73.9345682 }),
    LAST_UPDATED: '2026-12-04',
    socialImage: 'assets/images/rhythm-county-social-1200x630.webp',
    socialImageAlt: 'Majestique Landmarks campaign artwork',
    social: Object.freeze({ facebook: '', instagram: '', youtube: '', linkedin: '' }),
    startingConfiguration: '2 BHK – 669 sq ft',
    prices: Object.freeze({
      '2 BHK – 669 sq ft': '₹62.08 Lacs',
      '2 BHK – 721 sq ft': '₹66,94,665',
      '3 BHK – 892 sq ft': 'On Request'
    }),
    projectName: 'Majestique Rhythm County',
    developerName: 'Majestique Landmarks',
    address: 'Handewadi Road, Survey No. 10/11 (Part), Hadapsar, Pune 412308',
    phaseRegistrations: Object.freeze(['P52100032600', 'P52100054338', 'PR1260002501002']),
    hasMap: 'https://www.google.com/maps/search/?api=1&query=Majestique+Rhythm+County+Handewadi+Road+Hadapsar+Pune'
  });
})();

