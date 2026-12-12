import { describe, expect, it } from 'vitest';

import { createFakeContext } from './fakeCanvas';
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  drawBitmapText,
  drawCellCircle,
  drawCellImage,
  drawCellLine,
  drawPixelPattern,
  fillCells,
  getCellFromEvent,
  hexToRgb,
  measureBitmapText,
  PIXEL_SCALE,
  setCell,
  snapToPixelGrid,
} from './utils';

describe('snapToPixelGrid', () => {
  it('rounds to the nearest multiple of the pixel scale', () => {
    expect(snapToPixelGrid(0)).toBe(0);
    expect(snapToPixelGrid(2)).toBe(0);
    expect(snapToPixelGrid(3)).toBe(PIXEL_SCALE);
    expect(snapToPixelGrid(10)).toBe(2 * PIXEL_SCALE);
  });
});

describe('measureBitmapText', () => {
  it('is 0 for empty text', () => {
    expect(measureBitmapText('')).toBe(0);
  });

  it('counts 5 columns per character plus a 1-column gap between them', () => {
    expect(measureBitmapText('A')).toBe(5);
    expect(measureBitmapText('AB')).toBe(11);
    expect(measureBitmapText('ABC')).toBe(17);
  });

  it('scales the glyphs and the gaps', () => {
    expect(measureBitmapText('AB', 2)).toBe(22);
  });
});

describe('drawBitmapText', () => {
  it('draws each character 6 columns after the last', () => {
    const { ctx, render } = createFakeContext();
    drawBitmapText(ctx, 'HI', 0, 0, { color: '#fff' });

    expect(render(11, 7)).toEqual([
      '#...#..###.',
      '#...#...#..',
      '#...#...#..',
      '#####...#..',
      '#...#...#..',
      '#...#...#..',
      '#...#..###.',
    ]);
  });

  it('matches measureBitmapText for the width it covers', () => {
    const { ctx, filled } = createFakeContext();
    // H has ink in its first and last columns, so its drawn width is the measured width.
    drawBitmapText(ctx, 'HH', 3, 2, { color: '#fff', scale: 2 });

    const columns = filled.map(cell => cell.column);
    expect(Math.min(...columns)).toBe(3);
    expect(Math.max(...columns) - Math.min(...columns) + 1).toBe(measureBitmapText('HH', 2));
  });

  it('draws an unknown character as a question mark', () => {
    const unknown = createFakeContext();
    const question = createFakeContext();
    drawBitmapText(unknown.ctx, '€', 0, 0, { color: '#fff' });
    drawBitmapText(question.ctx, '?', 0, 0, { color: '#fff' });

    expect(unknown.render(5, 7)).toEqual(question.render(5, 7));
  });

  it('uses the given color', () => {
    const { ctx, filled } = createFakeContext();
    drawBitmapText(ctx, 'A', 0, 0, { color: '#00ffff' });

    expect(new Set(filled.map(cell => cell.color))).toEqual(new Set(['#00ffff']));
  });
});

describe('drawPixelPattern', () => {
  it('fills the # cells at the given position', () => {
    const { ctx, render } = createFakeContext();
    drawPixelPattern(ctx, ['#.#', '.#.'], 1, 1, { color: '#fff' });

    expect(render(4, 3)).toEqual([
      '....',
      '.#.#',
      '..#.',
    ]);
  });

  it('turns each # into a scale x scale block', () => {
    const { ctx, render } = createFakeContext();
    drawPixelPattern(ctx, ['#.', '.#'], 0, 0, { color: '#fff', scale: 2 });

    expect(render(4, 4)).toEqual([
      '##..',
      '##..',
      '..##',
      '..##',
    ]);
  });
});

describe('setCell and fillCells', () => {
  it('setCell fills one cell', () => {
    const { ctx, filled } = createFakeContext();
    setCell(ctx, 4, 2, '#ff0000');

    expect(filled).toEqual([{ column: 4, row: 2, color: '#ff0000' }]);
  });

  it('fillCells includes both corners, in either order', () => {
    const forward = createFakeContext();
    const backward = createFakeContext();
    fillCells(forward.ctx, 1, 1, 3, 2, '#fff');
    fillCells(backward.ctx, 3, 2, 1, 1, '#fff');

    const expected = [
      '.....',
      '.###.',
      '.###.',
      '.....',
    ];
    expect(forward.render(5, 4)).toEqual(expected);
    expect(backward.render(5, 4)).toEqual(expected);
  });
});

