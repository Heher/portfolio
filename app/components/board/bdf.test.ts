import { describe, expect, it } from 'vitest';

import type { BdfFont } from './bdf';

import { drawBdfText, measureBdfText } from './bdf';
import { FONT_4X6, FONT_5X8, SCIENTIFICA_11 } from './bdfFonts';
import { createFakeContext } from './fakeCanvas';

// A tiny font: 'T' is 3 wide, 'i' is 2 wide and starts a row lower, '?' is 2 wide.
const font: BdfFont = {
  height: 4,
  glyphs: {
    'T': [4, 0, 0xE000, 0x4000, 0x4000],
    'i': [2, 1, 0x8000, 0x8000, 0x8000],
    '?': [2, 0, 0xC000],
  },
};

describe('measureBdfText', () => {
  it('adds up each glyph\'s advance width', () => {
    expect(measureBdfText(font, '')).toBe(0);
    expect(measureBdfText(font, 'T')).toBe(4);
    expect(measureBdfText(font, 'Ti')).toBe(6);
  });

  it('measures a missing character as a question mark', () => {
    expect(measureBdfText(font, 'T!')).toBe(6);
  });

  it('measures a missing character as 0 when the font has no question mark', () => {
    const { '?': _, ...glyphs } = font.glyphs;

    expect(measureBdfText({ ...font, glyphs }, 'T!')).toBe(4);
  });
});

describe('drawBdfText', () => {
  it('draws each glyph at its top offset and moves on by its advance width', () => {
    const { ctx, render } = createFakeContext();
    drawBdfText(ctx, font, 'Ti', 0, 0, '#fff');

    expect(render(6, 4)).toEqual([
      '###...',
      '.#..#.',
      '.#..#.',
      '....#.',
    ]);
  });

  it('treats row as the top of the font\'s cell, offset by the given position', () => {
    const { ctx, render } = createFakeContext();
    drawBdfText(ctx, font, 'i', 2, 3, '#fff');

    expect(render(4, 7)).toEqual([
      '....',
      '....',
      '....',
      '....',
      '..#.',
      '..#.',
      '..#.',
    ]);
  });

  it('skips a missing character when the font has no question mark', () => {
    const { '?': _, ...glyphs } = font.glyphs;
    const { ctx, render } = createFakeContext();
    drawBdfText(ctx, { ...font, glyphs }, '!T', 0, 0, '#fff');

    expect(render(4, 1)).toEqual(['###.']);
  });
});

describe.each([
  ['SCIENTIFICA_11', SCIENTIFICA_11],
  ['FONT_4X6', FONT_4X6],
  ['FONT_5X8', FONT_5X8],
])('%s data', (_, generated) => {
  const printable = Array.from({ length: 0x7E - 0x20 + 1 }, (_, i) => String.fromCharCode(0x20 + i));

  it('has every printable ASCII character', () => {
    expect(printable.filter(char => !generated.glyphs[char])).toEqual([]);
  });

  it('keeps every glyph inside the font\'s height and its own advance width', () => {
    const outside = Object.entries(generated.glyphs).filter(([, [width, top, ...rows]]) =>
      top < 0
      || top + rows.length > generated.height
      || rows.some(bits => (bits & (0xFFFF >> width)) !== 0));

    expect(outside.map(([char]) => char)).toEqual([]);
  });
});
