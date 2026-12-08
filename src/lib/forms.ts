// Formular-Logik (Browser). Zwei Arten:
//
// <form data-form="pilot-hersteller" data-lead data-next="/danke/?von=hersteller"
//       data-track-fields="motive,plan">
//   → sendet alle Felder als JSON an /api/lead (D1), feuert lead_submit mit den genannten Feldern
//     als Eigenschaften und leitet auf data-next weiter.
//
// <form data-form="newsletter" data-newsletter data-source="footer">
//   → Fake Door: sendet NICHTS, speichert die Adresse nicht, feuert newsletter_submit und zeigt
//     den Hinweis aus dem <template data-done> im Formular an.

import { carry, context, track, utm } from './track';

function fieldsOf(form: HTMLFormElement): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  new FormData(form).forEach((value, key) => {
    if (typeof value !== 'string') return;
    const prev = out[key];
    if (prev === undefined) out[key] = value;
    else out[key] = Array.isArray(prev) ? [...prev, value] : [prev, value];
  });
  return out;
}

function setBusy(form: HTMLFormElement, busy: boolean) {
  form.querySelectorAll<HTMLButtonElement>('button[type=submit]').forEach((b) => (b.disabled = busy));
  form.toggleAttribute('aria-busy', busy);
}

function showError(form: HTMLFormElement, msg: string) {
  let el = form.querySelector<HTMLElement>('[data-error]');
  if (!el) {
    el = document.createElement('p');
    el.dataset.error = '';
    el.className = 'form-error';
    el.setAttribute('role', 'alert');
    form.appendChild(el);
  }
  el.textContent = msg;
}

function initLead(form: HTMLFormElement) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    setBusy(form, true);
    const fields = fieldsOf(form);
    const { website, ...rest } = fields;
    const ctx = context();
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form: form.dataset.form,
          segment: ctx.segment,
          variant: ctx.variant ?? null,
          page: location.pathname,
          utm: utm(),
          website,
          fields: rest,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      setBusy(form, false);
      showError(form, 'Das hat leider nicht geklappt. Bitte versuchen Sie es in einem Moment noch einmal.');
      return;
    }
    const props: Record<string, string> = { form: form.dataset.form! };
    for (const key of (form.dataset.trackFields || '').split(',').filter(Boolean)) {
      const v = rest[key];
      if (v !== undefined) props[key] = Array.isArray(v) ? v.join('|') : v;
    }
    const next = form.dataset.next;
    track('lead_submit', props, () => {
      if (next) location.href = carry(next);
    });
  });
}

function initNewsletter(form: HTMLFormElement) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    track('newsletter_submit', { source_page: form.dataset.source || location.pathname });
    // Adresse sofort verwerfen: Formular leeren, Hinweis einblenden.
    form.reset();
    const tpl = form.querySelector<HTMLTemplateElement>('template[data-done]');
    if (tpl) form.replaceChildren(tpl.content.cloneNode(true));
  });
}

function init() {
  document.querySelectorAll<HTMLFormElement>('form[data-lead]').forEach(initLead);
  document.querySelectorAll<HTMLFormElement>('form[data-newsletter]').forEach(initNewsletter);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
