/* ============================================================================
   HORIZON LEGENDS — Interactive Motion, Garage Switcher, World Map & Lightbox
   ============================================================================ */

/**
 * Central release & profile configuration.
 * Replace empty strings with live binary URLs once uploaded to GitHub Releases or Itch.io.
 */
const RELEASE_CONFIG = {
  version: "v0.1 Alpha",
  androidUrl: "",
  linuxUrl: "",
  githubUrl: "https://github.com/gtxsrijan-alt/horizon-legends-web",
  itchUrl: "https://itch.io",
  androidCmd:
    'gh release create v0.1-alpha horizon-legends-v0.1-alpha.apk --repo gtxsrijan-alt/horizon-legends-web --title "HORIZON LEGENDS v0.1 Alpha"',
  linuxCmd:
    'gh release create v0.1-alpha horizon-legends-v0.1-alpha-linux.tar.gz --repo gtxsrijan-alt/horizon-legends-web --title "HORIZON LEGENDS v0.1 Alpha"',
};

/**
 * Browser-playable mode configuration.
 * Leave godotWebUrl empty to run the instant lazy-loaded HTML5 Canvas Drift Demo.
 * Set to "./play/godot/index.html" once a Compatibility (WebGL2) single-threaded Godot 4 export is added.
 */
const BROWSER_PLAY_CONFIG = {
  demoScriptUrl: "./play/drift-demo.js",
  godotWebUrl: "",
};

const VEHICLES = {
  bmw: {
    src: "./assets/bmw-m8-cutout.webp",
    alt: "BMW M8 Coupe studio render from HORIZON LEGENDS",
    spec: "1,650 kg · 290 km/h · Clearcoat ReflectionProbe · Live swap ",
  },
  mustang: {
    src: "./assets/mustang-gt-cutout.webp",
    alt: "Ford Mustang GT studio render from HORIZON LEGENDS",
    spec: "V8 Coupe · Red Interior & Rear Diffuser · Live swap ",
  },
};

const BIOMES = {
  highland: {
    badge: "SECTOR 01 · START",
    stunt: false,
    elev: "Elev. +0.1 m",
    name: "Highland Valley",
    desc: "Dead-flat asphalt launch straight framed by rolling emerald hills, roadside posts, and Scots Pine silhouettes — home to the Grand Tour Sprint start beacon.",
    surface: "PBR Asphalt Straight",
    event: "Sprint Race Start (E)",
  },
  pine: {
    badge: "SECTOR 02 · NORTH-WEST",
    stunt: false,
    elev: "Elev. +7.5 m",
    name: "Pine Forest",
    desc: "Sweeping valley bends lined with 260+ MultiMesh-instanced Scots Pines and dappled golden-hour shadows tuned for crisp 60 FPS driving.",
    surface: "Flowing Forest Asphalt",
    event: "High-Speed Sweepers",
  },
  alpine: {
    badge: "SECTOR 03 · NORTH PEAK",
    stunt: false,
    elev: "Elev. +20.0 m",
    name: "Alpine Pass & Tunnel",
    desc: "High-elevation rocky switchbacks climbing to the ridge tunnel portal, exiting cleanly above the mountain lake and cascading waterfall.",
    surface: "Tunnel & Ridge Road",
    event: "Elevation Climb",
  },
  city: {
    badge: "SECTOR 04 · EAST",
    stunt: false,
    elev: "Elev. +2.2 m",
    name: "City District",
    desc: "Glass skyscraper boulevard meeting the historic Edinburgh townhouse quarter — reflective clearcoat paint comes alive under urban lighting.",
    surface: "Wide Urban Boulevard",
    event: "Night Reflections & Drift",
  },
  coastal: {
    badge: "SECTOR 05 · SOUTH",
    stunt: false,
    elev: "Elev. +4.8 m",
    name: "Coastal Sea-Bridge",
    desc: "Long ocean-bay causeway spanning animated water and sandy beaches — the fastest flat-out run on the entire circuit.",
    surface: "Sea-Bridge Straight",
    event: "Speed Trap Gate",
  },
  jungle: {
    badge: "SECTOR 06 · WEST",
    stunt: false,
    elev: "Elev. +4.8 m",
    name: "Jungle Valley",
    desc: "Dense emerald canopy with rhythmic switchbacks looping seamlessly back onto the Highland start straight with zero dead ends.",
    surface: "Winding Canopy Road",
    event: "Handbrake Drift Section",
  },
  ramp: {
    badge: "STUNT LANDMARK",
    stunt: true,
    elev: "Launch +14.0 m",
    name: "Mega Stunt Ramp",
    desc: "Dedicated launch pad overlooking the east valley. Tracks peak airborne hang-time and jump distance persistently in records.cfg.",
    surface: "Reinforced Jump Deck",
    event: "Mega Ramp Jump",
  },
  mountain: {
    badge: "STUNT LANDMARK",
    stunt: true,
    elev: "Summit +19.4 m",
    name: "Stunt Mountain Climb",
    desc: "Steep off-road ridge ascent snapped directly to terrain raycasts, challenging grip, throttle balance, and chassis composure to the summit.",
    surface: "Rocky Ridge Trail",
    event: "Hill Trial Climb",
  },
};

