import type { Page } from '@playwright/test';

export const getToast = (page: Page) => page.locator('[data-sonner-toast]');
