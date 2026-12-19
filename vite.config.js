import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// Release versions for the nav/footer badges, resolved at build time.
//
// They come from elchi-archive's index.json, NOT from the components' own
// repositories: elchi and elchi-backend are private, so
// api.github.com/repos/<private>/releases/latest answers 404 to an
// unauthenticated build — and CI's GITHUB_TOKEN is scoped to this repository
// only, so it cannot read them either. Every badge rendered "unknown" and the
// links they build (…/releases/tag/elchi-ui-unknown) 404'd. The archive is the
// public mirror and its index is kept sorted newest-first by semver, so [0] is
// the current release. The docs site resolves them the same way
// (docs-site/docusaurus.config.ts).
const ARCHIVE_INDEX = 'https://archive.elchi.io/index.json';

async function fetchArchiveVersions() {
  const fallback = { ui: 'unknown', backend: 'unknown', os: 'unknown' };
  try {
    const res = await fetch(ARCHIVE_INDEX, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'elchi-website-build' },
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const data = await res.json();
    const newest = (key) => {
      const list = data[key];
      return Array.isArray(list) && list.length > 0 && list[0].version ? list[0].version : 'unknown';
    };
    return { ui: newest('ui_releases'), backend: newest('backend_releases'), os: newest('elchi_os_releases') };
  } catch (err) {
    console.warn(`[vite] failed to read ${ARCHIVE_INDEX}:`, err.message);
    return fallback;
  }
}

// Cookie consent (KVKK / GDPR). The default below must run before Google Tag
// Manager: every storage type starts "denied" unless the visitor accepted on an
// earlier visit. public/consent.js shows the banner, updates the consent state
// and loads the Crisp live chat only after the visitor accepts. The docs site
// injects the same pair (docs-site/docusaurus.config.ts).
const CONSENT_DEFAULT = `<script>
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
var c;try{c=localStorage.getItem('elchi-consent');}catch(e){}var g=c==='granted'?'granted':'denied';
gtag('consent','default',{ad_storage:g,ad_user_data:g,ad_personalization:g,analytics_storage:g,functionality_storage:g,personalization_storage:g,security_storage:'granted'});
</script>`;

const cookieConsent = () => ({
  name: 'elchi-cookie-consent',
  transformIndexHtml(html) {
    return html
      .replace('<meta charset="UTF-8">', `<meta charset="UTF-8">\n  ${CONSENT_DEFAULT}`)
      .replace('</body>', '<script src="/consent.js" defer></script>\n</body>');
  },
});

export default defineConfig(async () => {
  const { ui: uiVersion, backend: backendVersion, os: osVersion } = await fetchArchiveVersions();
  console.log(`[vite] elchi UI: ${uiVersion} · elchi backend: ${backendVersion} · elchi-os: ${osVersion}`);

  return {
    plugins: [react(), cookieConsent()],
    base: '/',
    define: {
      __ELCHI_UI_VERSION__: JSON.stringify(uiVersion),
      __ELCHI_BACKEND_VERSION__: JSON.stringify(backendVersion),
      __ELCHI_OS_VERSION__: JSON.stringify(osVersion),
    },
    build: {
      outDir: 'dist',
      rollupOptions: {
        input: {
          index:        resolve(__dirname, 'index.html'),
          features:     resolve(__dirname, 'features.html'),
          architecture: resolve(__dirname, 'architecture.html'),
          contact:      resolve(__dirname, 'contact.html'),
          docs:         resolve(__dirname, 'docs.html'),
          plans:        resolve(__dirname, 'plans.html'),
          videos:       resolve(__dirname, 'videos.html'),
          faq:          resolve(__dirname, 'faq.html'),
          productCore:        resolve(__dirname, 'products/core.html'),
          productApiSecurity: resolve(__dirname, 'products/api-security.html'),
          productAiGateway:   resolve(__dirname, 'products/ai-gateway.html'),
          productApiDiscovery: resolve(__dirname, 'products/api-discovery.html'),
          productGslb:        resolve(__dirname, 'products/gslb.html'),
          privacy:   resolve(__dirname, 'privacy.html'),
          about:     resolve(__dirname, 'about.html'),
          compare:               resolve(__dirname, 'compare.html'),
          compareIstio:          resolve(__dirname, 'compare/istio.html'),
          compareEnvoyGateway:   resolve(__dirname, 'compare/envoy-gateway.html'),
          compareF5BigIp:        resolve(__dirname, 'compare/f5-big-ip.html'),
          compareNetscaler:      resolve(__dirname, 'compare/netscaler.html'),
          compareA10Thunder:     resolve(__dirname, 'compare/a10-thunder.html'),
          compareVmwareAvi:      resolve(__dirname, 'compare/vmware-avi.html'),
          compareHaproxyEnterprise: resolve(__dirname, 'compare/haproxy-enterprise.html'),
          compareNginxPlus:      resolve(__dirname, 'compare/nginx-plus.html'),
          compareKempLoadmaster: resolve(__dirname, 'compare/kemp-loadmaster.html'),
          compareKongGateway:    resolve(__dirname, 'compare/kong-gateway.html'),
          compareKgateway:       resolve(__dirname, 'compare/kgateway.html'),
          compareContour:        resolve(__dirname, 'compare/contour.html'),
          trIndex:        resolve(__dirname, 'tr/index.html'),
          trFeatures:     resolve(__dirname, 'tr/features.html'),
          trArchitecture: resolve(__dirname, 'tr/architecture.html'),
          trContact:      resolve(__dirname, 'tr/contact.html'),
          trPlans:        resolve(__dirname, 'tr/plans.html'),
          trVideos:       resolve(__dirname, 'tr/videos.html'),
          trFaq:          resolve(__dirname, 'tr/faq.html'),
          trProductCore:        resolve(__dirname, 'tr/products/core.html'),
          trProductApiSecurity: resolve(__dirname, 'tr/products/api-security.html'),
          trProductAiGateway:   resolve(__dirname, 'tr/products/ai-gateway.html'),
          trProductApiDiscovery: resolve(__dirname, 'tr/products/api-discovery.html'),
          trProductGslb:        resolve(__dirname, 'tr/products/gslb.html'),
          trPrivacy: resolve(__dirname, 'tr/privacy.html'),
          trAbout:   resolve(__dirname, 'tr/about.html'),
          trCompare:               resolve(__dirname, 'tr/compare.html'),
          trCompareIstio:          resolve(__dirname, 'tr/compare/istio.html'),
          trCompareEnvoyGateway:   resolve(__dirname, 'tr/compare/envoy-gateway.html'),
          trCompareF5BigIp:        resolve(__dirname, 'tr/compare/f5-big-ip.html'),
          trCompareNetscaler:      resolve(__dirname, 'tr/compare/netscaler.html'),
          trCompareA10Thunder:     resolve(__dirname, 'tr/compare/a10-thunder.html'),
          trCompareVmwareAvi:      resolve(__dirname, 'tr/compare/vmware-avi.html'),
          trCompareHaproxyEnterprise: resolve(__dirname, 'tr/compare/haproxy-enterprise.html'),
          trCompareNginxPlus:      resolve(__dirname, 'tr/compare/nginx-plus.html'),
          trCompareKempLoadmaster: resolve(__dirname, 'tr/compare/kemp-loadmaster.html'),
          trCompareKongGateway:    resolve(__dirname, 'tr/compare/kong-gateway.html'),
          trCompareKgateway:       resolve(__dirname, 'tr/compare/kgateway.html'),
          trCompareContour:        resolve(__dirname, 'tr/compare/contour.html'),
        },
      },
    },
  };
});
