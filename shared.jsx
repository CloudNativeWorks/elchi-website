import { useState, useEffect } from 'react';
import { getLocale, locHref, otherLocaleHref } from './i18n.js';
import { PRODUCTS } from './products-data.js';
import './shared.css';

const ELCHI_UI_VERSION = typeof __ELCHI_UI_VERSION__ !== 'undefined' ? __ELCHI_UI_VERSION__ : 'dev';
const ELCHI_BACKEND_VERSION = typeof __ELCHI_BACKEND_VERSION__ !== 'undefined' ? __ELCHI_BACKEND_VERSION__ : 'dev';

// Those two are a snapshot of the release manifest taken when the site was BUILT,
// so a component mirrored after the last deploy leaves the badge behind (the nav
// read UI v1.5.21 for hours after v1.5.22 was published). archive.elchi.io serves
// index.json with `access-control-allow-origin: *`, so refresh it in the browser
// too and let the build-time value be the first paint and the offline fallback.
const ARCHIVE_INDEX = 'https://archive.elchi.io/index.json';
let archiveFetch = null;   // one request per page load, shared by nav + footer

function useArchiveVersions() {
  const [versions, setVersions] = useState({ ui: ELCHI_UI_VERSION, backend: ELCHI_BACKEND_VERSION });
  useEffect(() => {
    let alive = true;
    if (!archiveFetch) {
      archiveFetch = fetch(ARCHIVE_INDEX).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    }
    archiveFetch
      .then((index) => {
        const ui = index?.ui_releases?.[0]?.version;
        const backend = index?.backend_releases?.[0]?.version;
        if (alive && ui && backend) setVersions({ ui, backend });
      })
      .catch(() => {});   // blocked, offline or a bad manifest → keep the snapshot
    return () => { alive = false; };
  }, []);
  return versions;
}

// Shared nav/footer strings. Technical terms (Envoy, proxy, xDS, Helm, GitHub, Demo…)
// are intentionally kept in English in both locales.
const SHARED = {
  en: {
    nav: { home: 'Home', products: 'Products', features: 'Features', architecture: 'Architecture', videos: 'Videos', plans: 'Plans', docs: 'Docs', contact: 'Contact', getStarted: 'Get Started →', allPlans: 'Plans & Licensing', demo: 'Book a demo', homeLabel: 'Elchi home', menuOpen: 'Open menu', menuClose: 'Close menu', langLabel: 'Türkçe' },
    footer: {
      social: 'CloudNativeWorks on social media',
      on: 'on',
      tagline: 'Elchi is the enterprise platform for traffic management and API security. One control plane for your whole fleet, with full xDS support and Shield at the edge.',
      products: 'Products', platform: 'Platform', resources: 'Resources', company: 'Company',
      features: 'Features', architecture: 'Architecture', screenshots: 'Screenshots', videos: 'Video tutorials', faq: 'FAQ', compare: 'Compare alternatives', plans: 'Plans & Licensing',
      documentation: 'Documentation', helm: 'Helm Charts', github: 'GitHub',
      clientInstall: 'Client Install', platformInstall: 'Platform Install',
      about: 'About', contact: 'Contact', cnw: 'CloudNativeWorks',
      rights: 'All rights reserved.',
      privacy: 'Privacy',
      cookies: 'Cookie preferences',
    },
  },
  tr: {
    nav: { home: 'Ana Sayfa', products: 'Ürünler', features: 'Özellikler', architecture: 'Mimari', videos: 'Videolar', plans: 'Paketler', docs: 'Dokümanlar', contact: 'İletişim', getStarted: 'Başlayın →', allPlans: 'Paketler & Lisanslama', demo: 'Demo talep et', homeLabel: 'Elchi ana sayfa', menuOpen: 'Menüyü aç', menuClose: 'Menüyü kapat', langLabel: 'English' },
    footer: {
      social: 'CloudNativeWorks sosyal medya hesapları',
      on: '·',
      tagline: 'Elchi, trafik yönetimi ve API güvenliği için kurumsal platformdur. Tam xDS desteği ve edge’de Shield ile tüm filonuz için tek control plane.',
      products: 'Ürünler', platform: 'Platform', resources: 'Kaynaklar', company: 'Şirket',
      features: 'Özellikler', architecture: 'Mimari', screenshots: 'Ekran Görüntüleri', videos: 'Video eğitimleri', faq: 'SSS', compare: 'Alternatiflerle karşılaştırma', plans: 'Paketler & Lisanslama',
      documentation: 'Dokümantasyon', helm: 'Helm Charts', github: 'GitHub',
      clientInstall: 'Client Kurulumu', platformInstall: 'Platform Kurulumu',
      about: 'Hakkında', contact: 'İletişim', cnw: 'CloudNativeWorks',
      rights: 'Tüm hakları saklıdır.',
      privacy: 'Gizlilik ve KVKK',
      cookies: 'Çerez tercihleri',
    },
  },
};

// Order of products in the nav dropdown and footer.
const PRODUCT_SLUGS = ['core', 'api-security', 'ai-gateway', 'api-discovery', 'gslb'];