describe('drawCellLine', () => {
  it('draws a horizontal line including both ends', () => {
    const { ctx, render } = createFakeContext();
    drawCellLine(ctx, 1, 0, 4, 0, '#fff');

    expect(render(6, 1)).toEqual(['.####.']);
  });

  it('draws a diagonal', () => {
    const { ctx, render } = createFakeContext();
    drawCellLine(ctx, 0, 0, 3, 3, '#fff');

    expect(render(4, 4)).toEqual([
      '#...',
      '.#..',
      '..#.',
      '...#',
    ]);
  });

  it('draws the same cells whichever end it starts from', () => {
    const forward = createFakeContext();
    const backward = createFakeContext();
    drawCellLine(forward.ctx, 0, 0, 5, 2, '#fff');
    drawCellLine(backward.ctx, 5, 2, 0, 0, '#fff');

    expect(forward.render(6, 3)).toEqual(backward.render(6, 3));
    expect(forward.filled).toHaveLength(6);
  });

  it('steps diagonally on a tie, like the Pi\'s Bresenham', () => {
    const { ctx, render } = createFakeContext();
    drawCellLine(ctx, 0, 0, 2, 1, '#fff');

    expect(render(3, 2)).toEqual([
      '#..',
      '.##',
    ]);
  });

  it('draws a single cell when both ends are the same', () => {
    const { ctx, filled } = createFakeContext();
    drawCellLine(ctx, 2, 2, 2, 2, '#fff');

    expect(filled).toEqual([{ column: 2, row: 2, color: '#fff' }]);
  });
});

describe('drawCellCircle', () => {
  it('draws a radius 0 circle as its center cell', () => {
    const { ctx, render } = createFakeContext();
    drawCellCircle(ctx, 1, 1, 0, '#fff');

    expect(render(3, 3)).toEqual([
      '...',
      '.#.',
      '...',
    ]);
  });

  it('draws a radius 3 circle the way the midpoint algorithm does', () => {
    const { ctx, render } = createFakeContext();
    drawCellCircle(ctx, 3, 3, 3, '#fff');

    expect(render(7, 7)).toEqual([
      '..###..',
      '.#...#.',
      '#.....#',
      '#.....#',
      '#.....#',
      '.#...#.',
      '..###..',
    ]);
  });
});

describe('drawCellImage', () => {
  it('reads each row as 6-character hex colors', () => {
    const { ctx, filled } = createFakeContext();
    drawCellImage(ctx, ['ff000000ff00', '0000ff000000'], 10, 5);

    expect(filled).toEqual([
      { column: 10, row: 5, color: '#ff0000' },
      { column: 11, row: 5, color: '#00ff00' },
      { column: 10, row: 6, color: '#0000ff' },
      { column: 11, row: 6, color: '#000000' },
    ]);
  });
});

describe('hexToRgb', () => {
  it('parses a 6-digit hex color', () => {
    expect(hexToRgb('#add8e6')).toEqual({ r: 173, g: 216, b: 230 });
  });

  it('accepts uppercase and a missing #', () => {
    expect(hexToRgb('FF8000')).toEqual({ r: 255, g: 128, b: 0 });
  });

  it('returns null for anything else', () => {
    expect(hexToRgb('#fff')).toBeNull();
    expect(hexToRgb('#gggggg')).toBeNull();
    expect(hexToRgb('#add8e6ff')).toBeNull();
    expect(hexToRgb('')).toBeNull();
  });
});

describe('getCellFromEvent', () => {
  // The board's canvas, drawn at half size on the page, 10px from the left and 20px from the top.
  const canvas = {
    width: BOARD_WIDTH * PIXEL_SCALE,
    height: BOARD_HEIGHT * PIXEL_SCALE,
    getBoundingClientRect: () => ({
      left: 10,
      top: 20,
      width: (BOARD_WIDTH * PIXEL_SCALE) / 2,
      height: (BOARD_HEIGHT * PIXEL_SCALE) / 2,
    }),
  } as unknown as HTMLCanvasElement;

  function pointer(clientX: number, clientY: number) {
    return { clientX, clientY } as React.PointerEvent<HTMLCanvasElement>;
  }

  it('returns null without a canvas', () => {
    expect(getCellFromEvent({ canvas: null, event: pointer(0, 0) })).toBeNull();
  });

  it('maps a pointer position to a cell, allowing for the canvas being scaled', () => {
    // Each cell is 6 canvas pixels, which is 3 page pixels at half size.
    expect(getCellFromEvent({ canvas, event: pointer(10, 20) })).toEqual({ column: 0, row: 0 });
    expect(getCellFromEvent({ canvas, event: pointer(12.9, 22.9) })).toEqual({ column: 0, row: 0 });
    expect(getCellFromEvent({ canvas, event: pointer(13, 23) })).toEqual({ column: 1, row: 1 });
    expect(getCellFromEvent({ canvas, event: pointer(10 + 3 * 100, 20 + 3 * 7) })).toEqual({ column: 100, row: 7 });
  });

  it('keeps positions outside the board on its edge cells', () => {
    expect(getCellFromEvent({ canvas, event: pointer(-50, -50) })).toEqual({ column: 0, row: 0 });
    expect(getCellFromEvent({ canvas, event: pointer(5000, 5000) })).toEqual({
      column: BOARD_WIDTH - 1,
      row: BOARD_HEIGHT - 1,
    });
  });
});
