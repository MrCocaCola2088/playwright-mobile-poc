import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

/**
 * @site Navigation Context
 * -----------------------------------------------
 * Application: HumanEvolution Demo SaaS (multi-tenant)
 * Entry:       /login
 * Happy path:  /login → /dashboard → /settings/profile (or feature area)
 *
 * Key HTML elements & preferred selectors (viewport-aware):
 *   - [data-testid="email-input"]              Login email field
 *   - [data-testid="password-input"]           Login password
 *   - [data-testid="submit-login"]             Login submit button
 *   - [data-testid="main-nav"]                 Desktop horizontal navigation
 *   - [data-testid="hamburger-menu"]           Mobile menu toggle (hidden on desktop)
 *   - [data-testid="mobile-nav-drawer"]        Mobile navigation drawer
 *   - [data-testid="dashboard-heading"]        Dashboard title
 *   - [data-testid="user-avatar"]              User menu trigger
 *   - [data-testid="logout-button"]            Logout action
 *
 * Known dynamic / flaky regions:
 *   - Toast notifications (role="status" or [data-testid="toast"])
 *   - Loading skeletons on dashboard widgets
 *   - Responsive reflow of cards / tables below 768px
 *   - Mobile drawer open/close animation
 *
 * Viewport notes for agents / MCP:
 *   - Desktop (≥1024px): use [data-testid="main-nav"] links
 *   - Mobile / tablet: open [data-testid="hamburger-menu"] then use drawer links
 *   Prefer data-testid over CSS/XPath in all cases.
 * -----------------------------------------------
 */

test.describe('Mobile / Responsive coverage', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('demo@humanevolution.online', 'demo');
  });

  test('dashboard is usable on current viewport', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await expect(dashboard.heading).toBeVisible();

    const viewport = page.viewportSize();
    const isMobile = viewport && viewport.width < 768;

    if (isMobile) {
      // Mobile path: hamburger must be visible and open the drawer
      await expect(dashboard.hamburger).toBeVisible();
      await dashboard.openMobileMenu();
      await expect(dashboard.mobileNavDrawer).toBeVisible();
      await expect(dashboard.mainNav).toBeHidden();
    } else {
      // Desktop path: main nav visible, hamburger hidden
      await expect(dashboard.mainNav).toBeVisible();
      await expect(dashboard.hamburger).toBeHidden();
    }

    // Common assertion: no horizontal overflow
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const windowWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(windowWidth + 1);
  });

  test('can navigate to profile via appropriate menu', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const viewport = page.viewportSize();
    const isMobile = viewport && viewport.width < 768;

    if (isMobile) {
      await dashboard.openMobileMenu();
      await dashboard.mobileNavDrawer.getByRole('link', { name: /profile|settings/i }).click();
    } else {
      await dashboard.mainNav.getByRole('link', { name: /profile|settings/i }).click();
    }

    await expect(page.getByTestId('profile-heading')).toBeVisible();
  });
});
