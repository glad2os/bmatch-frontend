// Found pairs on the board and the game version (actionId) they belong to.
export const emptyBoard = { matched: [], version: null };

// Applies a gameAction. A client that joins gets the whole board (openBubbles); after that the
// server sends changes only: the pairs found by the action (matched) and how many bubbles are found
// in all (opened). A change must follow the version on the board and leave no pair out. Returns the
// new board, or null when the board has to be fetched again.
export function applyGameAction(board, action) {
    if (Array.isArray(action.openBubbles)) {
        return { matched: action.openBubbles, version: Number.isInteger(action.actionId) ? action.actionId : null };
    }
    if (board.version === null || action.actionId !== board.version + 1) return null;
    const matched = action.matched ?? [];
    if (board.matched.length + matched.length !== action.opened) return null;
    return { matched: [...board.matched, ...matched], version: action.actionId };
}
