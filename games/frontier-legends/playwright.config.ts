import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'tests',testMatch:'**/*.e2e.ts',timeout:90000,workers:1,
  use:{ channel:process.env.FRONTIER_BROWSER_CHANNEL || 'chromium', baseURL:'http://127.0.0.1:4383/games/frontier-legends/',launchOptions:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']} },
  webServer:{ command:'node node_modules/vite/bin/vite.js preview --configLoader runner --host 127.0.0.1 --port 4383 --strictPort',url:'http://127.0.0.1:4383/games/frontier-legends/',reuseExistingServer:false },
});