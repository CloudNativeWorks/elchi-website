import { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { Nav, Footer } from './shared.jsx';
import { PRODUCTS } from './products-data.js';
import { getLocale, locHref } from './i18n.js';
import { Band, BandHead, PageHero, Arrow } from './relief.jsx';
import { CONTACT_EMAIL, offices, OfficeCard } from './offices.jsx';

// The form needs no server of ours: it posts to Formspree with fetch and shows the result in
// place (the same pattern as certautopilot.com/contact.html). _gotcha is Formspree's honeypot.
// ?topic=start|demo|license preselects the topic: the header's Book a demo button
// links to contact.html?topic=demo#form. Submissions are sent in English (option values)
// whatever the page language, with the page locale alongside.
const FORM_ENDPOINT = 'https://formspree.io/f/xaejywae';
// Cloudflare Turnstile site key (public) for the human check. Its secret key belongs in the
// Formspree form settings (CAPTCHA → Cloudflare Turnstile), never here.
const TURNSTILE_SITEKEY = '0x4AAAAAAGg7xr_qLR3ECSWQ';
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let turnstileLoad = null;
function loadTurnstile() {
  if (!turnstileLoad) {
    turnstileLoad = new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = TURNSTILE_SRC; el.async = true; el.defer = true;
      el.onload = () => resolve(window.turnstile);
      el.onerror = reject;
      document.head.appendChild(el);
    });
  }
  return turnstileLoad;
}
const TOPICS = ['start', 'demo', 'license', 'other'];
const TOPIC_VALUE = { start: 'Getting started', demo: 'Demo', license: 'Enterprise license', other: 'Other' };
const HOSTS = ['Fewer than 10', '10 to 50', '50 to 250', 'More than 250', 'Not sure yet'];
const FORM_PRODUCTS = ['core', 'api-security', 'ai-gateway', 'api-discovery', 'gslb'];

