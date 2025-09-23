from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    try:
        page.goto("http://localhost:5174/")
        page.wait_for_timeout(2000) # Wait for the animation to be visible
        page.screenshot(path="jules-scratch/verification/01_new_main_page.png")

        # Click the sign-in button
        sign_in_button = page.get_by_role("button", name="Sign in")
        sign_in_button.click()

        # Wait for the modal to appear
        expect(page.locator("#login-modal")).to_be_visible()
        page.screenshot(path="jules-scratch/verification/02_new_login_modal.png")

    finally:
        browser.close()

with sync_playwright() as playwright:
    run(playwright)
