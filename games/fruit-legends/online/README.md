# v0.14.1 Firebase Online
Active client uses the existing Firebase web configuration and App Check. Supabase schema and Node relay are legacy unused files.
1. In Firebase console select imicodes-health-dashboard. In Firestore Rules add only the fruitLegendsPlayers match from firestore.merge.rules inside the existing documents match. Preserve all live rules; repository snapshot may differ.
2. Create Realtime Database in locked mode if not already present. Merge fruitLegends subtree from database.rules.json into existing rules; ensure no permissive ancestor rules. Copy exact database URL into config.js.
3. Verify App Check enforcement and Google authentication for the existing web app. Test with two accounts, verify cross-account save access denied and dashboard still works.
4. In game Online, sign in, upload or restore before enabling automatic sync. Join online world for movement/chat.
Limitations: client-authoritative saves and movement; no secure combat/trading, no server-side chat rate limit or retention, one presence per UID, local offline character shared within browser profile. Auto sync pauses on conflict. Free quota not guaranteed. Browser and rules emulator tests pending.
