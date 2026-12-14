import katex from 'katex';
import { katexOptions } from './katexOptions.mjs';

const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Renders text with **bold** and $LaTeX$ as HTML. Use it at build time only: KaTeX is large. */
export function richText(text: string): string {
  return text
    .split(/(\$[^$]+\$)/)
    .map((part) =>
      part.startsWith('$')
        ? katex.renderToString(part.slice(1, -1), katexOptions)
        : escapeHtml(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'),
    )
    .join('');
}
