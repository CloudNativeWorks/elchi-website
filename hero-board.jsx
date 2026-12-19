import { useEffect, useId, useMemo, useRef, useState } from 'react';
import './hero-board.css';
import { AI_APPS, AI_MODELS, AI_START, AI_STEPS, APIS, ATTACKS, GSLB_STEPS, MOVES, PROBES, REASONS, SERVICES, SITE_DOWN, SITES, TRAFFIC_START, TRAFFIC_STEPS } from './hero-data.js';

/* The hero's board: recordings of Elchi's demo environment played back, a tab a product. Every view
   has one build: a deep tile (the total over time) above two white ones (what it is made of). The
   server renders the first view's whole period (the first paint, and what reduced motion keeps); in
   the browser it then runs from its start while the board is on screen. Plain HTML and SVG, no
   video and no canvas. */

const STR = {
  en: {
    num: 'en-US', perFirst: false, perMin: 'a minute', perSec: 'a second', minutes: 'minutes', pause: 'Pause the replay', play: 'Play the replay',
    tabs: { traffic: 'Traffic and WAF', ai: 'AI Gateway', api: 'API Discovery', gslb: 'GSLB' }, tabsLabel: 'What Elchi shows',
    source: "Recorded in Elchi's demo environment, December 2026.",
    traffic: {
      total: 'requests', services: { catalogue: 'Catalogue', payments: 'Payments', cart: 'Cart', orders: 'Orders' },
      stopped: 'turned away at the door', failed: (s) => `errors, mostly in ${s}`,
      reasons: { attacks: 'Attack patterns', keys: 'Wrong or missing keys', bots: 'Scanners and bad bots', rate: 'Too many requests' },
      kinds: { guessing: 'Password guessing', flood: 'Request flood', scan: 'Scan for weak spots' },
    },
    ai: {
      total: 'AI requests', tokens: 'tokens, model by model', apps: 'apps, each with its own key',
      names: { checkout: 'Checkout', support: 'Support desk', catalogue: 'Catalogue texts', mobile: 'Mobile app', merch: 'Merchandising agents' },
    },
    api: {
      total: 'APIs found in live traffic', calls: 'Calls', access: { key: 'Needs a key', open: 'Open', changes: 'Open, changes data' },
      open: 'change data without a key', probes: 'tries at the wrong doors',
      doors: { random: 'Made-up paths', admin: 'Admin pages', files: 'System files', settings: 'Settings files' },
    },
    gslb: {
      total: 'visits, two sites, one switched off', down: 'Site A switched off', sites: { a: 'Site A', b: 'Site B', none: 'No answer' },
      answered: 'visits answered', moved: 'seconds, and every visitor was on site B',
      moves: { left: 'Site A left out of new answers', moved: 'The last visitor moved', back: 'Site A in use again after its return' }, s: ' s',
    },
  },
  tr: {
    num: 'tr-TR', perFirst: true, perMin: 'dakikada', perSec: 'saniyede', minutes: 'dakika', pause: 'Oynatmayı durdur', play: 'Oynat',
    tabs: { traffic: 'Trafik ve WAF', ai: 'AI Gateway', api: 'API Discovery', gslb: 'GSLB' }, tabsLabel: 'Elchi neler gösterir',
    source: "Elchi'nin demo ortamında kaydedildi, Aralık 2026.",
    traffic: {
      total: 'istek', services: { catalogue: 'Katalog', payments: 'Ödemeler', cart: 'Sepet', orders: 'Siparişler' },
      stopped: 'kapıdan geri çevrildi', failed: (s) => `hata, çoğu ${s} servisinde`,
      reasons: { attacks: 'Saldırı kalıpları', keys: 'Yanlış ya da eksik anahtar', bots: 'Tarayıcılar ve kötü botlar', rate: 'Aşırı istek' },
      kinds: { guessing: 'Parola denemesi', flood: 'İstek seli', scan: 'Açık arayan tarama' },
    },
    ai: {
      total: 'AI isteği', tokens: 'token, modellere göre', apps: 'uygulama, her birinin kendi anahtarı var',
      names: { checkout: 'Ödeme sayfası', support: 'Destek masası', catalogue: 'Katalog metinleri', mobile: 'Mobil uygulama', merch: 'Satış ajanları' },
    },
    api: {
      total: 'API canlı trafikte bulundu', calls: 'Çağrı', access: { key: 'Anahtar ister', open: 'Açık', changes: 'Açık, veri değiştirir' },
      open: 'tanesi anahtarsız veri değiştiriyor', probes: 'kez yanlış kapı denendi',
      doors: { random: 'Uydurma yollar', admin: 'Yönetim sayfaları', files: 'Sistem dosyaları', settings: 'Ayar dosyaları' },
    },
    gslb: {
      total: 'ziyaret, iki merkez, biri kapatıldı', down: 'A merkezi kapalı', sites: { a: 'A merkezi', b: 'B merkezi', none: 'Yanıt yok' },
      answered: 'ziyaret yanıtlandı', moved: 'saniyede bütün ziyaretçiler B merkezinde',
      moves: { left: 'A merkezi yeni yanıtlardan çıktı', moved: 'Son ziyaretçi de geçti', back: 'A merkezi dönünce yeniden kullanımda' }, s: ' sn',
    },
  },
};

