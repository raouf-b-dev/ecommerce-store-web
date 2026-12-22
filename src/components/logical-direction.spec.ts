import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Shared layout and UI primitives must render correctly on right-to-left
 * pages, so they use logical utilities (`ms-*`, `pe-*`, `start-*`,
 * `border-e`, `text-start`) instead of physical left/right ones. Radix
 * `data-[side=...]` placement classes name a physical side on purpose and
 * stay allowed.
 */
const SHARED_DIRS = ['src/components/layout', 'src/components/ui'];

const sources = SHARED_DIRS.flatMap((dir) =>
  readdirSync(path.resolve(dir))
    .filter((name) => name.endsWith('.tsx') && !name.endsWith('.spec.tsx'))
    .map((name): [string, string] => [
      `${dir}/${name}`,
      readFileSync(path.resolve(dir, name), 'utf8'),
    ]),
);

const PHYSICAL_UTILITY =
  /(?<![\w-])((?:[\w[\]&>=~+()*.:/%-]+:)?)-?(?:left|right|ml|mr|pl|pr|scroll-ml|scroll-mr|text-left|text-right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|float-left|float-right)(?:-[\w./[\]%-]+)?(?![\w-])/g;

/** Utility-like tokens inside string literals only, so prop names and code stay out. */
function physicalUtilities(source: string): string[] {
  const found: string[] = [];
  for (const [literal] of source.matchAll(/(['"`])(?:(?!\1)[^\\\n]|\\.)*\1/g)) {
    for (const match of literal.slice(1, -1).matchAll(PHYSICAL_UTILITY)) {
      const [token, prefix = ''] = match;
      if (!token.includes('-') || prefix.includes('data-[side=')) continue;
      found.push(token);
    }
  }
  return found;
}

describe('logical direction in shared components', () => {
  it('scans the shared layout and UI sources', () => {
    expect(sources.length).toBeGreaterThan(10);
  });

  it.each(sources)(
    '%s uses no physical left/right utilities',
    (_path, source) => {
      expect(physicalUtilities(source)).toEqual([]);
    },
  );

  it('flags physical utilities, so the check can fail', () => {
    expect(
      physicalUtilities(
        `className="border-r pl-4 focus:left-4 [&>svg]:right-2"`,
      ),
    ).toEqual(['border-r', 'pl-4', 'focus:left-4', '[&>svg]:right-2']);
  });

  it('stays fast on a long chain of variant separators', () => {
    expect(physicalUtilities(`"${'%:'.repeat(32)}"`)).toEqual([]);
  });

  it('allows logical utilities, Radix side placement and plain words', () => {
    expect(
      physicalUtilities(
        `className="border-e ps-4 focus:start-4 data-[side=left]:slide-in-from-right-2" side="left"`,
      ),
    ).toEqual([]);
  });
});
