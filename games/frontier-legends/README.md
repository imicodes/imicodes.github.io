# Frontier Legends v0.4.0

A local Western browser RPG set in the Cinder Basin. Take contracts, plan journeys and build your reputation across the survey map. The initial release stores progress in the browser and works without a Firebase project.

Use Node 22 or later. Run `npm ci` and `npm run dev` and open the Vite URL at `/games/frontier-legends/`.

Run `npm run check`, `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e`. Install Playwright Chromium with `npx playwright install chromium` before the first browser run.

The Vite entry lives in `src/index.html`. The root HTML and hashed bundles are the Pages release files. After verification, `npm run stage:pages` replaces just those release files from `dist/`. CI builds again and checks that the committed files match. This preserves the site's branch-based publishing layout and keeps the existing public URL.

Existing browser data is read from `frontier-legends-v01` when there is no IndexedDB record. Keep your play session on the same origin to migrate it. Use Save & settings to export a portable backup.
