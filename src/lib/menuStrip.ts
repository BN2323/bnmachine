/** Slides a sideways-scrolling menu until the link is in the middle. The page itself does not move. */
export function centreLink(link: HTMLElement, behavior: ScrollBehavior = 'auto') {
  const strip = link.closest('ul, ol');
  if (!strip) return;
  const [a, b] = [link.getBoundingClientRect(), strip.getBoundingClientRect()];
  const left = strip.scrollLeft + (a.left + a.width / 2) - (b.left + b.width / 2);
  strip.scrollTo({ left, behavior });
}
