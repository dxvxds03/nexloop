// Tracking-Helfer (läuft im Browser). Einzige Stelle, über die Events an Plausible gehen.
//
// - Ohne Cookies und ohne localStorage/sessionStorage: A/B-Variante und UTM-Parameter wandern als
//   URL-Parameter durch interne Links (siehe Plan, Tracking-Konzept).
// - In Vorschau-Builds (html[data-env="preview"]) wird nichts gesendet, nur in der Konsole geloggt.
//
// Markup-Konventionen (keine eigenen Listener in Seiten nötig):
//   data-cta="hersteller-hero-pilot" [data-cta-pos="hero"]  → cta_click
//   data-plan="stufe-2"                                       → plan_click
//   data-event="name" data-props='{"k":"v"}'                  → beliebiges Event aus dem Messplan
//   <form data-form="pilot-hersteller">                       → form_start beim ersten Eingabefeld
//   <article data-article="slug">                             → article_read bei 75 % Scrolltiefe
//   <section data-track-view="pricing_view">                  → Event, sobald der Bereich sichtbar ist

type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: ((name: string, opts?: { props?: Props; callback?: () => void }) => void) & {
      q?: unknown[];
    };
    __nxv?: string;
  }
}

const html = document.documentElement;
const isProduction = html.dataset.env === 'production';
const KEEP_PARAMS = ['v', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export function context(): Props {
  const p: Props = { segment: html.dataset.segment || 'allgemein' };
  if (window.__nxv) p.variant = window.__nxv;
  return p;
}

export function track(name: string, props: Props = {}, callback?: () => void): void {
  const all = { ...context(), ...props };
  if (isProduction && typeof window.plausible === 'function') {
    window.plausible(name, { props: all, callback });
    // Falls Plausible blockiert ist, trotzdem weiterleiten.
    if (callback) setTimeout(callback, 600);
  } else {
    console.info('[nexloop track]', name, all);
    callback?.();
  }
}

/** UTM-Parameter der aktuellen URL (für Formulare, die in D1 landen). */
export function utm(): Record<string, string> {
  const out: Record<string, string> = {};
  const q = new URLSearchParams(location.search);
  for (const k of KEEP_PARAMS) if (k.startsWith('utm_') && q.get(k)) out[k] = q.get(k)!;
  return out;
}

/** Hängt Variante und UTM-Parameter an einen internen Link an. */
export function carry(href: string): string {
  const url = new URL(href, location.href);
  if (url.origin !== location.origin) return href;
  const q = new URLSearchParams(location.search);
  for (const k of KEEP_PARAMS) {
    const v = q.get(k);
    if (v && !url.searchParams.has(k)) url.searchParams.set(k, v);
  }
  return url.pathname + url.search + url.hash;
}

function parseProps(el: Element): Props {
  const raw = el.getAttribute('data-props');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function init() {
  // 1) Interne Links tragen Variante und UTM weiter.
  if (KEEP_PARAMS.some((k) => new URLSearchParams(location.search).has(k))) {
    document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]').forEach((a) => {
      a.href = carry(a.getAttribute('href')!);
    });
  }

  // 2) Klicks auf CTAs, Tarife und generische Events.
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest('[data-cta],[data-plan],[data-event]');
    if (!el) return;
    if (el.hasAttribute('data-cta')) {
      track('cta_click', {
        cta_id: el.getAttribute('data-cta')!,
        position: el.getAttribute('data-cta-pos') || 'inline',
        ...parseProps(el),
      });
    }
    if (el.hasAttribute('data-plan')) track('plan_click', { plan: el.getAttribute('data-plan')!, ...parseProps(el) });
    if (el.hasAttribute('data-event')) track(el.getAttribute('data-event')!, parseProps(el));
  });

  // 3) form_start: einmal pro Formular beim ersten Eingabefeld.
  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form) => {
    form.addEventListener('focusin', () => track('form_start', { form: form.dataset.form! }), { once: true });
  });

  // 4) Sichtbarkeits-Events (z. B. pricing_view) und Lesetiefe von Artikeln.
  const seen = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target as HTMLElement;
        seen.unobserve(el);
        if (el.dataset.trackView) track(el.dataset.trackView, parseProps(el));
        if (el.dataset.articleEnd) track('article_read', { article: el.dataset.articleEnd });
      }
    },
    { threshold: 0.4 },
  );
  document.querySelectorAll('[data-track-view]').forEach((el) => seen.observe(el));
  document.querySelectorAll<HTMLElement>('article[data-article]').forEach((article) => {
    // Unsichtbarer Marker bei 75 % der Artikelhöhe.
    const marker = document.createElement('span');
    marker.dataset.articleEnd = article.dataset.article!;
    marker.style.cssText = 'position:absolute;left:0;width:1px;height:1px;top:75%';
    if (getComputedStyle(article).position === 'static') article.style.position = 'relative';
    article.appendChild(marker);
    seen.observe(marker);
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
