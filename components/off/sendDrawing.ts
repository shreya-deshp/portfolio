import { site } from '@/lib/site';

/**
 * Emails a drawing to site.email through FormSubmit (formsubmit.co), which turns a plain form post into an email.
 * The post goes into a hidden frame so the visitor stays on the page. FormSubmit then forwards the frame to
 * /sent.html, which reports back; anything else counts as not sent.
 * The first ever send only emails an "Activate" link to site.email: press it once.
 */
export function sendDrawing(canvas: HTMLCanvasElement, done: (ok: boolean) => void) {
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
    if (e.origin === location.origin && e.source === frame.contentWindow && e.data === 'drawing-sent') finish(true);
  };

  // The canvas is see-through, so lay it on the page colour first.
  const picture = document.createElement('canvas');
  picture.width = canvas.width;
  picture.height = canvas.height;
  const c = picture.getContext('2d')!;
  c.fillStyle = '#fffff8';
  c.fillRect(0, 0, picture.width, picture.height);
  c.drawImage(canvas, 0, 0);

  let cancelled = false;
  picture.toBlob((blob) => {
    if (cancelled) return;
    if (!blob) return finish(false);
    frame.name = `drawing-${Date.now()}`;
    frame.hidden = form.hidden = true;
    Object.assign(form, { method: 'post', enctype: 'multipart/form-data', action: `https://formsubmit.co/${site.email}`, target: frame.name });
    const add = (name: string, value: string, type = 'hidden') => {
      const input = document.createElement('input');
      Object.assign(input, { type, name, value });
      form.append(input);
      return input;
    };
    add('_subject', 'A drawing from your portfolio');
    add('message', 'Someone drew this on your About page.');
    add('_captcha', 'false');
    add('_next', `${location.origin}/sent.html`);
    add('_honey', '', 'text');
    const file = add('attachment', '', 'file');
    const files = new DataTransfer();
    files.items.add(new File([blob], 'drawing.png', { type: 'image/png' }));
    file.files = files.files;
    document.body.append(frame, form);
    window.addEventListener('message', onMessage);
    timer = window.setTimeout(() => finish(false), 20000);
    form.submit();
  }, 'image/png');

  return () => { cancelled = true; stop(); };
}
