import { allure } from 'allure-playwright';

export class TestLogger {
  static info(message: string, ...args: any[]): void {
    console.log(`[INFO] ${message}`, ...args);
    // Allure reporting for playwright
    if (typeof allure !== 'undefined') {
      allure.step(message);
    }
  }

  static error(message: string, error?: Error): void {
    console.error(`[ERROR] ${message}`, error);
    if (typeof allure !== 'undefined') {
      allure.step(`❌ ${message}`);
      if (error) {
        allure.attachment('Error Details', JSON.stringify({
          message: error.message,
          stack: error.stack,
        }, null, 2), 'application/json');
      }
    }
  }

  static step(description: string): void {
    console.log(`[STEP] ${description}`);
    if (typeof allure !== 'undefined') {
      allure.step(description);
    }
  }
}
