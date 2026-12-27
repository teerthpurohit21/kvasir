// Looks at the page that is open and lists what a machine can be sure about. It changes nothing and sends nothing.
//   Playwright:  await page.evaluate(fs.readFileSync('<this file>', 'utf8'))
//   By hand:     paste it into the browser's console.
// Run it on each screen at desktop and at phone width, in each theme. Every line is fixed, or explained in one sentence.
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
  // Findings that many elements share become one line.
  const groups = new Map();
  const group = (text, e) => groups.set(text, [...(groups.get(text) ?? []), e]);

  // --- What can be pressed
  // Room around a small link is often added with an invisible ::after.
  const reach = (e, side) => {
    const extra = getComputedStyle(e, '::after');
    const own = e.getBoundingClientRect()[side];
    return extra.content !== 'none' && extra.position === 'absolute' ? Math.max(own, parseFloat(extra[side]) || 0) : own;
  };
  // A link inside a sentence may be small. One that stands alone, such as a figure, may not.
  const isInSentence = (e) =>
    getComputedStyle(e).display === 'inline' && words(e.parentElement) !== words(e);
  const controls = 'button, a[href], input, select, textarea, [role=button]';
  const targets = [...document.querySelectorAll(controls)].filter(visible);
  // With a mouse a small target may stay if a circle of 24px around its middle touches no other one (WCAG 2.5.8).
  const isCrowded = (e) => {
    const middle = (b) => [b.x + b.width / 2, b.y + b.height / 2];
    const [x, y] = middle(e.getBoundingClientRect());
    return targets.some((other) => {
      if (other === e || other.contains(e) || e.contains(other)) return false;
      const b = other.getBoundingClientRect();
      const isSmall = b.width < 24 || b.height < 24;
      const [ox, oy] = isSmall ? middle(b) : [Math.min(Math.max(x, b.left), b.right), Math.min(Math.max(y, b.top), b.bottom)];
      return Math.hypot(ox - x, oy - y) < (isSmall ? 24 : 12);
    });
  };

  // --- Contrast on the pair that is really drawn
  // Any CSS colour as [red, green, blue, alpha], read back from one pixel that is never shown.
  const pixel = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const colours = new Map();
  const rgba = (css) => {
    if (!colours.has(css)) {
      pixel.clearRect(0, 0, 1, 1);
      pixel.fillStyle = css;
      pixel.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
      colours.set(css, [r, g, b, a / 255]);
    }
    return colours.get(css);
  };
  const over = (under, colour, share) => under.map((c, i) => c + (colour[i] - c) * colour[3] * share);
  const brightness = (rgb) => {
    const [r, g, b] = rgb.map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [high, low] = [brightness(a), brightness(b)].sort((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
  };
  const media = [...document.querySelectorAll('img, video, canvas, svg')].filter(visible);
  const ownText = (e) => [...e.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && n.data.trim());
  const textBox = (e) => {
    const nodes = ownText(e), range = document.createRange();
    if (!nodes.length) return e.getBoundingClientRect();
    range.setStartBefore(nodes[0]);
    range.setEndAfter(nodes.at(-1));
    return range.getBoundingClientRect();
  };
  // Every ground from the page up to the text, the upper one over the lower one.
  const groundOf = (e) => {
    const path = [];
    for (let n = e; n; n = n.parentElement) path.unshift(n);
    let ground = [255, 255, 255], owner = root, isPicture = false, share = 1;
    for (const n of path) {
      const s = getComputedStyle(n), colour = rgba(s.backgroundColor);
      share *= Number(s.opacity);
      ground = over(ground, colour, share);
      if (colour[3] === 1 && share === 1) [owner, isPicture] = [n, false];
      // The arrow of a dropdown or the glass in a search field is a sign beside the text, not its ground.
      const isSign = n.matches('select, input') && s.backgroundRepeat === 'no-repeat';
      if (s.backgroundImage !== 'none' && !isSign) isPicture = true;
    }
    const box = textBox(e), [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    isPicture ||= media.some((m) => {
      const b = m.getBoundingClientRect();
      return owner.contains(m) && !m.contains(e) && x > b.left && x < b.right && y > b.top && y < b.bottom;
    });
    return { ground, isPicture, share };
  };
  const checkContrast = (e, s, css = s.color) => {
    const colour = rgba(css);
    if (!colour[3] || e.closest(':disabled, [aria-disabled=true]')) return;
    const { ground, isPicture, share } = groundOf(e);
    if (isPicture) return group('text over a picture or gradient, contrast not measured', e);
    const size = parseFloat(s.fontSize);
    const needed = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5;
    const ratio = contrast(over(ground, colour, share), ground);
    if (ratio < needed - 0.05) group(`contrast ${ratio.toFixed(1)}, needs ${needed}`, e);
  };

  // --- Text that leaves its box, long and tight lines
  const checkText = (e, s) => {
    let block = e;
    while (getComputedStyle(block).display === 'inline' && block.parentElement) block = block.parentElement;
    const box = block.getBoundingClientRect(), text = textBox(e), size = parseFloat(s.fontSize);
    const beside = Math.max(text.right - box.right, box.left - text.left), below = text.bottom - box.bottom;
    if (getComputedStyle(block).overflowX === 'visible' && (beside > 2 || below > size * 0.35))
      out.add(`text sticks out of its box by ${Math.round(Math.max(beside, below))}px: ${tag(e)}`);
    if (!e.matches('p')) return;
    const height = parseFloat(s.lineHeight) || size * 1.2;
    const lines = Math.round((e.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)) / height);
    if (lines < 3 || words(e).length < 60) return; // a label of two sizes is not running text
    const letters = Math.round(words(e).length / (lines - 0.5));
    if (letters > 80) out.add(`about ${letters} letters a line, 45 to 75 read well: ${tag(e)}`);
    if (height / size < 1.4) out.add(`line height ${(height / size).toFixed(2)} in running text, needs 1.4: ${tag(e)}`);
  };

  // --- Habits of machine-made pages. Fine with a source, see section 8 of the skill.
  const checkHabits = (e, s) => {
    const habit = (name) => group(`needs a source or a change: ${name}`, e);
    if (s.backgroundClip === 'text' && s.backgroundImage.includes('gradient')) habit('gradient text');
    const edges = ['Top', 'Right', 'Bottom', 'Left'].map((side) => parseFloat(s[`border${side}Width`]));
    if (parseFloat(s.borderRadius) >= 4 && edges.filter((w) => w >= 3).length === 1) habit('a stripe on one edge of a rounded box');
    if (s.textTransform === 'uppercase' && parseFloat(s.letterSpacing) > 0 && parseFloat(s.fontSize) <= 14 && ownText(e).length)
      habit('small capitals set wide');
    for (const shadow of s.boxShadow === 'none' ? [] : s.boxShadow.split(/,(?![^(]*\))/)) {
      const [x, y, blur] = shadow.match(/-?[\d.]+px/g).map(parseFloat);
      const [r, g, b, alpha] = rgba(shadow.replace(/(-?[\d.]+px|inset)/g, '').trim());
      if (shadow.includes('inset') || alpha < 0.05) continue;
      if ((x || y) && !blur) habit('a hard shadow without blur');
      if (!x && !y && blur >= 12 && Math.max(r, g, b) - Math.min(r, g, b) > 60) habit('a coloured glow');
    }
    if (s.transitionProperty === 'all' && parseFloat(s.transitionDuration) > 0) group('transition: all, name the properties', e);
  };

  if (root.scrollWidth > root.clientWidth) out.add(`page scrolls sideways by ${root.scrollWidth - root.clientWidth}px`);

  for (const e of document.querySelectorAll('body, body *')) {
    if (!visible(e)) continue;
    const s = getComputedStyle(e);
    if (e.scrollWidth > e.clientWidth + 1 && ['hidden', 'clip'].includes(s.overflowX) && e.clientWidth > 1 && !e.title && words(e))
      out.add(`cut off, no title: ${tag(e)}`);
    if (!(e instanceof SVGElement)) {
      const isField = e.matches('input, select, textarea') && !/^(checkbox|radio|range|color|file|image)$/.test(e.type);
      if (ownText(e).length || (isField && e.value)) checkContrast(e, s);
      if (isField && e.placeholder && !e.value) checkContrast(e, s, getComputedStyle(e, '::placeholder').color);
      if (isField && isTouch && parseFloat(s.fontSize) < 16 && !/^(button|submit|reset)$/.test(e.type))
        group(`text of ${parseFloat(s.fontSize)}px in a field, needs 16 or iPhones zoom in`, e);
      if (ownText(e).length) checkText(e, s);
      checkHabits(e, s);
    }
    if (e.matches('img') && (e.currentSrc || e.src)) {
      const name = (e.currentSrc || e.src).split(/[?#]/)[0].split('/').at(-1).slice(0, 40), width = e.getBoundingClientRect().width;
      if (e.complete && !e.naturalWidth) out.add(`picture did not load: ${name}`);
      else if (e.naturalWidth && e.naturalWidth < width * 0.9 && !/\.svg$|^data:image\/svg/.test(e.currentSrc.split(/[?#]/)[0]))
        out.add(`blurred, ${e.naturalWidth}px wide and shown at ${Math.round(width)}: ${name}`);
      if (!e.hasAttribute('alt')) out.add(`picture without alt: ${name}`);
    }
    if (!e.matches(controls)) continue;
    const name = (!e.matches('input, select, textarea') && words(e)) || e.ariaLabel || e.title || e.labels?.length ||
      e.getAttribute('aria-labelledby') || e.querySelector('img[alt]:not([alt=""])') ||
      (e.matches('input[type=submit], input[type=button]') && e.value);
    if (!name) out.add(`no accessible name: ${e.outerHTML.slice(0, 80)}`);
    // A checkbox or radio is as large as the label around it.
    const target = e.matches('input[type=checkbox], input[type=radio]') ? (e.closest('label') ?? e) : e;
    const [width, height] = [reach(target, 'width'), reach(target, 'height')];
    if (e.clientWidth !== 1 && !isInSentence(e) && (width < 24 || height < smallest) && (isTouch || isCrowded(e)))
      out.add(`target ${Math.round(width)}x${Math.round(height)}, needs ${smallest}: ${tag(e)}`);
    if (e.matches('button') && !e.closest('tr, li, [role=row]') && words(e))
      (seen[words(e)] ??= []).push(e);
  }
  for (const [text, all] of Object.entries(seen)) if (all.length > 1) out.add(`${all.length} buttons say "${text}"`);
  for (const [text, all] of groups) out.add(`${text}: ${tag(all[0])}${all.length > 1 ? ` and ${all.length - 1} more` : ''}`);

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

  // --- The document itself
  const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter((h) => h.checkVisibility());
  const mainHeadings = headings.filter((h) => h.matches('h1')).length;
  if (mainHeadings !== 1) out.add(`${mainHeadings} main headings (h1), a page has one`);
  headings.forEach((h, i) => {
    const [before, level] = [Number(headings[i - 1]?.tagName[1]), Number(h.tagName[1])];
    if (level > before + 1) out.add(`heading jumps from h${before} to h${level}: ${tag(h)}`);
  });
  if (!root.lang) out.add('no lang on <html>');
  const viewport = document.querySelector('meta[name=viewport]')?.content;
  if (!viewport) out.add('no viewport tag, phones show the page tiny');
  else if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0+)?\s*(,|$)/.test(viewport)) out.add('zooming is switched off in the viewport tag');

  const text = document.body.innerText;
  if (/\u2014/.test(text)) out.add('em dash in visible text');
  if (/\bundefined\b|\bNaN\b|\[object Object\]|\{\{?\w+\}?\}|lorem ipsum/i.test(text)) out.add('placeholder or broken value in text');
  return out.size ? [...out] : 'clean';
})();
