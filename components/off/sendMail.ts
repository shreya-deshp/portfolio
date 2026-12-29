import { site } from '@/lib/site';

/**
 * Emails a note from a visitor to site.email through FormSubmit (formsubmit.co), which turns a plain form post
 * into an email, so they need no mail app and give no address.
 * The post goes into a hidden frame so the visitor stays on the page. FormSubmit then forwards the frame to
 * /sent/, which reports back; anything else counts as not sent.
 * The first ever send only emails an "Activate" link to site.email: press it once.
 */
export function sendMail(fields: Record<string, string>, attachment: File | null, done: (ok: boolean) => void) {
  const frame = document.createElement('iframe');
  const form = document.createElement('form');
  let timer = 0;
  const stop = () => {
    window.clearTimeout(timer);
    window.removeEventListener('message', onMessage);
    frame.remove();
    form.remove();
  };
  const finish = (ok: boolean) => { stop(); done(ok); };
  const onMessage = (e: MessageEvent) => {
    if (e.origin === location.origin && e.source === frame.contentWindow && e.data === 'mail-sent') finish(true);
  };

  frame.name = `mail-${Date.now()}`;
  frame.hidden = form.hidden = true;
  Object.assign(form, { method: 'post', enctype: 'multipart/form-data', action: `https://formsubmit.co/${site.email}`, target: frame.name });
  const add = (name: string, value: string, type = 'hidden') => {
    const input = document.createElement('input');
    Object.assign(input, { type, name, value });
    form.append(input);
    return input;
  };
  for (const [name, value] of Object.entries(fields)) if (value) add(name, value);
  add('_captcha', 'false');
  // Vercel serves public/sent.html at /sent/, and /sent.html is a "not found" page there.
  add('_next', `${location.origin}/sent/`);
  add('_honey', '', 'text');
  if (attachment) {
    const files = new DataTransfer();
    files.items.add(attachment);
    add('attachment', '', 'file').files = files.files;
  }
  document.body.append(frame, form);
  window.addEventListener('message', onMessage);
  timer = window.setTimeout(() => finish(false), 20000);
  form.submit();

  return stop;
}

export function sendDrawing(canvas: HTMLCanvasElement, done: (ok: boolean) => void) {
  // The canvas is see-through, so lay it on the page colour first.
  const picture = document.createElement('canvas');
  picture.width = canvas.width;
  picture.height = canvas.height;
  const c = picture.getContext('2d')!;
  c.fillStyle = '#fffff8';
  c.fillRect(0, 0, picture.width, picture.height);
  c.drawImage(canvas, 0, 0);

  let cancelled = false;
  let stop = () => {};
  picture.toBlob((blob) => {
    if (cancelled) return;
    if (!blob) return done(false);
    stop = sendMail(
      { _subject: 'A drawing from your portfolio', message: 'Someone drew this on your About page.' },
      new File([blob], 'drawing.png', { type: 'image/png' }),
      done,
    );
  }, 'image/png');

  return () => { cancelled = true; stop(); };
}
