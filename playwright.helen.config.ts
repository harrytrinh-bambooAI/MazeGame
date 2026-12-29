// Helen · TC-092 R1: cấu hình gốc + nới thời gian CHỜ của expect (5 s → 90 s) và action vì máy tải 45–60 (KHÔNG đổi ngưỡng đo, KHÔNG đổi spec). Dùng cho lượt chạy lại ca đỏ do tải.
import base from './playwright.config';
import { defineConfig } from '@playwright/test';

export default defineConfig({ ...base, expect: { timeout: 90_000 }, use: { ...base.use, actionTimeout: 90_000, navigationTimeout: 120_000 } });
