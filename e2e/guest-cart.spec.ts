import { expect, test } from "@playwright/test"

test("guests can fill a cart that survives a reload", async ({ page }) => {
  await page.goto("/products")
  await page.getByRole("button", { name: /^Add .* to cart$/ }).first().click()

  const cartLink = page.getByRole("link", { name: "Cart", exact: true })
  await expect(cartLink).toContainText("1")

  await page.reload()
  await expect(cartLink).toContainText("1")

  await cartLink.click()
  await expect(page).toHaveURL(/\/cart$/)
  await expect(page.getByRole("link", { name: "Sign in to Checkout" })).toHaveAttribute(
    "href",
    /\/login\?callbackUrl=(%2F|\/)checkout/,
  )
})
