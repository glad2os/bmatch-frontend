// Board layout: 10 x 10 bubbles, each row pulled up by 26.5% of a bubble's height so the rows overlap.

export const COLUMNS = 10;
export const ROWS = 10;
export const CELL_COUNT = COLUMNS * ROWS;

// Height / width of the bubble pictures (591 x 570 px).
export const BUBBLE_ASPECT = 570 / 591;
// Vertical distance between rows, in bubble heights.
export const ROW_STEP = 1 - 0.265;
// Height / width of the whole board: the last row ends (ROWS - 1) row steps plus one bubble below the top.
export const BOARD_ASPECT = BUBBLE_ASPECT / COLUMNS * ((ROWS - 1) * ROW_STEP + 1);

// The rectangle of bubble `index` on a board `boardWidth` CSS pixels wide.
export function cellRect(index, boardWidth) {
    const width = boardWidth / COLUMNS;
    const height = width * BUBBLE_ASPECT;
    const column = index % COLUMNS;
    const row = Math.floor(index / COLUMNS);
    return {x: column * width, y: row * height * ROW_STEP, width, height};
}
