# Fruit Legends v0.14 development setup
1. Create a free Supabase project. Run schema.sql once in SQL Editor. Enable email authentication and set Site URL to https://imicodes.github.io/games/fruit-legends/ . Keep email confirmation enabled.
2. Set supabaseUrl and supabaseKey in config.js to the project URL and public publishable (or anon) key. Never commit service-role keys.
3. Optional movement relay: create a Render web service from this repository, root directory games/fruit-legends/online/server, build npm install, start npm start, health path /health. Select free instance if available. Set SUPABASE_URL, SUPABASE_KEY (public key), ALLOWED_ORIGIN=https://imicodes.github.io. Set serverUrl in config.js to wss://YOUR-SERVICE.onrender.com/world.
4. Open the game and click Online. Register, confirm email, sign in. Save and restore are explicit actions; restore backs up the local save first.
5. Test with two accounts in separate browsers. Free hosting may sleep or have quotas. No paid resources are required by the code.
Security boundary: cloud saves are private but client-authored, not trusted competitive data. Relay authenticates connections, bounds coordinates and limits messages, but does not validate movement physics or combat. Do not use it for trading or ranked play. Sessions reconnect after 15 minutes. No shared combat yet.
