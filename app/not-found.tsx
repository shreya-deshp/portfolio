'use client';
import { Frame } from '@/components/Frame';

export default function NotFound() {
  return (
    <Frame kind="prose">
      <h1 className="title" tabIndex={-1}>You took a wrong turn.</h1>
      <p>That page isn’t here. Press <kbd>H</kbd> for home or <kbd>W</kbd> for UX design.</p>
    </Frame>
  );
}
