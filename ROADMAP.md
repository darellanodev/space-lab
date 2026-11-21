# SpaceLab – Roadmap for the Unity → Three.js port

Versioning: `0.X.0` for each new feature. The first digit stays at 0 until the port is complete.
Each delivery: `spacelab-v0-X-0.zip` with `manifest.json` and `package.json` in sync.

## Original game summary
- 3 levels (`scene1..3`) and 10 menu / tutorial / credits screens.
- Goal: turn on the 4 computers (`Computer`) → the exit door (`Exitdoor`) opens → the `Teleport` ends the level.
- 3 lives. Any damage: -1 life, computers, door and player position are reset. At 0 lives: Game Over for 4 s, then back to the menu.
- Dangers: **Ufo** (moves between two points with a sine wave, spins), **Laser** (2 s on / 2 s off, 4 s cycle), **DeathFloor** (lava / pit), **Girador** (rotating platform that drags the player).
- Saved progress (PlayerPrefs): last unlocked level, medals per level (= lives left: 1 bronze, 2 silver, 3 gold), tutorial forced on first run.
- HUD: hearts (lives), computers (x/4), Game Over sign.
- PC and mobile (touch) controls. Space skybox, baked lightmaps, particles (gas / smoke), music and sound effects.

## Milestones
| Version | Feature | Status |
|---|---|---|
| 0.1.0 | Vite + Three.js skeleton, scene, camera, game loop, manifest | ✅ |
| 0.2.0 | FBX model loader (GLB later) + space skybox + character animations demo | ✅ |
| 0.3.0 | Unity scene → JSON level importer (`tools/`) and loading of levels 1–3 (geometry, materials, lights) | ✅ |
| 0.4.0 | Character: movement (walk / run / jump), follow camera and collisions with walls and floor | ✅ |
| 0.5.0 | Computers, exit door, teleport and end of level | ✅ |
| 0.6.0 | GameManager: lives, level reset, Game Over | ✅ |
| 0.7.0 | Dangers: lava (DeathFloor) and lasers | ✅ |
| 0.8.0 | Dangers: UFOs and rotating platforms | ✅ |
| 0.9.0 | Audio: level music, sound effects, mute key (HUD was already done in 0.6.0) | ✅ |
| 0.10.0 | Lighting, approximated lightmaps, particles | ✅ |
| 0.11.0 | Main menu, level selector, loading screen | ✅ |
| 0.12.0 | Tutorial and credits | ✅ |
| 0.13.0 | Congratulations screen (basic saving of unlocks and medals was done in 0.11.0) | ✅ |
| 0.14.0 | Levels 2 and 3 checked and polished | ✅ |
| 0.15.0 | GitHub Actions: build and deploy to GitHub Pages on every push | ✅ |
| 0.16.0 | Touch / mobile controls | ✅ |
| 0.17.0 | Loading bar, separate Three.js file for the browser cache | ✅ |
| 0.18.0 | Smaller files: images to WebP and lighter music (public/ from 20 MB to 8 MB) | ✅ |
| 0.19.0 | Smaller character model: animations removed from the FBX (3.9 MB to 1 MB) | ✅ |
| 0.20.0 | PWA: installable, system bars visible (black), landscape, offline after the first visit | ✅ |

## Waiting for files
- [x] All models (`Assets/Meshes`, `.fbx`) and character / skybox textures
- [x] Scenes, prefabs, materials and animations (converted to text with `binary2text.exe`)
- [x] `guids.txt` (GUID index of the whole project, in `unity-meta/`)
- [x] Level textures and sprites (`public/textures/`)
- [x] Sounds (`public/audio/`, not used yet)
- [ ] Menu / HUD textures (`ui` part)
- [x] Unity Standard Assets scripts used by the player
- [x] Character controls and camera (ported from `ThirdPersonController.js` and `ThirdPersonCamera.js`)

## Technical decisions
- Vite + Three.js (ES modules). Own collisions (AABB / capsule) at first; Rapier if needed.
- Unity `.exr` lightmaps are not reused directly: they are approximated with lights / AO.
- `GUITexture` / `OnGUI` → HTML/CSS over the canvas.

## Pending for the author (art and texts, to do by hand)
- [ ] Main menu picture (`public/textures/ui/portadas/portada.png`): remove the version number from the design.
- [ ] Tutorial page 4 for phones (`tutorial_pag4_mobile.png`): change the picture so it looks like the real touch controls (floating joystick on the left, JUMP button on the right, EXIT button at the top right).
- [ ] Credits picture (`creditos.png`): it says Unity. Change the text to say that the game was first made with Unity and that this version was ported to Three.js.
- [ ] App icon (`public/icons/*.png`): now it is the astronaut head cut from the cover. Make a nicer 512 x 512 icon (and a maskable one with the drawing inside the central 80 %).