const GALLERY_ITEMS = [
  {
    src: "./assets/gallery-bmw-m8.webp",
    badge: "Studio Render",
    title: "BMW M8 Coupe",
    desc: "Real BlenderKit BMW M8 Coupe featuring obsidian clearcoat bodywork, white angel-eye DRLs, crimson brake calipers, and red ambient cabin trim.",
  },
  {
    src: "./assets/gallery-mustang-gt.webp",
    badge: "Studio Render",
    title: "Ford Mustang GT",
    desc: "Second playable vehicle switchable live in-game with G — tri-bar headlights, sculpted rear diffuser, and red interior seating.",
  },
  {
    src: "./assets/gallery-highland-loop.webp",
    badge: "Scene Render",
    title: "Highland Loop — Early Scene",
    desc: "Early Blender scene render showing the Mustang GT rear quarter with crimson tri-bar taillights meeting the oncoming BMW M8 Coupe.",
  },
  {
    src: "./assets/gallery-scots-pine.webp",
    badge: "Asset Render",
    title: "Scots Pine Foliage",
    desc: "Custom baked Scots Pine foliage asset instanced efficiently across the Highland valley via Godot MultiMesh.",
  },
];

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Enable progressive reveal animations safely once JS executes
if (!REDUCED_MOTION) {
  document.documentElement.classList.add("js-anim");
}

/* --------------------------------------------------------------------------
   1. Ambient Obsidian Motion Canvas (60 FPS, subtle silver & crimson streaks)
   -------------------------------------------------------------------------- */