export const heroSource = (locale) => STR[locale].source;

const sum = (a, to = a.length) => { let s = 0; for (let k = 0; k < to; k++) s += a[k]; return s; };
const mss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/* A view: how long it is and its clock. steps: values recorded, step: minutes (seconds) each covers. */
const VIEWS = {
  traffic: { steps: TRAFFIC_STEPS, start: TRAFFIC_START, step: 5, axis: [0, 12, 24, 36] },
  ai: { steps: AI_STEPS, start: AI_START, step: 5, axis: [1, 5, 9, 13] },
  api: { steps: TRAFFIC_STEPS, start: TRAFFIC_START, step: 5 },
  // step in seconds: its clock runs from 0:00
  gslb: { steps: GSLB_STEPS, start: 0, step: 5, seconds: true, axis: [0, 12, 24, 36, 48] },
};
const HOLD_MS = 4500;  // the whole period, before it runs (again)
const RUN_MS = 15000;  // one run, whatever the view's length

function useReplay(ref, steps) {
  const [i, setI] = useState(steps);
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    setOn(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  useEffect(() => {
    if (!on || !seen) return undefined;
    const id = setTimeout(() => setI((x) => (x >= steps ? 1 : x + 1)), i >= steps ? HOLD_MS : RUN_MS / steps);
    return () => clearTimeout(id);
  }, [i, on, seen, steps]);
  return { i: Math.min(i, steps), on, toggle: () => setOn((x) => !x), show: setI };
}

/* Series stacked over time; what is still to come stays faint. `perUnit`: values per head label. */
function Chart({ series, view, i, h, max, ticks, t, fmt, children }) {
  const { steps } = view;
  const { layers, total } = useMemo(() => {
    const acc = Array(steps).fill(0); const top = max * view.step;
    const x = (k) => (k / (steps - 1)) * 1000; const y = (v) => h - (v / top) * h;
    const curve = (pts) => pts.map(([px, py], k) => {
      if (!k) return `${px.toFixed(1)} ${py.toFixed(1)}`;
      const [qx, qy] = pts[k - 1]; const m = ((qx + px) / 2).toFixed(1);
      return `C${m} ${qy.toFixed(1)} ${m} ${py.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
    }).join('');
    const layers = series.map((s) => {
      const low = acc.map((v, k) => [x(k), y(v)]);
      s.n.forEach((v, k) => { acc[k] += v; });
      const up = acc.map((v, k) => [x(k), y(v)]);
      return <path key={s.id} d={`M${curve(up)}L${curve(low.reverse())}Z`} fill={s.color} />;
    });
    return { layers, total: acc };
  }, [series, steps, h, max, view.step]);
  const at = ((i - 1) / (steps - 1)) * 100;
  const rate = fmt(total[i - 1] / view.step); const per = view.seconds ? t.perSec : t.perMin;
  return (
    <div className="hb-chart" aria-hidden="true">
      <div className="hb-plot" style={{ height: h }}>
        {ticks.map((v) => <span key={v} className="hb-grid" style={{ bottom: `${(v / max) * 100}%` }}><i>{fmt(v)}</i></span>)}
        <svg viewBox={`0 0 1000 ${h}`} preserveAspectRatio="none">
          <g className="hb-next">{layers}</g>
          <g className="hb-past" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>{layers}</g>
        </svg>
        <span className="hb-head" style={{ left: `${at}%` }}>
          <b style={{ transform: `translate(${-at}%, -4px)` }}>{t.perFirst ? `${per} ${rate}` : `${rate} ${per}`}</b>
        </span>
      </div>
      {children}
      <div className="hb-axis">{view.axis.map((k) => <span key={k} style={{ left: `${(k / steps) * 100}%`, transform: `translateX(${-(k / steps) * 100}%)` }}>{(view.seconds ? mss : hhmm)(view.start + k * view.step)}</span>)}</div>
    </div>
  );
}

/* the attacks on the chart's clock, one lane a kind; a kind that came back is named inside its
   first run (beside it the next run would be in the way), the others after theirs */
const minute = (t) => { const [h, m] = t.split(':').map(Number); return ((h * 60 + m - TRAFFIC_START) / (TRAFFIC_STEPS * 5)) * 100; };
const LANES = ['guessing', 'scan', 'flood'].map((kind) => ({ kind, runs: ATTACKS.filter((a) => a.kind === kind) }));
function Attacks({ i, names }) {
  const now = (i / TRAFFIC_STEPS) * 100;
  return (
    <ul className="hb-lanes">
      {LANES.map(({ kind, runs }) => (
        <li key={kind}>
          {runs.map((a) => {
            const from = minute(a.at); const to = Math.min(minute(a.end), now);
            return to > from && <span key={a.at} className={`hb-run${now < minute(a.end) ? ' is-on' : ''}`} style={{ left: `${from}%`, width: `${to - from}%` }} />;
          })}
          {now > minute(runs[0].at) && <b style={{ left: `${runs.length > 1 ? minute(runs[0].at) : Math.min(now, minute(runs[0].end))}%` }}>{names[kind]}</b>}
        </li>
      ))}
    </ul>
  );
}

function Down({ i, name }) {
  const at = (k) => (k / GSLB_STEPS) * 100;
  return (
    <ul className="hb-lanes"><li>
      {i > SITE_DOWN.from && <span className={`hb-run${i < SITE_DOWN.to ? ' is-on' : ''}`} style={{ left: `${at(SITE_DOWN.from)}%`, width: `${at(Math.min(i, SITE_DOWN.to) - SITE_DOWN.from)}%` }} />}
      {i > SITE_DOWN.from && <b style={{ left: `${at(Math.min(i, SITE_DOWN.to))}%` }}>{name}</b>}
    </li></ul>
  );
}

const Key = ({ series, names }) => <ul className="hb-key">{series.map((s) => <li key={s.id}><i style={{ background: s.color }} />{names[s.id]}</li>)}</ul>;

/* a total and what it is made of, each part against the largest; rows keep the whole period's
   order, so they never swap while it runs */
function Parts({ tone, total, label, rows, i, fmt, inOrder }) {
  const list = rows.map((r) => ({ ...r, now: sum(r.n, i), all: sum(r.n) }));
  if (!inOrder) list.sort((a, b) => b.all - a.all);
  const top = Math.max(...list.map((r) => r.all));
  return (
    <div className={`hb-tile hb-parts${tone ? ` hb-${tone}` : ''}`}>
      <p className="hb-count"><b>{total ?? fmt(list.reduce((a, r) => a + r.now, 0))}</b>{label}</p>
      <ul>{list.map((r) => <li key={r.name}><span>{r.name}</span><b>{fmt(r.now)}</b><i><i style={{ transform: `scaleX(${r.now / top})` }} /></i></li>)}</ul>
    </div>
  );
}

const named = (list, names) => list.map((x) => ({ name: names[x.id], n: x.n }));
const worst = [...SERVICES].sort((a, b) => sum(b.e) - sum(a.e))[0].id;
const TOP_APIS = APIS.slice(0, 8);

export function HeroBoard({ locale = 'en' }) {
  const t = STR[locale];
  const ref = useRef(null);
  const id = useId();
  const [tab, setTab] = useState('traffic');
  const view = VIEWS[tab];
  const { i, on, toggle, show } = useReplay(ref, view.steps);
  const fmt = (n) => Math.round(n).toLocaleString(t.num);
  const ids = Object.keys(VIEWS);
  const go = (k) => { setTab(k); show(VIEWS[k].steps); }; // a view opens on its whole period
  const keys = (e) => {
    const to = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!to) return;
    const k = ids[(ids.indexOf(tab) + to + ids.length) % ids.length]; go(k); document.getElementById(`${id}${k}`).focus();
  };
  const all = (list) => list.reduce((a, s) => a + sum(s.n, i), 0);
  const total = { traffic: () => all(SERVICES) + all(REASONS), ai: () => all(AI_APPS), api: () => APIS.length, gslb: () => all(SITES) }[tab]();

  return (
    <div className="hb" ref={ref} style={{ '--step': `${RUN_MS / view.steps}ms` }}>
      <div className="hb-tabs" role="tablist" aria-label={t.tabsLabel} onKeyDown={keys}>
        {ids.map((k) => <button key={k} id={`${id}${k}`} type="button" role="tab" aria-selected={k === tab} aria-controls={`${id}p`} tabIndex={k === tab ? 0 : -1} onClick={() => go(k)}>{t.tabs[k]}</button>)}
      </div>
      <div className="hb-view" role="tabpanel" id={`${id}p`} aria-labelledby={`${id}${tab}`} key={tab}>
        <div className="hb-tile hb-deep">
          <header>
            <p className="hb-total"><b>{fmt(total)}</b> {t[tab].total}</p>
            <span className="hb-clock">
              <button type="button" onClick={toggle} aria-label={on ? t.pause : t.play}>
                <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">{on ? <path d="M9 6v12M15 6v12" /> : <path d="M8 5.5v13l10-6.5Z" />}</svg>
              </button>
              <b>{(view.seconds ? mss : hhmm)(view.start + i * view.step)}</b> {view.seconds ? t.minutes : 'UTC'}
            </span>
          </header>
          {tab === 'traffic' && <>
            <Chart series={SERVICES} view={view} i={i} h={172} max={1120} ticks={[300, 600, 900]} t={t} fmt={fmt}><Attacks i={i} names={t.traffic.kinds} /></Chart>
            <Key series={SERVICES} names={t.traffic.services} />
          </>}
          {tab === 'ai' && <>
            <Chart series={AI_APPS} view={view} i={i} h={205} max={150} ticks={[40, 80, 120]} t={t} fmt={fmt} />
            <Key series={AI_APPS} names={t.ai.names} />
          </>}
          {tab === 'gslb' && <>
            <Chart series={SITES} view={view} i={i} h={212} max={72} ticks={[20, 40, 60]} t={t} fmt={fmt}><Down i={i} name={t.gslb.down} /></Chart>
            <Key series={SITES} names={t.gslb.sites} />
          </>}
          {tab === 'api' && (
            <table className="hb-apis"><tbody>
              {TOP_APIS.map((a) => (
                <tr key={a.method + a.path}>
                  <td className="hb-m">{a.method}</td><th scope="row">{a.path}</th>
                  <td className="hb-bar" aria-hidden="true"><i><i style={{ transform: `scaleX(${sum(a.n, i) / sum(APIS[0].n)})` }} /></i></td>
                  <td className="hb-n">{fmt(sum(a.n, i))}</td><td className="hb-a"><span className={`is-${a.access}`}>{t.api.access[a.access]}</span></td>
                </tr>
              ))}
            </tbody></table>
          )}
        </div>
        {tab === 'traffic' && <>
          <Parts tone="coral" label={t.traffic.stopped} rows={named(REASONS, t.traffic.reasons)} i={i} fmt={fmt} />
          <Parts label={t.traffic.failed(t.traffic.services[worst])} rows={SERVICES.map((s) => ({ name: t.traffic.services[s.id], n: s.e }))} i={i} fmt={fmt} />
        </>}
        {tab === 'ai' && <>
          <Parts tone="ochre" label={t.ai.tokens} rows={AI_MODELS} i={i} fmt={fmt} />
          <Parts total={AI_APPS.length} label={t.ai.apps} rows={named(AI_APPS, t.ai.names)} i={i} fmt={fmt} />
        </>}
        {tab === 'api' && <>
          <Parts total={APIS.filter((a) => a.access === 'changes').length} label={t.api.open} rows={APIS.filter((a) => a.access === 'changes').map((a) => ({ name: `${a.method} ${a.path}`, n: a.n }))} i={i} fmt={fmt} />
          <Parts tone="coral" label={t.api.probes} rows={named(PROBES, t.api.doors)} i={i} fmt={fmt} />
        </>}
        {tab === 'gslb' && <>
          <Parts total={24} label={t.gslb.moved} rows={named(MOVES, t.gslb.moves)} i={i} fmt={(n) => (n ? fmt(n) + t.gslb.s : '')} inOrder />
          <Parts total={fmt(sum(SITES[0].n, i) + sum(SITES[1].n, i))} label={t.gslb.answered} rows={named(SITES, t.gslb.sites)} i={i} fmt={fmt} />
        </>}
      </div>
    </div>
  );
}
