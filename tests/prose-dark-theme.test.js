/**
 * Dark-mode article typography contract.
 *
 * Wiki pages render inside `prose dark:prose-dark` (framework PageViewer). The framework's
 * `dark` typography theme recolours h1-h4 but not the plugin's shared colour variables, so
 * table headers came out near-black on the dark page. tailwind.config.js layers the missing
 * variables on top of the framework theme. These tests compile the real config, so they
 * fail if the override is dropped, stops reaching the CSS, or starts replacing the
 * framework's own dark rules instead of adding to them.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';

const ARTICLE_MARKUP = '<div class="prose prose-lg dark:prose-dark"><table><thead><tr><th>x</th></tr></thead></table></div>';

let root;

const declarationsFor = (predicate) => {
  const decls = {};
  root.walkRules((rule) => {
    if (!predicate(rule.selector)) return;
    rule.walkDecls((d) => {
      decls[d.prop] = d.value;
    });
  });
  return decls;
};

describe('prose-dark theme', () => {
  beforeAll(async () => {
    const { default: config } = await import('../tailwind.config.js');
    const result = await postcss([
      tailwindcss({ ...config, content: [{ raw: ARTICLE_MARKUP, extension: 'html' }], safelist: [] }),
    ]).process('@tailwind components; @tailwind utilities;', { from: undefined });
    root = result.root;
  });

  it('gives table headers (and h5/h6) a light heading colour in dark mode', () => {
    const dark = declarationsFor((s) => s.includes('prose-dark') && !s.includes(':where('));
    expect(dark['--tw-prose-headings']).toBe('#f3f4f6');
  });

  it('dims the table rules to the dark palette', () => {
    const dark = declarationsFor((s) => s.includes('prose-dark') && !s.includes(':where('));
    expect(dark['--tw-prose-th-borders']).toBe('#4b5563');
    expect(dark['--tw-prose-td-borders']).toBe('#374151');
  });

  it("keeps the framework's own dark rules", () => {
    const h1 = declarationsFor((s) => s.includes('prose-dark') && /:where\(h1\)/.test(s));
    expect(h1.color).toBe('#f3f4f6');
  });

  it('leaves light mode alone', () => {
    const light = declarationsFor((s) => /^\.prose$/.test(s.trim()));
    expect(light['--tw-prose-headings']).not.toBe('#f3f4f6');
  });
});