// Per-product icons (Lucide, MIT — lucide.dev): layers / shield-check /
// scan-search / globe / waypoints. Stroke inherits the product accent color.
const PRODUCT_ICONS = {
  core: (
    <>
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/>
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/>
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>
    </>
  ),
  'api-security': (
    <>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1 1 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>
      <path d="m9 12 2 2 4-4"/>
    </>
  ),
  'api-discovery': (
    <>
      <path d="M3 7V5a2 2 0 0 1 2-2h2"/>
      <path d="M17 3h2a2 2 0 0 1 2 2v2"/>
      <path d="M21 17v2a2 2 0 0 1-2 2h-2"/>
      <path d="M7 21H5a2 2 0 0 1-2-2v-2"/>
      <circle cx="12" cy="12" r="3"/>
      <path d="m16 16-1.9-1.9"/>
    </>
  ),
  'ai-gateway': (
    <>
      <circle cx="12" cy="4.5" r="2.5"/>
      <path d="m10.2 6.3-3.9 3.9"/>
      <circle cx="4.5" cy="12" r="2.5"/>
      <path d="M7 12h10"/>
      <circle cx="19.5" cy="12" r="2.5"/>
      <path d="m13.8 17.7 3.9-3.9"/>
      <circle cx="12" cy="19.5" r="2.5"/>
    </>
  ),
  gslb: (
    <>
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
      <path d="M2 12h20"/>
    </>
  ),
};

function ProductIcon({ slug, size = 16 }) {
  return (
    <svg
      className="nav-dd-icon"
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PRODUCT_ICONS[slug]}
    </svg>
  );
}

// Docs stays at /docs/ for both locales until the docs themselves are translated.
const docsHref = '/docs/';

// ============== NAV ==============
function Nav({ active, overlay = false }) {
  const locale = getLocale();
  // overlay: transparent over a dark full-bleed hero until the page scrolls
  // 'top' = transparent, 'hero' = dark glass while over the hero, 'page' = the normal light bar
  const [mode, setMode] = useState('top');
  const [menuOpen, setMenuOpen] = useState(false); // phones: the links collapse behind a menu button
  useEffect(() => {
    if (!overlay) return undefined;
    const on = () => {
      const y = window.scrollY;
      setMode(y < 12 ? 'top' : y < window.innerHeight * 0.92 ? 'hero' : 'page');
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [overlay]);
  const t = SHARED[locale].nav;
  const [ddOpen, setDdOpen] = useState(false);
  const onProductPage = typeof active === 'string' && active.startsWith('products/');
  return (
    <nav className={`nav${overlay ? ' nav-overlay' : ''}${overlay && mode !== 'page' ? ' is-onhero' : ''}${overlay && mode === 'top' && !menuOpen ? ' is-top' : ''}${menuOpen ? ' nav-open' : ''}`}>
      <div className="container nav-inner">
        <a href={locHref('home')} className="brand" aria-label={t.homeLabel}>
          <span className="brand-mark" aria-hidden="true"></span>
        </a>
        <div className="nav-links">
          <a href={locHref('home')} className={`nav-home${active === 'home' ? ' active' : ''}`}>{t.home}</a>
          <div className={`nav-dd${ddOpen ? ' open' : ''}`}>
            <button
              type="button"
              className={`nav-dd-trigger${onProductPage ? ' active' : ''}`}
              onClick={() => setDdOpen(!ddOpen)}
              aria-expanded={ddOpen}
            >
              {t.products}
              <svg className="nav-dd-caret" width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <div className="nav-dd-menu">
              {PRODUCT_SLUGS.map((slug) => (
                <a key={slug} href={locHref(`products/${slug}`)} className={active === `products/${slug}` ? 'active' : ''}>
                  <ProductIcon slug={slug}/>
                  {PRODUCTS[slug][locale].metaName}
                </a>
              ))}
              <div className="nav-dd-sep"></div>
              <a href={locHref('plans')} className={active === 'plans' ? 'active' : ''}>{t.allPlans}</a>
            </div>
          </div>
          <a href={locHref('features')} className={active === 'features' ? 'active' : ''}>{t.features}</a>
          <a href={locHref('architecture')} className={active === 'architecture' ? 'active' : ''}>{t.architecture}</a>
          <a href={locHref('videos')} className={active === 'videos' ? 'active' : ''}>{t.videos}</a>
          <a href={locHref('plans')} className={active === 'plans' ? 'active' : ''}>{t.plans}</a>
          <a href={docsHref} className={active === 'docs' ? 'active' : ''}>{t.docs}</a>
          <a href={locHref('contact')} className={active === 'contact' ? 'active' : ''}>{t.contact}</a>
          {/* phones and tablets: the menu ends with the two actions, Get Started first */}
          <div className="nav-drawer-cta">
            <a href={`${locHref('contact')}?topic=start#form`} className="btn btn-primary">{t.getStarted.replace(/\s*→$/, '')}</a>
            <a href={`${locHref('contact')}?topic=demo#form`} className="btn btn-ghost">{t.demo}</a>
          </div>
        </div>
        <div className="nav-cta">
          <div className="lang-switch">
            <a
              href={otherLocaleHref(active)}
              className="lang-switch-link"
              hrefLang={locale === 'en' ? 'tr' : 'en'}
              lang={locale === 'en' ? 'tr' : 'en'}
              aria-label={t.langLabel}
              title={t.langLabel}
            >
              {locale === 'en' ? 'TR' : 'EN'}
            </a>
          </div>
          <a href={`${locHref('contact')}?topic=demo#form`} className={`btn btn-ghost nav-demo${active === 'contact' ? ' is-active' : ''}`}>{t.demo}</a>
          <a href={`${locHref('contact')}?topic=start#form`} className="btn btn-primary">{t.getStarted.replace(/\s*→$/, '')}<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
          <button
            type="button"
            className="nav-burger"
            aria-label={menuOpen ? t.menuClose : t.menuOpen}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
          </button>
        </div>
      </div>
    </nav>
  );
}

// CloudNativeWorks' social accounts, the same as on certautopilot.com (footer + JSON-LD sameAs).
const SOCIAL = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/cloudnativeworks',
    icon: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></> },
  { name: 'Instagram', href: 'https://www.instagram.com/cloudnativeworks',
    icon: <><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></> },
  { name: 'YouTube', href: 'https://www.youtube.com/@CloudNativeWorks',
    icon: <><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></> },
];

