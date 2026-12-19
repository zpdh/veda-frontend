import { expect, test } from "@playwright/test";
import { mockVedaApi } from "./support/mock-api";

test.describe("Leaderboards page", () => {
  test("renders the first 20 Global weight entries", async ({ page }) => {
    await mockVedaApi(page);
    await page.goto("/leaderboards");

    await expect(page.getByRole("heading", { level: 1, name: "Leaderboards" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Global weight" })).toBeVisible();

    const firstRow = page
      .getByRole("row")
      .filter({ has: page.getByRole("link", { name: "Player1", exact: true }) });
    await expect(firstRow).toContainText("#1");
    await expect(firstRow).toContainText("5,000.00");
    await expect(page.getByRole("link", { name: "Player1", exact: true })).toHaveAttribute(
      "href",
      "/players/Player1",
    );
    await expect(page.getByRole("button", { name: "Veda Weight", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("link", { name: "Player21", exact: true })).toHaveCount(0);
  });

  test("loads more entries when the leaderboard container is scrolled", async ({ page }) => {
    await mockVedaApi(page);
    await page.goto("/leaderboards");

    await expect(page.getByRole("link", { name: "Player1", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Player21", exact: true })).toHaveCount(0);

    await page.getByTestId("leaderboard-scroll").evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });

    await expect(page.getByRole("link", { name: "Player21", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Player30", exact: true })).toBeVisible();
    await expect(page.getByText(/End of board/)).toContainText("30 entries");
  });

  test("selects an objective from the picker and updates the URL", async ({ page }) => {
    await mockVedaApi(page);
    await page.goto("/leaderboards");

    const picker = page.getByRole("combobox", { name: "Leaderboard" });
    await picker.click();
    await page.getByRole("option", { name: /Zenith/ }).click();

    await expect(page).toHaveURL(/\/leaderboards\?objective=Zenith$/);
    await expect(page.getByRole("heading", { name: "Zenith" })).toBeVisible();

    const firstRow = page
      .getByRole("row")
      .filter({ has: page.getByRole("link", { name: "Player1", exact: true }) });
    await expect(firstRow).toContainText("#1");
    await expect(firstRow).toContainText("1,000");
    await expect(page.getByText("60 ranked players")).toBeVisible();
  });

  test("category chips display the available leaderboards", async ({ page }) => {
    await mockVedaApi(page);
    await page.goto("/leaderboards");

    const allChip = page.getByRole("button", { name: "All", exact: true });
    const combatChip = page.getByRole("button", { name: "Combat", exact: true });
    await expect(allChip).toHaveAttribute("aria-pressed", "true");
    await expect(combatChip).toHaveAttribute("aria-pressed", "false");

    await combatChip.click();
    await expect(combatChip).toHaveAttribute("aria-pressed", "true");
    await expect(allChip).toHaveAttribute("aria-pressed", "false");
    await expect(page).toHaveURL(/\/leaderboards$/);

    const list = page.getByRole("group", { name: "Available leaderboards" });
    await expect(list.getByRole("button", { name: "Twisted Wins", exact: true })).toBeVisible();
    await expect(list.getByRole("button", { name: "Veda Weight", exact: true })).toBeVisible();
    await expect(list.getByRole("button", { name: "Aurora", exact: true })).toHaveCount(0);
    await expect(list.getByRole("button", { name: "Hexfall", exact: true })).toHaveCount(0);

    await list.getByRole("button", { name: "Twisted Wins", exact: true }).click();

    await expect(page).toHaveURL(/\/leaderboards\?objective=TwistedXWins$/);
    await expect(page.getByRole("heading", { name: "Twisted Wins" })).toBeVisible();
    const firstRow = page
      .getByRole("row")
      .filter({ has: page.getByRole("link", { name: "Player1", exact: true }) });
    await expect(firstRow).toContainText("1,000");

    await allChip.click();
    await expect(allChip).toHaveAttribute("aria-pressed", "true");
    await expect(list.getByRole("button", { name: "Aurora", exact: true })).toBeVisible();
  });

  test("returns to the Global weight board from the Global button", async ({ page }) => {
    await mockVedaApi(page);
    await page.goto("/leaderboards?objective=Zenith");

    await expect(page.getByRole("heading", { name: "Zenith" })).toBeVisible();
    const globalButton = page.getByRole("button", { name: "Veda Weight", exact: true });
    await expect(globalButton).toHaveAttribute("aria-pressed", "false");

    await globalButton.click();

    await expect(page).toHaveURL(/\/leaderboards$/);
    await expect(page.getByRole("heading", { name: "Global weight" })).toBeVisible();
    await expect(globalButton).toHaveAttribute("aria-pressed", "true");
    const firstRow = page
      .getByRole("row")
      .filter({ has: page.getByRole("link", { name: "Player1", exact: true }) });
    await expect(firstRow).toContainText("5,000.00");
  });

  test("shows an error state and recovers on retry", async ({ page }) => {
    let failWeight = true;
    await mockVedaApi(page, { shouldFailWeight: () => failWeight });
    await page.goto("/leaderboards");

    const alert = page.getByRole("alert");
    await expect(alert).toBeVisible({ timeout: 10_000 });
    await expect(alert).toContainText(/could not load global weight/i);

    failWeight = false;
    await alert.getByRole("button", { name: /try again/i }).click();

    await expect(page.getByRole("link", { name: "Player1", exact: true })).toBeVisible();
    await expect(page.getByRole("alert")).toHaveCount(0);
  });
});
