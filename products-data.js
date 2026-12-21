// Product catalog for the marketing site: copy ({en,tr}) + accent + docs link
// per product. Imported by product.jsx (product pages), plans.jsx, home.jsx and shared.jsx.
// Technical terms are intentionally kept in English inside the Turkish prose.
//
// Every statement here must be true of the shipped product and traceable to
// docs-site/docs (or the product repos). Per product:
//   guides       docs pages linked from the page (label per locale)
//   <locale>.what      the opening definition ("What is …?"), the first passage on the page
//   <locale>.evaluate  question-style H2 sections for engineers evaluating the product
//   <locale>.qa        a short visible Q&A block (no FAQPage schema on product pages)

const PRODUCTS = {
  core: {
    accent: '#2563eb',
    docs: '/docs/getting-started/introduction',
    related: ['api-security', 'ai-gateway', 'api-discovery', 'gslb'],
    shots: ['dashboard', 'live-traffic', 'services', 'listener', 'metrics', 'reports-problems', 'dependency', 'clients'],
    guides: [
      { href: '/docs/getting-started/introduction', en: 'Introduction to Elchi', tr: 'Elchi’ye giriş' },
      { href: '/docs/getting-started/architecture', en: 'Architecture reference: ports, protocols, data flows', tr: 'Mimari referansı: portlar, protokoller, veri akışları' },
      { href: '/docs/guides/manage-envoy-without-yaml', en: 'Guide: manage Envoy without hand-writing xDS or YAML', tr: 'Rehber: xDS ya da YAML yazmadan Envoy yönetimi' },
      { href: '/docs/guides/run-multiple-envoy-versions', en: 'Guide: run several Envoy versions and upgrade listeners', tr: 'Rehber: birden çok Envoy sürümü ve listener yükseltme' },
      { href: '/docs/guides/blue-green-envoy-eds', en: 'Guide: blue/green releases with EDS', tr: 'Rehber: EDS ile blue/green sürüm' },
      { href: '/docs/administration/ai-assistant', en: 'The AI assistant: drafts, builds and fault triage', tr: 'AI asistanı: taslaklar, build’ler ve arıza analizi' },
      { href: '/docs/operations/endpoint-control', en: 'Endpoint Control: drain an upstream everywhere it is used', tr: 'Endpoint Control: bir upstream’i kullanıldığı her yerde drain etme' },
      { href: '/docs/installation/client/overview', en: 'The edge agent (elchi-client)', tr: 'Edge agent (elchi-client)' },
      { href: '/docs/installation/bare-metal/overview', en: 'Bare-metal install, no Kubernetes or Docker', tr: 'Kubernetes ve Docker olmadan bare-metal kurulum' },
    ],
    en: {
      metaName: 'Elchi Core',
      tag: 'ELCHI CORE',
      title1: 'Elchi Core:',
      title2: 'every Envoy resource, one control plane.',
      subtitle: 'The foundation of the Elchi platform: a visual control plane for your entire Envoy fleet — full xDS, several versions side by side, draft/save/publish with an audit log, and an edge agent that runs Envoy on your hosts.',
      badges: ['Full xDS Protocol', 'Multi-Version Envoy', 'Edge Agent', 'RBAC & Multi-Tenancy'],
      positioning: 'Elchi Core is the base of every deployment. All other Elchi products plug into it as add-ons.',
      what: {
        q: 'What is Elchi Core?',
        p: 'Elchi Core is a control plane for Envoy proxy fleets with a web UI in front of it. You edit listeners, routes, virtual hosts, clusters, endpoints, secrets, filters and bootstrap in forms generated from the protobuf schema of the Envoy version you run, and each change is validated in the editor and again on the server before it is stored. Publishing builds a new xDS snapshot, and the control plane streams it to the subscribed Envoys over ADS, so the change takes effect without a restart. On each edge host a small agent, elchi-client, installs Envoy, runs every deployed listener as its own systemd service, and carries out the upgrades and network changes the controller sends it. Core is part of every Elchi deployment; the add-ons API Security, AI Gateway, API Discovery and GSLB attach to it. Without a license, the free tier runs Core with one managed client and three listeners.',
      },
      capsTitle: 'What Elchi Core manages',
      shotsTitle: 'Elchi Core in the UI',
      caps: [
        { t: 'Complete Envoy resource management', d: 'Listeners, routes, virtual hosts, clusters, endpoints, TLS secrets, filters, extensions, and bootstrap — UI generated from Envoy protobufs with type-checked validation.' },
        { t: 'Full xDS protocol support', d: 'ADS, CDS, EDS, LDS, RDS and VHDS, with delta xDS for incremental updates.' },
        { t: 'Multi-version fleet', d: 'Run several Envoy versions side by side with per-version control-planes. Move a listener and its dependencies to a newer version with the listener upgrade.' },
        { t: 'Save & publish workflow', d: 'Draft changes, validate twice (in the editor and on the server), publish them together, and trace every change in the audit log.' },
        { t: 'Edge agent (elchi-client)', d: 'Installs and supervises Envoy as systemd services, upgrades with Envoy hot restart, and manages BGP/FRR routing, netplan networking and log shipping.' },
        { t: 'Edge HA pairs', d: 'Two Elchi OS appliances share VIPs active/passive: the standby runs the same Envoys warm and takes over in about two seconds, a planned failover in milliseconds. Works on plain L2 with gratuitous ARP; BGP is optional, with BFD for a fast failover over BGP.' },
        { t: 'Dependency graph & route map', d: 'Interactive views of resource relationships and route-to-cluster paths for troubleshooting.' },
        { t: 'Scenarios, templates & snippets', d: 'Guided multi-resource wizards and a reusable config library for API gateways, load balancers, and mesh setups.' },
        { t: 'Multi-project & RBAC', d: 'Project-based isolation with 4-tier roles (Owner, Admin, Editor, Viewer), LDAP/Active Directory, 2FA, and an audit trail of every change.' },
        { t: 'Observability built in', d: 'Metrics dashboards, live service logs, Grafana integration, and a background job engine that shows the phase and logs of long-running operations.' },
        { t: 'Live traffic view', d: 'Watch a listener as it runs: sampled requests from the access log flow through connection managers, domains, routes, clusters and endpoints, with rates, p99 and 5xx origin from metrics every 5 seconds.' },
        { t: 'Problems at a glance', d: 'One report of everything that needs a look, worst first: configuration a proxy rejected, failed or stuck jobs, offline clients, ACME and GSLB trouble, broken references and expiring certificates.' },
        { t: 'Configuration reports', d: 'Traffic map, domains, certificates, security per filter chain, unused resources, fleet and changes — every name links to its resource, every report exports to CSV or JSON.' },
        { t: 'AI assistant & fault triage', d: 'An assistant on every page (⌘J) answers about it and proposes changes that open as unsaved drafts for you to review. Ask why 5xx rose: Elchi reads the metrics, recent changes, NACKs, live hosts and access-log flags itself, ranks the likely change and opens its previous version as a draft. It never saves or publishes on its own.' },
        { t: 'Endpoint Control & blue/green', d: 'Disable an IP or hostname everywhere it is used, on every Envoy version; a cluster left with no endpoint answers 503 instead of falling back to the drained hosts. Switch an EDS cluster to other endpoints and back; a target that would serve no host cannot be picked.' },
      ],
      also: {
        title: 'Also included in Core',
        items: ['ACME certificates (Let\'s Encrypt, Google Trust, ZeroSSL & Buypass; DNS-01)', 'Kubernetes endpoint discovery', 'AI config & log analysis, page assistant and builds, through an AI Gateway marked “Use from elchi”', 'Software rollouts: Envoy, agent, Shield and AI gateway versions from one page', 'Edge Configuration: each edge’s process config, managed and compared fleet-wide', 'Threat intelligence & GeoIP enrichment', 'Registry HA & leader election', 'Backup, restore & maintenance tooling', 'Per-client networking & BGP management', 'OpenStack cloud integration', 'Form tools: regex tester, certificate inspector, key generators'],
      },
      evaluate: [
        { q: 'How does Elchi Core reach the proxies?', a: [
          'The backend is three processes. The Controller serves the REST API and the UI, stores resources in MongoDB, and talks to the edge agents over gRPC. The Control-Plane serves xDS (ADS) to the Envoys. You run one control-plane variant per Envoy version, and the Registry sends each proxy to the variant that matches the version it reports, so a proxy only ever receives configuration built for its own version.',
          'When you publish, the controller rebuilds the snapshot and the control plane pushes it. The Registry’s snapshot view (Registry → Control Planes → Snapshot) shows the exact payload a connected node was served, which is the quickest way to confirm that a publish landed.',
        ] },
        { q: 'Does it run Envoy on VMs and bare metal, without Kubernetes?', a: [
          'Yes. Envoy runs on Linux hosts managed by elchi-client (Ubuntu 24.04, amd64). The agent registers with the controller, downloads the Envoy versions you choose, and runs each deployed listener as its own Envoy process under systemd. A listener upgrade to a newer Envoy version uses Envoy’s hot restart; in Elchi’s end-to-end test suite, an upgrade under a steady 20 requests per second dropped 0 requests.',
          'The control plane installs on Kubernetes with Helm, on Docker Swarm, or as systemd services on one, two, or three or more Linux VMs with no Kubernetes and no Docker. For two-box redundancy at the edge, Elchi OS appliances form active/passive pairs that share VIPs.',
        ] },
        { q: 'Should we build our own control plane on go-control-plane instead?', a: [
          'go-control-plane is the Envoy project’s Go library for writing an xDS server, and Elchi’s control plane is built on it, using a variant pinned to each Envoy version. The library gives you the xDS protocol and a snapshot cache. The rest is yours to write: storing and versioning resources, validating them before a push, a way for people to edit and review configuration, access control and an audit trail, a separate build for each Envoy release you run, and the agent that installs and upgrades Envoy on hosts.',
          'A custom control plane is a good fit when configuration is generated entirely from another system, such as a service registry, and nobody edits it by hand. Elchi is aimed at teams that operate Envoy configuration directly and want those parts already built.',
        ] },
        { q: 'What happens to traffic when the control plane is unavailable?', a: [
          'The proxies keep serving. Envoy keeps the last configuration it received while its xDS stream is down and resubscribes when the control plane is back; what stops is the delivery of new changes. Controllers and control planes can run as several instances that share one MongoDB and elect a leader for scheduled work, and edge HA pairs keep failing over even while the control plane is down.',
        ] },
        { q: 'What are the limits of Elchi Core?', a: [
          'The edge agent runs on Ubuntu 24.04 on amd64. Each Envoy version you run needs a matching control-plane variant, so you can deploy the versions Elchi publishes builds for. HA pairs need Elchi OS appliances; a client installed on a general-purpose Linux host cannot join a pair. Elchi does not inject sidecars into Kubernetes pods: Kubernetes discovery keeps Endpoint resources in sync with cluster node IPs, NodePort-style, for Envoys that run outside or at the edge of the cluster.',
        ] },
      ],
      flow: {
        title: 'How a change reaches Envoy',
        steps: [
          { t: 'Configure', d: 'Build resources in visual editors generated from Envoy protos.' },
          { t: 'Validate', d: 'Two-step validation catches errors before anything ships.' },
          { t: 'Publish', d: 'xDS push to every subscribed Envoy, recorded in the audit log.' },
          { t: 'Operate', d: 'The agent upgrades, monitors, and restarts Envoy on your edge hosts.' },
        ],
      },
      qa: {
        title: 'Questions about Elchi Core',
        items: [
          { q: 'Does a published change restart Envoy?', a: 'No. Configuration changes arrive over xDS and apply live. A restart happens only when the Envoy binary changes, for example in a listener upgrade, and then Envoy’s hot restart hands the listening sockets to the new process.' },
          { q: 'Can I see exactly what a proxy was sent?', a: 'Yes. The Registry’s snapshot view shows the xDS payload the control plane streamed to a connected node (Registry → Control Planes → Snapshot).' },
          { q: 'Can scripts and CI pipelines drive it?', a: 'Yes. The automation API is a versioned REST API with project API tokens. It can take an upstream endpoint out of rotation across a project and switch an EDS cluster to other endpoints for a blue/green release, the same actions the UI offers under Operations → Endpoint Control and Cluster Endpoints.' },
        ],
      },
    },
    tr: {
      metaName: 'Elchi Core',
      tag: 'ELCHI CORE',
      title1: 'Elchi Core:',
      title2: 'tüm Envoy kaynakları, tek control plane.',
      subtitle: 'Elchi platformunun temeli: tüm Envoy filonuz için görsel bir control plane — tam xDS, yan yana birden çok sürüm, denetim kaydıyla taslak/kaydet/yayınla ve Envoy\'u sunucularınızda çalıştıran edge agent.',
      badges: ['Tam xDS Protokolü', 'Çok Sürümlü Envoy', 'Edge Agent', 'RBAC & Çok Kiracılılık'],
      positioning: 'Elchi Core her kurulumun temelidir. Diğer tüm Elchi ürünleri ona eklenti (add-on) olarak bağlanır.',
      what: {
        q: 'Elchi Core nedir?',
        p: 'Elchi Core, önünde bir web arayüzü bulunan, Envoy proxy filoları için bir control plane’dir. Listener, route, virtual host, cluster, endpoint, secret, filter ve bootstrap’i, çalıştırdığınız Envoy sürümünün protobuf şemasından üretilen formlarda düzenlersiniz; her değişiklik kaydedilmeden önce editörde ve sunucuda olmak üzere iki kez doğrulanır. Yayınlamak yeni bir xDS snapshot’ı oluşturur ve control plane bunu ADS üzerinden abone Envoy’lara akıtır; değişiklik yeniden başlatma olmadan devreye girer. Her edge sunucuda küçük bir agent olan elchi-client Envoy’u kurar, deploy edilen her listener’ı ayrı bir systemd servisi olarak çalıştırır ve controller’ın gönderdiği yükseltme ve ağ değişikliklerini uygular. Core her Elchi kurulumunun parçasıdır; API Security, AI Gateway, API Discovery ve GSLB eklentileri ona bağlanır. Lisans olmadan ücretsiz seviye, Core’u bir yönetilen client ve üç listener ile çalıştırır.',
      },
      capsTitle: 'Elchi Core neleri yönetir',
      shotsTitle: 'Arayüzde Elchi Core',
      caps: [
        { t: 'Eksiksiz Envoy kaynak yönetimi', d: 'Listener, route, virtual host, cluster, endpoint, TLS secret, filter, extension ve bootstrap — Envoy protobuf\'larından üretilen arayüz ve tip kontrollü doğrulama.' },
        { t: 'Tam xDS protokol desteği', d: 'ADS, CDS, EDS, LDS, RDS ve VHDS; artımlı güncellemeler için delta xDS.' },
        { t: 'Çok sürümlü filo', d: 'Birden fazla Envoy sürümünü sürüm başına control-plane\'lerle yan yana çalıştırın. Listener yükseltmesiyle bir listener\'ı bağımlılıklarıyla birlikte daha yeni bir sürüme taşıyın.' },
        { t: 'Kaydet & yayınla iş akışı', d: 'Değişiklikleri taslakta hazırlayın, iki kez doğrulayın (editörde ve sunucuda), birlikte yayınlayın, her değişikliği denetim kaydında izleyin.' },
        { t: 'Edge agent (elchi-client)', d: 'Envoy\'u systemd servisi olarak kurar ve yönetir, Envoy hot restart ile yükseltir; BGP/FRR, netplan ağ yönetimi ve log aktarımını üstlenir.' },
        { t: 'Edge HA çiftleri', d: 'İki Elchi OS cihazı VIP\'leri aktif/pasif paylaşır: standby aynı Envoy\'ları sıcak çalıştırır ve yaklaşık iki saniyede devralır, planlı failover milisaniyeler sürer. Gratuitous ARP ile düz L2\'de çalışır; BGP isteğe bağlıdır, BGP üzerinde hızlı failover için BFD kullanılır.' },
        { t: 'Bağımlılık grafiği & route haritası', d: 'Kaynak ilişkilerinin ve route-cluster yollarının etkileşimli görünümleriyle sorun giderme.' },
        { t: 'Senaryolar, şablonlar & snippet\'ler', d: 'API gateway, load balancer ve mesh kurulumları için rehberli sihirbazlar ve yeniden kullanılabilir yapılandırma kütüphanesi.' },
        { t: 'Çoklu proje & RBAC', d: '4 katmanlı roller (Owner, Admin, Editor, Viewer), LDAP/Active Directory, 2FA ve her değişikliğin denetim iziyle proje bazlı izolasyon.' },
        { t: 'Yerleşik gözlemlenebilirlik', d: 'Metrik panoları, canlı servis logları, Grafana entegrasyonu ve uzun süren işlemlerin fazını ve loglarını gösteren arka plan iş motoru.' },
        { t: 'Canlı trafik görünümü', d: 'Bir listener\'ı çalışırken izleyin: access log\'dan örneklenen istekler connection manager, domain, route, cluster ve endpoint\'ler üzerinden akar; oranlar, p99 ve 5xx kaynağı 5 saniyede bir metriklerden gelir.' },
        { t: 'Sorunlar tek bakışta', d: 'Bakılması gereken her şey tek raporda, en kötüsü önce: proxy\'nin reddettiği yapılandırma, başarısız ya da takılan işler, çevrimdışı client\'lar, ACME ve GSLB sorunları, kırık referanslar ve süresi dolan sertifikalar.' },
        { t: 'Yapılandırma raporları', d: 'Trafik haritası, domain\'ler, sertifikalar, filter chain bazında güvenlik, kullanılmayan kaynaklar, filo ve değişiklikler — her isim kaynağına bağlanır, her rapor CSV ya da JSON olarak dışa aktarılır.' },
        { t: 'AI asistanı & arıza analizi', d: 'Her sayfadaki asistan (⌘J) sayfa hakkındaki soruları yanıtlar ve önerdiği değişiklikleri incelemeniz için kaydedilmemiş taslak olarak açar. “5xx neden arttı?” diye sorun: Elchi metrikleri, son değişiklikleri, NACK\'leri, canlı host\'ları ve access log bayraklarını kendisi okur, olası değişikliği sıralar ve önceki sürümünü taslak olarak açar. Kendi başına hiçbir şeyi kaydetmez ya da yayınlamaz.' },
        { t: 'Endpoint Control & blue/green', d: 'Bir IP\'yi ya da hostname\'i kullanıldığı her yerde, her Envoy sürümünde devre dışı bırakın; endpoint\'i kalmayan cluster drain edilen host\'lara dönmek yerine 503 döner. Bir EDS cluster\'ını başka endpoint\'lere geçirip geri alın; Envoy\'u host\'suz bırakacak bir hedef seçilemez.' },
      ],
      also: {
        title: 'Core\'a dahil diğer yetenekler',
        items: ['ACME sertifikaları (Let\'s Encrypt, Google Trust, ZeroSSL & Buypass; DNS-01)', 'Kubernetes endpoint keşfi', 'AI destekli yapılandırma & log analizi, sayfa asistanı ve build\'ler, “Use from elchi” işaretli bir AI Gateway üzerinden', 'Yazılım dağıtımı: Envoy, agent, Shield ve AI gateway sürümleri tek sayfadan', 'Edge Configuration: her edge\'in süreç yapılandırması, filo genelinde yönetilir ve karşılaştırılır', 'Tehdit istihbaratı & GeoIP zenginleştirme', 'Registry HA & leader election', 'Yedekleme, geri yükleme & bakım araçları', 'Client başına ağ ve BGP yönetimi', 'OpenStack bulut entegrasyonu', 'Form araçları: regex test, sertifika inceleme, anahtar üreticiler'],
      },
      evaluate: [
        { q: 'Elchi Core proxy’lere nasıl ulaşır?', a: [
          'Backend üç süreçten oluşur. Controller REST API’yi ve arayüzü sunar, kaynakları MongoDB’de tutar ve edge agent’larla gRPC üzerinden konuşur. Control-Plane, Envoy’lara xDS (ADS) sunar. Her Envoy sürümü için bir control-plane varyantı çalıştırırsınız; Registry her proxy’yi bildirdiği sürüme uyan varyanta yönlendirir, böylece bir proxy yalnızca kendi sürümü için üretilmiş yapılandırmayı alır.',
          'Yayınladığınızda controller snapshot’ı yeniden oluşturur ve control plane onu iletir. Registry’nin snapshot görünümü (Registry → Control Planes → Snapshot) bağlı bir node’a gönderilen payload’un birebir kendisini gösterir; bir yayının ulaştığını doğrulamanın en hızlı yolu budur.',
        ] },
        { q: 'Envoy’u Kubernetes olmadan, VM ve bare metal üzerinde çalıştırır mı?', a: [
          'Evet. Envoy, elchi-client’ın yönettiği Linux sunucularda (Ubuntu 24.04, amd64) çalışır. Agent controller’a kaydolur, seçtiğiniz Envoy sürümlerini indirir ve deploy edilen her listener’ı systemd altında ayrı bir Envoy süreci olarak çalıştırır. Bir listener’ı daha yeni bir Envoy sürümüne yükseltmek Envoy’un hot restart’ını kullanır; Elchi’nin uçtan uca test paketinde saniyede sabit 20 istek altında yapılan bir yükseltmede 0 istek kaybedildi.',
          'Control plane Kubernetes üzerinde Helm ile, Docker Swarm ile ya da Kubernetes ve Docker olmadan bir, iki veya üç ve daha fazla Linux VM üzerinde systemd servisleri olarak kurulur. Edge’de iki cihazlı yedeklilik için Elchi OS appliance’ları VIP paylaşan aktif/pasif çiftler oluşturur.',
        ] },
        { q: 'Kendi control plane’imizi go-control-plane üzerine mi kurmalıyız?', a: [
          'go-control-plane, Envoy projesinin xDS sunucusu yazmak için sunduğu Go kütüphanesidir ve Elchi’nin control plane’i, her Envoy sürümüne sabitlenmiş bir varyantıyla bunun üzerine kuruludur. Kütüphane size xDS protokolünü ve bir snapshot önbelleğini verir. Gerisini sizin yazmanız gerekir: kaynakları saklamak ve sürümlemek, göndermeden önce doğrulamak, insanların yapılandırmayı düzenleyip gözden geçirebileceği bir arayüz, erişim kontrolü ve denetim izi, çalıştırdığınız her Envoy sürümü için ayrı bir derleme ve Envoy’u sunuculara kurup yükselten agent.',
          'Yapılandırma tamamen başka bir sistemden, örneğin bir servis kayıt defterinden üretiliyorsa ve kimse elle düzenlemiyorsa özel bir control plane iyi bir seçimdir. Elchi, Envoy yapılandırmasını doğrudan işleten ve bu parçaları hazır isteyen ekipler içindir.',
        ] },
        { q: 'Control plane erişilemez olduğunda trafiğe ne olur?', a: [
          'Proxy’ler hizmet vermeye devam eder. Envoy, xDS akışı kopukken aldığı son yapılandırmayı korur ve control plane geri geldiğinde yeniden abone olur; duran şey yeni değişikliklerin iletilmesidir. Controller’lar ve control plane’ler tek bir MongoDB’yi paylaşan ve zamanlanmış işler için lider seçen birden çok instance olarak çalışabilir; edge HA çiftleri control plane kapalıyken bile failover yapmaya devam eder.',
        ] },
        { q: 'Elchi Core’un sınırları neler?', a: [
          'Edge agent amd64 üzerinde Ubuntu 24.04’te çalışır. Çalıştırdığınız her Envoy sürümü için uyumlu bir control-plane varyantı gerekir; yani Elchi’nin derleme yayınladığı sürümleri deploy edebilirsiniz. HA çiftleri Elchi OS appliance’ı gerektirir; genel amaçlı bir Linux sunucuya kurulan client bir çifte katılamaz. Elchi Kubernetes pod’larına sidecar enjekte etmez: Kubernetes keşfi, cluster dışında ya da kenarında çalışan Envoy’lar için Endpoint kaynaklarını NodePort tarzında cluster node IP’leriyle senkron tutar.',
        ] },
      ],
      flow: {
        title: 'Bir değişiklik Envoy’a nasıl ulaşır',
        steps: [
          { t: 'Yapılandır', d: 'Envoy proto\'larından üretilen görsel editörlerle kaynakları oluşturun.' },
          { t: 'Doğrula', d: 'İki aşamalı doğrulama hataları yayına çıkmadan yakalar.' },
          { t: 'Yayınla', d: 'Abone tüm Envoy\'lara xDS gönderimi, denetim kaydına işlenir.' },
          { t: 'İşlet', d: 'Agent edge sunucularınızda Envoy\'u yükseltir, izler ve yeniden başlatır.' },
        ],
      },
      qa: {
        title: 'Elchi Core hakkında sorular',
        items: [
          { q: 'Yayınlanan bir değişiklik Envoy’u yeniden başlatır mı?', a: 'Hayır. Yapılandırma değişiklikleri xDS ile gelir ve canlı uygulanır. Yeniden başlatma yalnızca Envoy binary’si değiştiğinde, örneğin bir listener yükseltmesinde olur; o zaman da Envoy’un hot restart’ı dinleyen soketleri yeni sürece devreder.' },
          { q: 'Bir proxy’ye tam olarak ne gönderildiğini görebilir miyim?', a: 'Evet. Registry’nin snapshot görünümü, control plane’in bağlı bir node’a akıttığı xDS payload’unu gösterir (Registry → Control Planes → Snapshot).' },
          { q: 'Script’ler ve CI pipeline’ları onu yönetebilir mi?', a: 'Evet. Automation API, proje API token’larıyla çalışan sürümlü bir REST API’dir. Bir upstream endpoint’i tüm projede trafikten çıkarabilir ve blue/green sürüm için bir EDS cluster’ını başka endpoint’lere geçirebilir; arayüz aynı işlemleri Operations → Endpoint Control ve Cluster Endpoints altında sunar.' },
        ],
      },
    },
  },

  'api-security': {
    accent: '#f43f5e',
    docs: '/docs/shield/overview',
    related: ['api-discovery'],
    shots: ['shield-overview', 'shield-events', 'shield-policy'],
    guides: [
      { href: '/docs/shield/overview', en: 'Shield overview and engine catalog', tr: 'Shield genel bakış ve engine kataloğu' },
      { href: '/docs/guides/add-waf-to-envoy-ext-proc', en: 'Guide: add a WAF (OWASP CRS) to Envoy with ext_proc', tr: 'Rehber: ext_proc ile Envoy’a WAF (OWASP CRS) ekleme' },
      { href: '/docs/tutorials/secure-an-api-with-shield', en: 'Tutorial: secure an API with Shield', tr: 'Eğitim: Shield ile bir API’yi koruma' },
      { href: '/docs/shield/how-it-works', en: 'How Shield works: the request pipeline', tr: 'Shield nasıl çalışır: istek pipeline’ı' },
      { href: '/docs/shield/envoy-wiring', en: 'Wiring Shield into Envoy', tr: 'Shield’ı Envoy’a bağlama' },
      { href: '/docs/shield/engines/coraza-waf', en: 'Coraza WAF: CRS, paranoia levels, tuning', tr: 'Coraza WAF: CRS, paranoya seviyeleri, ayar' },
      { href: '/docs/shield/staging', en: 'Staging, Activate and the guard', tr: 'Staging, Activate ve guard' },
      { href: '/docs/administration/sizing-and-capacity', en: 'Sizing and capacity', tr: 'Boyutlandırma ve kapasite' },
    ],
    en: {
      metaName: 'Elchi API Security',
      tag: 'ELCHI API SECURITY · SHIELD',
      title1: 'Elchi API Security:',
      title2: 'WAF and API protection at the edge.',
      subtitle: 'Shield is an ext_proc sidecar next to each Envoy: authentication, rate limiting, bot defense, data-loss prevention and a WAF built on Coraza and the OWASP Core Rule Set, composed per route and rolled out from detect to block.',
      badges: ['12 Security Engines', 'Built-in DLP', 'OWASP CRS WAF', 'Detect → Shadow → Block'],
      positioning: 'Add-on to Elchi Core. Deployed and configured centrally, enforced locally on every edge host — traffic never leaves the box.',
      what: {
        q: 'What is Elchi API Security?',
        p: 'Elchi API Security is a web application firewall and API security layer for Envoy. Its engine, Shield (elchi-shield), runs as a sidecar process on every edge host and plugs into Envoy through the External Processing (ext_proc) HTTP filter. Envoy streams each request’s headers, and the body when a policy asks for it, to Shield over a local Unix domain socket, and Shield answers allow, block (403) or record-only before the request reaches your backend. A policy can combine 12 engines: JWT, JWKS, API keys, HMAC signing, RFC 9421 HTTP signatures, mTLS identity, IP reputation, rate limiting, bot detection, GraphQL limits, OpenAPI validation and Coraza with the OWASP Core Rule Set: the release embedded in Shield, or a CRS bundle the project pins. DLP runs alongside them as a built-in body check. Policies are written per host and route in the UI, delivered to the edges as files and hot-reloaded. Every edit goes to staging first: the edges run staging beside production on live traffic and report what it would newly block, check your golden requests before they serve a set, and production changes only when you Activate. Inspection happens on the edge host.',
      },
      capsTitle: 'What Shield enforces',
      shotsTitle: 'Shield policies and security events in the UI',
      caps: [
        { t: 'Authentication engines', d: 'JWT and JWKS (remote keys refreshed in the background), API keys with SHA-256 hashing and scopes, HMAC request signing including RFC 9421, and mTLS client-certificate checks.' },
        { t: 'Rate limiting', d: 'Token-bucket limits keyed by IP, host, or any header — requests per second plus burst, per route.' },
        { t: 'Bot & scanner defense', d: 'Layered scoring over User-Agent heuristics, verified-crawler feeds, JA3/JA4 TLS fingerprints, and header-anomaly detection.' },
        { t: 'IP reputation & GeoIP', d: 'Threat-intel feeds with severity, static CIDR allow/deny lists, and country or ASN blocking backed by GeoIP databases.' },
        { t: 'DLP & redaction', d: 'Detects credit cards (Luhn-validated), Turkish national IDs (TCKN), IBANs, phone numbers, SSNs, JWTs, cloud keys, and tokens in requests and responses — block the call or mask the data in place.' },
        { t: 'Built-in WAF', d: 'Coraza with the OWASP Core Rule Set, embedded in Shield or pinned per project as a CRS bundle: paranoia levels 1–4, anomaly thresholds, and per-policy rule exclusions.' },
        { t: 'GraphQL & OpenAPI guard', d: 'Depth, complexity, and introspection limits for GraphQL; positive-security validation against your OpenAPI spec.' },
        { t: 'Staging, Activate & guard', d: 'Edits are staged and compared with production on live traffic; an edge checks golden requests and the CRS before it serves a set; Activate moves production, and a guard watches each activation and can roll it back when it starts blocking many clients. Per-policy block / detect / shadow modes on top.' },
        { t: 'Forensics & telemetry', d: 'Redacted-by-construction audit events streamed to the platform\'s event store or to OpenTelemetry, a live event feed in the UI, and Prometheus metrics.' },
      ],
      evaluate: [
        { q: 'How does Shield sit in the request path?', a: [
          'Turning on API Security for a listener’s HTTP connection manager adds an ext_proc filter at the head of the HTTP filter chain, ahead of the router. One ext_proc stream carries one HTTP transaction. Shield resolves the most specific policy for the host and route, runs the cheap header checks and the header-phase engines (JWT, API key, rate limit, IP reputation, bot) first, and buffers the body only when an engine or check needs it: the WAF, DLP, GraphQL or OpenAPI body validation.',
          'Verdicts combine as “most severe wins”. A block returns 403 to the client at once (429 for rate limits); everything else continues to the router.',
        ] },
        { q: 'What does Shield need to run?', a: [
          'A Linux edge host with Envoy. The elchi-client installer installs Shield in the same run as a hardened systemd service listening on /run/elchi-shield/extproc.sock; hosts that run Envoy without elchi-client can use the standalone Shield installer. Shield’s management endpoint is loopback-only, and non-loopback TCP binds are refused by default.',
          'Security events go to the platform’s event store (ClickHouse) or to OpenTelemetry. Shield’s cost is set mostly by the ext_proc round trip and by body buffering, not by the engines, so the sizing guide recommends enabling body inspection only on the routes that need it.',
        ] },
        { q: 'What happens when the sidecar is down or an engine fails?', a: [
          'Two settings decide this. On the Envoy side, the ext_proc filter Elchi sets up for Shield has failure_mode_allow: true, so if the Shield process is down or the gRPC call fails, requests continue uninspected instead of failing. Set it to false only if you prefer an outage to unprotected traffic.',
          'Inside Shield, each policy declares fail_open or fail_close for engine errors and timeouts, and the default when no policy matches is fail-open. A missing or invalid credential is a normal block in either posture. A panic inside an engine is recovered at the stream boundary, and an invalid configuration file is rejected while the last valid one stays active.',
        ] },
        { q: 'How do we tune the WAF without blocking real users?', a: [
          'Every policy has a mode: block, detect, shadow or off. Detect and shadow evaluate everything and record what would have been blocked without changing traffic, so a new policy can run against live requests first. The CRS paranoia level is set per policy from 1 to 4, and detection_paranoia_level runs stricter rules in record-only mode while blocking at the lower level. Noisy rules go into exclude_rule_ids. Policy, default and CRS changes are staged first, and the Activate dialog shows what staging would newly block on live traffic, with the rules and the number of distinct clients.',
          'The CRS version is chosen per project: the release embedded in Shield, or a CRS bundle from the Elchi archive that the edges download and compile without a Shield release. Before a new version goes out, an impact check lists the ordinary requests it would start blocking, and you can try it on one edge first. WAF Studio shows, for the version your edges run, which common legitimate requests each paranoia level blocks, measured with Shield’s own engine.',
        ] },
        { q: 'What are the limits of Shield?', a: [
          'Shield inspects HTTP traffic that passes through Envoy’s HTTP connection manager; listeners that only run a TCP proxy are not inspected. Body inspection is opt-in per policy and capped: a body over the cap, or one that cannot be decoded (Brotli or stacked encodings), is blocked rather than passed on uninspected. If a pinned CRS bundle changes on an edge, the control plane detects and reports the drift; it does not repair it on its own. Elchi publishes no general latency figure for Shield; the sizing guide reports relative throughput measured on one machine and asks you to measure on your own hardware.',
        ] },
      ],
      flow: {
        title: 'From discovery to enforcement',
        steps: [
          { t: 'Discover', d: 'Import endpoints and risks straight from API Discovery.' },
          { t: 'Compose', d: 'Build policies per domain and route in the visual builder.' },
          { t: 'Roll out', d: 'Stage the change, compare it with production on live traffic, then Activate.' },
          { t: 'Watch', d: 'Follow verdicts live in the security event feed.' },
        ],
      },
      qa: {
        title: 'Questions about Elchi API Security',
        items: [
          { q: 'Does traffic leave the host to be inspected?', a: 'No. Envoy and Shield talk over a local socket on the same host. Only redacted audit events and metrics leave the box.' },
          { q: 'Which CRS version does Shield run?', a: 'The release embedded in the Shield binary, unless the project pins a CRS bundle from the Elchi archive. Then every edge downloads, verifies and compiles that bundle, with no Shield upgrade. Shield reports the version it enforces in /configz, WAF Studio pins its rule library to it, and the control plane flags an edge whose bundle drifts from the archive.' },
          { q: 'Can different routes have different rules?', a: 'Yes. Policies match by host (exact, wildcard, default) and by route (exact path, regex, longest prefix), so a payments API can run a stricter paranoia level than the rest and a health check can skip inspection.' },
        ],
      },
    },
    tr: {
      metaName: 'Elchi API Security',
      tag: 'ELCHI API SECURITY · SHIELD',
      title1: 'Elchi API Security:',
      title2: 'edge’de WAF ve API koruması.',
      subtitle: 'Shield, her Envoy\'un yanında çalışan bir ext_proc sidecar\'ıdır: kimlik doğrulama, rate limiting, bot savunması, veri sızıntısı önleme ve Coraza ile OWASP Core Rule Set üzerine kurulu WAF — route başına birleştirilir, detect\'ten block\'a kademeli yayılır.',
      badges: ['12 Güvenlik Engine\'i', 'Yerleşik DLP', 'OWASP CRS WAF', 'Detect → Shadow → Block'],
      positioning: 'Elchi Core eklentisidir. Merkezden dağıtılır ve yönetilir, her edge sunucuda yerel olarak uygulanır — trafik makineden dışarı çıkmaz.',
      what: {
        q: 'Elchi API Security nedir?',
        p: 'Elchi API Security, Envoy için bir web application firewall ve API güvenlik katmanıdır. Motoru Shield (elchi-shield), her edge sunucuda sidecar süreci olarak çalışır ve Envoy’a External Processing (ext_proc) HTTP filter’ı üzerinden bağlanır. Envoy her isteğin header’larını, policy istediğinde de gövdesini yerel bir Unix domain socket üzerinden Shield’a iletir; Shield istek backend’e ulaşmadan allow, block (403) ya da yalnızca kayıt kararı döner. Bir policy 12 engine’i birleştirebilir: JWT, JWKS, API key, HMAC imzalama, RFC 9421 HTTP imzaları, mTLS kimliği, IP itibarı, rate limiting, bot tespiti, GraphQL sınırları, OpenAPI doğrulaması ve OWASP Core Rule Set ile Coraza: CRS, Shield’a gömülü sürüm ya da projenin sabitlediği bir CRS paketi olabilir. DLP bunların yanında yerleşik bir gövde kontrolü olarak çalışır. Policy’ler arayüzde host ve route başına yazılır, edge’lere dosya olarak iletilir ve anlık yeniden yüklenir. Her düzenleme önce staging’e gider: edge’ler staging’i canlı trafikte production’ın yanında çalıştırıp neyi yeni engelleyeceğini bildirir, bir seti sunmadan önce golden request’lerinizi kontrol eder; production yalnızca siz Activate dediğinizde değişir. İnceleme edge sunucunun üzerinde yapılır.',
      },
      capsTitle: 'Shield neleri uygular',
      shotsTitle: 'Arayüzde Shield policy’leri ve güvenlik olayları',
      caps: [
        { t: 'Kimlik doğrulama engine\'leri', d: 'JWT ve JWKS (uzak anahtarlar arka planda yenilenir), SHA-256 ile saklanan scope\'lu API key\'ler, RFC 9421 dahil HMAC istek imzalama ve mTLS istemci sertifikası kontrolleri.' },
        { t: 'Rate limiting', d: 'IP, host veya herhangi bir header\'a göre anahtarlanan token-bucket limitleri — route başına saniyelik istek + burst.' },
        { t: 'Bot & tarayıcı savunması', d: 'User-Agent sezgileri, doğrulanmış crawler beslemeleri, JA3/JA4 TLS parmak izleri ve header anomali tespiti üzerinde katmanlı puanlama.' },
        { t: 'IP itibarı & GeoIP', d: 'Önem dereceli tehdit istihbaratı beslemeleri, statik CIDR izin/engel listeleri ve GeoIP veritabanı destekli ülke veya ASN engelleme.' },
        { t: 'DLP & maskeleme', d: 'İstek ve yanıtlarda kredi kartı (Luhn doğrulamalı), TCKN, IBAN, telefon numarası, SSN, JWT, bulut anahtarları ve token tespiti — çağrıyı engelleyin ya da veriyi yerinde maskeleyin.' },
        { t: 'Yerleşik WAF', d: 'OWASP Core Rule Set ile Coraza; CRS, Shield’a gömülü gelir ya da proje başına CRS paketi olarak sabitlenir: 1–4 paranoya seviyeleri, anomali eşikleri ve policy başına kural istisnaları.' },
        { t: 'GraphQL & OpenAPI koruması', d: 'GraphQL için derinlik, karmaşıklık ve introspection sınırları; OpenAPI spesifikasyonunuza karşı pozitif güvenlik doğrulaması.' },
        { t: 'Staging, Activate & guard', d: 'Düzenlemeler staging’e alınır ve canlı trafikte production ile karşılaştırılır; edge bir seti sunmadan önce golden request’leri ve CRS’i kontrol eder; Activate production’ı değiştirir, bir guard her aktivasyonu izler ve çok sayıda istemciyi engellemeye başlarsa geri alabilir. Üstüne policy başına block / detect / shadow modları.' },
        { t: 'Adli kayıt & telemetri', d: 'Tasarımı gereği maskelenmiş denetim olayları platformun olay deposuna veya OpenTelemetry\'ye akar; arayüzde canlı olay akışı, Prometheus metrikleri.' },
      ],
      evaluate: [
        { q: 'Shield istek yolunda nerede durur?', a: [
          'Bir listener’ın HTTP connection manager’ında API Security’yi açmak, HTTP filter zincirinin başına, router’dan önce bir ext_proc filter’ı ekler. Bir ext_proc akışı bir HTTP işlemini taşır. Shield host ve route için en özel policy’yi bulur, önce ucuz header kontrollerini ve header aşaması engine’lerini (JWT, API key, rate limit, IP itibarı, bot) çalıştırır; gövdeyi yalnızca bir engine ya da kontrol ihtiyaç duyduğunda buffer’lar: WAF, DLP, GraphQL ya da OpenAPI gövde doğrulaması.',
          'Kararlar “en ağır olan kazanır” kuralıyla birleşir. Block istemciye anında 403 döner (rate limit için 429); geri kalan her şey router’a devam eder.',
        ] },
        { q: 'Shield’ın çalışması için ne gerekir?', a: [
          'Envoy çalışan bir Linux edge sunucu. elchi-client kurucusu Shield’ı aynı çalıştırmada, /run/elchi-shield/extproc.sock üzerinde dinleyen sertleştirilmiş bir systemd servisi olarak kurar; Envoy’u elchi-client olmadan çalıştıran sunucular bağımsız Shield kurucusunu kullanabilir. Shield’ın yönetim endpoint’i yalnızca loopback’tedir ve loopback dışı TCP bind’leri varsayılan olarak reddedilir.',
          'Güvenlik olayları platformun olay deposuna (ClickHouse) ya da OpenTelemetry’ye gider. Shield’ın maliyetini engine’ler değil, çoğunlukla ext_proc gidiş-dönüşü ve gövde buffer’lama belirler; bu yüzden boyutlandırma rehberi gövde incelemesini yalnızca gereken route’larda açmayı önerir.',
        ] },
        { q: 'Sidecar kapalıysa ya da bir engine hata verirse ne olur?', a: [
          'Bunu iki ayar belirler. Envoy tarafında, Elchi’nin Shield için kurduğu ext_proc filter’ında failure_mode_allow: true vardır; Shield süreci kapalıysa ya da gRPC çağrısı başarısız olursa istekler hata vermek yerine incelenmeden devam eder. Korumasız trafik yerine kesintiyi tercih ediyorsanız bunu false yapın.',
          'Shield’ın içinde her policy, engine hataları ve zaman aşımları için fail_open ya da fail_close belirtir; hiçbir policy eşleşmediğinde varsayılan fail-open’dır. Eksik ya da geçersiz bir kimlik bilgisi her iki duruşta da normal bir block’tur. Bir engine içindeki panic akış sınırında yakalanır; geçersiz bir yapılandırma dosyası reddedilir ve son geçerli yapılandırma devrede kalır.',
        ] },
        { q: 'Gerçek kullanıcıları engellemeden WAF’ı nasıl ayarlarız?', a: [
          'Her policy’nin bir modu vardır: block, detect, shadow ya da off. Detect ve shadow her şeyi değerlendirir ve trafiği değiştirmeden neyin engelleneceğini kaydeder; böylece yeni bir policy önce canlı isteklere karşı çalışabilir. CRS paranoya seviyesi policy başına 1’den 4’e ayarlanır; detection_paranoia_level daha katı kuralları yalnızca kayıt modunda çalıştırırken düşük seviyede engeller. Gürültülü kurallar exclude_rule_ids’e eklenir. Policy, varsayılan ve CRS değişiklikleri önce staging’e alınır; Activate penceresi staging’in canlı trafikte neyi yeni engelleyeceğini, kurallarıyla ve farklı istemci sayısıyla gösterir.',
          'CRS sürümü proje başına seçilir: Shield’a gömülü sürüm ya da edge’lerin Shield sürümü gerekmeden indirip derlediği, Elchi arşivindeki bir CRS paketi. Yeni bir sürüm yayılmadan önce etki kontrolü, engellemeye başlayacağı sıradan istekleri listeler; sürümü önce tek bir edge’de deneyebilirsiniz. WAF Studio, edge’lerinizin çalıştırdığı sürüm için her paranoya seviyesinin hangi yaygın meşru istekleri engellediğini, Shield’ın kendi engine’iyle ölçülmüş olarak gösterir.',
        ] },
        { q: 'Shield’ın sınırları neler?', a: [
          'Shield, Envoy’un HTTP connection manager’ından geçen HTTP trafiğini inceler; yalnızca TCP proxy çalıştıran listener’lar incelenmez. Gövde incelemesi policy başına isteğe bağlıdır ve sınırlıdır: sınırı aşan ya da çözülemeyen (Brotli veya üst üste encoding) bir gövde incelenmeden geçirilmez, engellenir. Sabitlenen bir CRS paketi bir edge’de değişirse kontrol düzlemi bu sapmayı tespit edip bildirir; kendiliğinden onarmaz. Elchi, Shield için genel bir gecikme rakamı yayınlamaz; boyutlandırma rehberi tek bir makinede ölçülen göreli throughput değerlerini verir ve kendi donanımınızda ölçmenizi ister.',
        ] },
      ],
      flow: {
        title: 'Keşiften uygulamaya',
        steps: [
          { t: 'Keşfet', d: 'Endpoint\'leri ve riskleri doğrudan API Discovery\'den içe aktarın.' },
          { t: 'Birleştir', d: 'Görsel builder\'da domain ve route başına policy kurun.' },
          { t: 'Yay', d: 'Değişikliği staging\'e alın, canlı trafikte production ile karşılaştırın, sonra Activate edin.' },
          { t: 'İzle', d: 'Kararları canlı güvenlik olay akışından takip edin.' },
        ],
      },
      qa: {
        title: 'Elchi API Security hakkında sorular',
        items: [
          { q: 'Trafik incelenmek için sunucudan çıkar mı?', a: 'Hayır. Envoy ve Shield aynı sunucuda yerel bir soket üzerinden konuşur. Sunucudan yalnızca maskelenmiş denetim olayları ve metrikler çıkar.' },
          { q: 'Shield hangi CRS sürümünü çalıştırır?', a: 'Proje Elchi arşivinden bir CRS paketi sabitlemediyse Shield binary’sine gömülü olanı. Paket sabitlenince her edge onu indirir, doğrular ve derler; Shield yükseltmesi gerekmez. Shield uyguladığı sürümü /configz’de bildirir, WAF Studio kural kütüphanesini ona sabitler ve kontrol düzlemi paketi arşivdekinden sapan edge’i işaretler.' },
          { q: 'Farklı route’lar farklı kurallar kullanabilir mi?', a: 'Evet. Policy’ler host’a (tam, wildcard, varsayılan) ve route’a (tam path, regex, en uzun önek) göre eşleşir; böylece bir ödeme API’si diğerlerinden daha katı bir paranoya seviyesi çalıştırabilir, bir health check incelemeyi atlayabilir.' },
        ],
      },
    },
  },

  'ai-gateway': {
    accent: '#9a5b13',
    docs: '/docs/ai-gateway/overview',
    related: ['api-security', 'api-discovery'],
    shots: ['aigw-gateways', 'aigw-usage', 'aigw-requests', 'aigw-mcp-servers'],
    guides: [
      { href: '/docs/ai-gateway/overview', en: 'AI Gateway overview: pieces and request flow', tr: 'AI Gateway genel bakış: parçalar ve istek akışı' },
      { href: '/docs/ai-gateway/getting-started', en: 'Getting started: the first request, end to end', tr: 'Başlarken: uçtan uca ilk istek' },
      { href: '/docs/ai-gateway/providers', en: 'Providers: types, credentials, the endpoint matrix', tr: 'Sağlayıcılar: tipler, kimlik bilgileri, endpoint matrisi' },
      { href: '/docs/ai-gateway/gateways-and-models', en: 'Gateways and models: several providers per model, failover', tr: 'Gateway ve modeller: model başına birden çok sağlayıcı, failover' },
      { href: '/docs/ai-gateway/calling-the-gateway', en: 'Calling the gateway: OpenAI and Anthropic SDKs, coding agents', tr: 'Gateway’i çağırmak: OpenAI ve Anthropic SDK’ları, kodlama ajanları' },
      { href: '/docs/ai-gateway/sensitive-data', en: 'Sensitive data: flag or block, fail closed', tr: 'Hassas veri: işaretle ya da engelle, fail closed' },
      { href: '/docs/ai-gateway/mcp/overview', en: 'MCP tools through the gateway', tr: 'Gateway üzerinden MCP araçları' },
      { href: '/docs/ai-gateway/installation', en: 'Installation on Elchi OS and plain Linux', tr: 'Elchi OS’ta ve düz Linux’ta kurulum' },
      { href: '/docs/administration/ai-analysis', en: 'Use from elchi: Elchi’s analyses and assistant through your gateway', tr: 'Use from elchi: Elchi’nin analizleri ve asistanı gateway’iniz üzerinden' },
    ],
    en: {
      metaName: 'Elchi AI Gateway',
      tag: 'ELCHI AI GATEWAY',
      title1: 'Elchi AI Gateway:',
      title2: 'LLM and MCP traffic through your edge.',
      subtitle: 'One governed entry point for LLM providers and MCP tools on your Envoy listeners: provider keys stay in the control plane, every application and agent gets its own key and quotas, a model can fail over across providers, and every request is measured for tokens and cost.',
      badges: ['10 Provider Types', 'Per-Consumer Keys & Quotas', 'Multi-Provider Failover', 'MCP Tools'],
      positioning: 'Add-on to Elchi Core. Configured centrally per project, served on your edges next to Envoy — prompts go from the edge to the provider, never through Elchi’s control plane.',
      what: {
        q: 'What is Elchi AI Gateway?',
        p: 'Elchi AI Gateway is an LLM and MCP gateway for Envoy. Applications call an AI listener on your edge instead of the model providers. The edge picks a gateway by the request’s Host, checks the caller’s key, model grants and quotas, sends the request to a provider that serves the model with that provider’s own credential, and records tokens, cost and the outcome. The engine is the upstream Agent Router extproc (formerly Envoy AI Gateway), which parses OpenAI- and Anthropic-style requests, translates them to each provider’s API and counts tokens; Elchi runs it as the child of a sidecar, elchi-ai-gateway, one per edge. Envoy talks to the engine and to the sidecar’s key and quota checks over local Unix sockets. Providers, gateways, consumers, MCP servers and the sensitive-data policy are set per project in the Elchi UI or the REST API; the agent delivers them to the edges as files, and the control plane generates every Envoy resource the AI listeners need.',
      },
      capsTitle: 'What the AI Gateway gives you',
      shotsTitle: 'The AI Gateway in the UI',
      caps: [
        { t: 'Provider keys stay central', d: 'OpenAI, Azure OpenAI (API key or Microsoft Entra ID), Anthropic, AWS Bedrock, Google Vertex AI, Cohere, TypeSafe and any OpenAI-compatible server. Credentials are sealed in the control plane and masked in the API; applications never hold them.' },
        { t: 'A key per application', d: 'Consumers get virtual keys (sk-elchi-…), shown once and stored as hashes, accepted as a Bearer token, x-api-key or api-key and removed before the provider sees the request. Allow each consumer only the gateways, providers and models it needs.' },
        { t: 'Quotas and cost limits', d: 'Requests, tokens and cost per minute, day and month per consumer, enforced before the request reaches a provider. Model prices turn token counts into cost; CEL token limits cap a gateway or the whole project.' },
        { t: 'Several providers per model', d: 'One model name served by several providers with weights inside a priority level and fallback levels behind it. Retries go to the level’s other providers first; a fallback serves only when the level above has no healthy provider.' },
        { t: 'Elchi’s own AI runs through it', d: 'Mark a gateway “Use from elchi” and Elchi’s analyses, page assistant and fault triage call it with one consumer’s key: your providers, quotas, prices, request log and sensitive-data rules apply, a minimum role decides who may ask, and every call is metered under that consumer.' },
        { t: 'Sensitive data', d: 'Personal data and secrets in prompts and MCP tool calls are flagged or blocked per type, per project or per gateway. The check fails closed: a scan that cannot finish refuses the request instead of passing it on.' },
        { t: 'Request log, encrypted on the edge', d: 'One row per request with model, provider, tokens, cost and status. Optional content capture is masked by the sensitive-data policy and encrypted on the edge to the project’s key; opening it is audited.' },
        { t: 'Usage, cost and provider health', d: 'Tokens and cost per gateway, provider, model, consumer and edge, unpriced tokens called out, and every provider’s answers by class and code — all from ClickHouse.' },
        { t: 'MCP tools for agents', d: 'Agents such as Claude Code and Cursor connect once to /mcp on an AI listener and see only the tools they were granted. Each call is authorized, counted against an MCP call quota and logged; server credentials stay in the control plane and the proxy.' },
      ],
      evaluate: [
        { q: 'Where does the AI Gateway sit in the request path?', a: [
          'On an AI listener, Envoy’s HTTP connection manager runs the AI filters before the router: a header filter that names the gateway, a key check over ext_authz, the engine over ext_proc (which reads the body and sets the model), and a model check over ext_authz for grants, quotas, cost and sensitive data. The router then picks the provider cluster by model, and each provider cluster’s upstream chain translates the request and injects the provider credential.',
          'The sidecar supervises the engine and answers the key and model checks on its own socket. It is not a proxy in the path: the request bytes flow through Envoy to the provider.',
        ] },
        { q: 'What does it need to run?', a: [
          'Elchi Core, and a Linux amd64 edge running elchi-client with elchi-ai-gateway installed next to it. Elchi OS 0.8.0 and later ship the gateway in the image with its engine, so it runs without the network; on a plain Linux edge the installer sets up the service, its sockets and a firewall guard for the engine’s admin port. Usage, the request log and the MCP call log go to ClickHouse; without one the gateway still serves traffic.',
        ] },
        { q: 'What happens when something fails?', a: [
          'The AI filters are fail-closed: if the gateway or its checks cannot answer, requests fail rather than reach a provider without authorization. A configuration the edge refuses never replaces the one it serves — the last accepted configuration stays active and the refusal is reported back to the control plane with the edge’s exact version. A provider that fails is retried on the model’s other providers.',
        ] },
        { q: 'Which clients work with it?', a: [
          'Clients of the OpenAI API (chat completions, completions, embeddings, models) and of the Anthropic Messages API, with their own SDKs: set the base URL to the AI listener and the API key to a consumer key. Which client API reaches which provider type is fixed by the engine; the providers page lists the matrix, for example Claude for OpenAI-format clients is served through Bedrock or Vertex AI.',
        ] },
        { q: 'What are the limits?', a: [
          'The edge must be amd64. One AI gateway instance serves every AI listener on an edge, and an HTTP connection manager with the AI gateway turned on serves AI traffic only, so AI listeners are dedicated. A request body is limited to 50 MiB. Usage and cost come from ClickHouse, and hourly rollups are not backfilled for the time before they started. Elchi publishes no general latency figure for the gateway.',
        ] },
      ],
      flow: {
        title: 'From a provider key to a measured request',
        steps: [
          { t: 'Connect', d: 'Add providers once per project; their keys stay in the control plane.' },
          { t: 'Publish', d: 'Define gateways and models, bind them to an AI listener, deploy.' },
          { t: 'Hand out', d: 'Give every application or agent its own key, grants and quotas.' },
          { t: 'Measure', d: 'Follow tokens, cost, provider health and the request log.' },
        ],
      },
      qa: {
        title: 'Questions about Elchi AI Gateway',
        items: [
          { q: 'Do prompts pass through the Elchi control plane?', a: 'No. Requests go from the client to Envoy on your edge and from there to the provider. The control plane holds the configuration and reads usage, the request log and decisions from ClickHouse.' },
          { q: 'Can applications use their own provider key?', a: 'Yes, when the provider allows it: a client may send its own key in x-elchi-provider-key, and Envoy moves it to metadata and removes the header before anything else sees it.' },
          { q: 'Is message content stored?', a: 'Not by default: the request log stores metadata. Content capture is opt-in per gateway, masked by the sensitive-data policy and encrypted on the edge to the project’s key.' },
        ],
      },
    },
    tr: {
      metaName: 'Elchi AI Gateway',
      tag: 'ELCHI AI GATEWAY',
      title1: 'Elchi AI Gateway:',
      title2: 'LLM ve MCP trafiği edge’inizden.',
      subtitle: 'Envoy listener’larınızda LLM sağlayıcıları ve MCP araçları için tek, denetimli giriş: sağlayıcı anahtarları control plane’de kalır, her uygulama ve ajan kendi anahtarını ve kotasını alır, bir model sağlayıcılar arasında failover yapabilir, her istek token ve maliyet olarak ölçülür.',
      badges: ['10 Sağlayıcı Tipi', 'Tüketici Başına Anahtar ve Kota', 'Çok Sağlayıcılı Failover', 'MCP Araçları'],
      positioning: 'Elchi Core eklentisidir. Proje başına merkezden yapılandırılır, edge’lerinizde Envoy’un yanında çalışır — prompt’lar edge’den sağlayıcıya gider, Elchi’nin control plane’inden geçmez.',
      what: {
        q: 'Elchi AI Gateway nedir?',
        p: 'Elchi AI Gateway, Envoy için bir LLM ve MCP gateway’idir. Uygulamalar model sağlayıcılarını değil, edge’inizdeki bir AI listener’ı çağırır. Edge, isteğin Host’una göre bir gateway seçer; çağıranın anahtarını, model yetkilerini ve kotalarını kontrol eder; isteği modeli sunan bir sağlayıcıya o sağlayıcının kendi kimlik bilgisiyle gönderir ve token, maliyet ve sonucu kaydeder. Motor, upstream Agent Router extproc’tur (eski adıyla Envoy AI Gateway): OpenAI ve Anthropic tarzı istekleri ayrıştırır, her sağlayıcının API’sine çevirir ve token sayar. Elchi onu her edge’de bir tane çalışan elchi-ai-gateway sidecar’ının alt süreci olarak çalıştırır. Envoy motorla ve sidecar’ın anahtar ve kota kontrolleriyle yerel Unix soketleri üzerinden konuşur. Sağlayıcılar, gateway’ler, tüketiciler, MCP sunucuları ve hassas veri politikası proje başına Elchi arayüzünden ya da REST API’den ayarlanır; agent bunları edge’lere dosya olarak iletir ve AI listener’ların ihtiyaç duyduğu her Envoy kaynağını control plane üretir.',
      },
      capsTitle: 'AI Gateway size ne verir',
      shotsTitle: 'Arayüzde AI Gateway',
      caps: [
        { t: 'Sağlayıcı anahtarları merkezde', d: 'OpenAI, Azure OpenAI (API anahtarı ya da Microsoft Entra ID), Anthropic, AWS Bedrock, Google Vertex AI, Cohere, TypeSafe ve OpenAI uyumlu her sunucu. Kimlik bilgileri control plane’de mühürlenir, API’de maskelenir; uygulamalar onları hiç tutmaz.' },
        { t: 'Her uygulamaya bir anahtar', d: 'Tüketiciler sanal anahtar (sk-elchi-…) alır; anahtar bir kez gösterilir, hash olarak saklanır, Bearer token, x-api-key ya da api-key olarak kabul edilir ve sağlayıcı isteği görmeden kaldırılır. Her tüketiciye yalnız ihtiyaç duyduğu gateway, sağlayıcı ve modelleri açın.' },
        { t: 'Kota ve maliyet sınırları', d: 'Tüketici başına dakikalık, günlük ve aylık istek, token ve maliyet kotası; istek sağlayıcıya ulaşmadan uygulanır. Model fiyatları token sayılarını maliyete çevirir; CEL token limitleri bir gateway’i ya da tüm projeyi sınırlar.' },
        { t: 'Model başına birden çok sağlayıcı', d: 'Bir model adı, bir öncelik seviyesi içinde ağırlıklarla ve arkasında yedek seviyelerle birden çok sağlayıcıdan sunulur. Yeniden denemeler önce seviyenin diğer sağlayıcılarına gider; yedek seviye yalnız üstteki seviyede sağlıklı sağlayıcı kalmadığında devreye girer.' },
        { t: 'Elchi’nin kendi AI’ı da ondan geçer', d: 'Bir gateway’i “Use from elchi” olarak işaretleyin; Elchi’nin analizleri, sayfa asistanı ve arıza analizi onu bir tüketicinin anahtarıyla çağırır: sağlayıcılarınız, kotalarınız, fiyatlarınız, istek kaydınız ve hassas veri kurallarınız uygulanır, kimin sorabileceğini bir asgari rol belirler, her çağrı o tüketici altında ölçülür.' },
        { t: 'Hassas veri', d: 'Prompt’lardaki ve MCP araç çağrılarındaki kişisel veri ve sırlar, tip başına, proje ya da gateway düzeyinde işaretlenir ya da engellenir. Kontrol fail closed çalışır: bitemeyen bir tarama isteği geçirmek yerine reddeder.' },
        { t: 'Edge’de şifrelenen istek kaydı', d: 'Her istek için model, sağlayıcı, token, maliyet ve durumla bir satır. İsteğe bağlı içerik kaydı hassas veri politikasıyla maskelenir ve edge’de projenin anahtarına şifrelenir; içeriği açmak denetim kaydına yazılır.' },
        { t: 'Kullanım, maliyet, sağlayıcı sağlığı', d: 'Gateway, sağlayıcı, model, tüketici ve edge başına token ve maliyet, fiyatlandırılmamış token’lar ayrıca, ve her sağlayıcının cevapları sınıf ve koda göre — hepsi ClickHouse’tan.' },
        { t: 'Ajanlar için MCP araçları', d: 'Claude Code ve Cursor gibi ajanlar bir AI listener’daki /mcp’ye bir kez bağlanır ve yalnız yetki verilen araçları görür. Her çağrı yetkilendirilir, MCP çağrı kotasından düşülür ve kaydedilir; sunucu kimlik bilgileri control plane’de ve proxy’de kalır.' },
      ],
      evaluate: [
        { q: 'AI Gateway istek yolunda nerede durur?', a: [
          'Bir AI listener’da Envoy’un HTTP connection manager’ı router’dan önce AI filter’larını çalıştırır: gateway’i adlandıran bir header filter’ı, ext_authz üzerinden anahtar kontrolü, ext_proc üzerinden motor (gövdeyi okur ve modeli belirler) ve ext_authz üzerinden yetki, kota, maliyet ve hassas veri için model kontrolü. Ardından router modele göre sağlayıcı cluster’ını seçer; her sağlayıcı cluster’ının upstream zinciri isteği çevirir ve sağlayıcının kimlik bilgisini ekler.',
          'Sidecar motoru yönetir ve anahtar ile model kontrollerini kendi soketinde cevaplar. Yoldaki bir proxy değildir: istek baytları Envoy üzerinden sağlayıcıya akar.',
        ] },
        { q: 'Çalışması için ne gerekir?', a: [
          'Elchi Core ve yanında elchi-ai-gateway kurulu, elchi-client çalıştıran bir Linux amd64 edge. Elchi OS 0.8.0 ve sonrası gateway’i motoruyla birlikte imajda taşır, ağ olmadan çalışır; düz bir Linux edge’de kurucu servisi, soketlerini ve motorun admin portu için bir güvenlik duvarı korumasını kurar. Kullanım, istek kaydı ve MCP çağrı kaydı ClickHouse’a gider; ClickHouse olmadan da gateway trafiğe hizmet verir.',
        ] },
        { q: 'Bir şey bozulursa ne olur?', a: [
          'AI filter’ları fail closed’dur: gateway ya da kontrolleri cevap veremezse istekler yetkisiz biçimde sağlayıcıya gitmek yerine başarısız olur. Edge’in reddettiği bir yapılandırma, sunduğunun yerine hiç geçmez — son kabul edilen yapılandırma çalışmaya devam eder ve ret, edge’in tam sürümüyle control plane’e bildirilir. Başarısız olan bir sağlayıcı, modelin diğer sağlayıcılarında yeniden denenir.',
        ] },
        { q: 'Hangi istemcilerle çalışır?', a: [
          'OpenAI API’sinin (chat completions, completions, embeddings, models) ve Anthropic Messages API’sinin istemcileri, kendi SDK’larıyla: base URL’i AI listener’a, API anahtarını bir tüketici anahtarına ayarlayın. Hangi istemci API’sinin hangi sağlayıcı tipine ulaştığını motor belirler; sağlayıcılar sayfası matrisi verir, örneğin OpenAI formatındaki istemciler Claude’a Bedrock ya da Vertex AI üzerinden ulaşır.',
        ] },
        { q: 'Sınırları neler?', a: [
          'Edge amd64 olmalıdır. Bir edge’deki tüm AI listener’lara tek bir AI gateway hizmet verir; AI gateway’i açık bir HTTP connection manager yalnız AI trafiğine hizmet verir, bu yüzden AI listener’lar bu işe ayrılır. İstek gövdesi 50 MiB ile sınırlıdır. Kullanım ve maliyet ClickHouse’tan gelir; saatlik özetler başlamadan önceki zaman için geriye dönük doldurulmaz. Elchi, gateway için genel bir gecikme rakamı yayınlamaz.',
        ] },
      ],
      flow: {
        title: 'Sağlayıcı anahtarından ölçülen isteğe',
        steps: [
          { t: 'Bağla', d: 'Sağlayıcıları proje başına bir kez ekleyin; anahtarları control plane’de kalır.' },
          { t: 'Yayınla', d: 'Gateway ve modelleri tanımlayın, bir AI listener’a bağlayın, deploy edin.' },
          { t: 'Dağıt', d: 'Her uygulamaya ya da ajana kendi anahtarını, yetkilerini ve kotasını verin.' },
          { t: 'Ölç', d: 'Token, maliyet, sağlayıcı sağlığı ve istek kaydını izleyin.' },
        ],
      },
      qa: {
        title: 'Elchi AI Gateway hakkında sorular',
        items: [
          { q: 'Prompt’lar Elchi control plane’inden geçer mi?', a: 'Hayır. İstekler istemciden edge’inizdeki Envoy’a, oradan sağlayıcıya gider. Control plane yapılandırmayı tutar; kullanım, istek kaydı ve kararları ClickHouse’tan okur.' },
          { q: 'Uygulamalar kendi sağlayıcı anahtarlarını kullanabilir mi?', a: 'Sağlayıcı izin veriyorsa evet: istemci kendi anahtarını x-elchi-provider-key ile gönderebilir; Envoy onu metadata’ya taşır ve başka bir şey görmeden başlığı kaldırır.' },
          { q: 'Mesaj içeriği saklanır mı?', a: 'Varsayılan olarak hayır: istek kaydı meta veriyi saklar. İçerik kaydı gateway başına isteğe bağlıdır, hassas veri politikasıyla maskelenir ve edge’de projenin anahtarına şifrelenir.' },
        ],
      },
    },
  },

  'api-discovery': {
    accent: '#6366f1',
    docs: '/docs/api-discovery/overview',
    related: ['api-security'],
    shots: ['api-discovery', 'api-endpoints'],
    guides: [
      { href: '/docs/api-discovery/overview', en: 'API Discovery overview and data flow', tr: 'API Discovery genel bakış ve veri akışı' },
      { href: '/docs/guides/find-shadow-apis-envoy-access-logs', en: 'Guide: find shadow APIs from Envoy access logs', tr: 'Rehber: Envoy access log’larından shadow API bulma' },
      { href: '/docs/tutorials/api-inventory-in-one-day', en: 'Tutorial: an API inventory in one day', tr: 'Eğitim: bir günde API envanteri' },
      { href: '/docs/api-discovery/pii-and-auth', en: 'PII, auth and the metadata-only model', tr: 'PII, kimlik doğrulama ve yalnızca metadata modeli' },
      { href: '/docs/api-discovery/collector-reference', en: 'Collector reference', tr: 'Collector referansı' },
    ],
    en: {
      metaName: 'Elchi API Discovery',
      tag: 'ELCHI API DISCOVERY',
      title1: 'Elchi API Discovery:',
      title2: 'know every API you actually expose.',
      subtitle: 'Turns live traffic into a continuously scored API inventory: shadow endpoints, missing auth, PII in URLs, drift — with a one-click path from finding to protection.',
      badges: ['Zero Instrumentation', 'A–F Security Score', 'OpenAPI 3.0.3 Export', 'Drift Detection'],
      positioning: 'Add-on to Elchi Core. Built from Envoy access-log streams — no SDKs, no code changes, no traffic interception.',
      what: {
        q: 'What is Elchi API Discovery?',
        p: 'Elchi API Discovery builds an inventory of the API operations your Envoy proxies actually serve, from Envoy’s access logs. Each listener with discovery turned on sends Access Log Service (ALS v3) records over gRPC to elchi-collector, a central service shared by the fleet. The collector normalizes paths into operations such as GET /users/{id}, records which authentication schemes it saw, detects personal data in URLs, scores risk, and writes the catalog to MongoDB and per-event rows to ClickHouse. The UI shows the confirmed catalog apart from scanner noise, new and silent endpoints, operations that accepted anonymous traffic, coverage against the OpenAPI specs you import, and an OpenAPI 3.0.3 export of what it observed. Discovery is passive and reads metadata only: it is not in the request path and cannot block or slow a request. Findings can be turned into a draft API Security (Shield) policy.',
      },
      capsTitle: 'What the inventory shows',
      shotsTitle: 'The API inventory in the UI',
      caps: [
        { t: 'Traffic-based discovery', d: 'The inventory is built from Envoy access-log (ALS) streams. Path normalization turns IDs, UUIDs, and tokens into {placeholders}, letter+digit ids are learned per position; gRPC methods and GraphQL operations are separate operations.' },
        { t: 'Attack surface separation', d: 'Operations that matched a configured Envoy route are kept apart from scanner and probe noise, so the catalog stays clean while you still see what attackers are trying.' },
        { t: 'Auth coverage', d: 'Every endpoint is tagged with its observed auth schemes (JWT, mTLS, API key, Basic, session cookie), so accepted anonymous writes and inconsistently authenticated surfaces stand out.' },
        { t: 'PII inventory', d: 'Know which endpoints carry personal data in paths and query strings, by category — including Turkish national ids (TCKN) and mobile numbers — with per-detector switches and credential-in-URL detection.' },
        { t: 'Risk flags & scoring', d: 'Detectors with false-positive-first defaults flag BOLA, BFLA, brute force, weak TLS and more. Findings age from active to historical, endpoints get active threat and exposure scores, and the surface gets a 0–100 score with an A–F grade.' },
        { t: 'Drift & change detection', d: 'Daily snapshots and a change feed: new and removed operations, auth downgrades, new PII and flags, zombie resurrections and learned-template merges.' },
        { t: 'Consumers & enumeration', d: 'Per-consumer behavior with machine-vs-human classification and enumeration, scraping and auth-failure indicators — plus bot, scanner, geo / ASN and threat-intel views.' },
        { t: 'OpenAPI spec coverage', d: 'Import versioned OpenAPI / Swagger specs scoped to listeners, hosts and paths; see what is documented, undocumented, unused or drifting from its contract.' },
        { t: 'Ownership & teams', d: 'Assign teams, owners, criticality and data classes by rule or per endpoint, see risk per team, and export the catalog as CSV.' },
        { t: 'OpenAPI 3.0.3 export', d: 'Generate an OpenAPI spec from confirmed endpoints — paths, parameters, methods, status codes, and auth schemes reconstructed from real traffic.' },
        { t: 'One-click protection', d: 'Turn findings into a draft Elchi API Security policy: matching engines are pre-selected per endpoint with the rationale attached.' },
      ],
      evaluate: [
        { q: 'How does discovery get its data without touching requests?', a: [
          'It uses the access-log sink Envoy already has. When you enable api_discovery on a listener’s HTTP connection manager, Elchi wires an HTTP gRPC access-log sink to the collector, with the request and response headers the collector reads. Envoy buffers log records and flushes them in the background, so the request path does not wait on the collector. There is no ext_proc call, no SDK and no change to application code.',
          'Set use_remote_address and xff_num_trusted_hops on the listener so the recorded client IP is the real caller rather than the last proxy.',
        ] },
        { q: 'What does API Discovery need to run?', a: [
          'The elchi-collector service, MongoDB for the endpoint catalog and the collector’s runtime configuration, and ClickHouse for per-event rows and the time-series rollups behind the dashboards. The collector is stateless and scales out: the Helm chart runs three replicas by default, and ALS streams from the edges are balanced across them.',
          'Raw events are kept for 7 days by default; the catalog has no TTL. Path normalization rules, PII switches and detector thresholds live in one MongoDB document and reload without a restart.',
        ] },
        { q: 'What does it store, and what does it never store?', a: [
          'Only metadata. Request and response bodies are never shipped, because ALS carries none. Query-string values are not stored; only accepted parameter names are kept. Fourteen sensitive headers, among them Authorization, Cookie and X-Api-Key, are dropped before anything is persisted, and their presence is recorded as an observed auth scheme without the value. Client identifiers are hashed with a salt you set.',
        ] },
        { q: 'What are the limits of API Discovery?', a: [
          'The inventory only knows what has been called, so it needs a representative window, including nightly jobs and admin flows, before it is complete. PII detection looks at paths and query strings, not at headers or bodies. The catalog is bounded by a cardinality cap, 100,000 endpoints per collector by default. Discovery observes and scores but does not enforce: blocking and redaction belong to API Security (Shield), and the suggest-policy bridge creates a draft Shield policy from the findings.',
        ] },
      ],
      flow: {
        title: 'From access log to inventory',
        steps: [
          { t: 'Observe', d: 'Envoy streams access logs to the collector.' },
          { t: 'Normalize', d: 'Paths are normalized, enriched with GeoIP and threat intel.' },
          { t: 'Score', d: 'Detectors flag risk; endpoints and the whole surface get graded.' },
          { t: 'Act', d: 'Export OpenAPI or generate a Shield policy draft.' },
        ],
      },
      qa: {
        title: 'Questions about Elchi API Discovery',
        items: [
          { q: 'Does it cover gRPC and GraphQL?', a: 'Yes. gRPC methods and GraphQL operations (from the operation-name header) are kept as separate operations in the inventory.' },
          { q: 'How do I find shadow APIs?', a: 'Import your OpenAPI or Swagger specs with a scope (listener, host and path prefixes). Every confirmed operation inside a spec’s scope that matches no operation in it is marked Undocumented.' },
          { q: 'Can I export what it found?', a: 'Yes. Export OpenAPI downloads the confirmed inventory as an OpenAPI 3.0.3 document in YAML or JSON, filtered by listener and host, and the catalog also exports as CSV.' },
        ],
      },
    },
    tr: {
      metaName: 'Elchi API Discovery',
      tag: 'ELCHI API DISCOVERY',
      title1: 'Elchi API Discovery:',
      title2: 'gerçekte sunduğunuz her API’yi bilin.',
      subtitle: 'Canlı trafiği sürekli puanlanan bir API envanterine dönüştürür: shadow endpoint\'ler, eksik kimlik doğrulama, URL\'lerdeki PII, sapma — ve bulgudan korumaya tek tıkla giden yol.',
      badges: ['Sıfır Enstrümantasyon', 'A–F Güvenlik Notu', 'OpenAPI 3.0.3 Dışa Aktarım', 'Sapma Tespiti'],
      positioning: 'Elchi Core eklentisidir. Envoy access-log akışlarından beslenir — SDK yok, kod değişikliği yok, trafiğe müdahale yok.',
      what: {
        q: 'Elchi API Discovery nedir?',
        p: 'Elchi API Discovery, Envoy proxy’lerinizin gerçekte sunduğu API operasyonlarının envanterini Envoy’un access log’larından çıkarır. Keşfin açık olduğu her listener, Access Log Service (ALS v3) kayıtlarını gRPC ile filonun ortak kullandığı merkezi bir servis olan elchi-collector’a gönderir. Collector path’leri GET /users/{id} gibi operasyonlara normalize eder, gördüğü kimlik doğrulama şemalarını kaydeder, URL’lerdeki kişisel veriyi tespit eder, riski puanlar; kataloğu MongoDB’ye, olay bazlı satırları ClickHouse’a yazar. Arayüz doğrulanmış kataloğu tarayıcı gürültüsünden ayrı gösterir: yeni ve sessizleşen endpoint’ler, anonim trafik kabul eden operasyonlar, içe aktardığınız OpenAPI spec’lerine göre kapsam ve gözlemlenenlerin OpenAPI 3.0.3 dışa aktarımı. Keşif pasiftir ve yalnızca metadata okur: istek yolunda değildir, bir isteği engelleyemez ya da yavaşlatamaz. Bulgular taslak bir API Security (Shield) policy’sine dönüştürülebilir.',
      },
      capsTitle: 'Envanter neleri gösterir',
      shotsTitle: 'Arayüzde API envanteri',
      caps: [
        { t: 'Trafik tabanlı keşif', d: 'Envanter Envoy access-log (ALS) akışlarından oluşur. Path normalizasyonu ID, UUID ve token\'ları {placeholder}\'lara çevirir, harf+rakam ID\'leri konum bazında öğrenir; gRPC metodları ve GraphQL operasyonları ayrı operasyon olarak tutulur.' },
        { t: 'Saldırı yüzeyi ayrımı', d: 'Yapılandırılmış bir Envoy route\'uyla eşleşen operasyonlar tarayıcı ve probe gürültüsünden ayrı tutulur — katalogunuz temiz kalır, saldırganların ne denediğini yine de görürsünüz.' },
        { t: 'Kimlik doğrulama kapsamı', d: 'Her endpoint gözlemlenen auth şemalarıyla etiketlenir (JWT, mTLS, API key, Basic, oturum çerezi) — kimlik doğrulamasız kabul edilen yazma istekleri ve tutarsız doğrulamalı yüzeyler öne çıkar.' },
        { t: 'PII envanteri', d: 'Hangi endpoint\'in path ve query string\'inde hangi kategoride kişisel veri taşıdığını bilin — T.C. kimlik numarası (TCKN) ve cep telefonu numaraları dahil; dedektör bazında aç/kapa ve URL\'de kimlik bilgisi tespitiyle.' },
        { t: 'Risk bayrakları & puanlama', d: 'Yanlış pozitifi en aza indiren varsayılanlarla dedektörler BOLA, BFLA, brute force, zayıf TLS ve fazlasını işaretler. Eskiyen bulgular aktif görünümden geçmişe taşınır; endpoint\'ler aktif tehdit ve maruziyet puanı, tüm yüzey 0–100 puan ve A–F notu alır.' },
        { t: 'Sapma & değişiklik tespiti', d: 'Günlük snapshot\'lar ve değişiklik akışı: yeni ve kaldırılan operasyonlar, kimlik doğrulama gerilemeleri, yeni PII ve bayraklar, geri dönen zombie\'ler ve öğrenilmiş şablon birleştirmeleri.' },
        { t: 'Tüketiciler & numaralandırma', d: 'Makine/insan ayrımıyla tüketici bazlı davranış; numaralandırma (enumeration), kazıma (scraping) ve kimlik doğrulama hatası göstergeleri — ayrıca bot, tarayıcı, geo / ASN ve tehdit istihbaratı görünümleri.' },
        { t: 'OpenAPI spec kapsamı', d: 'Listener, host ve path\'e göre kapsamlanan, sürümlü OpenAPI / Swagger spec\'lerini içe aktarın; neyin belgelenmiş, belgelenmemiş, kullanılmayan ya da sözleşmesinden sapmış olduğunu görün.' },
        { t: 'Sahiplik & ekipler', d: 'Ekip, sahip, kritiklik ve veri sınıfını kuralla ya da endpoint bazında atayın, riski ekip bazında görün ve kataloğu CSV olarak dışa aktarın.' },
        { t: 'OpenAPI 3.0.3 dışa aktarımı', d: 'Doğrulanmış endpoint\'lerden OpenAPI spesifikasyonu üretin — path\'ler, parametreler, metodlar, durum kodları ve auth şemaları gerçek trafikten çıkarılır.' },
        { t: 'Tek tıkla koruma', d: 'Bulguları taslak bir Elchi API Security policy\'sine dönüştürün: uygun engine\'ler endpoint başına, gerekçesiyle birlikte önceden seçilir.' },
      ],
      evaluate: [
        { q: 'Keşif, isteklere dokunmadan veriyi nasıl alır?', a: [
          'Envoy’da zaten bulunan access-log sink’ini kullanır. Bir listener’ın HTTP connection manager’ında api_discovery’yi açtığınızda Elchi, collector’ın okuduğu istek ve yanıt header’larıyla birlikte collector’a bir HTTP gRPC access-log sink’i bağlar. Envoy log kayıtlarını buffer’lar ve arka planda gönderir; istek yolu collector’ı beklemez. ext_proc çağrısı, SDK ya da uygulama kodunda değişiklik yoktur.',
          'Kaydedilen istemci IP’sinin son proxy değil gerçek çağıran olması için listener’da use_remote_address ve xff_num_trusted_hops ayarlayın.',
        ] },
        { q: 'API Discovery’nin çalışması için ne gerekir?', a: [
          'elchi-collector servisi; endpoint kataloğu ve collector’ın çalışma zamanı yapılandırması için MongoDB; olay bazlı satırlar ve panoların dayandığı zaman serisi özetleri için ClickHouse. Collector durumsuzdur ve yatay ölçeklenir: Helm chart varsayılan olarak üç replika çalıştırır ve edge’lerden gelen ALS akışları bunlara dağıtılır.',
          'Ham olaylar varsayılan olarak 7 gün tutulur; kataloğun TTL’i yoktur. Path normalizasyon kuralları, PII anahtarları ve dedektör eşikleri tek bir MongoDB belgesinde durur ve yeniden başlatma olmadan yüklenir.',
        ] },
        { q: 'Neyi saklar, neyi asla saklamaz?', a: [
          'Yalnızca metadata. İstek ve yanıt gövdeleri asla gönderilmez, çünkü ALS gövde taşımaz. Query string değerleri saklanmaz; yalnızca kabul edilen parametre adları tutulur. Authorization, Cookie ve X-Api-Key dahil on dört hassas header hiçbir şey kalıcı hale gelmeden önce atılır; varlıkları değeri olmadan gözlemlenen bir auth şeması olarak kaydedilir. İstemci tanımlayıcıları sizin belirlediğiniz bir salt ile hash’lenir.',
        ] },
        { q: 'API Discovery’nin sınırları neler?', a: [
          'Envanter yalnızca çağrılmış olanı bilir; tamamlanmış sayılmadan önce gece işleri ve yönetim akışları dahil temsili bir süre gerekir. PII tespiti path’lere ve query string’lere bakar, header’lara ya da gövdelere bakmaz. Katalog bir kardinalite sınırıyla sınırlıdır: varsayılan olarak collector başına 100.000 endpoint. Keşif gözlemler ve puanlar ama uygulamaz: engelleme ve maskeleme API Security’nin (Shield) işidir; suggest-policy köprüsü bulgulardan taslak bir Shield policy’si oluşturur.',
        ] },
      ],
      flow: {
        title: 'Access log’dan envantere',
        steps: [
          { t: 'Gözlemle', d: 'Envoy, access loglarını collector\'a akıtır.' },
          { t: 'Normalize et', d: 'Path\'ler normalize edilir; GeoIP ve tehdit istihbaratıyla zenginleşir.' },
          { t: 'Puanla', d: 'Dedektörler riski işaretler; endpoint\'ler ve tüm yüzey notlanır.' },
          { t: 'Harekete geç', d: 'OpenAPI dışa aktarın ya da Shield policy taslağı üretin.' },
        ],
      },
      qa: {
        title: 'Elchi API Discovery hakkında sorular',
        items: [
          { q: 'gRPC ve GraphQL’i kapsar mı?', a: 'Evet. gRPC metodları ve GraphQL operasyonları (operation-name header’ından) envanterde ayrı operasyonlar olarak tutulur.' },
          { q: 'Shadow API’leri nasıl bulurum?', a: 'OpenAPI ya da Swagger spec’lerinizi bir kapsamla (listener, host ve path önekleri) içe aktarın. Bir spec’in kapsamına girip içindeki hiçbir operasyonla eşleşmeyen her doğrulanmış operasyon Undocumented olarak işaretlenir.' },
          { q: 'Bulduklarını dışa aktarabilir miyim?', a: 'Evet. Export OpenAPI, doğrulanmış envanteri listener ve host’a göre filtrelenmiş, YAML ya da JSON biçiminde bir OpenAPI 3.0.3 belgesi olarak indirir; katalog ayrıca CSV olarak da dışa aktarılır.' },
        ],
      },
    },
  },

  gslb: {
    accent: '#f59e0b',
    docs: '/docs/gslb/overview',
    related: ['core'],
    shots: ['gslb'],
    guides: [
      { href: '/docs/gslb/overview', en: 'GSLB overview', tr: 'GSLB genel bakış' },
      { href: '/docs/guides/gslb-dns-failover-envoy', en: 'Guide: GSLB and DNS failover for Envoy', tr: 'Rehber: Envoy için GSLB ve DNS failover' },
      { href: '/docs/gslb/health-model', en: 'Health model: probes, states, circuit breaker', tr: 'Sağlık modeli: problar, durumlar, circuit breaker' },
      { href: '/docs/gslb/records-and-ips', en: 'Records, IPs and regions', tr: 'Kayıtlar, IP’ler ve bölgeler' },
      { href: '/docs/gslb/nodes-coredns', en: 'elchi-coredns nodes and notify', tr: 'elchi-coredns düğümleri ve notify' },
    ],
    en: {
      metaName: 'Elchi GSLB',
      tag: 'ELCHI GSLB',
      title1: 'Elchi GSLB:',
      title2: 'DNS that follows your health.',
      subtitle: 'Authoritative DNS from elchi-coredns, driven by health checks the controller runs: unhealthy edges leave the answer, regions get nearby IPs, and a record with no healthy IP falls back to its failover name.',
      badges: ['CoreDNS Authoritative', 'HTTP/HTTPS/TCP Probes', 'Region-Scoped Answers', 'Sharded Health Checks'],
      positioning: 'Add-on to Elchi Core. Health state lives in the platform; CoreDNS nodes serve answers from versioned snapshots.',
      what: {
        q: 'What is Elchi GSLB?',
        p: 'Elchi GSLB is DNS-based global server load balancing for Envoy edges. A GSLB record maps a hostname to the IP addresses of the edges that serve it. The health checker inside the Elchi controller probes every IP over HTTP, HTTPS or TCP on its own schedule and moves it through four states: passing, warning, critical and recovery. elchi-coredns, a CoreDNS build with the Elchi GSLB plugin, serves the zone authoritatively from snapshots it polls from the controller, with critical and recovering IPs already removed. If every IP of a record is down, the answer points to the record’s failover name in a backup zone. IPs can carry region tags, so a regional DNS node answers with nearby edges. Records are created in the UI or through the REST API, or automatically when a client is deployed to a GSLB-enabled service.',
      },
      capsTitle: 'What Elchi GSLB does',
      shotsTitle: 'GSLB records and IP health in the UI',
      caps: [
        { t: 'Authoritative DNS via CoreDNS', d: 'GSLB nodes pull versioned zone snapshots (with incremental change feeds) over a per-zone secret-authenticated API and answer authoritatively.' },
        { t: 'Health probes everywhere', d: 'HTTP, HTTPS, and TCP probes with custom Host headers and skip-TLS-verify options; intervals from 10 seconds to 5 minutes.' },
        { t: 'Anti-flapping state machine', d: 'A quad-state model (PASSING → WARNING → CRITICAL → RECOVERY) with configurable thresholds keeps unstable endpoints from bouncing in and out of DNS.' },
        { t: 'Failover zones', d: 'When every IP behind a record is unhealthy, DNS answers with the record\'s failover FQDN in a backup zone.' },
        { t: 'Region-scoped answers', d: 'Tag IPs with regions; each regional DNS node serves only the healthy IPs tagged for its region. Place a DNS node per region to keep users on nearby endpoints.' },
        { t: 'Circuit-breaker probing', d: 'Failing IPs back off gradually, up to 12× the probe interval (at most 5 minutes), instead of hammering dead hosts; state transitions trigger immediate re-probes.' },
        { t: 'Record & IP management', d: 'CRUD with bulk operations, manual health overrides, per-IP history, and IPs created automatically from service deployments.' },
        { t: 'Sharded health checking', d: 'Health checks are sharded across controllers with lease-based ownership; when a controller fails, its shards move to the remaining controllers.' },
      ],
      evaluate: [
        { q: 'How does GSLB decide that an Envoy edge is down?', a: [
          'Each record has a probe: the type, port, path and Host header for HTTP, an interval from 10 to 300 seconds, a timeout from 0.1 to 3 seconds, and the accepted status codes. Consecutive failures move an IP from passing to warning at warning_threshold and to critical at critical_threshold. Only passing and warning IPs are served, so an IP leaves DNS when it reaches critical.',
          'Warning and recovery IPs are probed at half the interval. With passing_threshold above 1, a recovering IP stays out of DNS until it has that many consecutive successes, which keeps an unstable edge from flapping.',
        ] },
        { q: 'How long does a DNS failover take?', a: [
          'It is the sum of three parts, each set by your configuration. First, the time for the IP to reach critical_threshold failures (warning IPs are probed at half the interval). Second, propagation to the DNS nodes: elchi-coredns polls the controller on its sync interval, one minute by default, and a notify call pushes changes to every node at once. Third, caching: resolvers and clients keep the old answer for up to the record’s TTL. Shorter intervals and TTLs fail over faster and cost more probes and more DNS queries.',
        ] },
        { q: 'What does Elchi GSLB need to run?', a: [
          'The health checker runs inside the Elchi controller, so there is no separate prober to deploy. elchi-coredns nodes answer DNS on port 53 (TCP and UDP) and take push notifications on port 8053. The bare-metal installer provisions them by default; on Kubernetes, set global.installGslb: true in the Helm chart.',
          'For real traffic, delegate a zone (for example gslb.example.com) to the elchi-coredns nodes; the default zone, elchi.local, is not routable. The nodes never read the database: they fetch snapshots from the controller’s DNS API, authenticated with the zone’s shared secret.',
        ] },
        { q: 'What are the limits of GSLB?', a: [
          'GSLB steers at name resolution, so it is coarse-grained and bounded by resolver caching; a client that holds an answer longer than the TTL keeps using it. It does not replace in-path load balancing: Envoy still balances connections behind each resolved IP. It answers only for the zone delegated to the elchi-coredns nodes. A manual health override drains an edge only until the next probe result moves it again.',
        ] },
      ],
      flow: {
        title: 'From probe to DNS answer',
        steps: [
          { t: 'Define', d: 'Create records and attach IPs — manually or from services.' },
          { t: 'Probe', d: 'Controllers health-check every IP on its own schedule.' },
          { t: 'Serve', d: 'CoreDNS answers with only healthy, region-matched IPs.' },
          { t: 'Fail over', d: 'A record with no healthy IP falls back to its failover name.' },
        ],
      },
      qa: {
        title: 'Questions about Elchi GSLB',
        items: [
          { q: 'Do the DNS nodes probe the backends?', a: 'No. Probing happens in the controller. elchi-coredns only serves the snapshot it receives, with unhealthy IPs already removed.' },
          { q: 'Does it work with services Elchi deploys?', a: 'Yes. When a client is deployed to a GSLB-enabled service, Elchi creates the record and its IPs, and deploy and undeploy keep them current. You can add manual backup IPs to the same record.' },
          { q: 'Can I take an edge out of DNS for maintenance?', a: 'Yes. Set the IP’s health state to critical to remove it from answers, and back to passing to return it. Probing continues, so a real result can move it again.' },
        ],
      },
    },
    tr: {
      metaName: 'Elchi GSLB',
      tag: 'ELCHI GSLB',
      title1: 'Elchi GSLB:',
      title2: 'sağlık durumunu izleyen DNS.',
      subtitle: 'Controller’ın çalıştırdığı sağlık kontrolleriyle beslenen, elchi-coredns’ten yetkili DNS: sağlıksız edge’ler yanıttan çıkar, bölgeler yakın IP’leri alır, sağlıklı IP’si kalmayan kayıt failover adına düşer.',
      badges: ['CoreDNS Yetkili DNS', 'HTTP/HTTPS/TCP Probları', 'Bölgeye Göre Yanıt', 'Parçalı Sağlık Kontrolü'],
      positioning: 'Elchi Core eklentisidir. Sağlık durumu platformda tutulur; CoreDNS düğümleri sürümlü snapshot\'lardan yanıt verir.',
      what: {
        q: 'Elchi GSLB nedir?',
        p: 'Elchi GSLB, Envoy edge’leri için DNS tabanlı global server load balancing’dir. Bir GSLB kaydı bir hostname’i, onu sunan edge’lerin IP adreslerine eşler. Elchi controller’ının içindeki sağlık denetleyicisi her IP’yi kendi takvimiyle HTTP, HTTPS ya da TCP üzerinden yoklar ve onu dört durum arasında taşır: passing, warning, critical ve recovery. Elchi GSLB eklentili bir CoreDNS derlemesi olan elchi-coredns, zone’u controller’dan çektiği snapshot’lardan yetkili olarak sunar; critical ve recovery durumundaki IP’ler bu snapshot’larda zaten yoktur. Bir kaydın tüm IP’leri kapalıysa yanıt, kaydın yedek zone’daki failover adını gösterir. IP’ler bölge etiketi taşıyabilir; böylece bölgesel bir DNS düğümü yakın edge’lerle yanıt verir. Kayıtlar arayüzde ya da REST API ile, veya bir client GSLB etkin bir servise deploy edildiğinde otomatik olarak oluşturulur.',
      },
      capsTitle: 'Elchi GSLB ne yapar',
      shotsTitle: 'Arayüzde GSLB kayıtları ve IP sağlığı',
      caps: [
        { t: 'CoreDNS ile yetkili DNS', d: 'GSLB düğümleri, zone başına secret ile doğrulanan API üzerinden sürümlü zone snapshot\'larını (artımlı değişiklik akışıyla) çeker ve yetkili yanıt verir.' },
        { t: 'Her yerde sağlık probu', d: 'Özel Host header ve TLS doğrulama atlama seçenekleriyle HTTP, HTTPS ve TCP probları; 10 saniyeden 5 dakikaya aralıklar.' },
        { t: 'Anti-flapping durum makinesi', d: 'Ayarlanabilir eşikli dörtlü durum modeli (PASSING → WARNING → CRITICAL → RECOVERY), kararsız endpoint\'lerin DNS\'e girip çıkmasını engeller.' },
        { t: 'Failover bölgeleri', d: 'Bir kaydın arkasındaki tüm IP\'ler sağlıksızsa DNS, kaydın yedek zone\'daki failover FQDN\'iyle yanıt verir.' },
        { t: 'Bölgeye göre yanıtlar', d: 'IP\'leri bölgelerle etiketleyin; her bölgesel DNS düğümü yalnızca kendi bölgesine etiketli sağlıklı IP\'leri döner. Kullanıcıları yakın endpoint\'lerde tutmak için her bölgeye bir DNS düğümü koyun.' },
        { t: 'Circuit-breaker\'lı problama', d: 'Başarısız IP\'lerde prob aralığı kademeli artar (prob aralığının en fazla 12 katı, en çok 5 dakika), ölü sunucular boşuna yoklanmaz; durum geçişleri anında yeniden prob tetikler.' },
        { t: 'Kayıt & IP yönetimi', d: 'Toplu işlemli CRUD, manuel sağlık geçersiz kılma, IP başına geçmiş ve servis dağıtımlarından otomatik oluşturulan IP\'ler.' },
        { t: 'Parçalı sağlık kontrolü', d: 'Sağlık kontrolleri kira (lease) tabanlı sahiplikle controller\'lar arasında parçalanır; bir controller çökerse parçaları kalan controller\'lara geçer.' },
      ],
      evaluate: [
        { q: 'GSLB bir Envoy edge’inin kapalı olduğuna nasıl karar verir?', a: [
          'Her kaydın bir probu vardır: tip, port, HTTP için path ve Host header, 10 ile 300 saniye arası bir aralık, 0,1 ile 3 saniye arası bir zaman aşımı ve kabul edilen durum kodları. Art arda gelen başarısızlıklar bir IP’yi warning_threshold’da passing’den warning’e, critical_threshold’da critical’a taşır. Yalnızca passing ve warning IP’ler sunulur; yani bir IP critical’a ulaştığında DNS’ten çıkar.',
          'Warning ve recovery IP’ler aralığın yarısında yoklanır. passing_threshold 1’den büyükse, toparlanan bir IP o kadar art arda başarıya ulaşana kadar DNS dışında kalır; bu, kararsız bir edge’in girip çıkmasını önler.',
        ] },
        { q: 'Bir DNS failover ne kadar sürer?', a: [
          'Üç parçanın toplamıdır ve her birini yapılandırmanız belirler. Birincisi, IP’nin critical_threshold sayıda başarısızlığa ulaşma süresi (warning IP’ler aralığın yarısında yoklanır). İkincisi, DNS düğümlerine yayılma: elchi-coredns controller’ı sync aralığında yoklar, varsayılan olarak bir dakika; bir notify çağrısı değişiklikleri tüm düğümlere aynı anda iletir. Üçüncüsü, önbellek: resolver’lar ve istemciler eski yanıtı kaydın TTL’i kadar tutar. Daha kısa aralıklar ve TTL’ler daha hızlı failover sağlar, karşılığında daha fazla prob ve DNS sorgusu üretir.',
        ] },
        { q: 'Elchi GSLB’nin çalışması için ne gerekir?', a: [
          'Sağlık denetleyicisi Elchi controller’ının içinde çalışır; ayrıca kurulacak bir prob servisi yoktur. elchi-coredns düğümleri DNS’e 53 numaralı portta (TCP ve UDP) yanıt verir ve push bildirimlerini 8053 portunda alır. Bare-metal kurucu bunları varsayılan olarak kurar; Kubernetes’te Helm chart’ta global.installGslb: true ayarlayın.',
          'Gerçek trafik için bir zone’u (örneğin gslb.example.com) elchi-coredns düğümlerine delege edin; varsayılan zone elchi.local yönlendirilebilir değildir. Düğümler veritabanını asla okumaz: snapshot’ları controller’ın DNS API’sinden, zone’un paylaşılan secret’ıyla doğrulanarak çeker.',
        ] },
        { q: 'GSLB’nin sınırları neler?', a: [
          'GSLB ad çözümleme aşamasında yönlendirir; bu yüzden kaba tanelidir ve resolver önbelleğiyle sınırlıdır: bir yanıtı TTL’den uzun tutan istemci onu kullanmaya devam eder. Yol içi yük dengelemenin yerini almaz: Envoy her çözülen IP’nin arkasında bağlantıları yine dengeler. Yalnızca elchi-coredns düğümlerine delege edilen zone için yanıt verir. Manuel sağlık geçersiz kılma bir edge’i yalnızca bir sonraki prob sonucu onu yeniden taşıyana kadar devre dışı bırakır.',
        ] },
      ],
      flow: {
        title: 'Probdan DNS yanıtına',
        steps: [
          { t: 'Tanımla', d: 'Kayıtları oluşturun, IP\'leri elle ya da servislerden bağlayın.' },
          { t: 'Probla', d: 'Controller\'lar her IP\'yi kendi takvimiyle sağlık kontrolünden geçirir.' },
          { t: 'Yanıtla', d: 'CoreDNS yalnızca sağlıklı, bölgeye uygun IP\'lerle yanıt verir.' },
          { t: 'Devret', d: 'Sağlıklı IP\'si kalmayan kayıt failover adına düşer.' },
        ],
      },
      qa: {
        title: 'Elchi GSLB hakkında sorular',
        items: [
          { q: 'DNS düğümleri backend’leri yoklar mı?', a: 'Hayır. Yoklama controller’da yapılır. elchi-coredns yalnızca aldığı, sağlıksız IP’leri zaten çıkarılmış snapshot’ı sunar.' },
          { q: 'Elchi’nin deploy ettiği servislerle çalışır mı?', a: 'Evet. Bir client GSLB etkin bir servise deploy edildiğinde Elchi kaydı ve IP’lerini oluşturur; deploy ve undeploy bunları güncel tutar. Aynı kayda manuel yedek IP’ler ekleyebilirsiniz.' },
          { q: 'Bakım için bir edge’i DNS’ten çıkarabilir miyim?', a: 'Evet. IP’nin sağlık durumunu critical yaparak yanıtlardan çıkarın, passing yaparak geri alın. Yoklama sürer; gerçek bir sonuç onu yeniden taşıyabilir.' },
        ],
      },
    },
  },
};

export { PRODUCTS };