// ============== FOOTER ==============
function Footer() {
  const locale = getLocale();
  const t = SHARED[locale].footer;
  const { ui: uiVersion, backend: backendVersion } = useArchiveVersions();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{marginBottom: 14}}>
              <span className="brand-mark" role="img" aria-label="Elchi"></span>
            </div>
            <p style={{maxWidth: 360, fontSize: 15, lineHeight: 1.6}}>
              {t.tagline}
            </p>
            <div className="footer-rev">
              <a href={`https://github.com/CloudNativeWorks/elchi-archive/releases/tag/elchi-ui-${uiVersion}`} target="_blank" rel="noopener"><b>UI</b>{uiVersion}</a>
              <a href={`https://github.com/CloudNativeWorks/elchi-archive/releases/tag/elchi-backend-${backendVersion}`} target="_blank" rel="noopener"><b>API</b>{backendVersion}</a>
            </div>
            <div className="footer-social" aria-label={t.social}>
              {SOCIAL.map((n) => (
                <a key={n.name} href={n.href} target="_blank" rel="noopener" aria-label={`CloudNativeWorks ${t.on} ${n.name}`} title={n.name}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{n.icon}</svg>
                </a>
              ))}
            </div>
          </div>
          <div>
            <p className="footer-h">{t.products}</p>
            <ul>
              {PRODUCT_SLUGS.map((slug) => (
                <li key={slug}><a href={locHref(`products/${slug}`)}>{PRODUCTS[slug][locale].metaName}</a></li>
              ))}
              <li><a href={locHref('plans')}>{t.plans}</a></li>
            </ul>
          </div>
          <div>
            <p className="footer-h">{t.platform}</p>
            <ul>
              <li><a href={locHref('features')}>{t.features}</a></li>
              <li><a href={locHref('architecture')}>{t.architecture}</a></li>
              <li><a href={locHref('home#screenshots')}>{t.screenshots}</a></li>
              <li><a href={locHref('videos')}>{t.videos}</a></li>
              <li><a href={locHref('faq')}>{t.faq}</a></li>
              <li><a href={locHref('compare')}>{t.compare}</a></li>
            </ul>
          </div>
          <div>
            <p className="footer-h">{t.resources}</p>
            <ul>
              <li><a href={docsHref}>{t.documentation}</a></li>
              <li><a href="https://charts.elchi.io" target="_blank" rel="noopener">{t.helm}</a></li>
              <li><a href="https://github.com/orgs/CloudNativeWorks/repositories" target="_blank" rel="noopener">{t.github}</a></li>
              <li><a href="/docs/installation/client/installation">{t.clientInstall}</a></li>
              <li><a href="/docs/installation/helm-platform/installation">{t.platformInstall}</a></li>
            </ul>
          </div>
          <div>
            <p className="footer-h">{t.company}</p>
            <ul>
              <li><a href={locHref('about')}>{t.about}</a></li>
              <li><a href={locHref('contact')}>{t.contact}</a></li>
              <li><a href={locHref('privacy')}>{t.privacy}</a></li>
              <li><a href="https://cloudnativeworks.com" target="_blank" rel="noopener">{t.cnw}</a></li>
              <li><a href="https://github.com/orgs/CloudNativeWorks/repositories" target="_blank" rel="noopener">{t.github}</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-legal">
            <span>© {new Date().getFullYear()} CloudNativeWorks · Elchi. {t.rights}</span>
            <a href={locHref('privacy')}>{t.privacy}</a>
            <a href="#cookie-preferences">{t.cookies}</a>
          </span>
          <a href="https://profelis.com.tr" target="_blank" rel="noopener" className="powered-by">
            <span>Powered by</span>
            <span className="powered-by-logo">
              <img src="/profelis-logo.webp" alt="Profelis" width="82" height="16" loading="lazy" />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}

export { Nav, Footer, useArchiveVersions };
