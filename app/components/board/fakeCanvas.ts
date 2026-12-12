// Test helper: a stand-in for a canvas 2D context that records which LED cells were filled,
// so drawing tests can check the board's output without a browser.
import { PIXEL_SCALE } from './utils';

type FilledCell = { column: number; row: number; color: string };

export function createFakeContext() {
  const filled: FilledCell[] = [];

  const ctx = {
    fillStyle: '',
    fillRect(x: number, y: number, width: number, height: number) {
      for (let column = x / PIXEL_SCALE; column < (x + width) / PIXEL_SCALE; column += 1) {
        for (let row = y / PIXEL_SCALE; row < (y + height) / PIXEL_SCALE; row += 1) {
          filled.push({ column, row, color: ctx.fillStyle });
        }
      }
    },
  };

  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    filled,
    // The lit cells inside a width x height area, one string per row: '#' lit, '.' unlit.
    render(width: number, height: number, origin = { column: 0, row: 0 }) {
      const lit = new Set(filled.map(cell => `${cell.column},${cell.row}`));

      return Array.from({ length: height }, (_, row) => Array.from({ length: width }, (_, column) =>
        lit.has(`${origin.column + column},${origin.row + row}`) ? '#' : '.').join(''));
    },
  };
}
