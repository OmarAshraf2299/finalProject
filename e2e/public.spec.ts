import { expect, test } from "@playwright/test"

test("home page shows the hero slider and products", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator(".swiper").first()).toBeVisible()
  await expect(page.getByRole("link", { name: /^View / }).first()).toBeVisible()
})

test("search from the navbar lists matching products", async ({ page }) => {
  await page.goto("/")
  const search = page.getByRole("searchbox", { name: "Search products" }).or(page.getByLabel("Search products")).first()
  await search.fill("shirt")
  await search.press("Enter")
  await expect(page).toHaveURL(/\/products\?.*q=shirt/i)
  await expect(page.getByRole("heading", { name: "Search Results" })).toBeVisible()
})

test("a category page lists its products", async ({ page }) => {
  await page.goto("/categories")
  await page.locator('a[href^="/categories/"]').first().click()
  await expect(page).toHaveURL(/\/categories\/[a-f0-9]{24}/)
  await expect(page.locator("h1")).toBeVisible()
})

test("product details page has add to cart", async ({ page }) => {
  await page.goto("/products")
  await page.getByRole("link", { name: /^View / }).first().click()
  await expect(page).toHaveURL(/\/product\/[a-f0-9]{24}/)
  await expect(page.getByRole("button", { name: /add to cart/i }).first()).toBeVisible()
})

test("infinite scroll loads more products", async ({ page }) => {
  await page.goto("/products")
  const cards = page.getByRole("link", { name: /^View / })
  await expect(cards).toHaveCount(20)
  await page.getByText(/Load more|Loading more products/).first().scrollIntoViewIfNeeded()
  await expect.poll(() => cards.count()).toBeGreaterThan(20)
})

for (const path of ["/wishlist", "/checkout", "/allorders", "/allorders/000000000000000000000000", "/profile"]) {
  test(`${path} sends logged-out visitors to login`, async ({ page }) => {
    await page.goto(path)
    await expect(page).toHaveURL(/\/login\?callbackUrl=/)
    await expect(page.getByRole("heading", { name: "Welcome Back" })).toBeVisible()
  })
}

test("unknown pages show the 404 page", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist")
  expect(res?.status()).toBe(404)
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible()
})
