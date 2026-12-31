/* ============================================================================
   HORIZON LEGENDS — Browser Drift & Loop Demo (Lazy-Loaded HTML5 Canvas)
   Drives the exact 22-waypoint Catmull-Rom circuit from road_network.gd (~2.8 km).
   Aesthetic: Obsidian #08080A, slate asphalt, milky-white #F5F4F0, M8 crimson #C8323F.
   Zero external dependencies · Pure 60 FPS Canvas · Full touch & keyboard support.
   ============================================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "hl_browser_demo_records_v1";

  // Exact control waypoints from godot_game/scripts/road_network.gd (x, y, z in meters)
  const CONTROL_PTS = [
    [0.0, 0.08, -25.0],
    [0.0, 0.08, 0.0],
    [0.0, 0.08, 35.0],
    [-18.0, 2.2, 130.0],
    [-55.0, 7.5, 250.0],
    [-35.0, 14.5, 365.0],
    [45.0, 20.0, 455.0],
    [165.0, 20.0, 468.0],
    [285.0, 15.5, 420.0],
    [385.0, 7.0, 315.0],
    [425.0, 2.2, 175.0],
    [420.0, 2.2, 20.0],
    [385.0, 3.2, -135.0],
    [270.0, 4.8, -255.0],
    [110.0, 4.8, -285.0],
    [-70.0, 3.4, -270.0],
    [-235.0, 2.8, -230.0],
    [-355.0, 4.2, -130.0],
    [-335.0, 4.8, 10.0],
    [-225.0, 3.0, -55.0],
    [-110.0, 1.2, -85.0],
    [-22.0, 0.25, -62.0],
  ];

  const VEHICLES = {
    bmw: {
      id: "bmw",
      name: "BMW M8 Coupe",
      short: "BMW M8",
      length: 4.9,
      width: 2.02,
      maxSpeedMs: 80.5, // ~290 km/h
      accel: 28.0,
      brake: 38.0,
      reverse: 16.0,
      gripNormal: 8.6,
      gripDrift: 2.45,
      steerRate: 2.55,
      bodyFill: "#111216",
      roofFill: "#1c1e24",
      trimColor: "#d8dce2",
      accentColor: "#c8323f",
      tailStyle: "m8",
    },
    mustang: {
      id: "mustang",
      name: "Ford Mustang GT",
      short: "Mustang GT",
      length: 4.82,
      width: 2.08,
      maxSpeedMs: 77.2, // ~278 km/h
      accel: 30.2,
      brake: 36.0,
      reverse: 15.5,
      gripNormal: 7.4,
      gripDrift: 1.95,
      steerRate: 2.75,
      bodyFill: "#0f1014",
      roofFill: "#1a1b21",
      trimColor: "#e6e4de",
      accentColor: "#c8323f",
      tailStyle: "tri",
    },
  };

  function catmull(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return [
      0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      0.5 * (2 * p1[2] + (-p0[2] + p2[2]) * t + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 + (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3),
    ];
  }

  function buildRoad() {
    const pts = [];
    const n = CONTROL_PTS.length;
    const steps = 16;
    for (let i = 0; i < n; i++) {
      const p0 = CONTROL_PTS[(i - 1 + n) % n];
      const p1 = CONTROL_PTS[i];
      const p2 = CONTROL_PTS[(i + 1) % n];
      const p3 = CONTROL_PTS[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const pt = catmull(p0, p1, p2, p3, s / steps);
        // Flip Z into 2D screen-world coordinates (North +Z => -Y up)
        pts.push({ x: pt[0], y: -pt[2], elev: pt[1] });
      }
    }

    const cnt = pts.length;
    const tangents = [];
    const rights = [];
    const cumLen = [0];
    let total = 0;

    for (let i = 0; i < cnt; i++) {
      const pa = pts[(i - 1 + cnt) % cnt];
      const pb = pts[(i + 1) % cnt];
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len;
      const ty = dy / len;
      tangents.push({ x: tx, y: ty });
      rights.push({ x: -ty, y: tx });
      if (i > 0) {
        total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        cumLen.push(total);
      }
    }
    total += Math.hypot(pts[0].x - pts[cnt - 1].x, pts[0].y - pts[cnt - 1].y);

    // Biome helper matching road_network.gd zones
    function getSector(idx) {
      const p = pts[idx];
      const wz = -p.y;
      if (wz < -230 && p.x > -40 && p.x < 305) return { name: "Coastal Sea-Bridge", key: "coastal" };
      if (wz > 425 && p.x > 30 && p.x < 210) return { name: "Alpine Tunnel", key: "alpine" };
      if (wz > 320 && p.x >= -120 && p.x <= 320) return { name: "Alpine Pass", key: "alpine" };
      if (p.x > 315) return { name: "City District", key: "city" };
      if (p.x < -140 && wz < 80) return { name: "Jungle Valley", key: "jungle" };
      if (wz > 105 && p.x < 20) return { name: "Pine Forest", key: "pine" };
      return { name: "Highland Valley", key: "highland" };
    }

    // Build deterministic scenic props away from road
    const props = { trees: [], buildings: [], posts: [] };
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const ROAD_HALF_W = 8.4;

    function minDistToRoad(x, y) {
      let best = 1e9;
      for (let i = 0; i < cnt; i += 2) {
        const dx = x - pts[i].x;
        const dy = y - pts[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < best) best = d2;
      }
      return Math.sqrt(best);
    }

    // Roadside reflector posts
    for (let i = 0; i < cnt; i += 4) {
      const p = pts[i];
      const r = rights[i];
      const sec = getSector(i);
      if (sec.key === "alpine" && -p.y > 425 && p.x > 40 && p.x < 175) continue;
      for (const side of [-1, 1]) {
        const off = ROAD_HALF_W + 1.5;
        props.posts.push({
          x: p.x + r.x * side * off,
          y: p.y + r.y * side * off,
          crimson: i % 16 === 0,
        });
      }
    }

    // Pine & Jungle foliage clusters
    for (let i = 0; i < cnt; i += 2) {
      const p = pts[i];
      const r = rights[i];
      const sec = getSector(i);
      if (sec.key === "pine" || sec.key === "jungle" || sec.key === "highland") {
        const count = sec.key === "highland" ? 1 : 2;
        for (let k = 0; k < count; k++) {
          const side = rand() > 0.5 ? 1 : -1;
          const dist = ROAD_HALF_W + 8 + rand() * 34;
          const tx = p.x + r.x * side * dist + (rand() - 0.5) * 10;
          const ty = p.y + r.y * side * dist + (rand() - 0.5) * 10;
          if (minDistToRoad(tx, ty) > ROAD_HALF_W + 4.5) {
            props.trees.push({
              x: tx,
              y: ty,
              rad: 3.4 + rand() * 4.4,
              shade: sec.key === "jungle" ? "rgba(26, 42, 34, 0.72)" : "rgba(22, 33, 28, 0.68)",
              ring: sec.key === "jungle" ? "rgba(74, 108, 86, 0.2)" : "rgba(130, 148, 138, 0.16)",
            });
          }
        }
      }
      if (sec.key === "city" && i % 4 === 0) {
        for (const side of [-1, 1]) {
          const dist = ROAD_HALF_W + 18 + rand() * 16;
          const bx = p.x + r.x * side * dist;
          const by = p.y + r.y * side * dist;
          if (minDistToRoad(bx, by) > ROAD_HALF_W + 9) {
            const ang = Math.atan2(tangents[i].y, tangents[i].x);
            props.buildings.push({
              x: bx,
              y: by,
              w: 14 + rand() * 16,
              h: 12 + rand() * 14,
              ang,
              lit: rand() > 0.45,
            });
          }
        }
      }
    }

    // Tunnel segment bounds
    const tunnelIndices = [];
    for (let i = 0; i < cnt; i++) {
      const wz = -pts[i].y;
      if (wz > 432 && pts[i].x > 46 && pts[i].x < 168) tunnelIndices.push(i);
    }

    // Speed trap index near Coastal Sea-Bridge straight (x ~ 110, wz ~ -285)
    let speedTrapIdx = 0;
    let bestStDist = 1e9;
    for (let i = 0; i < cnt; i++) {
      const d = Math.hypot(pts[i].x - 110, -pts[i].y + 285);
      if (d < bestStDist) {
        bestStDist = d;
        speedTrapIdx = i;
      }
    }

    // Start line index at (0, 0)
    let startIdx = 0;
    let bestStart = 1e9;
    for (let i = 0; i < cnt; i++) {
      const d = Math.hypot(pts[i].x, pts[i].y);
      if (d < bestStart) {
        bestStart = d;
        startIdx = i;
      }
    }

    // Bounding box for mini-map
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    return {
      pts,
      tangents,
      rights,
      cumLen,
      totalLen: total,
      roadHalfW: ROAD_HALF_W,
      getSector,
      props,
      tunnelIndices,
      speedTrapIdx,
      startIdx,
      bounds: { minX, maxX, minY, maxY },
      lake: { x: 120, y: -390, rx: 68, ry: 44 },
      ramp: { x: 135, y: -52 },
    };
  }

  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage failure
    }
    return { bestLapMs: null, bestSpeedKmh: 0, bestDrift: 0 };
  }

  function saveRecords(rec) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rec));
    } catch {
      // ignore storage failure
    }
  }

  function formatTime(ms) {
    if (ms == null || !isFinite(ms)) return "--:--.--";
    const totalSec = ms / 1000;
    const min = Math.floor(totalSec / 60);
    const sec = Math.floor(totalSec % 60);
    const hun = Math.floor((ms % 1000) / 10);
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${String(hun).padStart(2, "0")}`;
  }

  class HorizonDriftDemo {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.cb = callbacks || {};
      this.road = buildRoad();
      this.records = loadRecords();

      this.vehicleKey = "bmw";
      this.lightsOn = true;
      this.camZoomMode = 0; // 0 = Dynamic Chase, 1 = Wide Grand Tour
      this.running = false;
      this.rafId = null;
      this.lastTs = 0;
      this.fpsAcc = 0;
      this.fpsFrames = 0;
      this.fpsDisplay = 60;
      this.hudTimer = 0;
      this.toastText = "";
      this.toastTimer = 0;

      this.input = {
        up: false,
        down: false,
        left: false,
        right: false,
        handbrake: false,
      };

      this.skids = [];
      this.smoke = [];
      this.maxSkids = 340;
      this.maxSmoke = 90;

      this.width = 0;
      this.height = 0;
      this.dpr = 1;

      this.car = {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        ang: 0,
        steer: 0,
        speedKmh: 0,
        gear: 1,
        rpmNorm: 0.14,
        drifting: false,
        driftPts: 0,
        driftAngleDeg: 0,
        nearestIdx: this.road.startIdx,
        onRoad: true,
        braking: false,
      };

      this.cam = { x: 0, y: 0, zoom: 7.5 };
      this.lapStartTs = performance.now();
      this.lapElapsedMs = 0;
      this.checkpointMask = 0; // bits 0,1,2 for 25%, 50%, 75% around loop
      this.speedTrapCooldown = 0;
      this.prevCarX = 0;
      this.prevCarY = 0;

      this._boundKeyDown = this._onKeyDown.bind(this);
      this._boundKeyUp = this._onKeyUp.bind(this);
      this._boundResize = this.resize.bind(this);
      this._boundVis = this._onVisibility.bind(this);
      this._boundTick = this._tick.bind(this);

      this.resetCar(false);
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.resize();
      window.addEventListener("resize", this._boundResize, { passive: true });
      window.addEventListener("keydown", this._boundKeyDown, { passive: false });
      window.addEventListener("keyup", this._boundKeyUp);
      document.addEventListener("visibilitychange", this._boundVis);
      this.lastTs = performance.now();
      this.lapStartTs = this.lastTs;
      this._pushHud();
      this.rafId = requestAnimationFrame(this._boundTick);
    }

    destroy() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      window.removeEventListener("resize", this._boundResize);
      window.removeEventListener("keydown", this._boundKeyDown);
      window.removeEventListener("keyup", this._boundKeyUp);
      document.removeEventListener("visibilitychange", this._boundVis);
      this.input.up = this.input.down = this.input.left = this.input.right = this.input.handbrake = false;
    }

    setInput(name, pressed) {
      if (name in this.input) {
        this.input[name] = Boolean(pressed);
      }
    }

    switchVehicle(key) {
      const next = key && VEHICLES[key] ? key : this.vehicleKey === "bmw" ? "mustang" : "bmw";
      this.vehicleKey = next;
      this._showToast(`Switched to ${VEHICLES[next].name}`);
      this._pushHud();
    }

    toggleLights() {
      this.lightsOn = !this.lightsOn;
      this._showToast(this.lightsOn ? "Headlights On" : "Headlights Off");
    }

    toggleZoom() {
      this.camZoomMode = (this.camZoomMode + 1) % 2;
      this._showToast(this.camZoomMode === 0 ? "Chase Zoom" : "Grand Tour Wide");
    }

    resetCar(announce = true) {
      const i = this.road.startIdx;
      const p = this.road.pts[i];
      const t = this.road.tangents[i];
      this.car.x = p.x;
      this.car.y = p.y;
      this.prevCarX = p.x;
      this.prevCarY = p.y;
      this.car.vx = 0;
      this.car.vy = 0;
      this.car.ang = Math.atan2(t.y, t.x);
      this.car.steer = 0;
      this.car.speedKmh = 0;
      this.car.gear = 1;
      this.car.rpmNorm = 0.14;
      this.car.driftPts = 0;
      this.car.drifting = false;
      this.car.nearestIdx = i;
      this.cam.x = p.x;
      this.cam.y = p.y;
      this.skids.length = 0;
      this.smoke.length = 0;
      this.checkpointMask = 0;
      this.lapStartTs = performance.now();
      this.lapElapsedMs = 0;
      if (announce) this._showToast("Reset to Highland Start");
      this._pushHud();
    }

    _showToast(text) {
      this.toastText = text;
      this.toastTimer = 2.0;
      this._pushHud();
    }

    resize() {
      const rect = this.canvas.parentElement
        ? this.canvas.parentElement.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      this.width = Math.max(300, Math.floor(rect.width));
      this.height = Math.max(240, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    _onVisibility() {
      if (!document.hidden && this.running) {
        this.lastTs = performance.now();
      }
    }

    _onKeyDown(e) {
      if (!this.running) return;
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      if (code === "KeyW" || code === "ArrowUp") this.input.up = true;
      if (code === "KeyS" || code === "ArrowDown") this.input.down = true;
      if (code === "KeyA" || code === "ArrowLeft") this.input.left = true;
      if (code === "KeyD" || code === "ArrowRight") this.input.right = true;
      if (code === "Space") this.input.handbrake = true;
      if (!e.repeat) {
        if (code === "KeyG") this.switchVehicle();
        if (code === "KeyR") this.resetCar(true);
        if (code === "KeyL") this.toggleLights();
        if (code === "KeyC") this.toggleZoom();
      }
    }

    _onKeyUp(e) {
      const code = e.code;
      if (code === "KeyW" || code === "ArrowUp") this.input.up = false;
      if (code === "KeyS" || code === "ArrowDown") this.input.down = false;
      if (code === "KeyA" || code === "ArrowLeft") this.input.left = false;
      if (code === "KeyD" || code === "ArrowRight") this.input.right = false;
      if (code === "Space") this.input.handbrake = false;
    }

    _findNearestRoad(x, y) {
      const pts = this.road.pts;
      const cnt = pts.length;
      const prev = this.car.nearestIdx;
      let bestI = prev;
      let bestD2 = 1e12;
      // Fast local search around previous index first
      for (let off = -18; off <= 18; off++) {
        const i = (prev + off + cnt) % cnt;
        const dx = x - pts[i].x;
        const dy = y - pts[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestI = i;
        }
      }
      if (bestD2 > 1800) {
        for (let i = 0; i < cnt; i++) {
          const dx = x - pts[i].x;
          const dy = y - pts[i].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestI = i;
          }
        }
      }
      return { idx: bestI, dist: Math.sqrt(bestD2) };
    }

    _stepPhysics(dt, now) {
      const v = VEHICLES[this.vehicleKey];
      const car = this.car;

      const fx = Math.cos(car.ang);
      const fy = Math.sin(car.ang);
      const rx = -fy;
      const ry = fx;

      let vFwd = car.vx * fx + car.vy * fy;
      let vLat = car.vx * rx + car.vy * ry;

      // Nearest road check for smooth surface feel & soft off-road drag
      const near = this._findNearestRoad(car.x, car.y);
      car.nearestIdx = near.idx;
      car.onRoad = near.dist <= this.road.roadHalfW + 1.4;

      // Steering input with speed sensitivity
      const steerInput = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
      const speedAbs = Math.abs(vFwd);
      const targetSteer = steerInput * (1.0 - Math.min(0.42, speedAbs / 110));
      car.steer += (targetSteer - car.steer) * Math.min(1, dt * 11);

      // Throttle / Brake / Reverse
      car.braking = false;
      if (this.input.up) {
        const powerScale = Math.max(0.42, 1.0 - (speedAbs / (v.maxSpeedMs * 1.18)) * 0.55);
        vFwd += v.accel * powerScale * dt;
      }
      if (this.input.down) {
        if (vFwd > 2.2) {
          vFwd = Math.max(0, vFwd - v.brake * dt);
          car.braking = true;
        } else {
          vFwd -= v.reverse * dt;
        }
      }
      if (this.input.handbrake) {
        vFwd *= Math.pow(0.42, dt);
        car.braking = true;
      }

      // Rolling resistance + aero drag + gentle grass resistance
      const drag = car.onRoad ? 0.24 : 1.05;
      vFwd *= Math.max(0, 1 - drag * dt);
      vFwd -= Math.sign(vFwd) * (vFwd * vFwd * 0.0018) * dt;
      vFwd = Math.max(-18, Math.min(v.maxSpeedMs, vFwd));

      // Yaw turning proportional to speed & reverse direction
      const turnDir = vFwd >= -0.4 ? 1 : -1;
      const steerAuthority = Math.min(1, speedAbs / 6.2);
      const driftBoost = this.input.handbrake ? 1.38 : 1.0;
      car.ang += car.steer * v.steerRate * steerAuthority * driftBoost * turnDir * dt;

      // Lateral tire grip (drops dramatically with Space handbrake for sweeping drifts)
      const gripBase = this.input.handbrake ? v.gripDrift : v.gripNormal;
      const gripSurface = car.onRoad ? 1.0 : 0.62;
      const latKill = Math.min(1, gripBase * gripSurface * dt);
      vLat *= 1 - latKill;

      // Recompute world velocity from new car heading
      const nfx = Math.cos(car.ang);
      const nfy = Math.sin(car.ang);
      const nrx = -nfy;
      const nry = nfx;
      car.vx = nfx * vFwd + nrx * vLat;
      car.vy = nfy * vFwd + nry * vLat;

      this.prevCarX = car.x;
      this.prevCarY = car.y;
      car.x += car.vx * dt;
      car.y += car.vy * dt;

      // Soft world boundary leash so car never drives into void
      const distOrigin = Math.hypot(car.x, car.y + 80);
      if (distOrigin > 640) {
        const pull = (distOrigin - 640) * 0.5;
        car.x -= (car.x / distOrigin) * pull;
        car.y -= ((car.y + 80) / distOrigin) * pull;
        car.vx *= 0.7;
        car.vy *= 0.7;
      }

      // Telemetry
      const totalSpeedMs = Math.hypot(car.vx, car.vy);
      car.speedKmh = totalSpeedMs * 3.6;
      const slipDeg = totalSpeedMs > 4 ? Math.abs(Math.atan2(vLat, Math.max(0.5, Math.abs(vFwd))) * (180 / Math.PI)) : 0;
      car.driftAngleDeg = slipDeg;
      car.drifting = (slipDeg > 11 && car.speedKmh > 26) || (this.input.handbrake && car.speedKmh > 28 && Math.abs(vLat) > 2.2);

      // Automatic 6-speed gearbox feel
      if (vFwd < -1.0) {
        car.gear = -1;
        car.rpmNorm = Math.min(0.95, Math.abs(vFwd) / 18);
      } else {
        const ratios = [0, 44, 82, 128, 178, 232, 305];
        let g = 1;
        for (let i = 1; i < ratios.length; i++) {
          if (car.speedKmh >= ratios[i]) g = Math.min(6, i + 1);
        }
        car.gear = g;
        const gMin = ratios[g - 1] * 0.72;
        const gMax = ratios[g];
        car.rpmNorm = Math.max(0.14, Math.min(0.98, (car.speedKmh - gMin) / Math.max(18, gMax - gMin)));
      }

      // Drift scoring
      if (car.drifting) {
        car.driftPts += Math.round((slipDeg * car.speedKmh * dt) * 0.14);
        if (car.driftPts > this.records.bestDrift) {
          this.records.bestDrift = car.driftPts;
        }
      } else if (car.driftPts > 0 && car.speedKmh < 12) {
        saveRecords(this.records);
      }

      // Tire skid marks & subtle smoke puffs
      if (car.drifting || (car.braking && car.speedKmh > 48)) {
        const rearOff = -v.length * 0.34;
        const halfTrack = v.width * 0.4;
        for (const side of [-1, 1]) {
          const wx = car.x + nfx * rearOff + nrx * side * halfTrack;
          const wy = car.y + nfy * rearOff + nry * side * halfTrack;
          const pwx = this.prevCarX + nfx * rearOff + nrx * side * halfTrack;
          const pwy = this.prevCarY + nfy * rearOff + nry * side * halfTrack;
          this.skids.push({ x1: pwx, y1: pwy, x2: wx, y2: wy, a: car.drifting ? 0.42 : 0.22 });
          if (this.skids.length > this.maxSkids) this.skids.shift();
          if (car.drifting && Math.random() < 0.45) {
            this.smoke.push({
              x: wx + (Math.random() - 0.5) * 0.4,
              y: wy + (Math.random() - 0.5) * 0.4,
              r: 0.7 + Math.random() * 0.7,
              life: 0.65 + Math.random() * 0.4,
              age: 0,
            });
            if (this.smoke.length > this.maxSmoke) this.smoke.shift();
          }
        }
      }

      // Update smoke
      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const s = this.smoke[i];
        s.age += dt;
        s.r += dt * 3.1;
        if (s.age >= s.life) this.smoke.splice(i, 1);
      }

      // Lap checkpoints (25%, 50%, 75%)
      const frac = near.idx / this.road.pts.length;
      if (frac > 0.22 && frac < 0.32) this.checkpointMask |= 1;
      if (frac > 0.47 && frac < 0.57) this.checkpointMask |= 2;
      if (frac > 0.72 && frac < 0.82) this.checkpointMask |= 4;
      this.lapElapsedMs = now - this.lapStartTs;

      if (this.checkpointMask === 7 && near.idx < 10 && car.speedKmh > 10) {
        const lapMs = this.lapElapsedMs;
        if (this.records.bestLapMs == null || lapMs < this.records.bestLapMs) {
          this.records.bestLapMs = lapMs;
          saveRecords(this.records);
          this._showToast(`New Best Lap · ${formatTime(lapMs)}`);
        } else {
          this._showToast(`Lap Complete · ${formatTime(lapMs)}`);
        }
        this.checkpointMask = 0;
        this.lapStartTs = now;
      }

      // Speed Trap Gate on Coastal Sea-Bridge
      if (this.speedTrapCooldown > 0) this.speedTrapCooldown -= dt;
      if (this.speedTrapCooldown <= 0 && Math.abs(near.idx - this.road.speedTrapIdx) <= 2 && near.dist < this.road.roadHalfW + 3) {
        this.speedTrapCooldown = 8;
        const spd = Math.round(car.speedKmh);
        if (spd > this.records.bestSpeedKmh) {
          this.records.bestSpeedKmh = spd;
          saveRecords(this.records);
          this._showToast(`Speed Trap Record · ${spd} km/h`);
        } else {
          this._showToast(`Speed Trap · ${spd} km/h`);
        }
      }

      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) this.toastText = "";
      }

      // Damped look-ahead spring camera
      const lookX = car.x + car.vx * 0.36;
      const lookY = car.y + car.vy * 0.36;
      this.cam.x += (lookX - this.cam.x) * Math.min(1, dt * 6.5);
      this.cam.y += (lookY - this.cam.y) * Math.min(1, dt * 6.5);

      const baseScale = Math.min(this.width, this.height) / 105;
      const targetZoom = this.camZoomMode === 1
        ? baseScale * 0.85
        : baseScale * (1.75 - Math.min(0.62, car.speedKmh / 420));
      this.cam.zoom += (targetZoom - this.cam.zoom) * Math.min(1, dt * 3.8);
    }

    _drawWorld(ctx) {
      const { pts, rights, roadHalfW, props, lake, ramp, startIdx, speedTrapIdx } = this.road;
      const cnt = pts.length;
      const w = this.width;
      const h = this.height;

      // Obsidian base
      ctx.fillStyle = "#08080a";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(this.cam.zoom, this.cam.zoom);
      ctx.translate(-this.cam.x, -this.cam.y);

      // Subtle topographic coordinate grid
      ctx.strokeStyle = "rgba(245, 244, 240, 0.032)";
      ctx.lineWidth = 0.25;
      const gridStep = 40;
      const vx0 = Math.floor((this.cam.x - w / (2 * this.cam.zoom)) / gridStep) * gridStep;
      const vx1 = this.cam.x + w / (2 * this.cam.zoom) + gridStep;
      const vy0 = Math.floor((this.cam.y - h / (2 * this.cam.zoom)) / gridStep) * gridStep;
      const vy1 = this.cam.y + h / (2 * this.cam.zoom) + gridStep;
      ctx.beginPath();
      for (let gx = vx0; gx <= vx1; gx += gridStep) {
        ctx.moveTo(gx, vy0);
        ctx.lineTo(gx, vy1);
      }
      for (let gy = vy0; gy <= vy1; gy += gridStep) {
        ctx.moveTo(vx0, gy);
        ctx.lineTo(vx1, gy);
      }
      ctx.stroke();

      // Coastal Ocean Bay (South)
      ctx.fillStyle = "rgba(18, 25, 34, 0.85)";
      ctx.fillRect(-520, 248, 1080, 240);
      ctx.strokeStyle = "rgba(160, 178, 200, 0.08)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-520, 248);
      ctx.lineTo(560, 248);
      ctx.stroke();

      // Alpine Lake (North)
      ctx.save();
      ctx.translate(lake.x, lake.y);
      ctx.fillStyle = "rgba(22, 32, 44, 0.92)";
      ctx.strokeStyle = "rgba(216, 220, 226, 0.14)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, lake.rx, lake.ry, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Subtle Mega Stunt Ramp landmark pad
      ctx.save();
      ctx.translate(ramp.x, ramp.y);
      ctx.rotate(-0.4);
      ctx.fillStyle = "rgba(200, 50, 63, 0.14)";
      ctx.strokeStyle = "rgba(200, 50, 63, 0.48)";
      ctx.lineWidth = 0.6;
      ctx.fillRect(-10, -4.5, 20, 9);
      ctx.strokeRect(-10, -4.5, 20, 9);
      ctx.restore();

      // Helper to trace full loop path once
      const traceLoop = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < cnt; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.closePath();
      };

      // Road outer gravel/shoulder halo
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      traceLoop();
      ctx.strokeStyle = "#121318";
      ctx.lineWidth = roadHalfW * 2 + 5.2;
      ctx.stroke();

      // Asphalt surface
      traceLoop();
      ctx.strokeStyle = "#1b1d24";
      ctx.lineWidth = roadHalfW * 2;
      ctx.stroke();

      // Crisp milky-white shoulder edges
      ctx.strokeStyle = "rgba(245, 244, 240, 0.2)";
      ctx.lineWidth = 0.35;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i < cnt; i++) {
          const ex = pts[i].x + rights[i].x * side * (roadHalfW - 0.85);
          const ey = pts[i].y + rights[i].y * side * (roadHalfW - 0.85);
          if (i === 0) ctx.moveTo(ex, ey);
          else ctx.lineTo(ex, ey);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // Dashed centerline
      ctx.save();
      traceLoop();
      ctx.setLineDash([4.5, 5.5]);
      ctx.strokeStyle = "rgba(245, 244, 240, 0.24)";
      ctx.lineWidth = 0.32;
      ctx.stroke();
      ctx.restore();

      // Start/Finish Sprint Banner line
      const sp = pts[startIdx];
      const sr = rights[startIdx];
      ctx.strokeStyle = "rgba(245, 244, 240, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sp.x - sr.x * roadHalfW, sp.y - sr.y * roadHalfW);
      ctx.lineTo(sp.x + sr.x * roadHalfW, sp.y + sr.y * roadHalfW);
      ctx.stroke();

      // Speed Trap Gate line (subtle crimson accent)
      const tp = pts[speedTrapIdx];
      const tr = rights[speedTrapIdx];
      ctx.strokeStyle = "rgba(200, 50, 63, 0.85)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(tp.x - tr.x * roadHalfW, tp.y - tr.y * roadHalfW);
      ctx.lineTo(tp.x + tr.x * roadHalfW, tp.y + tr.y * roadHalfW);
      ctx.stroke();

      // Tire skid marks
      ctx.lineWidth = 0.45;
      for (const s of this.skids) {
        ctx.strokeStyle = `rgba(4, 4, 6, ${s.a})`;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }

      // Subtle tire drift smoke
      for (const s of this.smoke) {
        const alpha = (1 - s.age / s.life) * 0.22;
        ctx.fillStyle = `rgba(220, 222, 228, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw vehicle (real M8 / Mustang top-down silhouettes)
      this._drawCar(ctx);

      // Roadside reflector posts
      for (const po of props.posts) {
        if (Math.abs(po.x - this.cam.x) > 130 || Math.abs(po.y - this.cam.y) > 95) continue;
        ctx.fillStyle = po.crimson ? "rgba(200, 50, 63, 0.68)" : "rgba(245, 244, 240, 0.42)";
        ctx.beginPath();
        ctx.arc(po.x, po.y, 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      // City buildings (architectural dark slate blocks)
      for (const b of props.buildings) {
        if (Math.abs(b.x - this.cam.x) > 150 || Math.abs(b.y - this.cam.y) > 120) continue;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.ang);
        ctx.fillStyle = "#101217";
        ctx.strokeStyle = b.lit ? "rgba(245, 244, 240, 0.14)" : "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 0.45;
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }

      // Pine & Jungle trees
      for (const t of props.trees) {
        if (Math.abs(t.x - this.cam.x) > 140 || Math.abs(t.y - this.cam.y) > 110) continue;
        ctx.fillStyle = t.shade;
        ctx.strokeStyle = t.ring;
        ctx.lineWidth = 0.35;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Alpine tunnel overhead shadow cover (car drives underneath!)
      const ti = this.road.tunnelIndices;
      if (ti.length > 2) {
        ctx.beginPath();
        for (let k = 0; k < ti.length; k++) {
          const p = pts[ti[k]];
          if (k === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = "rgba(8, 9, 12, 0.72)";
        ctx.lineWidth = roadHalfW * 2 + 2.8;
        ctx.stroke();
        ctx.strokeStyle = "rgba(245, 244, 240, 0.16)";
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      ctx.restore();

      // Subtle cinematic vignette on viewport edges
      const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
      vig.addColorStop(0, "rgba(8, 8, 10, 0)");
      vig.addColorStop(1, "rgba(8, 8, 10, 0.52)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Corner circular mini-map
      this._drawMiniMap(ctx);
    }

    _drawCar(ctx) {
      const car = this.car;
      const v = VEHICLES[this.vehicleKey];
      const L = v.length;
      const W = v.width;

      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.ang);

      // Headlight beams (volumetric warm milky-white cones)
      if (this.lightsOn) {
        const beamLen = 28 + car.speedKmh * 0.08;
        const grad = ctx.createLinearGradient(L * 0.4, 0, L * 0.4 + beamLen, 0);
        grad.addColorStop(0, "rgba(245, 244, 240, 0.26)");
        grad.addColorStop(0.5, "rgba(220, 224, 232, 0.08)");
        grad.addColorStop(1, "rgba(220, 224, 232, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(L * 0.45, -W * 0.36);
        ctx.lineTo(L * 0.45 + beamLen, -W * 3.1);
        ctx.lineTo(L * 0.45 + beamLen, W * 3.1);
        ctx.lineTo(L * 0.45, W * 0.36);
        ctx.closePath();
        ctx.fill();
      }

      // Soft ground contact shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
      ctx.beginPath();
      ctx.roundRect(-L * 0.54, -W * 0.56, L * 1.08, W * 1.12, 0.9);
      ctx.fill();

      // Rear crimson taillight glow halo (subtle BMW M8 signature)
      const tailAlpha = car.braking ? 0.46 : 0.16;
      const tailGlow = ctx.createRadialGradient(-L * 0.52, 0, 0.2, -L * 0.52, 0, car.braking ? 6.2 : 3.6);
      tailGlow.addColorStop(0, `rgba(200, 50, 63, ${tailAlpha})`);
      tailGlow.addColorStop(1, "rgba(200, 50, 63, 0)");
      ctx.fillStyle = tailGlow;
      ctx.beginPath();
      ctx.arc(-L * 0.52, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();

      // Chassis shell
      ctx.fillStyle = v.bodyFill;
      ctx.strokeStyle = "rgba(245, 244, 240, 0.42)";
      ctx.lineWidth = 0.16;
      ctx.beginPath();
      ctx.roundRect(-L / 2, -W / 2, L, W, 0.62);
      ctx.fill();
      ctx.stroke();

      // Clearcoat hood specular crease
      ctx.fillStyle = "rgba(245, 244, 240, 0.09)";
      ctx.beginPath();
      ctx.roundRect(0.25, -W * 0.34, L * 0.38, W * 0.68, 0.3);
      ctx.fill();

      // Cabin greenhouse & glass roof
      ctx.fillStyle = v.roofFill;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.roundRect(-L * 0.3, -W * 0.36, L * 0.48, W * 0.72, 0.42);
      ctx.fill();
      ctx.stroke();

      // Windshield dark sheen
      ctx.fillStyle = "rgba(216, 224, 236, 0.14)";
      ctx.beginPath();
      ctx.roundRect(L * 0.08, -W * 0.33, L * 0.12, W * 0.66, 0.22);
      ctx.fill();

      // Mustang GT subtle spoiler lip
      if (v.id === "mustang") {
        ctx.fillStyle = "#181a20";
        ctx.strokeStyle = "rgba(245, 244, 240, 0.35)";
        ctx.lineWidth = 0.1;
        ctx.fillRect(-L * 0.49, -W * 0.46, 0.35, W * 0.92);
        ctx.strokeRect(-L * 0.49, -W * 0.46, 0.35, W * 0.92);
      }

      // Crisp LED headlights
      ctx.fillStyle = this.lightsOn ? "#faf9f6" : "rgba(245, 244, 240, 0.45)";
      ctx.fillRect(L * 0.45, -W * 0.36, 0.22, W * 0.2);
      ctx.fillRect(L * 0.45, W * 0.16, 0.22, W * 0.2);

      // Crimson taillights (M8 sleek blades / Mustang tri-bar)
      ctx.fillStyle = car.braking ? "#ff4656" : "#c8323f";
      if (v.tailStyle === "tri") {
        for (const bar of [0.16, 0.25, 0.34]) {
          ctx.fillRect(-L * 0.51, -W * bar, 0.2, 0.09);
          ctx.fillRect(-L * 0.51, W * bar - 0.09, 0.2, 0.09);
        }
      } else {
        ctx.fillRect(-L * 0.51, -W * 0.38, 0.18, W * 0.24);
        ctx.fillRect(-L * 0.51, W * 0.14, 0.18, W * 0.24);
      }

      ctx.restore();
    }

    _drawMiniMap(ctx) {
      const mobile = this.width < 640;
      const rad = mobile ? 44 : 58;
      const cx = rad + (mobile ? 14 : 20);
      const cy = this.height - rad - (mobile ? 108 : 22);
      const { pts, bounds } = this.road;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(14, 15, 20, 0.62)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.clip();

      const bw = bounds.maxX - bounds.minX;
      const bh = bounds.maxY - bounds.minY;
      const scale = (rad * 1.48) / Math.max(bw, bh);
      const midX = (bounds.minX + bounds.maxX) / 2;
      const midY = (bounds.minY + bounds.maxY) / 2;

      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) {
        const px = cx + (pts[i].x - midX) * scale;
        const py = cy + (pts[i].y - midY) * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(245, 244, 240, 0.48)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Player dot
      const ux = cx + (this.car.x - midX) * scale;
      const uy = cy + (this.car.y - midY) * scale;
      ctx.fillStyle = "#c8323f";
      ctx.beginPath();
      ctx.arc(ux, uy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f5f4f0";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();
    }

    _pushHud() {
      if (typeof this.cb.onHud !== "function") return;
      const sec = this.road.getSector(this.car.nearestIdx);
      this.cb.onHud({
        speed: Math.round(this.car.speedKmh),
        gear: this.car.gear < 0 ? "R" : String(this.car.gear),
        rpm: this.car.rpmNorm,
        drifting: this.car.drifting,
        driftPts: this.car.driftPts,
        sector: sec.name,
        fps: this.fpsDisplay,
        vehicle: VEHICLES[this.vehicleKey].short,
        vehicleKey: this.vehicleKey,
        lapTime: formatTime(this.lapElapsedMs),
        bestLap: formatTime(this.records.bestLapMs),
        bestSpeed: Math.round(this.records.bestSpeedKmh),
        toast: this.toastText,
      });
    }

    _tick(ts) {
      if (!this.running) return;
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      this.fpsAcc += rawDt;
      this.fpsFrames += 1;
      if (this.fpsAcc >= 0.45) {
        this.fpsDisplay = Math.min(120, Math.round(this.fpsFrames / this.fpsAcc));
        this.fpsAcc = 0;
        this.fpsFrames = 0;
      }

      if (!document.hidden) {
        this._stepPhysics(dt, ts);
        this._drawWorld(this.ctx);
      }

      this.hudTimer += dt;
      if (this.hudTimer >= 0.06) {
        this.hudTimer = 0;
        this._pushHud();
      }

      this.rafId = requestAnimationFrame(this._boundTick);
    }
  }

  window.HorizonDriftDemo = HorizonDriftDemo;
})();
