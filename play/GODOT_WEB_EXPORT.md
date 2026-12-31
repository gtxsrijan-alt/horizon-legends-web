# Godot 4 Web Export Guide (Arch Linux → GitHub Pages)

This site currently ships the lazy-loaded **HTML5 Canvas Drift & Loop Demo** (`play/drift-demo.js`) because no Godot 4.8 Web export templates are installed locally and `horizon-legends/godot_game/project.godot` uses the **Forward+ (Vulkan)** renderer, which does not run reliably in browser WebGL2.

When you want to export a real Godot 4 WebAssembly build alongside (or replacing) the Canvas demo, follow these steps on Arch Linux:

## 1. Check Godot Version & Install Matching Export Templates
In this workspace, `/usr/bin/godot` is `4.8.stable.arch_linux.6b1d9928d`.
- Open **Godot → Editor → Manage Export Templates…** and download the matching `4.8.stable` templates (installs to `~/.local/share/godot/export_templates/4.8.stable/`), **or** download the `.tpz` release for the exact version.
- Never mix export template versions (e.g. `4.3` templates with `4.8` editor).

## 2. Create a Separate Compatibility (`gl_compatibility`) Branch / Preset
Do **not** overwrite your desktop Forward+ setup directly without keeping a backup:
- In `Project → Project Settings → Rendering`:
  - Set a **Web override** (`renderer/rendering_method.web = "gl_compatibility"`).
  - Keep `Forward+` for Linux PC and `Mobile` for Android APK.
- Simplify heavy Forward+-only effects for WebGL2:
  - `liquid_glass.gdshader` uses `hint_screen_texture` mipmapped blur — test it on WebGL2 and replace with a lightweight translucent panel if shader compile times or frame drops spike.
  - Keep directional shadow atlas at `1024`–`2048` and disable `SSAO` / `SDFGI` / `Volumetric Fog` in Web builds.
  - Compress GLB textures (`BMW M8` = 6 MB, `Mustang GT` = 11 MB) so the initial `.pck` download stays small for browser visitors.

## 3. GitHub Pages `SharedArrayBuffer` / Threads Caveat
GitHub Pages serves static files and **cannot** send custom HTTP response headers:
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`

Without those headers, **multithreaded** Godot 4 Web exports fail to boot with `SharedArrayBuffer is not defined`.
You have two options:
1. **Recommended (easiest & most reliable):** In `Project → Export → Web`, turn **Thread Support OFF** (single-threaded WebAssembly). GitHub Pages hosts single-threaded Godot 4 Web builds natively with zero header hacks.
2. **If you need threads:** Add `coi-serviceworker.js` alongside the exported `index.html`, noting it triggers one extra page reload on first visit and can fail on some strict browsers/extensions.

## 4. Export & Wire Into This Site
Export to `/home/srijan/Downloads/RefexKnows/horizon-legends-web/play/godot/index.html` (making sure **all paths are relative** for `/horizon-legends-web/` subpath), then set `godotWebUrl` inside `BROWSER_PLAY_CONFIG` in `app.js`:

```js
const BROWSER_PLAY_CONFIG = {
  godotWebUrl: "./play/godot/index.html",
};
```

The **Play in Browser** modal will automatically switch from the Canvas Drift Demo to lazy-loading your Godot WebAssembly build inside an `<iframe>` — zero impact on initial landing-page load speed.
