import { useState, type FormEvent } from 'react';
import { CONTACT_EMAIL } from '../data/site';
import { CONTACT_FORM_ACCESS_KEY, CONTACT_FORM_ENDPOINT } from '../siteConfig';
import { track } from '../lib/analytics';

/** Emails each signup to the contact form's inbox. It does not keep a subscriber list. */
export default function SubscribeForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(e.currentTarget);
    if (data.get('botcheck')) return;
    data.delete('botcheck');
    data.set('access_key', CONTACT_FORM_ACCESS_KEY);
    data.set('subject', 'New blog subscriber');
    data.set('from_name', 'fimberelemuwa.com newsletter');
    data.set('message', `${data.get('email')} wants to hear about new posts.`);

    setStatus('sending');
    try {
      const res = await fetch(CONTACT_FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (!res.ok || !json.success) throw new Error('Form service rejected the signup');
      track('newsletter_signup');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div role="status">
        <p className="m-0 font-display font-bold text-[28px] leading-[1.1] tracking-[-0.03em]">You're on the list.</p>
        <p className="m-0 mt-3 text-lg">I'll email you when a new post is out.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} aria-label="Newsletter signup" className="flex flex-col gap-3">
      <label htmlFor="fe-email" className="mono text-xs">Email address</label>
      <div className="flex flex-wrap gap-2.5">
        <input id="fe-email" name="email" className="fe-field flex-[1_1_220px] min-h-14 px-5 rounded-full border-[1.5px] border-ink bg-transparent text-ink text-base placeholder:text-ink/70 box-border"
          type="email" required autoComplete="email" placeholder="you@company.com" />
        <button type="submit" disabled={status === 'sending'}
          className="fe-btn min-h-14 px-7 rounded-full bg-ink text-paper font-semibold text-base cursor-pointer disabled:opacity-60">
          {status === 'sending' ? 'Sending…' : 'Subscribe'}
        </button>
      </div>
      {/* Spam trap: hidden from people, filled in by bots */}
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {status === 'error' && (
        <p role="alert" className="m-0 font-medium">
          That did not go through. Try again, or email me at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>.
        </p>
      )}
    </form>
  );
}
