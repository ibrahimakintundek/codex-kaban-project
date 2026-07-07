import { expect, test } from "@playwright/test";

test("renders the seeded five-column board", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Project Alpha Board" }),
  ).toBeVisible();
  await expect(page.getByTestId("kanban-column")).toHaveCount(5);
  await expect(
    page.getByRole("heading", { name: "Improve onboarding flow" }),
  ).toBeVisible();
});

test("adds, deletes, and renames through the board UI", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /add card to backlog/i }).click();
  await page.getByPlaceholder("Card title").fill("Prepare demo script");
  await page
    .getByPlaceholder("Card details")
    .fill("Write the short walkthrough for the client review.");
  await page
    .getByTestId("column-backlog")
    .getByRole("button", { name: "Add card" })
    .click();
  await expect(page.getByText("Prepare demo script")).toBeVisible();

  await page.getByRole("button", { name: "Delete Prepare demo script" }).click();
  await expect(page.getByText("Prepare demo script")).toHaveCount(0);

  await page.getByRole("button", { name: "Rename Backlog" }).click();
  await page.getByLabel("Backlog column name").fill("Ideas");
  await page.getByRole("button", { name: "Save column name" }).click();
  await expect(page.getByRole("heading", { name: "Ideas" })).toBeVisible();
});

test("drags a card to another column", async ({ page }) => {
  await page.goto("/");

  const dragHandle = page.getByTestId("drag-improve-onboarding-flow");
  const reviewColumn = page.getByTestId("column-review");
  const sourceBox = await dragHandle.boundingBox();
  const targetBox = await reviewColumn.boundingBox();

  expect(sourceBox).not.toBeNull();
  expect(targetBox).not.toBeNull();

  if (!sourceBox || !targetBox) {
    return;
  }

  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 120, {
    steps: 18,
  });
  await page.mouse.up();

  await expect(reviewColumn).toContainText("Improve onboarding flow");
  await expect(page.getByTestId("column-backlog")).not.toContainText(
    "Improve onboarding flow",
  );
});

test("renders on a mobile viewport without clipping the board chrome", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(
    page.getByRole("banner").getByText("Kanban", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Project Alpha Board" }),
  ).toBeVisible();
  await expect(page.getByTestId("kanban-column").first()).toBeVisible();
});
