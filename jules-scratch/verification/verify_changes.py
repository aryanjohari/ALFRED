from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    try:
        page.goto("http://localhost:5174/")
        page.screenshot(path="jules-scratch/verification/01_main_page.png")

        # Click the sign-in button
        sign_in_button = page.get_by_role("button", name="Sign in")
        sign_in_button.click()

        # Wait for the modal to appear
        expect(page.locator("#login-modal")).to_be_visible()
        page.screenshot(path="jules-scratch/verification/02_login_modal.png")

        # Click the close button
        close_button = page.get_by_role("button").nth(4)
        close_button.click()

        # Wait for the modal to disappear
        expect(page.locator("#login-modal")).not_to_be_visible()
        page.screenshot(path="jules-scratch/verification/03_modal_closed.png")

    finally:
        browser.close()

with sync_playwright() as playwright:
    run(playwright)