// All user-visible copy for the contact page. Office names, addresses and
// phone numbers live in offices.jsx and are shared verbatim between locales.
const STR = {
  en: {
    hero: {
      title: 'Get in touch.',
      subtitle: 'Getting started with Elchi, a demo or an enterprise license: tell us a little about your setup and an engineer answers within one business day.',
    },
    privacy: <>We use what you send only to answer you and to follow up on your request. See the <a href="/privacy.html">privacy notice</a>.</>,
    form: {
      title: 'Tell us about your setup',
      name: 'Name',
      email: 'Work e-mail',
      company: 'Company',
      role: 'Role',
      optional: 'optional',
      topic: 'What can we help with?',
      topics: { start: 'Getting started with Elchi', demo: 'A demo', license: 'An enterprise license', other: 'Something else' },
      hosts: 'Hosts running Envoy',
      hostsPick: 'Choose a range',
      hostsOptions: ['Fewer than 10', '10 to 50', '50 to 250', 'More than 250', 'Not sure yet'],
      products: 'Products you are interested in',
      message: 'Message',
      messagePh: 'VMs or Kubernetes, Envoy versions, timelines…',
      honeypot: 'Leave this empty',
      submit: 'Send',
      sending: 'Sending…',
      failed: 'The message could not be sent.',
      captcha: 'Please complete the verification above.',
      orMail: 'You can also write to',
      doneTitle: 'Thank you.',
      doneBody: 'Your message is with us. An engineer will answer at the address you gave within one business day.',
    },
    next: {
      h2: 'What happens next',
      intro: 'Fill in the form or write to us by e-mail. A few lines about your setup are enough to start.',
      steps: [
        {
          h: 'Tell us about your fleet',
          p: 'Roughly how many hosts run Envoy, whether they are VMs, Kubernetes or both, which Envoy versions you use, and which add-ons you are looking at: API Security (Shield), AI Gateway, API Discovery or GSLB.',
        },
        {
          h: 'We reply by e-mail',
          p: 'We answer your questions and, if you want one, suggest a time for a demo call.',
        },
        {
          h: 'Demo call',
          p: 'We show Elchi working on the parts that matter to you and go through your questions about installation, architecture and operations.',
        },
        {
          h: 'Scoping a license',
          p: 'Licenses are sized by the number of managed clients (edge nodes) and by product. We work out the scope with you; a license can be activated online or with an offline license file.',
        },
      ],
      meanwhile: 'Meanwhile, the free tier runs Elchi Core with one managed client and three listeners.',
      quickstart: 'Start with the quickstart',
      plans: 'Plans & licensing',
    },
    offices: 'Offices',
    hq: 'Headquarters · Türkiye',
    tr: 'Türkiye',
    bg: 'Bulgaria',
    istanbulOffice: 'İstanbul Office',
    tel: 'Tel',
    fax: 'Fax',
  },
  tr: {
    hero: {
      title: 'Bize ulaşın.',
      subtitle: 'Elchi’ye başlamak, demo veya kurumsal lisans için kurulumunuzu kısaca anlatın; bir mühendisimiz bir iş günü içinde size dönsün.',
    },
    privacy: <>Gönderdiğiniz bilgileri yalnızca size cevap vermek ve talebinizi takip etmek için kullanırız. Ayrıntılar <a href="/tr/privacy.html">KVKK aydınlatma metninde</a>.</>,
    form: {
      title: 'Kurulumunuzu anlatın',
      name: 'Ad soyad',
      email: 'İş e-postası',
      company: 'Şirket',
      role: 'Görev',
      optional: 'isteğe bağlı',
      topic: 'Size nasıl yardımcı olabiliriz?',
      topics: { start: 'Elchi’ye başlamak', demo: 'Demo', license: 'Kurumsal lisans', other: 'Başka bir konu' },
      hosts: 'Envoy çalışan sunucu sayısı',
      hostsPick: 'Bir aralık seçin',
      hostsOptions: ['10’dan az', '10 – 50', '50 – 250', '250’den fazla', 'Henüz bilmiyorum'],
      products: 'İlgilendiğiniz ürünler',
      message: 'Mesaj',
      messagePh: 'VM mi Kubernetes mi, Envoy sürümleri, zaman planı…',
      honeypot: 'Bu alanı boş bırakın',
      submit: 'Gönder',
      sending: 'Gönderiliyor…',
      failed: 'Mesaj gönderilemedi.',
      captcha: 'Lütfen yukarıdaki doğrulamayı tamamlayın.',
      orMail: 'Dilerseniz şu adrese de yazabilirsiniz:',
      doneTitle: 'Teşekkürler.',
      doneBody: 'Mesajınız bize ulaştı. Bir mühendisimiz bir iş günü içinde verdiğiniz adrese cevap verecek.',
    },
    next: {
      h2: 'Sonra ne olur',
      intro: 'Formu doldurun veya bize e-posta ile yazın. Başlamak için kurulumunuzu anlatan birkaç satır yeterli.',
      steps: [
        {
          h: 'Filonuzu anlatın',
          p: 'Yaklaşık kaç sunucuda Envoy çalıştığını, bunların VM mi Kubernetes mi (ya da ikisi) olduğunu, hangi Envoy sürümlerini kullandığınızı ve hangi ek ürünlerle ilgilendiğinizi yazın: API Security (Shield), AI Gateway, API Discovery veya GSLB.',
        },
        {
          h: 'E-posta ile cevap veririz',
          p: 'Sorularınızı cevaplarız ve isterseniz bir demo görüşmesi için zaman öneririz.',
        },
        {
          h: 'Demo görüşmesi',
          p: 'Elchi’yi sizin için önemli olan kısımlarda çalışırken gösterir; kurulum, mimari ve operasyonla ilgili sorularınızın üzerinden geçeriz.',
        },
        {
          h: 'Lisansın kapsamı',
          p: 'Lisanslar yönetilen client (edge node) sayısına ve ürüne göre belirlenir. Kapsamı sizinle birlikte çıkarırız; lisans çevrimiçi veya çevrimdışı bir lisans dosyasıyla etkinleştirilebilir.',
        },
      ],
      meanwhile: 'Bu arada, ücretsiz sürüm Elchi Core’u bir yönetilen client ve üç listener ile çalıştırır.',
      quickstart: 'Hızlı başlangıç ile başlayın',
      plans: 'Paketler & lisanslama',
    },
    offices: 'Ofisler',
    hq: 'Genel Merkez · Türkiye',
    tr: 'Türkiye',
    bg: 'Bulgaristan',
    istanbulOffice: 'İstanbul Ofisi',
    tel: 'Tel',
    fax: 'Faks',
  },
};

