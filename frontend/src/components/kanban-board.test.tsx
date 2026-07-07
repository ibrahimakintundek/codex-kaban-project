import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { KanbanBoard } from "./kanban-board";

describe("KanbanBoard", () => {
  it("renders the seeded board", () => {
    render(<KanbanBoard />);

    expect(
      screen.getByRole("heading", { name: "Project Alpha Board" }),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId("kanban-column")).toHaveLength(5);
    expect(screen.getByText("Improve onboarding flow")).toBeInTheDocument();
  });

  it("adds and deletes a card", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(
      screen.getByRole("button", { name: /add card to backlog/i }),
    );
    await user.type(screen.getByPlaceholderText("Card title"), "Draft launch note");
    await user.type(
      screen.getByPlaceholderText("Card details"),
      "Write a short update for the release.",
    );
    await user.click(screen.getByRole("button", { name: "Add card" }));

    expect(screen.getByText("Draft launch note")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Delete Draft launch note" }),
    );

    expect(screen.queryByText("Draft launch note")).not.toBeInTheDocument();
  });

  it("does not add a card until title and details are present", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByRole("button", { name: /add card to ready/i }));

    const form = screen.getByTestId("column-ready");
    const submitButton = within(form).getByRole("button", { name: "Add card" });

    expect(submitButton).toBeDisabled();

    await user.type(screen.getByPlaceholderText("Card title"), "Blocked task");
    expect(submitButton).toBeDisabled();

    await user.click(within(form).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByPlaceholderText("Card title")).not.toBeInTheDocument();
  });

  it("renames a column and restores the previous name for empty input", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByRole("button", { name: "Rename Backlog" }));
    const input = screen.getByLabelText("Backlog column name");
    await user.clear(input);
    await user.type(input, "Ideas");
    await user.click(screen.getByRole("button", { name: "Save column name" }));

    expect(screen.getByRole("heading", { name: "Ideas" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Rename Ideas" }));
    await user.clear(screen.getByLabelText("Ideas column name"));
    await user.click(screen.getByRole("button", { name: "Save column name" }));

    expect(screen.getByRole("heading", { name: "Ideas" })).toBeInTheDocument();
  });
});
