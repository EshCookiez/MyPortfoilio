/**
 * The styles once more, for browsers that can't ask how wide the page is (container queries): Safari 15, on iPhones that stop
 * at iOS 15 and on older Macs. They would show a phone the layout of a big screen. The page is always as wide as the window,
 * so for them every rule can ask the window. Only they load this file (see after-build.ts).
 */
export function forOldBrowsers(css: string) {
  const old = css
    .replace(/@container \(([^)]+)\)/g, (_, width: string) => `@media ${askTheWindow(width)}`)
    .replace(/container-type:[^;}]+;?/g, '')
    .replace(/(\d)cqw/g, '$1vw');
  return `${old}${byHand}`;
}

/** What has no translation. */
const byHand = `
/* They don't know overflow: clip either. With "hidden" on .site, the header would no longer stay at the top. */
html{overflow-x:hidden}
.hero,.section,.footer,.shot{overflow:hidden}
/* The layers of a picture have one shape, so each can fill the frame by itself. */
.scene,.scene.wide{left:0;top:0;width:100%;height:100%;aspect-ratio:auto;perspective:1200px}
.scene img{object-position:calc(var(--x)*100%) calc(var(--y)*100%)}
`;

/** "34rem < width <= 70rem" is from the same year as container queries. The hundredth stands for "wider than". */
function askTheWindow(width: string) {
  const range = /^(?:([\d.]+)rem ?< ?)?width(?: ?<= ?([\d.]+)rem)?$|^width ?> ?([\d.]+)rem$/.exec(width);
  if (!range) {
    if (/^(min|max)-width: ?[\d.]+rem$/.test(width)) return `(${width})`;
    throw new Error(`@container (${width}) is written in a way that scripts/old-browsers.ts doesn't know.`);
  }
  const [, over = range[3], upTo] = range;
  return [over && `(min-width:${Number(over) + 0.01}rem)`, upTo && `(max-width:${upTo}rem)`].filter(Boolean).join(' and ');
}
