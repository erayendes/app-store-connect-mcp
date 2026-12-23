/**
 * WCAG 2.2 SC 1.4.3 (Contrast Minimum) regression tests for shared design tokens.
 * Parses DESIGN_TOKENS directly so future upstream syncs or color tweaks fail CI
 * if any text/surface pair drops below 4.5:1 or if the two dark blocks drift apart.
 */
import { describe, it, expect } from 'vitest';
import { SETUP_PAGE } from '../src/setup-page.js';
import { DESIGN_TOKENS } from '../src/setup-tokens.js';

const WCAG_AA_NORMAL_TEXT = 4.5;
/** SC 1.4.11 (Non-text Contrast): the boundary of a control against what surrounds it. */
const WCAG_AA_NON_TEXT = 3;

function parseCustomProps(block: string): Record<string, string> {
  const props: Record<string, string> = {};
  for (const match of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    props[match[1]] = match[2].trim();
  }
  return props;
}

function extractThemeBlocks(css: string): {
  light: Record<string, string>;
  darkExplicit: Record<string, string>;
  darkMedia: Record<string, string>;
} {
  const lightMatch = css.match(/:root\s*\{([\s\S]*?)\n\}/);
  const darkExplicitMatch = css.match(/:root\[data-theme='dark'\]\s*\{([\s\S]*?)\n\}/);
  const darkMediaMatch = css.match(
    /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root:not\(\[data-theme='light'\]\)\s*\{([\s\S]*?)\n\s*\}\s*\n\}/,
  );

  if (!lightMatch || !darkExplicitMatch || !darkMediaMatch) {
    throw new Error('Could not parse light and dark token blocks from DESIGN_TOKENS');
  }

  return {
    light: parseCustomProps(lightMatch[1]),
    darkExplicit: parseCustomProps(darkExplicitMatch[1]),
    darkMedia: parseCustomProps(darkMediaMatch[1]),
  };
}

function parseHexColor(hex: string): [number, number, number] {
  const normalized = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-f]{6}$/i.test(normalized)) {
    throw new Error(`Expected 6-digit hex color, got "${hex}"`);
  }
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

/** WCAG 2.2 relative luminance: https://www.w3.org/TR/WCAG22/#dfn-relative-luminance */
function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexColor(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.2 contrast ratio: https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio */
function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const TEXT_SURFACE_PAIRS: ReadonlyArray<readonly [fg: string, bg: string]> = [
  // Primary, secondary, and muted text across neutral and semantic surfaces
  ...(['--fg', '--fg-secondary', '--fg-muted'] as const).flatMap((fg) =>
    (['--bg', '--bg-subtle', '--bg-muted', '--bg-inset', '--bg-hover', '--red-bg', '--amber-bg'] as const).map(
      (bg) => [fg, bg] as const,
    ),
  ),
  // Faint text (e.g. .input::placeholder) on primary and subtle surfaces
  ['--fg-faint', '--bg'],
  ['--fg-faint', '--bg-subtle'],
  // Primary button text on accent surfaces
  ['--accent-fg', '--accent'],
  ['--accent-fg', '--accent-hover'],
  // Status text tokens on their matching semantic surfaces and neutral surfaces
  ...([
    ['--green', '--green-bg'],
    ['--amber', '--amber-bg'],
    ['--red', '--red-bg'],
    ['--blue', '--blue-bg'],
    ['--violet', '--violet-bg'],
    ['--pink', '--pink-bg'],
  ] as const).flatMap(([fg, statusBg]) => [
    [fg, statusBg] as const,
    [fg, '--bg'] as const,
    [fg, '--bg-subtle'] as const,
  ]),
];

describe('DESIGN_TOKENS contrast and theme parity', () => {
  const { light, darkExplicit, darkMedia } = extractThemeBlocks(DESIGN_TOKENS);

  it('keeps explicit dark and prefers-color-scheme dark token blocks identical', () => {
    expect(darkMedia).toEqual(darkExplicit);
  });

  for (const [themeName, tokens] of [
    ['light', light],
    ['dark', darkExplicit],
  ] as const) {
    it(`meets WCAG 2.2 AA (≥ ${WCAG_AA_NORMAL_TEXT}:1) for all ${themeName}-mode text token pairs`, () => {
      const failures: string[] = [];
      for (const [fg, bg] of TEXT_SURFACE_PAIRS) {
        const fgHex = tokens[fg];
        const bgHex = tokens[bg];
        expect(fgHex, `missing ${fg} in ${themeName} theme`).toBeDefined();
        expect(bgHex, `missing ${bg} in ${themeName} theme`).toBeDefined();
        const ratio = contrastRatio(fgHex, bgHex);
        if (ratio < WCAG_AA_NORMAL_TEXT) {
          failures.push(`${themeName} ${fg} (${fgHex}) on ${bg} (${bgHex}) = ${ratio.toFixed(2)}:1`);
        }
      }
      expect(failures).toEqual([]);
    });

    it(`keeps control borders at ≥ ${WCAG_AA_NON_TEXT}:1 on hover in the ${themeName} theme`, () => {
      const failures: string[] = [];
      for (const selector of ['.btn-secondary:hover', '.select:hover', '.input:hover', '.drop:hover']) {
        const rule = SETUP_PAGE.split(`\n${selector}`)[1]?.match(/^[^{]*\{([^}]*)\}/)?.[1] ?? '';
        const border = rule.match(/border-color:\s*var\((--[a-z-]+)\)/)?.[1] ?? '';
        expect(tokens[border], `no border-color token in ${selector}`).toBeDefined();
        // The control's own fill on hover, and the section it sits on.
        const fill = rule.match(/background(?:-color)?:\s*var\((--[a-z-]+)\)/)?.[1] ?? '--bg';
        for (const bg of [fill, '--bg-subtle']) {
          const ratio = contrastRatio(tokens[border], tokens[bg]);
          if (ratio < WCAG_AA_NON_TEXT) {
            failures.push(`${selector} ${border} on ${bg} = ${ratio.toFixed(2)}:1`);
          }
        }
      }
      expect(failures).toEqual([]);
    });
  }
});
