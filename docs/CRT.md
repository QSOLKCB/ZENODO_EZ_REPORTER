# EZR-009 — Phosphor Overdrive™ (v1.4.0 candidate)

Both games retain their 480 × 270 Canvas 2D simulation presentation and original input canvas. A second pointer-transparent canvas displays the same source via pinned Three.js r180. A local dynamic import allows native pixels to continue if the 3D renderer cannot load. The shader uses nearest sampling, a fixed 960 × 540 output, source-row scanlines, RGB mask, subtle four-neighbour glow and vignette. Optional curved mode uses a symmetric polynomial warp. The default is flat CRT; native pixels is always selectable. No animated flicker, temporal feedback or independent animation loop. No new dependency, network API or storage.

The shader samples source coordinates by p*(1+k*p.yx²), where p=2*uv-1, k=0 for flat and 0.045 for curved. TEAM-KILLER pointer mapping applies the same transform in top-down coordinates; raw fallback uses zero curvature. The underlying source canvas retains keyboard focus and pointer capture. The overlay is hidden on initialization/render/context failure and native controls remain available. The adapter registers its restoration listener after the Three renderer is constructed, so its synchronous redraw runs after Three's internal restoration handler; shader or initialization failure permanently selects native fallback for that page load. Rendering updates only on changed game source frames or display selection/restoration. Existing game models, rules, replay and audio are unchanged. Decorative sprite/floor/conveyor details are presentation only.

## Acceptance
Run bun test and the existing Python vendor verifier. Serve locally, open both games, compare native/flat/curved modes while idle, playing, paused and at terminal screens. Verify pointer aim at centre and edges in curved mode; test mobile sizes, keyboard/touch, resize, context loss and restoration, and unavailable WebGL. Check original victory/loss and Pencil Pusher override. No new native GPU timing or visual quality claim until a real browser run. This PR focuses on graphics; expanded music, attract mode and persistent scores are not included.

## Review evidence

Runtime head `e02aaf2f72a16b7d8bb9ebf9b59ad967dd9fe387`; tree `1f38c808eed6e1df3e1d37b36276a5a2881eb2d6`.

- Earlier runtime head `130a1354516aa8f2b3b1ddff34da77384b758427`: 43 test cases / 267 assertions passed using exact fetched source, import/export wrappers, Bun-style assertions, simulated Three API and a microtask shim. No native Bun claim.
- Final shader phase update: all 7 CRT cases / 51 assertions re-executed and passed with the same harness; 8 static DOM wiring checks passed. The 37 earlier test cases / 218 assertions are unchanged, with their game-model and engine inputs preserved; combined inventory 44 cases / 269 assertions. This is not one final native execution.
- 28/28 original application, engine, game-model, cabinet and existing test blobs preserved exactly.
- Local Chromium launches but reports WebGL2 unavailable; the container cannot resolve GitHub and Bun is not installed. Shader compilation, visual output, real browser integration and native Bun are NOT RUN. Owner browser comparison is required before release qualification.

### Corrective review evidence

Runtime head `3881999ab424bb2f90a3fe55cd4614c42e72781b`. Both display selectors retain native keyboard handling; focusing the selector clears held and queued game input. CRT restoration redraw is ordered after the renderer's own listener, including when paused.

- Executed the three new regressions against the preceding PR runtime head `d145b195c6f28319b0c0187918e91d13bcc6ad6a`: both selector cases failed (Space prevented), and restoration failed (expected two successful renders total, actual one). The original seven CRT tests passed.
- Corrected runtime: all ten CRT and selector cases / 81 assertions PASS using exact source in the JS isolate with import/export wrappers, assertion shim, simulated DOM, animation clock and Three API. Restoration regression includes microtask checkpoints between native-style event listeners. No native browser, WebGL or Bun execution claimed.
- Existing 37 non-CRT cases, models and vendor inputs retained; expected full inventory 47 tests / 299 assertions. No unrelated runtime changes. Both HTML files already contain exactly one `arena` canvas.
