import { useEffect, useId, useRef, useState } from 'react';
import './install.css';
import { Band, BandHead, Arrow, Tick } from './relief.jsx';
import { locHref } from './i18n.js';
import { archiveIndex } from './shared.jsx';

/* Easy install (Plans page, #install; the header's Get Started and the home page's Start free lead
   here): choose where it runs, type the address, copy one command, then start an Elchi OS server for
   the traffic. The commands are the documented ones (docs-site: installation/bare-metal,
   installation/docker-swarm, getting-started/quickstart) and the wizard's questions are elchi-os's
   own words (docs-site: elchi-os/installation); keep them in step with those pages. */

const RAW = 'https://raw.githubusercontent.com/CloudNativeWorks/elchi-archive/main/deploy';
const sh = (script, flags) => `curl -fsSL ${RAW}/${script}/get.sh \\\n  | sudo bash -s -- ${flags.join(' \\\n  ')}`;

// port/tls: how the browser and the managed servers reach Elchi after this install
const TARGETS = {
  server: { docs: '/docs/installation/bare-metal/quickstart', port: 443, tls: true, command: (a) => sh('standalone', [`--main-address=${a}`]) },
  docker: { docs: '/docs/installation/docker-swarm/quickstart', port: 443, tls: true, command: (a) => sh('docker', [`--main-address=${a}`]) },
  kubernetes: {
    docs: '/docs/getting-started/quickstart', port: 30000, tls: false,
    command: (a) => `helm repo add elchi https://charts.elchi.io && helm repo update\nhelm upgrade --install elchi elchi/elchi-stack \\\n  --set-string global.mainAddress=${a} \\\n  --namespace elchi-stack --create-namespace`,
  },
};

// Elchi OS images of one release. The version is the one at build time until the archive's index
// answers; without either, the list of releases.
const OS_VERSION = typeof __ELCHI_OS_VERSION__ !== 'undefined' ? __ELCHI_OS_VERSION__ : 'unknown';
const OS_RELEASES = 'https://github.com/CloudNativeWorks/elchi-archive/releases';
const IMAGES = [['ova', (v) => `elchi-os-${v}.ova`], ['qcow2', (v) => `elchi-os_${v}.qcow2`], ['iso', (v) => `elchi-os-${v}.iso`]];
const osFile = (version, name) => `${OS_RELEASES}/download/elchi-os-${version}/${name(version.replace(/^v/, ''))}`;
function useOsVersion() {
  const [version, setVersion] = useState(OS_VERSION);
  useEffect(() => {
    let alive = true;
    archiveIndex().then((index) => {
      const v = index?.elchi_os_releases?.[0]?.version;
      if (alive && /^v\d+\.\d+\.\d+$/.test(v)) setVersion(v);
    }).catch(() => {}); // blocked or offline: the build's version stays
    return () => { alive = false; };
  }, []);
  return version;
}
const open = (a, t) => (t.tls ? `https://${a}` : `http://${a}:${t.port}`);

