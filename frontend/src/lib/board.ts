export type Card = {
  id: string;
  title: string;
  details: string;
};

export type Column = {
  id: string;
  name: string;
  cards: Card[];
};

export type Board = Column[];

type CardLocation = {
  columnIndex: number;
  cardIndex: number;
};

export const COLUMN_DROP_PREFIX = "column:";

export const columnDropId = (columnId: string) =>
  `${COLUMN_DROP_PREFIX}${columnId}`;

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const INITIAL_BOARD: Board = [
  {
    id: "backlog",
    name: "Backlog",
    cards: [
      {
        id: "improve-onboarding-flow",
        title: "Improve onboarding flow",
        details: "Simplify first-time user experience and reduce steps.",
      },
      {
        id: "add-dark-mode-support",
        title: "Add dark mode support",
        details: "Implement theme toggle and persist user preference.",
      },
      {
        id: "mobile-responsiveness-audit",
        title: "Mobile responsiveness audit",
        details: "Review all pages for mobile layout issues.",
      },
      {
        id: "integrate-error-tracking",
        title: "Integrate error tracking",
        details: "Add application error monitoring and alerts.",
      },
    ],
  },
  {
    id: "ready",
    name: "Ready",
    cards: [
      {
        id: "build-pricing-page",
        title: "Build pricing page",
        details: "Create pricing tiers and FAQ section.",
      },
      {
        id: "refactor-api-services",
        title: "Refactor API services",
        details: "Improve structure and reduce duplication.",
      },
      {
        id: "add-input-validation-library",
        title: "Add input validation library",
        details: "Standardize validation across forms.",
      },
      {
        id: "create-empty-state-illustrations",
        title: "Create empty state illustrations",
        details: "Design illustrations for empty views.",
      },
    ],
  },
  {
    id: "in-progress",
    name: "In Progress",
    cards: [
      {
        id: "implement-user-profile-page",
        title: "Implement user profile page",
        details: "Allow users to view and update their profile information.",
      },
      {
        id: "enhance-data-export-feature",
        title: "Enhance data export feature",
        details: "Support CSV export with custom date range.",
      },
      {
        id: "optimize-database-queries",
        title: "Optimize database queries",
        details: "Address slow queries on reports module.",
      },
    ],
  },
  {
    id: "review",
    name: "Review",
    cards: [
      {
        id: "update-email-templates",
        title: "Update email templates",
        details: "Refresh templates for welcome and password reset emails.",
      },
      {
        id: "fix-pagination-bug",
        title: "Fix pagination bug",
        details: "Resolve issue with duplicate items on page change.",
      },
      {
        id: "add-unit-tests-for-utils-module",
        title: "Add unit tests for utils module",
        details: "Increase coverage for utility functions.",
      },
    ],
  },
  {
    id: "done",
    name: "Done",
    cards: [
      {
        id: "set-up-ci-cd-pipeline",
        title: "Set up CI/CD pipeline",
        details: "Automate build, test, and deploy workflows.",
      },
      {
        id: "design-system-foundations",
        title: "Design system foundations",
        details: "Define colors, typography, and components.",
      },
      {
        id: "user-authentication-flow",
        title: "User authentication flow",
        details: "Implement sign up, login, and logout.",
      },
      {
        id: "configure-hosting-environment",
        title: "Configure hosting environment",
        details: "Set up production environment on cloud.",
      },
    ],
  },
];

export function createInitialBoard(): Board {
  return INITIAL_BOARD.map((column) => ({
    ...column,
    cards: column.cards.map((card) => ({ ...card })),
  }));
}

export function createCard(title: string, details: string): Card {
  const idBase = slugify(title) || "card";
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? `${idBase}-${crypto.randomUUID()}`
      : `${idBase}-${Date.now()}`;

  return {
    id,
    title: title.trim(),
    details: details.trim(),
  };
}

export function findCardLocation(
  board: Board,
  cardId: string,
): CardLocation | null {
  for (let columnIndex = 0; columnIndex < board.length; columnIndex += 1) {
    const cardIndex = board[columnIndex].cards.findIndex(
      (card) => card.id === cardId,
    );

    if (cardIndex !== -1) {
      return { columnIndex, cardIndex };
    }
  }

  return null;
}

export function findCard(board: Board, cardId: string): Card | null {
  const location = findCardLocation(board, cardId);

  if (!location) {
    return null;
  }

  return board[location.columnIndex].cards[location.cardIndex];
}

export function renameColumn(
  board: Board,
  columnId: string,
  nextName: string,
): Board {
  const trimmedName = nextName.trim();

  if (!trimmedName) {
    return board;
  }

  return board.map((column) =>
    column.id === columnId ? { ...column, name: trimmedName } : column,
  );
}

export function addCard(board: Board, columnId: string, card: Card): Board {
  return board.map((column) =>
    column.id === columnId
      ? { ...column, cards: [...column.cards, card] }
      : column,
  );
}

export function deleteCard(board: Board, cardId: string): Board {
  return board.map((column) => ({
    ...column,
    cards: column.cards.filter((card) => card.id !== cardId),
  }));
}

export function moveCard(
  board: Board,
  cardId: string,
  targetColumnId: string,
  targetIndex: number,
): Board {
  const source = findCardLocation(board, cardId);
  const targetColumnIndex = board.findIndex(
    (column) => column.id === targetColumnId,
  );

  if (!source || targetColumnIndex === -1) {
    return board;
  }

  const next = board.map((column) => ({
    ...column,
    cards: [...column.cards],
  }));
  const [movedCard] = next[source.columnIndex].cards.splice(source.cardIndex, 1);
  const boundedTargetIndex = Math.max(
    0,
    Math.min(targetIndex, next[targetColumnIndex].cards.length),
  );

  next[targetColumnIndex].cards.splice(boundedTargetIndex, 0, movedCard);

  return next;
}

export function getDropTarget(
  board: Board,
  overId: string,
): { columnId: string; index: number } | null {
  if (overId.startsWith(COLUMN_DROP_PREFIX)) {
    const columnId = overId.slice(COLUMN_DROP_PREFIX.length);
    const column = board.find((item) => item.id === columnId);

    return column ? { columnId, index: column.cards.length } : null;
  }

  const location = findCardLocation(board, overId);

  if (!location) {
    return null;
  }

  return {
    columnId: board[location.columnIndex].id,
    index: location.cardIndex,
  };
}
