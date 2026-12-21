// Frequently asked questions — the single source for the FAQ page (faq.jsx) and its
// FAQPage JSON-LD (rendered from the same entries, so the markup always matches the
// visible text). Plain strings only: the same text is the schema's answer.
// Every answer must be true of the shipped product; each links the doc that backs it.

export const FAQ_GROUPS = [
  {
    en: 'The platform',
    tr: 'Platform',
    items: [
      {
        doc: '/docs/getting-started/introduction',
        en: ['What is Elchi?',
          'Elchi is an enterprise application delivery platform managed from one control plane: L4/L7 load balancing, TLS with ACME certificates, a WAF and API security (Shield, with the OWASP Core Rule Set), DNS-based GSLB and active/passive HA pairs with shared VIPs, on Linux VMs and Elchi OS appliances. Envoy is the data-plane engine: you edit listeners, routes, clusters and the rest in editors generated from each Envoy version’s protobufs, and Elchi validates every change and publishes it to the edge agents over xDS. Elchi Core is the base product; API Security (Shield), AI Gateway (LLM and MCP traffic), API Discovery and GSLB are add-ons on top of it.'],
        tr: ['Elchi nedir?',
          'Elchi, tek control plane’den yönetilen kurumsal bir uygulama dağıtım platformudur: L4/L7 yük dengeleme, ACME sertifikalarıyla TLS, WAF ve API güvenliği (OWASP Core Rule Set ile Shield), DNS tabanlı GSLB ve VIP paylaşan active/passive HA çiftleri; Linux VM’lerde ve Elchi OS appliance’larında. Data plane motoru Envoy’dur: listener, route, cluster ve diğer kaynakları her Envoy sürümünün protobuf’larından üretilen editörlerde düzenlersiniz; Elchi her değişikliği doğrular ve xDS ile edge agent’lara yayınlar. Temel ürün Elchi Core’dur; API Security (Shield), AI Gateway (LLM ve MCP trafiği), API Discovery ve GSLB onun üzerine eklenen ürünlerdir.'],
      },
      {
        doc: '/docs/getting-started/architecture',
        en: ['Is Elchi a service mesh, or an alternative to Istio?',
          'No, Elchi is not a service mesh. It is a control plane for Envoy proxies that run as edge and gateway proxies on Linux hosts, where an agent runs each listener as its own Envoy process. It does not inject sidecars into Kubernetes pods. Elchi fits when you run Envoy fleets on VMs or bare metal, need several Envoy versions side by side, or want the full Envoy API through typed editors. If what you need is service-to-service traffic management between pods with automatic sidecar injection, a mesh such as Istio is the better fit; Elchi can still run the Envoy edge in front of the cluster.'],
        tr: ['Elchi bir service mesh mi, Istio’ya bir alternatif mi?',
          'Hayır, Elchi bir service mesh değildir. Linux sunucularda edge ve gateway proxy olarak çalışan Envoy’lar için bir control plane’dir; her listener’ı bir agent ayrı bir Envoy süreci olarak çalıştırır. Kubernetes pod’larına sidecar enjekte etmez. Envoy filolarını VM ya da bare metal üzerinde çalıştırıyorsanız, birden çok Envoy sürümünü yan yana kullanmanız gerekiyorsa ya da Envoy API’sinin tamamına tipli editörlerle erişmek istiyorsanız Elchi uygundur. İhtiyacınız pod’lar arası servisten servise trafik yönetimi ve otomatik sidecar enjeksiyonuysa Istio gibi bir mesh daha uygundur; Elchi yine de cluster’ın önündeki Envoy edge’ini çalıştırabilir.'],
      },
      {
        doc: '/docs/envoy-configuration/config-model',
        en: ['Do I still have to write Envoy YAML or xDS by hand?',
          'No. Every Envoy resource is edited through typed forms, and each change is checked twice: in the editor against types generated from the Envoy API, and on the server against the Envoy API’s validation rules before it is stored. Changes go through draft, save and publish steps with an audit log, and a published change reaches the running Envoys over xDS without a restart.'],
        tr: ['Envoy YAML’ını veya xDS’i hâlâ elle yazmam gerekir mi?',
          'Hayır. Her Envoy kaynağı tipli formlarla düzenlenir ve her değişiklik iki kez kontrol edilir: editörde Envoy API’sinden üretilen tiplere göre, sunucuda ise kaydedilmeden önce Envoy API’sinin doğrulama kurallarına göre. Değişiklikler taslak, kaydet ve yayınla adımlarından audit log ile geçer; yayınlanan değişiklik çalışan Envoy’lara yeniden başlatma olmadan xDS ile ulaşır.'],
      },
      {
        doc: '/docs/envoy-configuration/versions-and-upgrades',
        en: ['Which Envoy versions does Elchi support?',
          'Elchi runs several Envoy versions side by side. Its registry routes each proxy to a control plane that speaks that proxy’s version, and resources can be migrated from one version to the next. The exact set depends on the versions you deploy; the current list is shown under Settings → General in the UI.'],
        tr: ['Elchi hangi Envoy sürümlerini destekler?',
          'Elchi birden fazla Envoy sürümünü yan yana çalıştırır. Registry her proxy’yi o proxy’nin sürümünü konuşan bir control plane’e yönlendirir ve kaynaklar bir sürümden diğerine taşınabilir. Kesin liste kurduğunuz sürümlere bağlıdır; güncel liste arayüzde Settings → General altında görünür.'],
      },
      {
        doc: '/docs/automation-api/overview',
        en: ['Can I automate Elchi from scripts and CI pipelines?',
          'Yes. The automation API is a versioned REST API with project API tokens. It can take an upstream endpoint out of rotation across a whole project and put it back, and switch an EDS cluster to another endpoints resource for a blue/green release. The same actions are in the UI under Operations → Endpoint Control and Cluster Endpoints.'],
        tr: ['Elchi’yi script’lerden ve CI pipeline’larından otomatikleştirebilir miyim?',
          'Evet. Automation API, proje API token’larıyla çalışan sürümlü bir REST API’dir. Bir upstream endpoint’i tüm projede trafikten çıkarıp geri alabilir ve blue/green sürüm için bir EDS cluster’ını başka bir endpoints kaynağına geçirebilir. Aynı işlemler arayüzde Operations → Endpoint Control ve Cluster Endpoints altındadır.'],
      },
    ],
  },
  {
    en: 'Installation and operations',
    tr: 'Kurulum ve operasyon',
    items: [
      {
        doc: '/docs/installation/helm-platform/overview',
        en: ['Do I need Kubernetes to run Elchi?',
          'No. The control plane installs with a Helm chart on Kubernetes, with the Docker Swarm installer, or as systemd services on bare-metal Linux hosts with no Kubernetes and no Docker; a single-VM evaluation install is also available. The Envoy proxies themselves run on Linux edge hosts (VMs or bare metal) managed by the Elchi client, each listener as its own systemd service, or on Elchi OS appliances.'],
        tr: ['Elchi’yi çalıştırmak için Kubernetes gerekir mi?',
          'Hayır. Control plane Kubernetes üzerinde Helm chart ile, Docker Swarm kurucusuyla ya da Kubernetes ve Docker olmadan bare-metal Linux sunuculara systemd servisleri olarak kurulur; tek VM’lik bir deneme kurulumu da vardır. Envoy proxy’lerin kendisi, Elchi client’ın yönettiği Linux edge sunucularda (VM ya da bare metal), her listener ayrı bir systemd servisi olarak, ya da Elchi OS appliance’larında çalışır.'],
      },
      {
        doc: '/docs/installation/client/overview',
        en: ['Where do the Envoy proxies run?',
          'On your own hosts. The Elchi client is a lightweight agent on each Linux edge host (Ubuntu 24.04): it registers with the control plane, runs the deployed Envoys and handles lifecycle commands. Elchi OS is a hardened edge appliance image that does the same and adds active/passive HA pairs that share virtual IPs.'],
        tr: ['Envoy proxy’ler nerede çalışır?',
          'Kendi sunucularınızda. Elchi client, her Linux edge sunucuda (Ubuntu 24.04) çalışan hafif bir agent’tır: control plane’e kaydolur, deploy edilen Envoy’ları çalıştırır ve yaşam döngüsü komutlarını yürütür. Elchi OS aynısını yapan sertleştirilmiş bir edge appliance imajıdır ve sanal IP paylaşan aktif/pasif HA çiftleri ekler.'],
      },
      {
        doc: '/docs/installation/docker-swarm/offline-airgap',
        en: ['Can Elchi run in an air-gapped network?',
          'Yes. The Docker Swarm installer supports a fully offline install from a saved image bundle, and an offline license file activates the platform without contacting the license API. API discovery data stays in your own ClickHouse.'],
        tr: ['Elchi internetsiz (air-gapped) bir ağda çalışabilir mi?',
          'Evet. Docker Swarm kurucusu, kaydedilmiş bir imaj paketinden tamamen çevrimdışı kurulumu destekler; çevrimdışı lisans dosyası platformu lisans API’sine bağlanmadan etkinleştirir. API keşif verileri kendi ClickHouse’unuzda kalır.'],
      },
      {
        doc: '/docs/operations/endpoint-control',
        en: ['Can I take a server out of rotation, or switch to a green backend, from the UI?',
          'Yes. Operations → Endpoint Control disables an upstream IP or hostname, on every port or one, everywhere the project uses it and on every Envoy version: Envoy sends it no new requests and open connections finish on their own. A cluster left with no endpoint answers 503 instead of falling back to the drained hosts, and the dialog asks you to confirm that first. Operations → Cluster Endpoints switches an EDS cluster to another endpoints resource, and back, for a blue/green release; a target that would leave Envoy with no host cannot be picked. The automation API makes the same changes.'],
        tr: ['Bir sunucuyu trafikten çıkarmayı ya da green backend’e geçmeyi arayüzden yapabilir miyim?',
          'Evet. Operations → Endpoint Control bir upstream IP’yi ya da hostname’i, tüm portlarda ya da tek portta, projenin onu kullandığı her yerde ve her Envoy sürümünde devre dışı bırakır: Envoy ona yeni istek göndermez, açık bağlantılar kendiliğinden biter. Endpoint’i kalmayan bir cluster drain edilen host’lara dönmek yerine 503 döner; pencere bunu önce onaylamanızı ister. Operations → Cluster Endpoints, blue/green sürüm için bir EDS cluster’ını başka bir endpoints kaynağına geçirir ve geri alır; Envoy’u host’suz bırakacak bir hedef seçilemez. Automation API aynı değişiklikleri yapar.'],
      },
      {
        doc: '/docs/operations/software',
        en: ['How are Envoy, the agent and Shield upgraded across the fleet?',
          'From Administration → Software: pick Envoy, the agent, the WAF (Shield) or the AI gateway, a version the release archive offers, and the clients. The rollout runs as a background job, 1 to 25 clients at a time, and can stop at the first failure. Each client verifies the release signature and checksum itself, the two members of an HA pair never install at the same time (the standby goes first), and a binary that does not stay up is replaced by the previous one. It works the same on Elchi OS appliances and on Linux hosts.'],
        tr: ['Envoy, agent ve Shield filo genelinde nasıl yükseltilir?',
          'Administration → Software sayfasından: Envoy’u, agent’ı, WAF’ı (Shield) ya da AI gateway’i, sürüm arşivinin sunduğu bir sürümü ve client’ları seçin. Dağıtım arka planda bir iş olarak, aynı anda 1 ile 25 client arasında çalışır ve ilk hatada durabilir. Her client sürüm imzasını ve checksum’ı kendisi doğrular; bir HA çiftinin iki üyesi asla aynı anda kurmaz (önce standby), ayakta kalamayan bir binary’nin yerine öncekisi konur. Elchi OS appliance’larında ve Linux sunucularda aynı şekilde çalışır.'],
      },
    ],
  },
  {
    en: 'Security and API discovery',
    tr: 'Güvenlik ve API keşfi',
    items: [
      {
        doc: '/docs/shield/overview',
        en: ['How does Elchi add a WAF to Envoy?',
          'Through Shield, an ext_proc sidecar that runs next to Envoy on each edge host. Envoy streams each request to Shield over a local socket, and Shield returns allow, block (403) or record-only detect verdicts from twelve security engines (among them authentication, rate limiting, bot defense and a WAF built on the OWASP Core Rule Set) plus built-in data-loss prevention. Policies are rolled out from detect to block.'],
        tr: ['Elchi, Envoy’a WAF’ı nasıl ekler?',
          'Her edge sunucuda Envoy’un yanında çalışan bir ext_proc sidecar olan Shield ile. Envoy her isteği yerel bir soket üzerinden Shield’a iletir; Shield; kimlik doğrulama, rate limiting, bot savunması ve OWASP Core Rule Set tabanlı bir WAF dahil on iki güvenlik motoru ile yerleşik veri sızıntısı önleme üzerinden allow, block (403) veya yalnızca kayıt tutan detect kararı döner. Politikalar detect’ten block’a kademeli olarak devreye alınır.'],
      },
      {
        doc: '/docs/guides/add-waf-to-envoy-ext-proc',
        en: ['How does Shield compare to a Wasm-based WAF?',
          'Shield runs outside Envoy. Envoy’s ext_proc filter streams each request to the Shield sidecar over a local Unix socket, so the WAF is a separate process with its own memory limit, its own release cycle and its own failure domain: a crash in Shield does not take Envoy down, and Envoy’s failure_mode_allow setting decides whether traffic continues without it. The cost is a gRPC round trip per inspected message, and the body is buffered only on routes whose policy inspects it. A Wasm WAF runs inside Envoy’s worker threads in a sandboxed VM: it avoids the extra hop but shares Envoy’s process and resources, and it is loaded and updated through the Envoy configuration. Shield also runs authentication, rate limiting, bot detection and DLP in the same pass as the OWASP Core Rule Set.'],
        tr: ['Shield, Wasm tabanlı bir WAF ile nasıl karşılaştırılır?',
          'Shield Envoy’un dışında çalışır. Envoy’un ext_proc filter’ı her isteği yerel bir Unix soketi üzerinden Shield sidecar’ına akıtır; böylece WAF kendi bellek sınırı, kendi sürüm döngüsü ve kendi hata alanı olan ayrı bir süreçtir: Shield’daki bir çökme Envoy’u düşürmez ve trafiğin onsuz devam edip etmeyeceğine Envoy’un failure_mode_allow ayarı karar verir. Bedeli, incelenen her mesaj için bir gRPC gidiş-dönüşüdür; gövde yalnızca policy’si gövde inceleyen route’larda buffer’lanır. Wasm tabanlı bir WAF Envoy’un worker thread’lerinde, sandbox’lı bir VM içinde çalışır: ek atlamadan kaçınır ama Envoy’un sürecini ve kaynaklarını paylaşır, Envoy yapılandırması üzerinden yüklenir ve güncellenir. Shield ayrıca kimlik doğrulama, rate limiting, bot tespiti ve DLP’yi OWASP Core Rule Set ile aynı geçişte çalıştırır.'],
      },
      {
        doc: '/docs/shield/staging',
        en: ['How does a Shield change reach production without breaking traffic?',
          'Every edit goes to staging first. Each edge runs staging beside production on live traffic and reports what it would newly block or let through; staging never answers a request. Before an edge serves a set it runs a built-in CRS check and your golden requests, and a failing required one makes it keep the set it runs. Activate makes staging production for the whole project, and a guard compares each activation with the set it replaced: by default it reports, and when you turn it on it reverts. This needs elchi-shield 1.5.0 or later on the edges.'],
        tr: ['Bir Shield değişikliği trafiği bozmadan production’a nasıl ulaşır?',
          'Her düzenleme önce staging’e gider. Her edge staging’i canlı trafikte production’ın yanında çalıştırır ve neyi yeni engelleyeceğini ya da geçireceğini bildirir; staging hiçbir isteğe cevap vermez. Bir edge bir seti sunmadan önce yerleşik CRS kontrolünü ve golden request’lerinizi çalıştırır; zorunlu biri başarısız olursa çalıştırdığı seti korur. Activate staging’i tüm proje için production yapar; bir guard her aktivasyonu yerine geçtiği setle karşılaştırır: varsayılan olarak yalnızca bildirir, açtığınızda geri alır. Bunun için edge’lerde elchi-shield 1.5.0 ya da sonrası gerekir.'],
      },
      {
        doc: '/docs/api-discovery/overview',
        en: ['Does API discovery sit in the request path?',
          'No. API discovery is passive and metadata-only: Envoy ships access-log records to the Elchi collector, which normalizes and scores them into an API inventory. It never touches request bodies and cannot block or slow live traffic. The inventory flags unauthenticated endpoints, PII exposure, shadow endpoints and drift against your OpenAPI specs.'],
        tr: ['API keşfi isteklerin yolunda mı çalışır?',
          'Hayır. API keşfi pasiftir ve yalnızca metadata kullanır: Envoy erişim log kayıtlarını Elchi collector’a gönderir, collector bunları normalize edip puanlayarak bir API envanteri oluşturur. İstek gövdelerine dokunmaz, canlı trafiği engelleyemez ve yavaşlatamaz. Envanter kimlik doğrulamasız endpoint’leri, PII sızıntısını, gölge endpoint’leri ve OpenAPI spec’lerinizden sapmaları işaretler.'],
      },
      {
        doc: '/docs/gslb/overview',
        en: ['What does Elchi GSLB do?',
          'GSLB steers traffic at DNS. Elchi actively probes every IP behind a record and serves only healthy targets through a CoreDNS plugin, so clients resolve a hostname to reachable backends across regions and data centers.'],
        tr: ['Elchi GSLB ne yapar?',
          'GSLB trafiği DNS seviyesinde yönlendirir. Elchi bir kaydın arkasındaki her IP’yi aktif olarak yoklar ve bir CoreDNS eklentisiyle yalnızca sağlıklı hedefleri döner; böylece istemciler bir hostname’i bölgeler ve veri merkezleri arasında erişilebilir backend’lere çözer.'],
      },
    ],
  },
  {
    en: 'AI Gateway',
    tr: 'AI Gateway',
    items: [
      {
        doc: '/docs/ai-gateway/overview',
        en: ['What does the Elchi AI Gateway do?',
          'It puts LLM providers and MCP tools behind your Envoy listeners. Applications call an AI listener on your edge with their own consumer key; the edge checks the key, the models it may use and its quotas, sends the request to a provider that serves the model with that provider’s credential, and records tokens and cost. Provider keys stay in the control plane. The engine is the upstream Agent Router extproc, run by the elchi-ai-gateway sidecar on each edge.'],
        tr: ['Elchi AI Gateway ne yapar?',
          'LLM sağlayıcılarını ve MCP araçlarını Envoy listener’larınızın arkasına koyar. Uygulamalar edge’inizdeki bir AI listener’ı kendi tüketici anahtarlarıyla çağırır; edge anahtarı, kullanılabilecek modelleri ve kotaları kontrol eder, isteği modeli sunan bir sağlayıcıya o sağlayıcının kimlik bilgisiyle gönderir, token ve maliyeti kaydeder. Sağlayıcı anahtarları control plane’de kalır. Motor, her edge’de elchi-ai-gateway sidecar’ının çalıştırdığı upstream Agent Router extproc’tur.'],
      },
      {
        doc: '/docs/ai-gateway/calling-the-gateway',
        en: ['Do our applications need code changes to use it?',
          'Only their base URL and API key. Clients of the OpenAI API and of the Anthropic Messages API keep their SDKs: point the base URL at the AI listener and use a consumer key (sk-elchi-…) as the API key. The gateway chooses the provider by the model the request names.'],
        tr: ['Uygulamalarımızın kod değişikliğine ihtiyacı var mı?',
          'Yalnız base URL ve API anahtarı. OpenAI API ve Anthropic Messages API istemcileri kendi SDK’larını kullanmaya devam eder: base URL’i AI listener’a yönlendirin, API anahtarı olarak bir tüketici anahtarı (sk-elchi-…) kullanın. Gateway sağlayıcıyı isteğin adlandırdığı modele göre seçer.'],
      },
      {
        doc: '/docs/ai-gateway/sensitive-data',
        en: ['Can it stop personal data or secrets from reaching a model provider?',
          'Yes. The sensitive-data policy flags or blocks each data type in prompts, and in MCP tool arguments and results, for the whole project or per gateway. A blocked request gets 403 sensitive_data before it reaches a provider, and a scan that cannot finish refuses the request rather than passing it on. Decisions record the types and counts found, never the values.'],
        tr: ['Kişisel verinin ya da sırların model sağlayıcısına ulaşmasını engelleyebilir mi?',
          'Evet. Hassas veri politikası her veri tipini prompt’larda ve MCP araç argümanları ile sonuçlarında, tüm proje için ya da gateway başına işaretler veya engeller. Engellenen bir istek sağlayıcıya ulaşmadan 403 sensitive_data alır; bitemeyen bir tarama isteği geçirmek yerine reddeder. Kararlar bulunan tipleri ve sayıları kaydeder, değerleri asla.'],
      },
      {
        doc: '/docs/administration/ai-analysis',
        en: ['Does Elchi use an AI provider of its own for its AI analyses?',
          'No. Its configuration and log analyses go through one of your AI gateways that you mark Use from elchi, with the key of one of its consumers: your providers, quotas, prices, request log and sensitive-data rules apply, and the usage shows on the gateway under that consumer. The page assistant and fault triage use the same gateway. Secrets are redacted before anything is sent, and an analysis continues as a conversation for a day.'],
        tr: ['Elchi AI analizleri için kendi AI sağlayıcısını mı kullanır?',
          'Hayır. Yapılandırma ve log analizleri, Use from elchi olarak işaretlediğiniz AI gateway\'lerinizden biri üzerinden, tüketicilerinden birinin anahtarıyla gider: sağlayıcılarınız, kotalarınız, fiyatlarınız, istek kaydınız ve hassas veri kurallarınız uygulanır, kullanım gateway\'de o tüketici altında görünür. Sayfa asistanı ve arıza analizi de aynı gateway’i kullanır. Gönderilmeden önce secret\'lar gizlenir; bir analiz bir gün boyunca sohbet olarak sürer.'],
      },
      {
        doc: '/docs/administration/ai-assistant',
        en: ['Can the AI assistant change my configuration on its own?',
          'No. Elchi never saves, publishes, activates, starts or confirms anything for it. A change it proposes is checked against the resource’s Envoy type and opens unsaved in the page’s editor, dialog or form, and you decide what happens next. A build it prepares runs as a job only after you review and submit it. Asked about a fault such as a 5xx rise, Elchi reads the evidence itself (when the rise began, recent changes, NACKs, live hosts and access-log flags), ranks the change that fits and offers its previous version as a draft.'],
        tr: ['AI asistanı yapılandırmamı kendi başına değiştirebilir mi?',
          'Hayır. Elchi onun için hiçbir şeyi kaydetmez, yayınlamaz, etkinleştirmez, başlatmaz ya da onaylamaz. Önerdiği bir değişiklik kaynağın Envoy tipine göre kontrol edilir ve sayfanın editöründe, penceresinde ya da formunda kaydedilmemiş olarak açılır; sonrasına siz karar verirsiniz. Hazırladığı bir build ancak siz inceleyip onayladıktan sonra bir iş olarak çalışır. 5xx artışı gibi bir arıza sorulduğunda Elchi kanıtı kendisi okur (artışın ne zaman başladığı, son değişiklikler, NACK’ler, canlı host’lar ve access log bayrakları), uyan değişikliği sıralar ve önceki sürümünü taslak olarak sunar.'],
      },
      {
        doc: '/docs/ai-gateway/mcp/overview',
        en: ['Can coding agents such as Claude Code use MCP tools through it?',
          'Yes. An agent connects once to /mcp on an AI listener with its consumer key and sees only the tools it was granted, across all MCP servers of the gateway. Each call is authorized, counted against the consumer’s MCP call quota and logged; the servers’ shared credentials stay in the control plane and the proxy. The listener page prints the claude mcp add line to copy.'],
        tr: ['Claude Code gibi kodlama ajanları MCP araçlarını onun üzerinden kullanabilir mi?',
          'Evet. Bir ajan tüketici anahtarıyla bir AI listener’daki /mcp’ye bir kez bağlanır ve gateway’in tüm MCP sunucularında yalnız yetki verilen araçları görür. Her çağrı yetkilendirilir, tüketicinin MCP çağrı kotasından düşülür ve kaydedilir; sunucuların paylaşılan kimlik bilgileri control plane’de ve proxy’de kalır. Listener sayfası kopyalanacak claude mcp add satırını verir.'],
      },
    ],
  },
  {
    en: 'Licensing',
    tr: 'Lisanslama',
    items: [
      {
        doc: '/docs/administration/licensing',
        en: ['How is Elchi licensed?',
          'By the number of managed clients (edge nodes) connected at the same time, and by product. Elchi Core is the base of every deployment; API Security, AI Gateway, API Discovery and GSLB are licensed individually on top of it. Licenses can be activated online or with an offline license file.'],
        tr: ['Elchi nasıl lisanslanır?',
          'Aynı anda bağlı yönetilen client (edge node) sayısına ve ürüne göre. Elchi Core her kurulumun temelidir; API Security, AI Gateway, API Discovery ve GSLB bunun üzerine ayrı ayrı lisanslanır. Lisanslar çevrimiçi veya çevrimdışı bir lisans dosyasıyla etkinleştirilebilir.'],
      },
      {
        doc: '/docs/administration/licensing',
        en: ['Is there a free tier?',
          'Yes. Without a license, Elchi runs Elchi Core with one managed client and three listeners, which is enough to evaluate the platform end to end.'],
        tr: ['Ücretsiz bir sürüm var mı?',
          'Evet. Lisans olmadan Elchi, bir yönetilen client ve üç listener ile Elchi Core olarak çalışır; bu, platformu uçtan uca denemek için yeterlidir.'],
      },
      {
        doc: '/docs/changelog',
        en: ['Is Elchi open source?',
          'No. The source code of Elchi’s components (the UI, the backend, the edge agent, Shield and the collector) is not public. Release binaries and the installers are published openly in the elchi-archive repository on GitHub, container images on Docker Hub, and the Helm charts at charts.elchi.io. Without a license the platform runs the free tier, Elchi Core with one managed client and three listeners, so you can install and evaluate it without talking to anyone.'],
        tr: ['Elchi açık kaynak mı?',
          'Hayır. Elchi bileşenlerinin (arayüz, backend, edge agent, Shield ve collector) kaynak kodu herkese açık değildir. Sürüm binary’leri ve kurucular GitHub’daki elchi-archive deposunda, container imajları Docker Hub’da, Helm chart’ları charts.elchi.io adresinde açıkça yayınlanır. Lisans olmadan platform ücretsiz seviyede, bir yönetilen client ve üç listener ile Elchi Core olarak çalışır; yani kimseyle konuşmadan kurup deneyebilirsiniz.'],
      },
    ],
  },
];