const STR = {
  en: {
    h2: 'Install Elchi free, in one command.',
    intro: 'One managed server with three listeners is free for as long as you like. No licence and no sign-up.',
    where: 'Where will Elchi run?',
    targets: {
      server: ['A Linux server', 'Ubuntu 22.04 or 24.04, Debian 12, RHEL 9 family. 4 GB of memory, x86-64.'],
      docker: ['Docker', 'A Linux server, x86-64. Docker is installed for you if it is missing.'],
      kubernetes: ['Kubernetes', 'A cluster you already have, with kubectl and Helm. 4 GB of memory, 20 GB of disk.'],
    },
    address: 'The address people will open Elchi at',
    hint: { server: 'The server’s IP address or a name that points to it.', docker: 'The server’s IP address or a name that points to it.', kubernetes: 'The IP address of any node, or a name that points to it.' },
    missing: 'Type the address first; the command needs it.',
    invalid: 'Use an IP address or a name, such as 192.168.1.10 or elchi.example.com.',
    placeholder: '192.168.1.10',
    copy: 'Copy command', copied: 'Copied', failed: 'Select the command and copy it',
    run: { server: 'Run this on the server', docker: 'Run this on the server', kubernetes: 'Run this where kubectl works' },
    runNote: 'It downloads what it needs and sets everything up. This takes a few minutes.',
    openT: 'Open Elchi',
    openNote: { tls: 'Sign in with admin / admin and choose your own password. Your browser warns about the certificate at first, because Elchi made it itself.', plain: 'Sign in with admin / admin and choose your own password. If port 30000 was taken, the install prints the right address.' },
    kubeNote: 'The same command installs Elchi and later upgrades it. Type the address without a port: the install picks the port itself.',
    osT: 'Start the server that will carry your traffic',
    osNote: 'Elchi OS is a complete system with everything that server needs. Download the file for where it will run and start it. Give it 2 CPUs, 4 GB of memory and 50 GB of disk.',
    images: { ova: ['VMware', 'OVA'], qcow2: ['Proxmox, KVM, OpenStack', 'qcow2'], iso: ['Physical server or any hypervisor', 'ISO'] },
    download: 'Download', osMeta: (v) => `Elchi OS ${v}, x86-64, about 800 MB.`, osGuide: 'How to start each one',
    connectT: 'Connect it to Elchi',
    connectNote: 'In Elchi open Settings, Tokens and create a token. On the new server’s screen sign in as admin / admin, choose your own password and type “setup”. Give these answers and press Enter for the rest.',
    portNote: 'If the install printed another port than 30000, use that one.',
    asks: 'It asks', give: 'You answer', yes: 'yes', no: 'no', token: 'the token you created', typed: 'the address you type here',
    all: 'Full install guide', help: 'Rather have us show you?', demo: 'Book a demo',
  },
  tr: {
    h2: 'Elchi’yi tek komutla, ücretsiz kurun.',
    intro: 'Bir yönetilen sunucu ve üç listener süresiz ücretsiz. Lisans ya da üyelik gerekmez.',
    where: 'Elchi nerede çalışacak?',
    targets: {
      server: ['Linux sunucu', 'Ubuntu 22.04 ya da 24.04, Debian 12, RHEL 9 ailesi. 4 GB bellek, x86-64.'],
      docker: ['Docker', 'Bir Linux sunucu, x86-64. Docker yoksa sizin için kurulur.'],
      kubernetes: ['Kubernetes', 'Var olan bir cluster, kubectl ve Helm. 4 GB bellek, 20 GB disk.'],
    },
    address: 'Elchi’nin açılacağı adres',
    hint: { server: 'Sunucunun IP adresi ya da ona yönlenen bir ad.', docker: 'Sunucunun IP adresi ya da ona yönlenen bir ad.', kubernetes: 'Herhangi bir node’un IP adresi ya da ona yönlenen bir ad.' },
    missing: 'Önce adresi yazın; komut için gerekli.',
    invalid: 'Bir IP adresi ya da ad yazın; örneğin 192.168.1.10 ya da elchi.example.com.',
    placeholder: '192.168.1.10',
    copy: 'Komutu kopyala', copied: 'Kopyalandı', failed: 'Komutu seçip kopyalayın',
    run: { server: 'Bunu sunucuda çalıştırın', docker: 'Bunu sunucuda çalıştırın', kubernetes: 'Bunu kubectl’in çalıştığı yerde çalıştırın' },
    runNote: 'Gerekenleri indirir ve her şeyi hazırlar. Birkaç dakika sürer.',
    openT: 'Elchi’yi açın',
    openNote: { tls: 'admin / admin ile girin ve kendi parolanızı belirleyin. Sertifikayı Elchi kendisi ürettiği için tarayıcınız ilk açılışta uyarır.', plain: 'admin / admin ile girin ve kendi parolanızı belirleyin. 30000 portu doluysa kurulum doğru adresi yazar.' },
    kubeNote: 'Aynı komut Elchi’yi kurar, sonra da yükseltir. Adresi port olmadan yazın; portu kurulum kendisi seçer.',
    osT: 'Trafiğinizi taşıyacak sunucuyu başlatın',
    osNote: 'Elchi OS, bu sunucuya gereken her şeyi içeren hazır bir sistemdir. Çalışacağı yere uygun dosyayı indirip başlatın. 2 CPU, 4 GB bellek ve 50 GB disk verin.',
    images: { ova: ['VMware', 'OVA'], qcow2: ['Proxmox, KVM, OpenStack', 'qcow2'], iso: ['Fiziksel sunucu ya da herhangi bir hypervisor', 'ISO'] },
    download: 'İndir', osMeta: (v) => `Elchi OS ${v}, x86-64, yaklaşık 800 MB.`, osGuide: 'Her biri nasıl başlatılır',
    connectT: 'Elchi’ye bağlayın',
    connectNote: 'Elchi’de Settings, Tokens bölümünden bir token oluşturun. Yeni sunucunun ekranında admin / admin ile girin, kendi parolanızı belirleyin ve “setup” yazın. Şu yanıtları verin, kalanlarda Enter’a basın.',
    portNote: 'Kurulum 30000 yerine başka bir port yazdıysa onu kullanın.',
    asks: 'Sorduğu', give: 'Yanıtınız', yes: 'yes', no: 'no', token: 'oluşturduğunuz token', typed: 'burada yazdığınız adres',
    all: 'Ayrıntılı kurulum rehberi', help: 'Birlikte bakmamızı ister misiniz?', demo: 'Demo talep et',
  },
};

