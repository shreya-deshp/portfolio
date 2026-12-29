'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { site } from '@/lib/site';
import { sendMail } from './sendMail';

/** A pop-up note about a coffee shop, sent from the page itself so nobody has to say who they are. */
export function CoffeeMail() {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<(() => void) | null>(null);
  const [state, setState] = useState<'ready' | 'sending' | 'sent' | 'failed'>('ready');
  useEffect(() => () => cancel.current?.(), []);

  const open = () => {
    setState((s) => (s === 'sending' ? s : 'ready'));
    dialog.current?.showModal();
  };

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === 'sending') return;
    const form = e.currentTarget, data = new FormData(form);
    const field = (k: string) => String(data.get(k) ?? '').trim();
    const shop = field('shop');
    if (!shop) return;
    setState('sending');
    cancel.current = sendMail(
      { _subject: `Coffee shop tip: ${shop}`, 'Coffee shop': shop, 'What to get': field('why'), From: field('from') || 'Anonymous' },
      null,
      (ok) => { setState(ok ? 'sent' : 'failed'); if (ok) form.reset(); },
    );
  };

  return (
    <>
      <p><button type="button" className="mail-open" aria-haspopup="dialog" onClick={open}>Know a good coffee shop? Send it my way →</button></p>
      <dialog ref={dialog} className="help mail" aria-labelledby="mail-title" onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
        <div>
          <h2 id="mail-title">Send me a coffee shop</h2>
          <form onSubmit={send}>
            <label>Coffee shop<input name="shop" required autoComplete="off" placeholder="Name and city" /></label>
            <label>What should I get?<textarea name="why" rows={3} placeholder="Your favorite order, the vibe..." /></label>
            <label>Your name<input name="from" autoComplete="off" placeholder="Optional, or stay anonymous" /></label>
            <div className="sends">
              <button type="submit" className="play" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send it'}</button>
              <span role="status">{state === 'sent' ? 'Sent, thank you!' : state === 'failed' ? 'That didn’t go through. Try again in a bit.' : ''}</span>
            </div>
          </form>
          <p className="muted">Or write to {site.email}</p>
          <button type="button" className="close" onClick={() => dialog.current?.close()}>Close <kbd>Esc</kbd></button>
        </div>
      </dialog>
    </>
  );
}
