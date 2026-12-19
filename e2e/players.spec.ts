import { expect, test } from "@playwright/test";
import { mockVedaApi } from "./support/mock-api";

test.describe("Players", () => {
  test.beforeEach(async ({ page }) => {
    await mockVedaApi(page);
  });

  test("renders a player profile with weight, rank, entries, badges and achievements", async ({
    page,
  }) => {
    await page.goto("/players/wucatgoty");

    await expect(page.getByRole("heading", { level: 1, name: "wucatgoty" })).toBeVisible();
    await expect(page.getByText("Global #1")).toBeVisible();

    const stats = page.locator('dl[aria-label="Player statistics"]');
    await expect(stats).toContainText("Veda weight");
    await expect(stats).toContainText("4,321.50");
    await expect(stats).toContainText("Global rank");
    await expect(stats).toContainText("#1");
    await expect(stats).toContainText("Board entries");
    await expect(stats).toContainText("2");

    const badge = page.getByRole("link", { name: "#1 on Zenith" });
    await expect(badge).toHaveAttribute("href", "/leaderboards?objective=Zenith");

    const progressbar = page.getByRole("progressbar", {
      name: /achievement completion for wucatgoty/i,
    });
    await expect(progressbar).toHaveAttribute("aria-valuenow", "67");
    await expect(page.getByText("67.1%")).toBeVisible();
    await expect(page.getByText("924 of 1,378 achievements completed")).toBeVisible();

    await expect(page.locator("body")).not.toContainText(/playtime/i);
  });

  test("shows a not-found state for an unknown player while keeping search", async ({
    page,
  }) => {
    await page.goto("/players/nobody");

    await expect(page.getByText("Player not found")).toBeVisible();
    await expect(page.getByText(/nobody/)).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Search players" })).toBeVisible();
  });

  test("searches from /players, selects a suggestion and navigates to the profile", async ({
    page,
  }) => {
    await page.goto("/players");

    await expect(page.getByRole("heading", { level: 1, name: "Players" })).toBeVisible();
    await page.getByRole("combobox", { name: "Search players" }).fill("wuc");
    await page.getByRole("option", { name: "wucatgoty" }).click();

    await expect(page).toHaveURL(/\/players\/wucatgoty$/);
    await expect(page.getByRole("heading", { level: 1, name: "wucatgoty" })).toBeVisible();
  });

  test("URL-encodes submitted player names with spaces", async ({ page }) => {
    await page.goto("/players");

    const search = page.getByRole("combobox", { name: "Search players" });
    await search.fill("Player 1");
    await search.press("Enter");

    await expect(page).toHaveURL(/\/players\/Player%201$/);
    await expect(page.getByRole("heading", { level: 1, name: "Player 1" })).toBeVisible();
  });
});
