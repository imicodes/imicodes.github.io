# Frontier Legends v0.4.4

A local Western browser RPG set in the Cinder Basin. Take contracts, plan journeys and build your reputation across the survey map. The initial release stores progress in the browser and works without a Firebase project.

Choose a portrait and profession, then open the tracked dispatch to see its location and the required job. Work orders automatically include travel. The trading post can commission improvements while you travel elsewhere.

Open Character or press 1 to change your portrait, check your profession perk and see how much XP you need for the next level. Select Local jobs to see skills used at your current landmark, or Trained to review where you spent points. Press + to train a rank. Select a contract name to find matching work on the map.

Open Satchel or press 2. Select a packed item or equipment slot for details. Use Equip and Unequip, or drag gear onto the highlighted slot and back to the bag. Filter gear and goods, then sort by type, name or stack size. At a trading post with a clear itinerary you can sell one good at a time and purchase missing equipment from an empty slot if you have the funds.

Click or tap a site to open its wheel. Hover over a job to preview it. Select the job to keep its details open, then press Accept or Queue. The MIN button cycles between 1, 5 and 15 minutes. The compass previews a journey without a job. At your current stop this button opens the town, itinerary or satchel. Use the arrow keys to move between wheel buttons, Enter to select and Escape to close.

Drag or pinch the map, click the overview to jump, or press / to search. Keys 1–6 open the six windows in toolbar order. Use + and − to zoom and Escape to close the current window or clear a search.

Use Node 22 or later. Run `npm ci` and `npm run dev` and open the Vite URL at `/games/frontier-legends/`.

Run `npm run check`, `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e`. Install Playwright Chromium with `npx playwright install chromium` before the first browser run.

The Vite entry lives in `src/index.html`. The root HTML and hashed bundles are the Pages release files. After verification, `npm run stage:pages` replaces just those release files from `dist/`. CI builds again and checks that the committed files match. This preserves the site's branch-based publishing layout and keeps the existing public URL.

Existing browser data is read from `frontier-legends-v01` when there is no IndexedDB record. Keep your play session on the same origin to migrate it. Use Save & settings to export a portable backup.
