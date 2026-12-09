# EZR-007 — TEAM-KILLER™ (v1.2.0 candidate)

A fictional robot arcade game. No real people, identifiable likenesses, real-world combat instruction or multiplayer. All rules, sprites and audio composition are original.

## Game contract

- The cabinet launches the standalone project-relative `arcade/team-killer/` page. Calibration remains unchanged; At EZR-007, PENCIL PUSHER™ was a nonlaunchable concept; EZR-008 adds its separate cartridge.
- Start is explicit. Phase I begins with a cyan player and three stationary amber support robots; remove all three with energy pulses to advance. No enemies or player damage in this phase.
- Phase II consists of three waves containing 3, 4 and 5 red opposition robots. Each has a 60-tick warning during which movement is permitted but fire and enemy actions are blocked. Projectiles are discarded at transitions. Third-wave robots take two hits; previous robots take one.
- The player has five shield points. Enemy contact within 16 pixels removes one shield point, followed by 60 ticks of invulnerability. The player can move away; no real-world physics is represented.
- Winning requires defeating all twelve opposing robots with shield remaining. Losing at zero shield ends the shift. Terminal states do not advance. Restart creates the original state with zero counters.
- Energy pulses have unlimited ammunition and a ten-tick cooldown; move six pixels per tick; bounded lifetime of 85 ticks. Collision is an inclusive endpoint-range query (11 pixels), not swept geometry. Stable target/shot ordering resolves overlaps.
- Movement: WASD or arrow keys; aim follows movement until mouse aiming takes precedence. Space or held primary canvas pointer fires. On-screen direction and fire buttons support held pointers; keyboard activation queues a single fixed-tick action. No inputs are retained after pause, focus loss, hidden tab or exit. A paused game requires explicit resume. Sound is opt-in.
- The arena is 480 × 270 logical pixels, rendered at fixed canvas resolution. Canvas inverts the engine's +Y-up coordinates. Motion uses exact integer subunits (256/pixel) and a 60 Hz fixed simulation tick, with at most six catch-up steps per frame. Target steering uses sixteen quantized directions and endpoint contact; no rigid-body or realistic combat claims.
- Simulation state is page-local. EZR-010 stores anonymous local victory tuples; no accounts, telemetry, real reports or external runtime calls.

## Engine and source boundary

Uses unchanged pinned VANILLAJS `motion2d`, `range2d`, `frame-gate`, `audio2d` from EZR-006; see [provenance](../vendor/vanillajs/provenance.json). No new donor assets, dependencies or engine modifications. FrameGate's presentation key is the simulation tick; reset invalidates the retained frame, and canvas restoration advances the context epoch. DOM HUD status updates are separate.

## Verification commands

```sh
bun test
uv run --no-project python scripts/verify_arcade_vendor.py
uv run --no-project python -m http.server 8000 --bind 127.0.0.1
```

Manual browser acceptance: open arcade/, launch TEAM-KILLER™, start, remove three support robots, survive all three waves, observe the review, restart and deliberately lose. Confirm focus loss pauses and clears input; test resume, touch/pointer release, sound toggle, cabinet return and the original calibration demo. Confirm project-relative Pages navigation and no remote runtime dependencies. Browser and Bun results must be recorded separately from executed model checks.

## Authoring-time model evidence

The model was executed in a JavaScript isolate with the pinned source of the movement and range modules, using export/import wrappers. This is not a native Bun or browser execution. A control-only route won at tick 976 with five shield points, three support robots removed, twelve opposition robots defeated, 82 pulses and 20 hits; a repeated run reproduced the same state. A no-input route after removing the squad lost at tick 676 with zero shield. These are deterministic game-state observations, not performance benchmarks. The owner must qualify browser playability and the distributed release independently.

### Review-head verification receipt

Runtime source head: `71f1870d17cf84c1247bf7ff76a4cc18cee5598a`; tree `b427987566e60ef4bc7d2f9c71d25b87d9e33578`.

- Executed all 28 committed test cases (173 assertions) in a JavaScript isolate using the exact pinned modules and committed source with import/export wrappers and a Bun-style assertion shim. PASS. This does not establish native Bun execution.
- Executed the committed browser adapter against simulated DOM and animation-frame clock: 27 assertions (14 DOM IDs and 13 lifecycle/input/route checks). PASS. Covered quick touch aim/fire, quick keyboard movement/fire, pointer cancellation, blur, clean resume, context loss/restoration and restart. This is not real Chromium or Web Audio playback.
- Verified 24/24 existing engine, application and calibration blobs unchanged from merged EZR-006.
- Native Bun, Python offline vendor verifier and real-browser playthrough remain NOT RUN in this execution. No CI, native FPS or release qualification claimed.
