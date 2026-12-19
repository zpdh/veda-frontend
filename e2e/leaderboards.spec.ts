import { expect, test } from "@playwright/test";
import { mockVedaApi } from "./support/mock-api";

test.describe("Leaderboards page", () => {
  test("renders the Global weight board entries", async ({ page }) => {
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
    await expect(page.getByText("1–25")).toBeVisible();
  });

  test("pages to the next page and updates rows and URL", async ({ page }) => {
    await mockVedaApi(page);
    await page.goto("/leaderboards?objective=Zenith");

    await expect(page.getByRole("link", { name: "Player1", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Next page" }).click();

    await expect(page).toHaveURL(/objective=Zenith/);
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByRole("link", { name: "Player26", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Player1", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("preselects objective and page from a deep link", async ({ page }) => {
    await mockVedaApi(page);
    await page.goto("/leaderboards?objective=Zenith&page=2");

    await expect(page.getByRole("heading", { name: "Zenith" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Player26", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByRole("link", { name: "Player1", exact: true })).toHaveCount(0);
  });

  test("category chips expose aria-pressed and filter picker options", async ({ page }) => {
    await mockVedaApi(page);
    await page.goto("/leaderboards");

    const allChip = page.getByRole("button", { name: "All", exact: true });
    const combatChip = page.getByRole("button", { name: "Combat", exact: true });
    await expect(allChip).toHaveAttribute("aria-pressed", "true");
    await expect(combatChip).toHaveAttribute("aria-pressed", "false");

    await combatChip.click();
    await expect(combatChip).toHaveAttribute("aria-pressed", "true");
    await expect(allChip).toHaveAttribute("aria-pressed", "false");
    await expect(page).toHaveURL(/category=Combat/);

    await page.getByRole("combobox", { name: "Leaderboard" }).click();
    await expect(page.getByRole("option", { name: /Twisted Wins/ })).toBeVisible();
    await expect(page.getByRole("option", { name: /Global weight/ })).toBeVisible();
    await expect(page.getByRole("option", { name: /Aurora/ })).toHaveCount(0);
    await expect(page.getByRole("option", { name: /Hexfall/ })).toHaveCount(0);

    await page.keyboard.press("Escape");
    await allChip.click();
    await expect(allChip).toHaveAttribute("aria-pressed", "true");
    await expect(combatChip).toHaveAttribute("aria-pressed", "false");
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
