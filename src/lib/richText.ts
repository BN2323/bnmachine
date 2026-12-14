const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const overline = (letter: string) => `<span class="overline">${letter}</span>`;

/** Turns **bold** and the mean symbols (x̄, ȳ) into markup and escapes everything else. */
export const boldToHtml = (text: string) =>
  escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replaceAll('x\u0304', overline('x'))
    .replaceAll('\u0233', overline('y'));