function initAmbientCanvas() {
  const canvas = document.getElementById("ambient-canvas");
  if (!canvas || REDUCED_MOTION) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let running = true;
  let pointerX = 0.5;
  let pointerY = 0.35;

  const particles = Array.from({ length: 34 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.9 + Math.random() * 1.9,
    speed: 0.00018 + Math.random() * 0.00042,
    drift: (Math.random() - 0.5) * 0.00012,
    alpha: 0.08 + Math.random() * 0.18,
    crimson: i % 6 === 0,
  }));

  const streaks = Array.from({ length: 5 }, (_, i) => ({
    y: 0.18 + i * 0.15,
    x: Math.random(),
    len: 0.18 + Math.random() * 0.22,
    speed: 0.00055 + Math.random() * 0.00055,
    crimson: i === 2 || i === 4,
    alpha: i === 2 ? 0.1 : 0.06,
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);

    // Subtle shifting obsidian horizon aura following cursor gently
    const gx = width * (0.28 + pointerX * 0.44);
    const gy = height * (0.14 + pointerY * 0.26);
    const aura = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(width, height) * 0.55);
    aura.addColorStop(0, "rgba(216, 220, 226, 0.055)");
    aura.addColorStop(0.45, "rgba(200, 50, 63, 0.028)");
    aura.addColorStop(1, "rgba(8, 8, 10, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    // Whisper-soft horizontal taillight/headlight motion ribbons
    for (const s of streaks) {
      s.x += s.speed;
      if (s.x - s.len > 1.2) s.x = -0.25;
      const sx = s.x * width;
      const ex = (s.x - s.len) * width;
      const sy = s.y * height + (pointerY - 0.5) * 18;
      const grad = ctx.createLinearGradient(sx, sy, ex, sy);
      if (s.crimson) {
        grad.addColorStop(0, `rgba(200, 50, 63, ${s.alpha})`);
        grad.addColorStop(1, "rgba(200, 50, 63, 0)");
      } else {
        grad.addColorStop(0, `rgba(245, 244, 240, ${s.alpha})`);
        grad.addColorStop(1, "rgba(245, 244, 240, 0)");
      }
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ex, sy);
      ctx.lineTo(sx, sy);
      ctx.stroke();
    }

    // Floating mist motes
    for (const p of particles) {
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -0.04) {
        p.y = 1.04;
        p.x = Math.random();
      }
      if (p.x < -0.04) p.x = 1.04;
      if (p.x > 1.04) p.x = -0.04;
      ctx.fillStyle = p.crimson
        ? `rgba(200, 50, 63, ${p.alpha * 0.8})`
        : `rgba(245, 244, 240, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(
        p.x * width + (pointerX - 0.5) * 16,
        p.y * height + (pointerY - 0.5) * 10,
        p.r,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    rafId = requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "pointermove",
    (e) => {
      pointerX = e.clientX / Math.max(1, width);
      pointerY = e.clientY / Math.max(1, height);
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    } else if (!running) {
      running = true;
      rafId = requestAnimationFrame(frame);
    }
  });

  resize();
  rafId = requestAnimationFrame(frame);
}

/* --------------------------------------------------------------------------
   2. Navbar Scroll State, Active Section & Mobile Menu
   -------------------------------------------------------------------------- */
function initNavbar() {
  const header = document.getElementById("site-header");
  const toggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function updateScrolled() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 36);
    if (window.scrollY < 160) {
      navLinks.forEach((a) => a.classList.remove("is-active"));
    }
  }

  window.addEventListener("scroll", updateScrolled, { passive: true });
  updateScrolled();

  // Active section highlight
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
          }
        }
      },
      { rootMargin: "-40% 0px -48% 0px", threshold: 0.01 }
    );
    sections.forEach((s) => obs.observe(s));
  }

  if (toggle && mobileMenu) {
    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      mobileMenu.hidden = true;
    };

    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      mobileMenu.hidden = !open;
    });

    mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileMenu.hidden) closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) closeMenu();
    });
  }
}

/* --------------------------------------------------------------------------
   3. Hero Parallax & BMW M8 / Ford Mustang GT Garage Switcher
   -------------------------------------------------------------------------- */
function initHero() {
  const parallax = document.getElementById("hero-parallax");
  const switcher = document.querySelector(".car-switcher");
  const carImg = document.getElementById("hero-car-img");
  const carSpec = document.getElementById("hero-car-spec");
  const switchBtns = Array.from(document.querySelectorAll(".switcher-btn"));

  // Preload alternate car cutout quietly after initial render
  const preload = new Image();
  preload.src = VEHICLES.mustang.src;

  if (parallax && !REDUCED_MOTION) {
    let targetX = 0;
    let targetY = 0;
    let scrollYOffset = 0;

    const applyParallax = () => {
      parallax.style.setProperty("--px", `${targetX.toFixed(1)}px`);
      parallax.style.setProperty("--py", `${(targetY + scrollYOffset).toFixed(1)}px`);
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        if (window.innerWidth < 769) return;
        const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
        targetX = nx * 16;
        targetY = ny * 9;
        applyParallax();
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      () => {
        scrollYOffset = Math.min(window.scrollY * 0.08, 42);
        applyParallax();
      },
      { passive: true }
    );
  }

  let swapTimer = null;
  function selectCar(key) {
    const v = VEHICLES[key];
    if (!v || !carImg || !switcher) return;
    switcher.classList.toggle("is-mustang", key === "mustang");
    switchBtns.forEach((btn) => {
      const active = btn.dataset.car === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (carImg.getAttribute("src") === v.src) return;
    carImg.classList.add("is-swapping");
    clearTimeout(swapTimer);
    swapTimer = setTimeout(() => {
      carImg.src = v.src;
      carImg.alt = v.alt;
      if (carSpec) {
        carSpec.textContent = v.spec;
        const kbd = document.createElement("kbd");
        kbd.textContent = "G";
        carSpec.appendChild(kbd);
      }
      requestAnimationFrame(() => carImg.classList.remove("is-swapping"));
    }, 170);
  }

  switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectCar(btn.dataset.car));
  });

  // Hero CTA highlights target download card cleanly
  document.querySelectorAll("[data-focus-card]").forEach((cta) => {
    cta.addEventListener("click", () => {
      const card = document.getElementById(cta.dataset.focusCard);
      if (!card) return;
      document.querySelectorAll(".download-card").forEach((c) => c.classList.remove("is-highlighted"));
      card.classList.add("is-highlighted");
      setTimeout(() => card.classList.remove("is-highlighted"), 2600);
    });
  });
}

/* --------------------------------------------------------------------------
   4. Scroll Reveals, Magnetic Buttons & Glass Pointer Spotlight
   -------------------------------------------------------------------------- */
function initMotionEffects() {
  const reveals = document.querySelectorAll(".reveal");
  if (!REDUCED_MOTION && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  if (REDUCED_MOTION) return;

  // Pointer-tracked specular rim light inside glass cards
  document.querySelectorAll(".glass-card").forEach((card) => {
    card.addEventListener(
      "pointermove",
      (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
      },
      { passive: true }
    );
  });

  // Subtle Apple-style magnetic hover lift on buttons
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.18 - 2;
      btn.style.setProperty("--tx", `${Math.max(-6, Math.min(6, dx)).toFixed(1)}px`);
      btn.style.setProperty("--ty", `${Math.max(-5, Math.min(3, dy)).toFixed(1)}px`);
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.setProperty("--tx", "0px");
      btn.style.setProperty("--ty", "0px");
    });
  });
}

/* --------------------------------------------------------------------------
   5. Interactive Grand Tour Circuit Map + Animated Tracer Dot
   -------------------------------------------------------------------------- */
function initWorldMap() {
  const nodes = Array.from(document.querySelectorAll(".map-node"));
  const pills = Array.from(document.querySelectorAll(".biome-pill"));
  const badge = document.getElementById("biome-badge");
  const elev = document.getElementById("biome-elev");
  const name = document.getElementById("biome-name");
  const desc = document.getElementById("biome-desc");
  const surface = document.getElementById("biome-surface");
  const eventEl = document.getElementById("biome-event");

  function selectBiome(key) {
    const info = BIOMES[key];
    if (!info) return;
    nodes.forEach((n) => n.classList.toggle("is-active", n.dataset.biome === key));
    pills.forEach((p) => p.classList.toggle("is-active", p.dataset.biome === key));
    if (badge) {
      badge.textContent = info.badge;
      badge.classList.toggle("is-stunt", info.stunt);
    }
    if (elev) elev.textContent = info.elev;
    if (name) name.textContent = info.name;
    if (desc) desc.textContent = info.desc;
    if (surface) surface.textContent = info.surface;
    if (eventEl) eventEl.textContent = info.event;
  }

  nodes.forEach((node) => {
    node.addEventListener("click", () => selectBiome(node.dataset.biome));
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectBiome(node.dataset.biome);
      }
    });
  });

  pills.forEach((pill) => {
    pill.addEventListener("click", () => selectBiome(pill.dataset.biome));
  });

  // Animated tracer beacon cruising smoothly along the real Catmull-Rom loop
  const path = document.getElementById("circuit-path");
  const runner = document.getElementById("circuit-runner");
  if (path && runner && !REDUCED_MOTION && typeof path.getTotalLength === "function") {
    const len = path.getTotalLength();
    let start = null;
    const durationMs = 26000;
    let rafId = null;

    function tick(ts) {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      if (!start) start = ts;
      const t = ((ts - start) % durationMs) / durationMs;
      const pt = path.getPointAtLength(t * len);
      runner.setAttribute("cx", pt.x.toFixed(1));
      runner.setAttribute("cy", pt.y.toFixed(1));
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    window.addEventListener("pagehide", () => {
      if (rafId) cancelAnimationFrame(rafId);
    });
  }
}

/* --------------------------------------------------------------------------
   6. Gallery Lightbox (Native <dialog>, light-dismiss, keyboard navigation)
   -------------------------------------------------------------------------- */
function initLightbox() {
  const dialog = document.getElementById("lightbox");
  if (!dialog) return;

  const img = document.getElementById("lightbox-img");
  const counter = document.getElementById("lightbox-counter");
  const badge = document.getElementById("lightbox-badge");
  const title = document.getElementById("lightbox-title");
  const desc = document.getElementById("lightbox-desc");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  let activeIdx = 0;

  function render(index) {
    activeIdx = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    const item = GALLERY_ITEMS[activeIdx];
    img.src = item.src;
    img.alt = item.title + " — " + item.desc;
    counter.textContent = `${activeIdx + 1} / ${GALLERY_ITEMS.length}`;
    badge.textContent = item.badge;
    title.textContent = item.title;
    desc.textContent = item.desc;
  }

  document.querySelectorAll(".gallery-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      render(Number(trigger.dataset.index || 0));
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    });
  });

  closeBtn?.addEventListener("click", () => dialog.close());
  prevBtn?.addEventListener("click", () => render(activeIdx - 1));
  nextBtn?.addEventListener("click", () => render(activeIdx + 1));

  // Light-dismiss when clicking backdrop outside shell
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") render(activeIdx - 1);
    if (e.key === "ArrowRight") render(activeIdx + 1);
  });
}

/* --------------------------------------------------------------------------
   7. Download Buttons, Release Config & Footer Links
   -------------------------------------------------------------------------- */
function initDownloads() {
  const androidBtn = document.getElementById("btn-download-android");
  const linuxBtn = document.getElementById("btn-download-linux");
  const androidNote = document.getElementById("android-status-note");
  const linuxNote = document.getElementById("linux-status-note");
  const ghLink = document.getElementById("footer-github");
  const itchLink = document.getElementById("footer-itch");

  const dialog = document.getElementById("release-dialog");
  const dialogTitle = document.getElementById("release-dialog-title");
  const dialogBody = document.getElementById("release-dialog-body");
  const dialogCmd = document.getElementById("release-cmd");
  const closeBtn = document.getElementById("release-close");
  const copyBtn = document.getElementById("copy-release-cmd");

  if (ghLink && RELEASE_CONFIG.githubUrl) ghLink.href = RELEASE_CONFIG.githubUrl;
  if (itchLink && RELEASE_CONFIG.itchUrl) itchLink.href = RELEASE_CONFIG.itchUrl;

  function wireButton(btn, note, url, label, cmd) {
    if (!btn) return;
    if (url) {
      btn.href = url;
      btn.target = "_blank";
      btn.rel = "noopener noreferrer";
      if (note) note.textContent = `${RELEASE_CONFIG.version} · External release link verified`;
      return;
    }

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (!dialog) return;
      if (dialogTitle) dialogTitle.textContent = `${label} — ${RELEASE_CONFIG.version} Pending`;
      if (dialogBody) {
        dialogBody.textContent = `No live ${label} binary URL is configured yet. Publish your build to GitHub Releases or Itch.io using the command below, then set the URL in app.js.`;
      }
      if (dialogCmd) dialogCmd.textContent = cmd;
      if (typeof dialog.showModal === "function") dialog.showModal();
    });
  }

  wireButton(androidBtn, androidNote, RELEASE_CONFIG.androidUrl, "Android APK", RELEASE_CONFIG.androidCmd);
  wireButton(linuxBtn, linuxNote, RELEASE_CONFIG.linuxUrl, "Linux PC Build", RELEASE_CONFIG.linuxCmd);

  closeBtn?.addEventListener("click", () => dialog?.close());
  dialog?.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  copyBtn?.addEventListener("click", async () => {
    const text = dialogCmd?.textContent || "";
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1600);
    } catch {
      copyBtn.textContent = "Select & Copy";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1800);
    }
  });
}

/* --------------------------------------------------------------------------
   8. Lazy-Loaded Play in Browser Modal (Canvas Drift Demo / Godot Web Hook)
   -------------------------------------------------------------------------- */
function initBrowserPlay() {
  const dialog = document.getElementById("play-dialog");
  if (!dialog) return;

  const shell = document.getElementById("play-shell");
  const canvas = document.getElementById("drift-canvas");
  const iframe = document.getElementById("godot-web-frame");
  const loading = document.getElementById("play-loading");
  const loadingText = document.getElementById("play-loading-text");
  const telemetry = document.getElementById("hud-telemetry");
  const touchLayer = document.getElementById("touch-controls");

  const closeBtn = document.getElementById("play-close");
  const fsBtn = document.getElementById("hud-fullscreen");
  const resetBtn = document.getElementById("hud-reset");
  const lightsBtn = document.getElementById("hud-lights");
  const zoomBtn = document.getElementById("hud-zoom");
  const carBmwBtn = document.getElementById("hud-car-bmw");
  const carMustangBtn = document.getElementById("hud-car-mustang");

  const hudSpeed = document.getElementById("hud-speed");
  const hudGear = document.getElementById("hud-gear");
  const hudRpm = document.getElementById("hud-rpm-fill");
  const hudDriftBadge = document.getElementById("hud-drift-badge");
  const hudDriftPts = document.getElementById("hud-drift-pts");
  const hudBestSpeed = document.getElementById("hud-best-speed");
  const hudSector = document.getElementById("hud-sector");
  const hudLap = document.getElementById("hud-lap");
  const hudFps = document.getElementById("hud-fps");
  const hudToast = document.getElementById("hud-toast");

  let demoInstance = null;
  let scriptLoadPromise = null;

  function loadDemoScript() {
    if (window.HorizonDriftDemo) return Promise.resolve();
    if (scriptLoadPromise) return scriptLoadPromise;
    scriptLoadPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = BROWSER_PLAY_CONFIG.demoScriptUrl;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptLoadPromise = null;
        reject(new Error("Could not load browser demo script."));
      };
      document.body.appendChild(s);
    });
    return scriptLoadPromise;
  }

  function updateHud(d) {
    if (hudSpeed) hudSpeed.textContent = String(d.speed);
    if (hudGear) hudGear.textContent = d.gear;
    if (hudRpm) hudRpm.style.width = `${Math.round(d.rpm * 100)}%`;
    if (hudDriftBadge) hudDriftBadge.classList.toggle("is-active", d.drifting);
    if (hudDriftPts) hudDriftPts.textContent = `${d.driftPts.toLocaleString()} pts`;
    if (hudBestSpeed) hudBestSpeed.textContent = `Trap ${d.bestSpeed}`;
    if (hudSector) hudSector.textContent = d.sector;
    if (hudLap) hudLap.textContent = d.lapTime;
    if (hudFps) hudFps.textContent = `${d.fps} FPS`;
    carBmwBtn?.classList.toggle("is-active", d.vehicleKey === "bmw");
    carMustangBtn?.classList.toggle("is-active", d.vehicleKey === "mustang");
    if (hudToast) {
      if (d.toast) {
        hudToast.textContent = d.toast;
        hudToast.hidden = false;
      } else {
        hudToast.hidden = true;
      }
    }
  }

  async function openPlayModal() {
    // Close mobile nav drawer if open
    const mobileMenu = document.getElementById("mobile-menu");
    const navToggle = document.getElementById("nav-toggle");
    if (mobileMenu && !mobileMenu.hidden) {
      mobileMenu.hidden = true;
      navToggle?.setAttribute("aria-expanded", "false");
    }

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    if (BROWSER_PLAY_CONFIG.godotWebUrl) {
      // Lazy-load future Godot 4 WebAssembly export
      if (canvas) canvas.hidden = true;
      if (telemetry) telemetry.hidden = true;
      if (touchLayer) touchLayer.style.display = "none";
      if (iframe) {
        iframe.hidden = false;
        if (!iframe.src) iframe.src = BROWSER_PLAY_CONFIG.godotWebUrl;
      }
      return;
    }

    if (iframe) iframe.hidden = true;
    if (canvas) canvas.hidden = false;
    if (telemetry) telemetry.hidden = false;
    if (loading) loading.hidden = false;
    if (loadingText) loadingText.textContent = "Loading Horizon Drift Engine…";

    try {
      await loadDemoScript();
      if (!dialog.open) return;
      if (loading) loading.hidden = true;
      if (!demoInstance && canvas && window.HorizonDriftDemo) {
        demoInstance = new window.HorizonDriftDemo(canvas, { onHud: updateHud });
      }
      demoInstance?.start();
    } catch {
      if (loadingText) {
        loadingText.textContent = "Failed to load browser demo — please use Linux PC or Android APK below.";
      }
    }
  }

  function stopDemo() {
    if (demoInstance) demoInstance.destroy();
    if (document.fullscreenElement === shell) {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  document.querySelectorAll("[data-open-play]").forEach((btn) => {
    btn.addEventListener("click", openPlayModal);
  });

  closeBtn?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", stopDemo);

  // Links inside modal footer exit cleanly and highlight target download card
  dialog.querySelectorAll("[data-play-exit-to]").forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("data-play-exit-to");
      dialog.close();
      const card = targetId ? document.getElementById(targetId) : null;
      if (card) {
        document.querySelectorAll(".download-card").forEach((c) => c.classList.remove("is-highlighted"));
        card.classList.add("is-highlighted");
        setTimeout(() => card.classList.remove("is-highlighted"), 2600);
      }
    });
  });

  // Top HUD actions
  carBmwBtn?.addEventListener("click", () => demoInstance?.switchVehicle("bmw"));
  carMustangBtn?.addEventListener("click", () => demoInstance?.switchVehicle("mustang"));
  resetBtn?.addEventListener("click", () => demoInstance?.resetCar(true));
  lightsBtn?.addEventListener("click", () => demoInstance?.toggleLights());
  zoomBtn?.addEventListener("click", () => demoInstance?.toggleZoom());

  fsBtn?.addEventListener("click", () => {
    if (!shell) return;
    if (document.fullscreenElement === shell) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      shell.requestFullscreen?.().catch(() => {});
    }
  });

  // Multi-touch pointer bindings for mobile controls
  document.querySelectorAll("[data-touch]").forEach((btn) => {
    const key = btn.getAttribute("data-touch");
    const press = (e) => {
      e.preventDefault();
      btn.classList.add("is-pressed");
      demoInstance?.setInput(key, true);
    };
    const release = (e) => {
      e.preventDefault();
      btn.classList.remove("is-pressed");
      demoInstance?.setInput(key, false);
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("pointerleave", release);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initAmbientCanvas();
  initNavbar();
  initHero();
  initMotionEffects();
  initWorldMap();
  initLightbox();
  initDownloads();
  initBrowserPlay();
});
