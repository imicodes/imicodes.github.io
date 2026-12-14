import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'tests',testMatch:'**/*.e2e.ts',timeout:45000,workers:1,
  use:{ channel:process.env.FRONTIER_BROWSER_CHANNEL || 'chromium', baseURL:'http://127.0.0.1:4373/games/frontier-legends/',launchOptions:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']} },
  webServer:{ command:'npm run preview -- --host 127.0.0.1 --port 4373 --strictPort',url:'http://127.0.0.1:4373/games/frontier-legends/',reuseExistingServer:false },
});