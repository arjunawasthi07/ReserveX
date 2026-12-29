import { test, expect } from "@playwright/test";

async function openShow(browser, email) {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByRole("link", { name: /E2E Show/ }).click();
  return page;
}

test("a held and paid seat updates live for another user", async ({
  browser,
}) => {
  const buyer = await openShow(browser, "buyer@example.com");
  const watcher = await openShow(browser, "watcher@example.com");
  await expect(
    watcher.getByRole("button", { name: "Seat A1, available" }),
  ).toBeEnabled();

  await buyer.getByRole("button", { name: "Seat A1, available" }).click();
  await buyer.getByRole("button", { name: "Hold for ₹200" }).click();
  await expect(
    watcher.getByRole("button", { name: "Seat A1, held" }),
  ).toBeDisabled();

  await buyer.getByRole("button", { name: /Pay now/ }).click();
  await expect(
    watcher.getByRole("button", { name: "Seat A1, booked" }),
  ).toBeDisabled();
});
