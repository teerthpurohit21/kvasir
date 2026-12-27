// Looks at the page that is open and lists what a machine can be sure about. It changes nothing and sends nothing.
//   Playwright:  await page.evaluate(fs.readFileSync('<this file>', 'utf8'))
//   By hand:     paste it into the browser's console.
// Run it on each screen at desktop and at phone width. Every line is fixed, or explained in one sentence.
(() => {
  const out = new Set(), seen = {};
  const root = document.documentElement;
  // Text that is there for screen readers only is clipped away until it gets focus.
  const isClipped = (s) => /^inset\((50|100)%/.test(s.clipPath) || /^rect\((0px|1px),? (0px|1px)/.test(s.clip);
  const visible = (e) => e.checkVisibility() && e.getClientRects().length > 0 && !isClipped(getComputedStyle(e));
  const words = (e) => (e.innerText ?? e.textContent ?? '').trim(); // SVG elements have no innerText
  const tag = (e) => `${e.tagName.toLowerCase()} "${(words(e) || e.value || '').replace(/\s+/g, ' ').slice(0, 40)}"`;
  const isTouch = matchMedia('(pointer: coarse)').matches || innerWidth < 600;
  const smallest = isTouch ? 44 : 24;
  // Room around a small link is often added with an invisible ::after.
  const reach = (e, side) => {
    const extra = getComputedStyle(e, '::after');
    const own = e.getBoundingClientRect()[side];
    return extra.content !== 'none' && extra.position === 'absolute' ? Math.max(own, parseFloat(extra[side]) || 0) : own;
  };
  // A link inside a sentence may be small. One that stands alone, such as a figure, may not.
  const isInSentence = (e) =>
    getComputedStyle(e).display === 'inline' && words(e.parentElement) !== words(e);

  if (root.scrollWidth > root.clientWidth) out.add(`page scrolls sideways by ${root.scrollWidth - root.clientWidth}px`);

  for (const e of document.querySelectorAll('body *')) {
    if (!visible(e)) continue;
    const s = getComputedStyle(e);
    if (e.scrollWidth > e.clientWidth + 1 && ['hidden', 'clip'].includes(s.overflowX) && e.clientWidth > 1 && !e.title && words(e))
      out.add(`cut off, no title: ${tag(e)}`);
    if (!e.matches('button, a[href], input, select, textarea, [role=button]')) continue;
    const name = (!e.matches('input, select, textarea') && words(e)) || e.ariaLabel || e.title || e.labels?.length ||
      e.getAttribute('aria-labelledby') || e.querySelector('img[alt]:not([alt=""])') ||
      (e.matches('input[type=submit], input[type=button]') && e.value);
    if (!name) out.add(`no accessible name: ${e.outerHTML.slice(0, 80)}`);
    // A checkbox or radio is as large as the label around it.
    const target = e.matches('input[type=checkbox], input[type=radio]') ? (e.closest('label') ?? e) : e;
    const [width, height] = [reach(target, 'width'), reach(target, 'height')];
    if (e.clientWidth !== 1 && !isInSentence(e) && (width < 24 || height < smallest))
      out.add(`target ${Math.round(width)}x${Math.round(height)}, needs ${smallest}: ${tag(e)}`);
    if (e.matches('button') && !e.closest('tr, li, [role=row]') && words(e))
      (seen[words(e)] ??= []).push(e);
  }
  for (const [text, all] of Object.entries(seen)) if (all.length > 1) out.add(`${all.length} buttons say "${text}"`);

  // Amounts under each other line up on the right, or their size cannot be read down the column.
  const amount = /^[-+\u2212(]?\s?(?:[₹$€£¥]|[A-Z]{3}\s)\s?[-\u2212]?[\d.,\s]*\d\)?$/;
  for (const list of document.querySelectorAll('tbody, ul, ol')) {
    const columns = {};
    for (const row of list.children) {
      const cells = [...row.querySelectorAll('*')].filter((e) => !e.children.length && visible(e) && amount.test(words(e)) && !isInSentence(e));
      // Rows with another number of amounts have other columns.
      cells.forEach((cell, i) => {
        const range = document.createRange();
        range.selectNodeContents(cell);
        (columns[`${cells.length}.${i}`] ??= []).push(range.getBoundingClientRect());
      });
    }
    for (const boxes of Object.values(columns)) {
      const spread = (side) => Math.max(...boxes.map((b) => b[side])) - Math.min(...boxes.map((b) => b[side]));
      const isStacked = new Set(boxes.map((b) => Math.round(b.top))).size === boxes.length;
      if (boxes.length >= 4 && isStacked && spread('right') > 2 && spread('width') > 2)
        out.add(`amounts do not line up on the right (${Math.round(spread('right'))}px apart): ${tag(list)}`);
    }
  }

  // The colour of buttons and links must not also stand for a kind of data.
  const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const pixel = (color) => {
    paint.clearRect(0, 0, 1, 1);
    paint.fillStyle = color;
    paint.fillRect(0, 0, 1, 1);
    return [...paint.getImageData(0, 0, 1, 1).data];
  };
  const tokens = [...(root.computedStyleMap?.() ?? [])]
    .filter(([key]) => key.startsWith('--'))
    .map(([key]) => [key, getComputedStyle(root).getPropertyValue(key).trim()])
    .filter(([, value]) => CSS.supports('color', value) && !/^(inherit|initial|unset|revert|currentcolor|transparent)/i.test(value))
    .map(([key, value]) => ({ key, rgba: pixel(value) }))
    .filter(({ rgba: [r, g, b] }) => Math.max(r, g, b) - Math.min(r, g, b) > 30);
  const isControl = ({ key }) => /accent|primary|brand|action|link|ring|focus|info|select|ink|text|foreground/.test(key);
  for (const own of tokens.filter(({ key }) => /accent$|primary$|action$|brand$/.test(key)))
    for (const other of tokens)
      if (!isControl(other) && String(own.rgba) === String(other.rgba))
        out.add(`${own.key} and ${other.key} are the same colour, so a button looks like that kind of data`);

  const text = document.body.innerText;
  if (/\u2014/.test(text)) out.add('em dash in visible text');
  if (/\bundefined\b|\bNaN\b|\[object Object\]|\{\{?\w+\}?\}|lorem ipsum/i.test(text)) out.add('placeholder or broken value in text');
  return out.size ? [...out] : 'clean';
})();
