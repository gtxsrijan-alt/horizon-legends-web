# HORIZON LEGENDS — Official Website

Apple iOS-inspired Liquid Glass showcase and download website for **HORIZON LEGENDS**, an open-world driving game built on **Godot 4** and **Blender** by **Srijan (SRJ Nova)**.

## Features
- **Floating Liquid Glass Navbar** with frosted backdrop blur, hairline milky-white borders, active section tracking, and responsive mobile drawer.
- **Play in Browser (Lazy-Loaded)** modal & section launching the **HTML5 Canvas Drift & Loop Demo** (`play/drift-demo.js`) on the exact ~2.8 km `road_network.gd` spline — zero initial page-load lag, touch controls for mobile, and a one-line `godotWebUrl` hook for future Godot 4 WebGL2 exports (see [play/GODOT_WEB_EXPORT.md](./play/GODOT_WEB_EXPORT.md)).
- **Hero Stage** featuring an ambient 60 FPS obsidian canvas, subtle mouse/scroll parallax, and a live switcher between the **BMW M8 Coupe** and **Ford Mustang GT** studio renders.
- **Key Features Bento Grid** highlighting vehicle physics, the ~2.8 km open-world loop & stunts, missions/on-foot roadmap, and the custom `liquid_glass.gdshader` HUD.
- **Interactive Grand Tour Circuit Map** plotted directly from the real `road_network.gd` Catmull-Rom spline with animated beacon tracking and clickable biome/stunt nodes.
- **Optimized Showcase Gallery** using WebP copies of the real project renders with a native `<dialog>` lightbox (`Esc` / `←` / `→` / backdrop click).
- **Downloads & Releases** cards for **Android APK (GitHub Releases)** and **Linux PC Build (Itch.io / GitHub)** with `v0.1 Alpha` badge, system requirements, and install steps.

## Local Preview
```bash
python3 -m http.server 8080
```
Open <http://localhost:8080>.

## Wire Up Real Download Links
Edit `RELEASE_CONFIG` at the top of `app.js` once you upload your alpha builds:
```js
const RELEASE_CONFIG = {
  version: "v0.1 Alpha",
  androidUrl: "https://github.com/<you>/horizon-legends-web/releases/download/v0.1-alpha/horizon-legends-v0.1-alpha.apk",
  linuxUrl: "https://<you>.itch.io/horizon-legends",
  githubUrl: "https://github.com/<you>",
  itchUrl: "https://<you>.itch.io",
};
```

## Deploy to GitHub Pages (Free Hosting)
1. Authenticate GitHub CLI once:
   ```bash
   gh auth login
   ```
2. Run the deployment script from this folder:
   ```bash
   chmod +x deploy.sh && ./deploy.sh
   ```
   It creates the public `horizon-legends-web` repository, pushes `main`, enables GitHub Pages (`main` / root), and prints your live URL (`https://<username>.github.io/horizon-legends-web/`).
