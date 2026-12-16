import { expect, test } from "@playwright/test"

// Runs only when a test account is provided (FRESHCART_TEST_EMAIL / FRESHCART_TEST_PASSWORD).
// It merges a guest cart into the account and goes as far as the checkout form,
// without placing a real order.
const email = process.env.FRESHCART_TEST_EMAIL
const password = process.env.FRESHCART_TEST_PASSWORD

test.skip(!email || !password, "no test account configured")

test("guest cart merges into the account after login", async ({ page }) => {
  await page.goto("/products")
  await page.getByRole("button", { name: /^Add .* to cart$/ }).first().click()
  await expect(page.getByRole("link", { name: "Cart", exact: true })).toContainText(/\d/)

  await page.goto("/login?callbackUrl=/cart")
  await page.getByLabel("Email").fill(email!)
  await page.getByLabel("Password").fill(password!)
  await page.getByRole("button", { name: "Sign In" }).click()

  await expect(page).toHaveURL(/\/cart$/)
  await expect(page.getByRole("link", { name: "Proceed to Checkout" })).toBeVisible()

  await page.getByRole("link", { name: "Proceed to Checkout" }).click()
  await expect(page).toHaveURL(/\/checkout$/)
})
