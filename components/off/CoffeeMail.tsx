'use client';
import { useRef, type FormEvent } from 'react';
import { site } from '@/lib/site';

/** A pop-up note about a coffee shop. It hands the message to Gmail or the visitor's mail app to send. */
export function CoffeeMail() {
  const dialog = useRef<HTMLDialogElement>(null);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const field = (k: string) => String(data.get(k) ?? '').trim();
    const subject = `Coffee shop tip: ${field('shop')}`;
    const body = [`You should try ${field('shop')}.`, field('why'), field('from')].filter(Boolean).join('\n\n');
    const q = new URLSearchParams({ view: 'cm', fs: '1', to: site.email, su: subject, body });
    const how = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
    if (how === 'gmail') window.open(`https://mail.google.com/mail/?${q}`, '_blank', 'noopener,width=600,height=640');
    else window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <>
      <p><button type="button" className="mail-open" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Know a good coffee shop? Send it my way →</button></p>
      <dialog ref={dialog} className="help mail" aria-labelledby="mail-title" onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
        <div>
          <h2 id="mail-title">Send me a coffee shop</h2>
          <form onSubmit={send}>
            <label>Coffee shop<input name="shop" required autoComplete="off" placeholder="Name and city" /></label>
            <label>What should I get?<textarea name="why" rows={3} placeholder="Your favorite order, the vibe..." /></label>
            <label>Your name<input name="from" autoComplete="name" placeholder="Optional" /></label>
            <div className="sends">
              <button type="submit" className="play" value="gmail">Send with Gmail</button>
              <button type="submit" className="chip" value="app">Use my mail app</button>
            </div>
          </form>
          <p className="muted">Or write to {site.email}</p>
          <button type="button" className="close" onClick={() => dialog.current?.close()}>Close <kbd>Esc</kbd></button>
        </div>
      </dialog>
    </>
  );
}
