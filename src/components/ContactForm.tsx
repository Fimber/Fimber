import { useState, type FormEvent } from 'react';
import { CONTACT_EMAIL } from '../data/site';
import { CONTACT_FORM_ACCESS_KEY, CONTACT_FORM_ENDPOINT } from '../siteConfig';
import { track } from '../lib/analytics';
import Todo from './Todo';

export const FOUND_VIA_OPTIONS = [
  'Google',
  'An AI assistant such as ChatGPT or Perplexity',
  'LinkedIn',
  'Referral',
  'Other',
] as const;

type Status = 'idle' | 'sending' | 'sent' | 'error';

const field =
  'fe-input w-full box-border min-h-14 px-5 py-3.5 rounded-2xl border border-paper/25 bg-card text-paper text-base placeholder:text-dim focus:border-lime focus:outline-none transition-colors';
const labelCls = 'block mb-2 mono text-xs !tracking-[0.08em] text-muted';

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('botcheck')) return;

    const name = String(data.get('name') ?? '');
    const company = String(data.get('company') ?? '');
    const need = String(data.get('need') ?? '');
    const foundVia = String(data.get('found_via') ?? '');
    const subject = `Project inquiry from ${name}${company ? ` (${company})` : ''}`;

    const lead = (method: string) => track('generate_lead', { method, found_via: foundVia, need_length: need.length });

    if (!CONTACT_FORM_ACCESS_KEY) {
      lead('contact_form_mailto');
      const body = [`Name: ${name}`, `Email: ${data.get('email')}`, `Company: ${company}`, `Found me via: ${foundVia}`, '', need].join('\n');
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus('sending');
    data.set('access_key', CONTACT_FORM_ACCESS_KEY);
    data.set('subject', subject);
    data.set('from_name', 'fimberelemuwa.com contact form');
    data.delete('botcheck');
    try {
      const res = await fetch(CONTACT_FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (!res.ok || !json.success) throw new Error('Form service rejected the message');
      lead('contact_form');
      setStatus('sent');
      form.reset();
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div role="status" className="p-8 rounded-3xl bg-lime text-ink">
        <p className="m-0 font-display font-bold text-[28px] leading-[1.1] tracking-[-0.03em]">Thanks. Your message is in.</p>
        <p className="m-0 mt-3 text-lg">I reply within a day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} aria-label="Project inquiry" className="grid gap-5">
      {!CONTACT_FORM_ACCESS_KEY && <Todo>connect the form: add a Web3Forms key to CONTACT_FORM_ACCESS_KEY in src/siteConfig.ts</Todo>}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelCls}>Name</label>
          <input id="cf-name" name="name" type="text" required autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="cf-email" className={labelCls}>Email</label>
          <input id="cf-email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-company" className={labelCls}>Company</label>
          <input id="cf-company" name="company" type="text" autoComplete="organization" className={field} />
        </div>
        <div>
          <label htmlFor="cf-found" className={labelCls}>How did you find me?</label>
          <select id="cf-found" name="found_via" required defaultValue="" className={`${field} cursor-pointer`}>
            <option value="" disabled>Choose one</option>
            {FOUND_VIA_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="cf-need" className={labelCls}>What you need</label>
        <textarea id="cf-need" name="need" required rows={4} className={`${field} resize-y min-h-[140px]`} />
      </div>

      {/* Spam trap: hidden from people, filled in by bots */}
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={status === 'sending'}
          className="fe-btn min-h-14 px-8 rounded-full bg-lime text-ink font-semibold text-base cursor-pointer disabled:opacity-60">
          {status === 'sending' ? 'Sending…' : 'Send'}
        </button>
        {status === 'error' && (
          <p role="alert" className="m-0 text-[#FF9C7A]">
            That did not go through. Email me at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a> instead.
          </p>
        )}
      </div>
    </form>
  );
}
