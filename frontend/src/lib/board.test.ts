import { describe, expect, it } from "vitest";
import {
  addCard,
  createInitialBoard,
  deleteCard,
  moveCard,
  renameColumn,
  type Card,
} from "./board";

const newCard: Card = {
  id: "write-release-notes",
  title: "Write release notes",
  details: "Summarize the launch changes.",
};

describe("board helpers", () => {
  it("creates a fresh board with five fixed columns", () => {
    const board = createInitialBoard();

    expect(board).toHaveLength(5);
    expect(board.map((column) => column.name)).toEqual([
      "Backlog",
      "Ready",
      "In Progress",
      "Review",
      "Done",
    ]);
  });

  it("renames a column and ignores empty names", () => {
    const board = createInitialBoard();
    const renamed = renameColumn(board, "backlog", "Ideas");
    const unchanged = renameColumn(renamed, "backlog", "   ");

    expect(renamed[0].name).toBe("Ideas");
    expect(unchanged[0].name).toBe("Ideas");
  });

  it("adds a card to a column", () => {
    const board = addCard(createInitialBoard(), "ready", newCard);

    expect(board[1].cards.at(-1)).toEqual(newCard);
  });

  it("deletes a card from its column", () => {
    const board = deleteCard(createInitialBoard(), "improve-onboarding-flow");

    expect(board[0].cards.map((card) => card.id)).not.toContain(
      "improve-onboarding-flow",
    );
  });

  it("reorders a card in the same column", () => {
    const board = moveCard(
      createInitialBoard(),
      "improve-onboarding-flow",
      "backlog",
      2,
    );

    expect(board[0].cards.map((card) => card.id)).toEqual([
      "add-dark-mode-support",
      "mobile-responsiveness-audit",
      "improve-onboarding-flow",
      "integrate-error-tracking",
    ]);
  });

  it("moves a card across columns", () => {
    const board = moveCard(
      createInitialBoard(),
      "build-pricing-page",
      "review",
      1,
    );

    expect(board[1].cards.map((card) => card.id)).not.toContain(
      "build-pricing-page",
    );
    expect(board[3].cards[1].id).toBe("build-pricing-page");
  });

  it("drops a card into an empty column", () => {
    const board = createInitialBoard().map((column) =>
      column.id === "done" ? { ...column, cards: [] } : column,
    );
    const moved = moveCard(board, "fix-pagination-bug", "done", 0);

    expect(moved[4].cards).toHaveLength(1);
    expect(moved[4].cards[0].id).toBe("fix-pagination-bug");
  });
});
