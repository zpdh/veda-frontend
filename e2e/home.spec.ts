import { expect, test } from "@playwright/test";
import { mockVedaApi } from "./support/mock-api";

test.describe("Home page", () => {
  test.beforeEach(async ({ page }) => {
    await mockVedaApi(page);
  });

  test("renders the Veda heading and primary links", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: "Veda" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Leaderboards", exact: true })).toHaveAttribute(
      "href",
      "/leaderboards",
    );
    await expect(page.getByRole("link", { name: "Players", exact: true })).toHaveAttribute(
      "href",
      "/players",
    );
    await expect(page.getByRole("link", { name: "Explore leaderboards" })).toHaveAttribute(
      "href",
      "/leaderboards",
    );
    await expect(
      page.getByRole("link", { name: "Search players" }).first(),
    ).toHaveAttribute("href", "/players");
  });

  test("clicking Leaderboards navigates to /leaderboards", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Leaderboards", exact: true }).click();

    await expect(page).toHaveURL(/\/leaderboards$/);
    await expect(page.getByRole("heading", { level: 1, name: "Leaderboards" })).toBeVisible();
  });
});
