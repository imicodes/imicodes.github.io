# Fruit Legends v0.27 · Sunwake

Open the studio with U or Inventory → Character. Drag to rotate, use Face view to inspect a preset, and save to apply the draft. Reset restores the starting cosmetics and retains the saved name and race. Emotes are under Character. Jump a second time while airborne to flip.

## Integration

The game loads a single local GLB per requested detail level. The creator and remote avatars share sources, textures and geometry for matching looks. Voyager is an original player rig. Existing NPCs and the fallback player renderer remain available. Equipped boots, gloves, helmets and capes override the associated cosmetic slots. Stats and inventory use the original gear system. Unarmed stance hides the prop and changes the combo pose without changing stats.

The character is approximately 1.84 units tall, including hair. The GLBs contain 62 joints, skin weights, UVs and two morph targets. Animation runs in voyager.js, so GLB viewers alone do not show the in-game motion, colour palettes or visibility masks. Each file holds multiple alternative layers. Do not draw or benchmark the unfiltered wardrobe as one outfit.

| Asset | Default visible triangles | File bytes |
| --- | ---: | ---: |
| voyager0.glb | 13,452 | 322,392 |
| voyager1.glb | 6,764 | 192,504 |
| voyager2.glb | 3,590 | 124,868 |

High and Ultra use the close model on desktop. Medium and touch screens start at the middle level. Low uses the lightest model. Remotes switch at 12 and 32 units and receive fewer pose updates past 15 and 40 units. The material uses a shared procedural 2048 or 1024 pixel fabric map, vertex colours, PBR lighting, rim shading and a soft contact shadow.

## Rebuild the original art

Run from this directory with Blender 4.3 and Node.js. Install meshoptimizer in a temporary tools directory or use a local dev installation.

    blender -b -t 2 -P forge.py
    npm install --no-save --package-lock=false meshoptimizer@0.22.0
    node compress.cjs

The exporter sweeps parametric sections, validates the surfaces using Blender and writes glTF 2.0. The compressor verifies every decoded buffer byte for byte. Keep index order intact. Node extras.parts holds the first index, count, palette key and wardrobe slot for each panel. The Three.js loader needs EXT_meshopt_compression. Bump the GLB query version in voyager.js after changing assets.

The vendor folder contains Three.js 0.170.0 and its bundled ES module add-ons (MIT, vendor/LICENSE). The bundle exports GLTFLoader, SkeletonUtils.clone, EffectComposer, RenderPass, UnrealBloomPass and OutputPass with three external. The Meshopt decoder is from meshoptimizer 0.22.0 (MIT, vendor/LICENSE.md). No third-party character art is in the new GLBs.

## Multiplayer deployment

Deploy the optional costume validation rule under fruitLegends/v1/players/$uid from online/database.rules.json to the matching Realtime Database. Compare live rules before applying to preserve any unrelated settings. GitHub Pages cannot publish Firebase rules. Until that rule is active the client retries permission-denied movement writes without the costume field. A reload retries cosmetics. No new authentication or Firestore permissions are needed.

Costume protocol version 1 sends bounded integer choices, RGB values, race, prop, transformation and action IDs. The player save retains appearance under the existing key. Changing field order requires a protocol bump. Missing values use defaults. Local effects, mesh data and textures do not travel over Firebase.

## Checks

Run the game over HTTP. In the browser console run the following from the game directory to check all default LODs, actions, grip joints, mask counts and cosmetic round trips.

    await import('./check-voyager.js').then(m => m.check())

Check the ferry, walking, double jump, casting, weapon changes, emotes and return from the studio. Test multiplayer with two authenticated users after deploying the rule. The emulator is suitable for checking rule compatibility and cross-user write rejection. Measure actual frame rates on target devices before claiming a frame budget.