function ContactForm({ t, locale, privacy }) {
  const [topic, setTopic] = useState('start');
  const [state, setState] = useState('idle');   // idle | sending | failed | captcha | done
  const tsBox = useRef(null);
  const tsId = useRef(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('topic');
    if (TOPICS.includes(q)) setTopic(q);
  }, []);
  useEffect(() => {
    if (state === 'done') return undefined;
    let alive = true;
    loadTurnstile()
      .then((ts) => {
        if (alive && ts && tsBox.current && tsId.current === null) {
          tsId.current = ts.render(tsBox.current, { sitekey: TURNSTILE_SITEKEY, theme: 'light', size: 'flexible', language: locale });
        }
      })
      .catch(() => {});   // blocked: Formspree rejects the post and the error names the e-mail address
    return () => {
      alive = false;
      if (tsId.current !== null && window.turnstile) window.turnstile.remove(tsId.current);
      tsId.current = null;
    };
  }, [state === 'done', locale]);

  const onSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = new FormData(form);
    if (data.get('_gotcha')) return;
    const token = data.get('cf-turnstile-response');
    if (!token) { setState('captcha'); return; }
    const products = data.getAll('products').map((slug) => PRODUCTS[slug].en.metaName).join(', ');
    const hosts = HOSTS[Number(data.get('hosts'))];
    const payload = {
      name: data.get('name'),
      email: data.get('email'),
      company: data.get('company'),
      role: data.get('role'),
      topic: TOPIC_VALUE[topic],
      hosts,
      products: products || '-',
      message: data.get('message'),
      locale,
      'cf-turnstile-response': token,
      _subject: `Elchi contact: ${TOPIC_VALUE[topic]} (${data.get('company')})`,
    };
    setState('sending');
    fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        (window.dataLayer = window.dataLayer || []).push({ event: 'contact_form_submit', topic: TOPIC_VALUE[topic] });
        setState('done');
      })
      .catch(() => {
        setState('failed');
        if (window.turnstile && tsId.current !== null) window.turnstile.reset(tsId.current);  // a token is single-use
      });
  };

  if (state === 'done') {
    return (
      <div className="cform-card cform-done" id="form" role="status">
        <h2>{t.doneTitle}</h2>
        <p>{t.doneBody}</p>
      </div>
    );
  }

  const opt = <small>{t.optional}</small>;
  return (
    <form className="cform-card cform" id="form" onSubmit={onSubmit} noValidate aria-label={t.title}>
      <h2 className="cform-title">{t.title}</h2>
      <label>{t.name}<input name="name" autoComplete="name" required maxLength={120} /></label>
      <label>{t.email}<input type="email" name="email" autoComplete="email" required maxLength={200} /></label>
      <label>{t.company}<input name="company" autoComplete="organization" required maxLength={160} /></label>
      <label><span>{t.role} {opt}</span><input name="role" autoComplete="organization-title" maxLength={120} /></label>
      <label>{t.topic}
        <select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} required>
          {TOPICS.map((k) => <option key={k} value={k}>{t.topics[k]}</option>)}
        </select>
      </label>
      <label>{t.hosts}
        <select name="hosts" required defaultValue="">
          <option value="" disabled>{t.hostsPick}</option>
          {t.hostsOptions.map((o, i) => <option key={i} value={i}>{o}</option>)}
        </select>
      </label>
      <fieldset className="full cform-products">
        <legend><span>{t.products} {opt}</span></legend>
        {FORM_PRODUCTS.map((slug) => (
          <label key={slug} className="cform-check">
            <input type="checkbox" name="products" value={slug} />
            <span>{PRODUCTS[slug][locale].metaName}</span>
          </label>
        ))}
      </fieldset>
      <label className="full"><span>{t.message} {opt}</span><textarea name="message" maxLength={5000} placeholder={t.messagePh}></textarea></label>
      <div className="cform-turnstile full" ref={tsBox}></div>
      <label className="cform-hp" aria-hidden="true">{t.honeypot}<input name="_gotcha" tabIndex={-1} autoComplete="off" /></label>
      {state === 'captcha' && <p className="cform-status err full" role="alert">{t.captcha}</p>}
      {state === 'failed' && (
        <p className="cform-status err full" role="alert">{t.failed} {t.orMail} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      )}
      <div className="cform-actions full">
        <button className="rl-go" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? t.sending : t.submit}<Arrow />
        </button>
        <p className="contact-privacy">{privacy}</p>
      </div>
    </form>
  );
}

function ContactApp() {
  const locale = getLocale();
  const t = STR[locale];
  const list = offices(t);
  const hqTel = list[0].phones[0].num;
  return (
    <>
      <Nav active="contact" />
      <main className="rl">
        <PageHero
          title={t.hero.title}
          lede={t.hero.subtitle}
          actions={<>
            <a href={`mailto:${CONTACT_EMAIL}`} className="rl-pill contact-mail">{CONTACT_EMAIL}</a>
            <a href={`tel:${hqTel.replace(/\s/g, '')}`} className="rl-pill contact-tel">{hqTel}</a>
          </>}
          aside={<ContactForm t={t.form} locale={locale} privacy={t.privacy} />}
        />
        <Band tone="mist2">
          <BandHead h2={t.next.h2} intro={t.next.intro} />
          <ol className="contact-steps">
            {t.next.steps.map((s, i) => (
              <li key={i} className="contact-step">
                <span className="contact-step-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </li>
            ))}
          </ol>
          <p className="contact-meanwhile">
            {t.next.meanwhile}{' '}
            <a href="/docs/getting-started/quickstart" className="rl-link">{t.next.quickstart}<Arrow /></a>
            <a href={locHref('plans')} className="rl-link">{t.next.plans}<Arrow /></a>
          </p>
        </Band>
        <Band tone="water">
          <BandHead h2={t.offices} />
          <div className="offices-grid">
            {list.map((o, i) => <OfficeCard key={o.city} office={o} hq={i === 0} />)}
          </div>
        </Band>
      </main>
      <Footer />
    </>
  );
}

export const Page = ContactApp;
if (typeof document !== 'undefined') ReactDOM.createRoot(document.getElementById('root')).render(<ContactApp/>);
