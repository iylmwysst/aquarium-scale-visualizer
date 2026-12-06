import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const [siteUrl] = process.argv.slice(2);
if (!siteUrl) throw new Error('Usage: node scripts/build-pages.mjs <site-url>');

const base = new URL(siteUrl);
if (!['http:', 'https:'].includes(base.protocol) || base.search || base.hash || base.username || base.password) {
  throw new Error('Provide the site URL including its project path, without credentials, query, or fragment.');
}
if (!base.pathname.endsWith('/')) base.pathname += '/';

const source = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const translationSource = source.match(/^    const I18N = (\{[\s\S]*?^    \});/m);
if (!translationSource) throw new Error('Could not find I18N in index.html.');
const translations = runInNewContext('(' + translationSource[1] + ')', {}, { timeout: 1000 });
const output = new URL('../dist/', import.meta.url);
const previewPath = 'assets/blueprint-preview.png';
const previewUrl = new URL(previewPath, base).href;
const siteName = 'Aquarium Size Visualization';
const locales = { th: 'th_TH', en: 'en_US' };
const pages = { 'x-default': base.href, th: new URL('th/', base).href, en: new URL('en/', base).href };
const textElements = /(<([a-z][a-z0-9]*)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g;
const languageButtons = /<button type="button" data-lang="(th|en)"([^>]*)>(TH|EN)<\/button>/g;
const revision = /^[a-f0-9]{40}$/i.test(process.env.GITHUB_SHA ?? '')
  ? ' · ' + process.env.GITHUB_SHA.slice(0, 7)
  : '';

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function renderPage(language) {
  const lang = language || 'th';
  const copy = translations[lang];
  const canonical = pages[language || 'x-default'];
  const alternate = lang === 'th' ? 'en' : 'th';
  const alternates = Object.entries(pages).map(([code, url]) =>
    '  <link rel="alternate" hreflang="' + code + '" href="' + escapeHtml(url) + '" />');
  const social = {
    'og:type': 'website',
    'og:site_name': siteName,
    'og:title': copy.pageTitle,
    'og:description': copy.pageDescription,
    'og:url': canonical,
    'og:locale': locales[lang],
    'og:locale:alternate': locales[alternate],
    'og:image': previewUrl,
    'og:image:alt': copy.previewAlt,
    'twitter:card': 'summary_large_image',
    'twitter:image:alt': copy.previewAlt,
  };
  const metadata = [
    '  <link rel="canonical" href="' + escapeHtml(canonical) + '" />',
    ...alternates,
    ...Object.entries(social).map(([key, value]) => {
      const attribute = key.startsWith('og:') ? 'property' : 'name';
      return '  <meta ' + attribute + '="' + key + '" content="' + escapeHtml(value) + '" />';
    }),
  ];

  if (language) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: siteName,
      description: copy.pageDescription,
      url: canonical,
      inLanguage: lang,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      author: { '@type': 'Person', name: 'Pipat Khambun' },
      image: previewUrl,
    };
    metadata.push('  <script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>');
  }

  return source
    .replace('<html lang="th">', language ? '<html lang="' + lang + '" data-page-lang="' + lang + '">' : '<html lang="th">')
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + escapeHtml(copy.pageTitle) + '</title>')
    .replace(/(<meta name="description" content=")[^"]*(" \/>)/, (_, open, close) =>
      open + escapeHtml(copy.pageDescription) + close)
    .replace('</head>', () => metadata.join('\n') + '\n</head>')
    .replaceAll('href="assets/icon.', language ? 'href="../assets/icon.' : 'href="assets/icon.')
    .replace(/(<span id="appVersion"[^>]*>)([^<]+)(<\/span>)/, (_, open, version, close) =>
      open + version + revision + close)
    .replace(textElements, (_, open, tag, key, previous, close) => {
      if (!Object.hasOwn(copy, key)) throw new Error('Missing ' + lang + ' translation for ' + key);
      return open + escapeHtml(copy[key].replace('{unit}', copy.unitIn)) + close;
    })
    .replace(languageButtons, (_, code, attributes, label) =>
      '<a href="' + escapeHtml(new URL(pages[code]).pathname) + '" data-lang="' + code + '"' + attributes + '>' + label + '</a>');
}

for (const [code, folder] of [['', './'], ['th', 'th/'], ['en', 'en/']]) {
  const destination = new URL(folder, output);
  await mkdir(destination, { recursive: true });
  await writeFile(new URL('index.html', destination), renderPage(code));
}

await mkdir(new URL('assets/', output), { recursive: true });
await copyFile(new URL('../' + previewPath, import.meta.url), new URL(previewPath, output));
for (const icon of ['assets/icon.svg', 'assets/icon.png']) {
  await copyFile(new URL('../' + icon, import.meta.url), new URL(icon, output));
}
const fontLicense = 'assets/OFL-NotoSansThai.txt';
await copyFile(new URL('../' + fontLicense, import.meta.url), new URL(fontLicense, output));

// Keep the Search Console verification file at the public site root.
const verificationFile = 'google63717f283bdaef50.html';
await copyFile(new URL('../' + verificationFile, import.meta.url), new URL(verificationFile, output));

const sitemap = Object.values(pages).map(url => '  <url><loc>' + escapeHtml(url) + '</loc></url>').join('\n');
await writeFile(new URL('sitemap.xml', output),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemap + '\n</urlset>\n');

console.log('Built GitHub Pages files in dist/ for ' + base.href);
