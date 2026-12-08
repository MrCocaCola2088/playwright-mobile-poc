import { type Page, type Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly mainNav: Locator;
  readonly hamburger: Locator;
  readonly mobileNavDrawer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByTestId('dashboard-heading');
    this.mainNav = page.getByTestId('main-nav');
    this.hamburger = page.getByTestId('hamburger-menu');
    this.mobileNavDrawer = page.getByTestId('mobile-nav-drawer');
  }

  async openMobileMenu() {
    await this.hamburger.click();
    await this.mobileNavDrawer.waitFor({ state: 'visible' });
  }
}