// what people paste: a URL, a trailing slash, a port
const clean = (v) => v.trim().replace(/^[a-z]+:\/\//i, '').replace(/[/?#].*$/, '').replace(/:\d+$/, '');
// a host name or an IPv4 address: nothing else may reach a command that will run as root
const valid = (v) => v.length <= 253 && /^(?=.*[a-z0-9])[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/i.test(v);

function Command({ text, t, guard }) {
  const [state, setState] = useState('');
  const pre = useRef(null);
  const copy = async () => {
    if (guard && !guard()) return;
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      const range = document.createRange(); range.selectNodeContents(pre.current);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      setState('failed');
    }
    setTimeout(() => setState(''), 2600);
  };
  return (
    <div className="in-cmd">
      <pre ref={pre} tabIndex={0}>{text}</pre>
      <button type="button" onClick={copy} className={state}>{state === 'copied' && <Tick />}<span aria-live="polite">{state ? t[state] : t.copy}</span></button>
    </div>
  );
}

export function Install({ locale = 'en' }) {
  const t = STR[locale];
  const id = useId();
  const [where, setWhere] = useState('server');
  const [raw, setRaw] = useState('');
  const [asked, setAsked] = useState(false); // a copy was tried, or the field was left
  const field = useRef(null);
  // the page mounts after the browser looked for #install: go there once it exists
  useEffect(() => {
    if (window.location.hash === '#install') document.getElementById('install')?.scrollIntoView({ behavior: 'instant' });
  }, []);
  const target = TARGETS[where];
  const os = useOsVersion(); const known = os !== 'unknown';
  const host = clean(raw); const ok = valid(host);
  const shown = ok ? host : 'YOUR-ADDRESS';
  const problem = !asked ? '' : host === '' ? t.missing : ok ? '' : t.invalid;
  const guard = () => { if (!ok) { setAsked(true); field.current.focus(); } return ok; };
  return (
    <Band tone="mist2" id="install">
      <BandHead h2={t.h2} intro={t.intro} />
      <div className="in">
        <div className="in-ask">
          <fieldset>
            <legend>{t.where}</legend>
            {Object.keys(TARGETS).map((k) => (
              <label key={k} className={k === where ? 'is-on' : ''}>
                <input type="radio" name={`${id}w`} checked={k === where} onChange={() => setWhere(k)} />
                <span><b>{t.targets[k][0]}</b>{t.targets[k][1]}</span>
              </label>
            ))}
          </fieldset>
          <div className="in-field">
            <label htmlFor={`${id}a`}>{t.address}</label>
            <input ref={field} id={`${id}a`} value={raw} onChange={(e) => setRaw(e.target.value)} onBlur={() => raw && setAsked(true)}
              placeholder={t.placeholder} autoComplete="off" autoCapitalize="none" spellCheck={false} inputMode="url" aria-invalid={!!problem} aria-describedby={`${id}h`} />
            <p id={`${id}h`} className={problem ? 'in-bad' : ''} role={problem ? 'alert' : undefined}>{problem || t.hint[where]}</p>
          </div>
        </div>
        <ol className="in-steps">
          <li><h3>{t.run[where]}</h3><Command key={where} text={target.command(shown)} t={t} guard={guard} /><p>{t.runNote}{where === 'kubernetes' && ` ${t.kubeNote}`}</p></li>
          <li><h3>{t.openT}</h3><p className="in-url">{ok ? <a href={open(host, target)} target="_blank" rel="noopener noreferrer">{open(host, target)}</a> : open(shown, target)}</p><p>{target.tls ? t.openNote.tls : t.openNote.plain}</p></li>
          <li>
            <h3>{t.osT}</h3><p>{t.osNote}</p>
            <ul className="in-images">
              {IMAGES.map(([k, name]) => (
                <li key={k}><a href={known ? osFile(os, name) : OS_RELEASES}><span><b>{t.images[k][0]}</b>{t.images[k][1]}</span><em>{t.download}</em></a></li>
              ))}
            </ul>
            <p>{known && `${t.osMeta(os.replace(/^v/, ''))} `}<a href="/docs/elchi-os/installation">{t.osGuide}</a></p>
          </li>
          <li>
            <h3>{t.connectT}</h3><p>{t.connectNote}</p>
            <table className="in-answers">
              <thead><tr><th scope="col">{t.asks}</th><th scope="col">{t.give}</th></tr></thead>
              <tbody>
                {[['Controller host', ok ? host : t.typed], ['Controller gRPC port', target.port], ['Use TLS to the controller?', target.tls ? t.yes : t.no], ['Client token', t.token]].map(([q, a]) => (
                  <tr key={q}><th scope="row">{q}</th><td>{a}</td></tr>
                ))}
              </tbody>
            </table>
            {!target.tls && <p>{t.portNote}</p>}
          </li>
        </ol>
      </div>
      <p className="in-foot"><a href={target.docs} className="rl-link">{t.all}<Arrow /></a><span>{t.help} <a href={`${locHref('contact')}?topic=demo#form`}>{t.demo}</a></span></p>
    </Band>
  );
}
