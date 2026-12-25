/**
 * Starfarer's Charter — Space Canvas Renderer & Procedural Planetary Skylines
 * DPR-aware 2D space renderer with parallax starfields, sector nebulae,
 * planets with orbital rings, spinning jump gate, detailed ships,
 * projectiles, explosion particles, scanner ring, target bracket,
 * and 6 distinct architectural planetary skylines.
 */

const SECTOR_THEMES = {
  calyx_reach: {
    bgTop: '#070b18',
    bgBottom: '#111932',
    nebulae: [
      { x: 0.22, y: 0.28, r: 0.55, color: 'rgba(241, 182, 107, 0.13)' },
      { x: 0.78, y: 0.68, r: 0.62, color: 'rgba(185, 94, 100, 0.12)' },
      { x: 0.52, y: 0.45, r: 0.48, color: 'rgba(101, 217, 210, 0.08)' },
    ],
    accent: '#f1b66b',
    gateColor: '#72e6df',
  },
  pelagic_drift: {
    bgTop: '#050f19',
    bgBottom: '#0b2030',
    nebulae: [
      { x: 0.28, y: 0.32, r: 0.58, color: 'rgba(105, 211, 213, 0.14)' },
      { x: 0.74, y: 0.62, r: 0.52, color: 'rgba(50, 126, 145, 0.15)' },
      { x: 0.45, y: 0.78, r: 0.45, color: 'rgba(134, 240, 226, 0.08)' },
    ],
    accent: '#69d3d5',
    gateColor: '#86f0e2',
  },
  aegis_verge: {
    bgTop: '#090817',
    bgBottom: '#171230',
    nebulae: [
      { x: 0.3, y: 0.25, r: 0.56, color: 'rgba(181, 155, 255, 0.14)' },
      { x: 0.72, y: 0.7, r: 0.6, color: 'rgba(98, 90, 158, 0.15)' },
      { x: 0.5, y: 0.48, r: 0.44, color: 'rgba(241, 213, 143, 0.07)' },
    ],
    accent: '#b59bff',
    gateColor: '#c4b5ff',
  },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  const s = String(str || 'starfarer');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hexToRgba(hex, alpha) {
  if (!hex || typeof hex !== 'string') return `rgba(255,255,255,${alpha})`;
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  return `rgba(255,255,255,${alpha})`;
}

function buildStarLayers() {
  const rand = mulberry32(0x5a7f19c3);
  const starColors = ['#ffffff', '#dceeff', '#ffe8c2', '#b8dcff', '#ffd2b3'];
  const layers = [
    { parallax: 0.05, tile: 900, count: 110, minR: 0.6, maxR: 1.2, alpha: 0.48, glint: false },
    { parallax: 0.13, tile: 1100, count: 85, minR: 0.9, maxR: 1.8, alpha: 0.75, glint: false },
    { parallax: 0.26, tile: 1300, count: 42, minR: 1.3, maxR: 2.3, alpha: 0.92, glint: true },
    { parallax: 0.52, tile: 1000, count: 36, minR: 0.7, maxR: 1.3, alpha: 0.26, glint: false },
  ];

  return layers.map((cfg) => {
    const stars = [];
    for (let i = 0; i < cfg.count; i += 1) {
      stars.push({
        x: rand() * cfg.tile,
        y: rand() * cfg.tile,
        r: cfg.minR + rand() * (cfg.maxR - cfg.minR),
        color: starColors[Math.floor(rand() * starColors.length)],
        phase: rand() * Math.PI * 2,
        twinkleSpeed: 1.2 + rand() * 2.4,
      });
    }
    return { ...cfg, stars };
  });
}

function positiveMod(n, m) {
  return ((n % m) + m) % m;
}

export function createSpaceRenderer(canvas) {
  const ctx = canvas ? canvas.getContext('2d') : null;
  const starLayers = buildStarLayers();

  let width = 800;
  let height = 600;
  let dpr = 1;
  let lastTime = performance.now();

  // Visual-only particle & state tracking (never mutates snapshot/state)
  const particles = [];
  const shockwaves = [];
  const prevProjectiles = new Map();
  const prevEnemyAlive = new Set();
  const prevEnemyHull = new Map();
  let thrustAccum = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || canvas.clientWidth || window.innerWidth || 800));
    const h = Math.max(1, Math.round(rect.height || canvas.clientHeight || window.innerHeight || 600));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2.5);

    if (w !== width || h !== height || nextDpr !== dpr || canvas.width !== Math.round(w * nextDpr)) {
      width = w;
      height = h;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
  }

  function spawnParticle(x, y, vx, vy, radius, color, life) {
    if (particles.length > 260) particles.shift();
    particles.push({ x, y, vx, vy, radius, color, life, maxLife: life });
  }

  function spawnExplosion(x, y, color, scale = 1) {
    shockwaves.push({
      x,
      y,
      r: 6 * scale,
      maxR: 62 * scale,
      color: color || '#ffae66',
      life: 0.55,
      maxLife: 0.55,
    });
    const count = Math.round(22 * scale);
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = (55 + Math.random() * 170) * scale;
      const c = i % 3 === 0 ? '#fff2c6' : i % 2 === 0 ? (color || '#ff9457') : '#ff5f57';
      spawnParticle(
        x,
        y,
        Math.cos(a) * spd,
        Math.sin(a) * spd,
        (1.8 + Math.random() * 2.8) * scale,
        c,
        0.38 + Math.random() * 0.42
      );
    }
  }

  function spawnHitSparks(x, y, color) {
    for (let i = 0; i < 7; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, 1.4 + Math.random() * 1.6, color || '#ffd480', 0.22 + Math.random() * 0.18);
    }
  }

  function updateEffects(dt, snapshot) {
    // Update particles
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
    }

    // Update shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
      const sw = shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        shockwaves.splice(i, 1);
      } else {
        const t = 1 - sw.life / sw.maxLife;
        sw.r = 6 + (sw.maxR - 6) * (1 - (1 - t) * (1 - t));
      }
    }

    if (!snapshot) return;

    // Thrust exhaust particles for player & escorts when moving
    thrustAccum += dt;
    if (thrustAccum >= 0.035 && !snapshot.paused) {
      thrustAccum = 0;
      const speed = snapshot.speed || 0;
      if (speed > 28) {
        const ang = snapshot.angle ?? -Math.PI / 2;
        const bx = snapshot.x - Math.cos(ang) * 16;
        const by = snapshot.y - Math.sin(ang) * 16;
        spawnParticle(
          bx + (Math.random() - 0.5) * 4,
          by + (Math.random() - 0.5) * 4,
          -Math.cos(ang) * 45 + (Math.random() - 0.5) * 18,
          -Math.sin(ang) * 45 + (Math.random() - 0.5) * 18,
          2.1,
          '#72e8ff',
          0.26
        );
      }
      const escorts = snapshot.escorts || [];
      for (const escort of escorts) {
        if (speed > 45) {
          const ea = escort.angle ?? -Math.PI / 2;
          spawnParticle(
            escort.x - Math.cos(ea) * 11,
            escort.y - Math.sin(ea) * 11,
            -Math.cos(ea) * 32,
            -Math.sin(ea) * 32,
            1.5,
            escort.color || '#8de1c1',
            0.2
          );
        }
      }
    }

    // Detect destroyed enemies or hull hits for explosion/spark bursts
    const enemies = snapshot.enemies || [];
    const currentAlive = new Set();
    for (const enemy of enemies) {
      if (!enemy.destroyed) {
        currentAlive.add(enemy.id);
        const prevHull = prevEnemyHull.get(enemy.id);
        if (prevHull !== undefined && enemy.hull < prevHull - 0.5) {
          spawnHitSparks(enemy.x, enemy.y, enemy.color || '#ff9f6e');
        }
        prevEnemyHull.set(enemy.id, enemy.hull);
      } else if (prevEnemyAlive.has(enemy.id)) {
        spawnExplosion(enemy.x, enemy.y, enemy.color || '#ff8e6b', 1.25);
        prevEnemyHull.delete(enemy.id);
      }
    }
    prevEnemyAlive.clear();
    for (const id of currentAlive) prevEnemyAlive.add(id);

    // Detect disappearing projectiles near targets for impact sparks
    const currentProjIds = new Set();
    for (const shot of snapshot.projectiles || []) {
      currentProjIds.add(shot.id);
      prevProjectiles.set(shot.id, { x: shot.x, y: shot.y, source: shot.source });
    }
    for (const [id, lastShot] of prevProjectiles.entries()) {
      if (!currentProjIds.has(id)) {
        if (lastShot.source === 'player' || lastShot.source === 'escort') {
          spawnHitSparks(lastShot.x, lastShot.y, '#88f2ff');
        } else {
          spawnHitSparks(lastShot.x, lastShot.y, '#ff7b6b');
        }
        prevProjectiles.delete(id);
      }
    }
  }

  function drawBackground(theme, camX, camY, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Soft parallax nebula clouds
    const maxDim = Math.max(width, height);
    for (let i = 0; i < theme.nebulae.length; i += 1) {
      const neb = theme.nebulae[i];
      const parallax = 0.06 + i * 0.025;
      const nx = width * neb.x - positiveMod(camX * parallax, width * 0.6) + width * 0.2;
      const ny = height * neb.y - positiveMod(camY * parallax, height * 0.6) + height * 0.2;
      const nr = maxDim * neb.r;
      const rg = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
      rg.addColorStop(0, neb.color);
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
    }

    // Parallax starfield layers
    for (const layer of starLayers) {
      const ox = camX * layer.parallax;
      const oy = camY * layer.parallax;
      const tile = layer.tile;
      const cols = Math.ceil(width / tile) + 1;
      const rows = Math.ceil(height / tile) + 1;
      const startX = -positiveMod(ox, tile);
      const startY = -positiveMod(oy, tile);

      for (const star of layer.stars) {
        const twinkle = 0.72 + 0.28 * Math.sin(time * star.twinkleSpeed + star.phase);
        const alpha = layer.alpha * twinkle;
        ctx.fillStyle = hexToRgba(star.color, alpha);

        for (let cx = 0; cx < cols; cx += 1) {
          const sx = startX + cx * tile + star.x;
          if (sx < -6 || sx > width + 6) continue;
          for (let cy = 0; cy < rows; cy += 1) {
            const sy = startY + cy * tile + star.y;
            if (sy < -6 || sy > height + 6) continue;

            ctx.beginPath();
            ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
            ctx.fill();

            if (layer.glint && star.r > 1.75) {
              ctx.strokeStyle = hexToRgba(star.color, alpha * 0.55);
              ctx.lineWidth = 0.8;
              const arm = star.r * 2.8;
              ctx.beginPath();
              ctx.moveTo(sx - arm, sy);
              ctx.lineTo(sx + arm, sy);
              ctx.moveTo(sx, sy - arm);
              ctx.lineTo(sx, sy + arm);
              ctx.stroke();
            }
          }
        }
      }
    }
  }

  function drawWorldBoundary(worldRadius) {
    ctx.save();
    ctx.strokeStyle = 'rgba(120, 216, 230, 0.14)';
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 18]);
    ctx.beginPath();
    ctx.arc(0, 0, worldRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawPlanet(planet, isNear, time) {
    const r = planet.r || 56;
    const landR = planet.landR || r + 76;
    const pal = planet.palette || {};
    const atmColor = pal.atmosphere || '#65d9d2';
    const planetColor = pal.planet || '#4d7c8a';
    const landColor = pal.land || '#9fd4cb';
    const glowColor = pal.glow || '#a8f0e4';
    const hasShipyard = Boolean(planet.hasShipyard || planet.shipyard);

    ctx.save();
    ctx.translate(planet.x, planet.y);

    // Landing perimeter ring
    ctx.save();
    ctx.strokeStyle = isNear ? hexToRgba(glowColor, 0.72) : hexToRgba(atmColor, 0.24);
    ctx.lineWidth = isNear ? 2.2 : 1.2;
    ctx.setLineDash([8, 9]);
    ctx.beginPath();
    ctx.arc(0, 0, landR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Back orbital ring arc
    const ringTilt = -0.32;
    const ringRx = r * 1.65;
    const ringRy = r * 0.44;
    ctx.save();
    ctx.rotate(ringTilt);
    ctx.strokeStyle = hexToRgba(atmColor, 0.34);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, ringRx, ringRy, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(glowColor, 0.2);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, ringRx * 1.12, ringRy * 1.12, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Atmospheric outer halo
    const halo = ctx.createRadialGradient(0, 0, r * 0.75, 0, 0, r * 1.55);
    halo.addColorStop(0, hexToRgba(atmColor, 0.32));
    halo.addColorStop(0.55, hexToRgba(atmColor, 0.1));
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
    ctx.fill();

    // Planet sphere
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    const bodyGrad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.12, 0, 0, r * 1.05);
    bodyGrad.addColorStop(0, landColor);
    bodyGrad.addColorStop(0.55, planetColor);
    bodyGrad.addColorStop(1, '#090d1a');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(-r, -r, r * 2, r * 2);

    // Deterministic surface bands / landmasses
    const pRand = mulberry32(hashString(planet.id));
    ctx.fillStyle = hexToRgba(landColor, 0.24);
    for (let i = 0; i < 4; i += 1) {
      const by = (pRand() - 0.5) * r * 1.3;
      const bh = 6 + pRand() * 14;
      ctx.beginPath();
      ctx.ellipse((pRand() - 0.5) * r * 0.4, by, r * (0.65 + pRand() * 0.5), bh, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Night-side city lights near terminator
    ctx.fillStyle = hexToRgba(pal.city || glowColor, 0.65);
    for (let i = 0; i < 12; i += 1) {
      const lx = r * (0.1 + pRand() * 0.6);
      const ly = (pRand() - 0.5) * r * 1.1;
      ctx.fillRect(lx, ly, 2, 1.5);
    }

    // Terminator shadow
    const shadow = ctx.createLinearGradient(-r * 0.7, -r * 0.4, r * 0.9, r * 0.6);
    shadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shadow.addColorStop(0.55, 'rgba(6, 10, 22, 0.22)');
    shadow.addColorStop(1, 'rgba(4, 7, 16, 0.78)');
    ctx.fillStyle = shadow;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();

    // Rim highlight
    ctx.strokeStyle = hexToRgba(glowColor, 0.55);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI * 0.85, Math.PI * 1.65);
    ctx.stroke();

    // Front orbital ring arc
    ctx.save();
    ctx.rotate(ringTilt);
    ctx.strokeStyle = hexToRgba(atmColor, 0.52);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, ringRx, ringRy, 0, 0, Math.PI);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(glowColor, 0.28);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, ringRx * 1.12, ringRy * 1.12, 0, 0, Math.PI);
    ctx.stroke();

    // Orbiting station / beacon dot
    const orbAngle = time * 0.55 + (planet.x * 0.01);
    const ox = Math.cos(orbAngle) * ringRx;
    const oy = Math.sin(orbAngle) * ringRy;
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(ox, oy, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Shipyard orbital gantry arc
    if (hasShipyard) {
      const gAngle = time * 0.35;
      ctx.save();
      ctx.rotate(gAngle);
      ctx.strokeStyle = 'rgba(116, 232, 240, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r + 15, -0.55, 0.55);
      ctx.stroke();
      ctx.fillStyle = '#8ef5ff';
      ctx.beginPath();
      ctx.arc(r + 15, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Planet name & status label
    ctx.font = '600 12px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#edf3ff';
    ctx.fillText(planet.name, 0, r + 24);

    if (hasShipyard) {
      ctx.font = '600 9.5px "Space Grotesk", system-ui, sans-serif';
      ctx.fillStyle = '#78e8f2';
      ctx.fillText('SHIPYARD', 0, r + 38);
    }

    if (isNear) {
      const pulse = 0.7 + 0.3 * Math.sin(time * 4.2);
      ctx.font = '700 10.5px "Space Grotesk", system-ui, sans-serif';
      ctx.fillStyle = hexToRgba('#fff3b8', pulse);
      ctx.fillText('LAND READY [E]', 0, -r - 18);
    }

    ctx.restore();
  }

  function drawJumpGate(gate, isNear, theme, time) {
    if (!gate) return;
    const gx = gate.x ?? 0;
    const gy = gate.y ?? 0;
    const gr = gate.radius || 72;
    const color = theme.gateColor || '#78e8ff';

    ctx.save();
    ctx.translate(gx, gy);

    // Core vortex glow
    const vortex = ctx.createRadialGradient(0, 0, 4, 0, 0, gr * 0.78);
    vortex.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    vortex.addColorStop(0.28, hexToRgba(color, 0.52));
    vortex.addColorStop(0.7, hexToRgba(theme.accent, 0.16));
    vortex.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = vortex;
    ctx.beginPath();
    ctx.arc(0, 0, gr * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Outer spinning ring segments
    const ringR = 40;
    ctx.save();
    ctx.rotate(time * 0.85);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const a0 = (i * Math.PI * 2) / 3 + 0.18;
      const a1 = a0 + (Math.PI * 2) / 3 - 0.36;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, a0, a1);
      ctx.stroke();

      // Gate pylons
      const px = Math.cos(a0 - 0.08) * (ringR + 5);
      const py = Math.sin(a0 - 0.08) * (ringR + 5);
      ctx.fillStyle = '#e8f7ff';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Inner counter-rotating ring
    ctx.save();
    ctx.rotate(-time * 1.4);
    ctx.strokeStyle = hexToRgba(theme.accent, 0.78);
    ctx.lineWidth = 1.8;
    ctx.setLineDash([7, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, ringR * 0.66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Proximity ring
    ctx.strokeStyle = isNear ? hexToRgba('#fff3b8', 0.75) : hexToRgba(color, 0.22);
    ctx.lineWidth = isNear ? 2 : 1;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, gr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '600 11.5px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d9eeff';
    ctx.fillText(gate.name || 'Jump Gate', 0, ringR + 22);

    if (isNear) {
      ctx.font = '700 10.5px "Space Grotesk", system-ui, sans-serif';
      ctx.fillStyle = '#fff3b8';
      ctx.fillText('WARP READY [E]', 0, -ringR - 14);
    }

    ctx.restore();
  }

  function drawFlagship(player, speed, time) {
    const x = player.x ?? 0;
    const y = player.y ?? 0;
    const angle = player.angle ?? -Math.PI / 2;
    const shieldPct = player.shieldMax > 0 ? clamp(player.shield / player.shieldMax, 0, 1) : 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Shield shimmer aura
    if (shieldPct > 0.05) {
      ctx.strokeStyle = `rgba(120, 224, 245, ${0.18 + shieldPct * 0.22})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Twin engine thruster glow
    const thrustLen = 7 + clamp(speed / 220, 0, 1.2) * 14 + Math.sin(time * 28) * 1.8;
    for (const ny of [-7, 7]) {
      const tg = ctx.createLinearGradient(-14, ny, -14 - thrustLen, ny);
      tg.addColorStop(0, 'rgba(210, 252, 255, 0.95)');
      tg.addColorStop(0.45, 'rgba(92, 218, 245, 0.65)');
      tg.addColorStop(1, 'rgba(92, 218, 245, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(-13, ny - 2.6);
      ctx.lineTo(-14 - thrustLen, ny);
      ctx.lineTo(-13, ny + 2.6);
      ctx.closePath();
      ctx.fill();
    }

    // Swept wing strakes
    ctx.fillStyle = '#3c6882';
    ctx.strokeStyle = '#9ce9f5';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-8, -17);
    ctx.lineTo(-14, -14);
    ctx.lineTo(-10, -4);
    ctx.lineTo(-10, 4);
    ctx.lineTo(-14, 14);
    ctx.lineTo(-8, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin engine nacelles
    ctx.fillStyle = '#5389a6';
    ctx.fillRect(-15, -10, 11, 5);
    ctx.fillRect(-15, 5, 11, 5);

    // Central armored fuselage
    ctx.fillStyle = '#d7ecf7';
    ctx.strokeStyle = '#78d8e6';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(7, -6.5);
    ctx.lineTo(-12, -5.5);
    ctx.lineTo(-15, 0);
    ctx.lineTo(-12, 5.5);
    ctx.lineTo(7, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Charter pennant stripe & canopy
    ctx.fillStyle = '#f2b86b';
    ctx.fillRect(-5, -2, 12, 4);
    ctx.fillStyle = '#6ef0ff';
    ctx.beginPath();
    ctx.ellipse(9, 0, 4.8, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawEscortShip(escort, speed, time) {
    const x = escort.x ?? 0;
    const y = escort.y ?? 0;
    const angle = escort.angle ?? -Math.PI / 2;
    const color = escort.color || '#8de1c1';
    const classId = String(escort.classId || '').toLowerCase();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Engine glow
    const thrust = 5 + clamp(speed / 240, 0, 1) * 9 + Math.sin(time * 24) * 1.2;
    ctx.fillStyle = hexToRgba(color, 0.78);
    ctx.beginPath();
    ctx.moveTo(-9, -2.2);
    ctx.lineTo(-9 - thrust, 0);
    ctx.lineTo(-9, 2.2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d6e8f2';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;

    if (classId.includes('lark')) {
      // Sleek needle courier
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-8, -9);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-8, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (classId.includes('bastion')) {
      // Heavy twin-pod gunship
      ctx.beginPath();
      ctx.moveTo(14, -4);
      ctx.lineTo(14, 4);
      ctx.lineTo(4, 11);
      ctx.lineTo(-11, 10);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-11, -10);
      ctx.lineTo(4, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Halcyon balanced patrol frigate
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(2, -5);
      ctx.lineTo(-7, -11);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-10, 4);
      ctx.lineTo(-7, 11);
      ctx.lineTo(2, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(3, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawEnemyShip(enemy, time) {
    if (!enemy || enemy.destroyed) return;
    const x = enemy.x ?? 0;
    const y = enemy.y ?? 0;
    const angle = enemy.angle ?? 0;
    const r = enemy.radius || 15;
    const color = enemy.color || '#ff8b79';

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Hostile engine plume
    const plume = 6 + Math.sin(time * 26 + x * 0.1) * 2;
    ctx.fillStyle = 'rgba(255, 116, 82, 0.8)';
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, -3);
    ctx.lineTo(-r * 0.65 - plume, 0);
    ctx.lineTo(-r * 0.65, 3);
    ctx.closePath();
    ctx.fill();

    // Angular raider/gunboat hull
    ctx.fillStyle = '#2d1c27';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r * 1.15, 0);
    ctx.lineTo(r * 0.2, -r * 0.48);
    ctx.lineTo(-r * 0.55, -r * 0.92);
    ctx.lineTo(-r * 0.85, -r * 0.32);
    ctx.lineTo(-r * 0.6, 0);
    ctx.lineTo(-r * 0.85, r * 0.32);
    ctx.lineTo(-r * 0.55, r * 0.92);
    ctx.lineTo(r * 0.2, r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Forward mandible prongs
    ctx.strokeStyle = hexToRgba(color, 0.9);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 0.35);
    ctx.lineTo(r * 1.18, -r * 0.22);
    ctx.moveTo(r * 0.35, r * 0.35);
    ctx.lineTo(r * 1.18, r * 0.22);
    ctx.stroke();

    // Core cockpit
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(r * 0.15, 0, Math.max(2.4, r * 0.18), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Overhead compact Hull & Shield bars
    const barW = Math.max(30, r * 2.1);
    const bx = x - barW / 2;
    const by = y - r - 14;
    const hullPct = enemy.maxHull > 0 ? clamp(enemy.hull / enemy.maxHull, 0, 1) : 0;
    const shieldPct = enemy.maxShield > 0 ? clamp(enemy.shield / enemy.maxShield, 0, 1) : 0;

    ctx.fillStyle = 'rgba(7, 11, 22, 0.78)';
    ctx.fillRect(bx - 1, by - 5, barW + 2, 10);

    if (enemy.maxShield > 0) {
      ctx.fillStyle = 'rgba(110, 214, 245, 0.25)';
      ctx.fillRect(bx, by - 4, barW, 3);
      ctx.fillStyle = '#6ed6f5';
      ctx.fillRect(bx, by - 4, barW * shieldPct, 3);
    }

    ctx.fillStyle = 'rgba(255, 110, 100, 0.25)';
    ctx.fillRect(bx, by, barW, 4);
    ctx.fillStyle = '#ff7266';
    ctx.fillRect(bx, by, barW * hullPct, 4);
  }

  function drawProjectiles(projectiles) {
    for (const shot of projectiles) {
      const color =
        shot.source === 'player'
          ? '#7cf0ff'
          : shot.source === 'escort'
            ? '#8ff0be'
            : '#ff6f5e';
      ctx.save();
      ctx.translate(shot.x, shot.y);

      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 9);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.35, color);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawParticles() {
    for (const sw of shockwaves) {
      const alpha = clamp(sw.life / sw.maxLife, 0, 1);
      ctx.strokeStyle = hexToRgba(sw.color, alpha * 0.75);
      ctx.lineWidth = 2.4 * alpha;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = hexToRgba(p.color, alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTargetBracket(target, playerX, playerY, time) {
    if (!target || target.destroyed) return;
    const r = (target.radius || 16) + 12 + Math.sin(time * 5) * 1.8;
    const cLen = 8;

    ctx.save();
    ctx.translate(target.x, target.y);
    ctx.strokeStyle = '#ffdf78';
    ctx.lineWidth = 2;

    // 4 corner brackets
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (const [sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(sx * r, sy * (r - cLen));
      ctx.lineTo(sx * r, sy * r);
      ctx.lineTo(sx * (r - cLen), sy * r);
      ctx.stroke();
    }

    const dist = Math.round(Math.hypot(target.x - playerX, target.y - playerY));
    ctx.font = '600 10.5px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe694';
    ctx.fillText(`${target.name || 'Target'} · ${dist}m`, 0, r + 15);
    ctx.restore();
  }

  function drawScannerRing(snapshot, theme, time) {
    const cx = width / 2;
    const cy = height / 2;
    const ringR = clamp(Math.min(width, height) * 0.24, 84, 152);
    const px = snapshot.x ?? 0;
    const py = snapshot.y ?? 0;

    ctx.save();
    ctx.translate(cx, cy);

    // Subtle scanner circle
    ctx.strokeStyle = 'rgba(120, 216, 230, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Cardinal tick marks
    ctx.strokeStyle = 'rgba(120, 216, 230, 0.28)';
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (ringR - 4), Math.sin(a) * (ringR - 4));
      ctx.lineTo(Math.cos(a) * (ringR + 4), Math.sin(a) * (ringR + 4));
      ctx.stroke();
    }

    // Gentle rotating sweep arc
    const sweepAngle = time * 0.7;
    ctx.strokeStyle = 'rgba(120, 216, 230, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, sweepAngle, sweepAngle + 0.45);
    ctx.stroke();

    // Planet directional pips
    for (const planet of snapshot.planets || []) {
      const dx = planet.x - px;
      const dy = planet.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist < (planet.r || 55) + 30) continue;
      const a = Math.atan2(dy, dx);
      const pipX = Math.cos(a) * ringR;
      const pipY = Math.sin(a) * ringR;
      const pal = planet.palette || {};
      ctx.fillStyle = pal.land || '#9fe0d6';
      ctx.beginPath();
      ctx.arc(pipX, pipY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      if (planet.hasShipyard || planet.shipyard) {
        ctx.strokeStyle = '#78e8f2';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pipX, pipY, 6.8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Jump gate directional pip (diamond)
    if (snapshot.gate) {
      const dx = snapshot.gate.x - px;
      const dy = snapshot.gate.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist > 70) {
        const a = Math.atan2(dy, dx);
        const pipX = Math.cos(a) * ringR;
        const pipY = Math.sin(a) * ringR;
        ctx.save();
        ctx.translate(pipX, pipY);
        ctx.rotate(a + Math.PI / 4);
        ctx.fillStyle = theme.gateColor || '#86f0e2';
        ctx.fillRect(-3.6, -3.6, 7.2, 7.2);
        ctx.restore();
      }
    }

    // Enemy directional pips (sharp red triangles)
    for (const enemy of snapshot.enemies || []) {
      if (enemy.destroyed) continue;
      const dx = enemy.x - px;
      const dy = enemy.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist < 40) continue;
      const a = Math.atan2(dy, dx);
      const pipX = Math.cos(a) * (ringR + 2);
      const pipY = Math.sin(a) * (ringR + 2);
      ctx.save();
      ctx.translate(pipX, pipY);
      ctx.rotate(a);
      ctx.fillStyle = '#ff6b5f';
      ctx.beginPath();
      ctx.moveTo(6.5, 0);
      ctx.lineTo(-4, -4);
      ctx.lineTo(-4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function render(snapshot, state) {
    if (!ctx || !canvas) return;
    resize();

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const time = now / 1000;

    updateEffects(dt, snapshot);

    const sectorId = (snapshot && snapshot.sectorId) || (state && state.sectorId) || 'calyx_reach';
    const theme = SECTOR_THEMES[sectorId] || SECTOR_THEMES.calyx_reach;
    const camX = snapshot ? snapshot.x || 0 : 0;
    const camY = snapshot ? snapshot.y || 0 : 0;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBackground(theme, camX, camY, time);

    if (!snapshot) return;

    // World space transform centered on player
    ctx.save();
    ctx.translate(width / 2 - camX, height / 2 - camY);

    drawWorldBoundary(snapshot.worldRadius || 2000);

    for (const planet of snapshot.planets || []) {
      const isNear = Boolean(snapshot.nearPlanet && snapshot.nearPlanet.id === planet.id);
      drawPlanet(planet, isNear, time);
    }

    drawJumpGate(snapshot.gate, Boolean(snapshot.nearGate), theme, time);
    drawParticles();
    drawProjectiles(snapshot.projectiles || []);

    for (const enemy of snapshot.enemies || []) {
      drawEnemyShip(enemy, time);
    }

    for (const escort of snapshot.escorts || []) {
      drawEscortShip(escort, snapshot.speed || 0, time);
    }

    if (snapshot.player) {
      drawFlagship(snapshot.player, snapshot.speed || 0, time);
    }

    drawTargetBracket(snapshot.target, camX, camY, time);

    ctx.restore();

    // Screen-space scanner ring
    drawScannerRing(snapshot, theme, time);
  }

  return { resize, render };
}

/**
 * Procedural architectural skyline renderer for the 6 planet styles:
 * anchorage, terraces, spires, foundry, bastion, cavern.
 */
export function renderPlanetSkyline(canvas, planet) {
  if (!canvas || !planet) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  const w = Math.max(240, Math.round(rect.width || canvas.clientWidth || canvas.width || 560));
  const h = Math.max(120, Math.round(rect.height || canvas.clientHeight || canvas.height || 180));
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const pal = planet.palette || {};
  const spaceCol = pal.space || '#141c34';
  const atmCol = pal.atmosphere || '#5c8aa8';
  const planetCol = pal.planet || '#405d72';
  const landCol = pal.land || '#99c4c2';
  const cityCol = pal.city || '#f2d38c';
  const glowCol = pal.glow || '#ffcf91';
  const style = planet.style || 'anchorage';
  const rand = mulberry32(hashString(planet.id || planet.name || style));

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, spaceCol);
  sky.addColorStop(0.68, hexToRgba(atmCol, 0.55));
  sky.addColorStop(1, hexToRgba(glowCol, 0.34));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Stars in upper sky
  for (let i = 0; i < 42; i += 1) {
    const sx = rand() * w;
    const sy = rand() * h * 0.58;
    const sr = 0.6 + rand() * 1.1;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + rand() * 0.6})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Horizon celestial glow / moon
  const moonX = w * (0.2 + rand() * 0.6);
  const moonY = h * 0.28;
  const halo = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, h * 0.42);
  halo.addColorStop(0, hexToRgba(glowCol, 0.42));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Distant mountain / horizon ridge
  const baseH = h * 0.78;
  ctx.fillStyle = hexToRgba(planetCol, 0.65);
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, baseH - 12);
  for (let x = 0; x <= w; x += 28) {
    const ridgeY = baseH - 10 - Math.sin(x * 0.015 + 1.1) * 14 - rand() * 10;
    ctx.lineTo(x, ridgeY);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Style-specific architectural skyline
  if (style === 'anchorage') {
    drawSkylineAnchorage(ctx, w, h, baseH, { planetCol, landCol, cityCol, glowCol });
  } else if (style === 'terraces') {
    drawSkylineTerraces(ctx, w, h, baseH, { planetCol, landCol, cityCol, glowCol }, rand);
  } else if (style === 'spires') {
    drawSkylineSpires(ctx, w, h, baseH, { planetCol, landCol, cityCol, glowCol, atmCol });
  } else if (style === 'foundry') {
    drawSkylineFoundry(ctx, w, h, baseH, { planetCol, landCol, cityCol, glowCol }, rand);
  } else if (style === 'bastion') {
    drawSkylineBastion(ctx, w, h, baseH, { planetCol, landCol, cityCol, glowCol, atmCol });
  } else if (style === 'cavern') {
    drawSkylineCavern(ctx, w, h, baseH, { planetCol, landCol, cityCol, glowCol });
  } else {
    drawSkylineAnchorage(ctx, w, h, baseH, { planetCol, landCol, cityCol, glowCol });
  }

  // Subtle bottom foreground grounding strip
  const fg = ctx.createLinearGradient(0, h * 0.84, 0, h);
  fg.addColorStop(0, 'rgba(6, 9, 18, 0)');
  fg.addColorStop(1, 'rgba(6, 9, 18, 0.72)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, h * 0.84, w, h * 0.16);
}

function drawSkylineAnchorage(ctx, w, h, baseH, pal) {
  // Western shipyard crane arm
  ctx.strokeStyle = pal.landCol;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.12, h);
  ctx.lineTo(w * 0.14, h * 0.28);
  ctx.lineTo(w * 0.34, h * 0.22);
  ctx.moveTo(w * 0.14, h * 0.38);
  ctx.lineTo(w * 0.29, h * 0.235);
  ctx.stroke();

  // Blue shipyard worklight
  const workGlow = ctx.createRadialGradient(w * 0.33, h * 0.24, 1, w * 0.33, h * 0.24, 34);
  workGlow.addColorStop(0, 'rgba(101, 217, 210, 0.95)');
  workGlow.addColorStop(1, 'rgba(101, 217, 210, 0)');
  ctx.fillStyle = workGlow;
  ctx.beginPath();
  ctx.arc(w * 0.33, h * 0.24, 34, 0, Math.PI * 2);
  ctx.fill();

  // Squat pressure domes & harbor gantries
  const domes = [
    { x: 0.22, r: 28 },
    { x: 0.44, r: 34 },
    { x: 0.65, r: 26 },
    { x: 0.82, r: 31 },
  ];
  for (const d of domes) {
    const cx = w * d.x;
    ctx.fillStyle = '#1b1d30';
    ctx.beginPath();
    ctx.arc(cx, baseH + 8, d.r, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = pal.landCol;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Lit dome viewports
    ctx.fillStyle = pal.cityCol;
    for (let wx = -d.r * 0.65; wx <= d.r * 0.65; wx += 9) {
      ctx.fillRect(cx + wx, baseH - 4, 4, 3);
    }
  }

  // Harbor beacon masts
  const masts = [0.32, 0.54, 0.74, 0.9];
  for (const mx of masts) {
    const x = w * mx;
    const topY = h * 0.34;
    ctx.strokeStyle = pal.landCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, baseH + 8);
    ctx.lineTo(x, topY);
    ctx.stroke();
    ctx.fillStyle = pal.glowCol;
    ctx.beginPath();
    ctx.arc(x, topY, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#151829';
  ctx.fillRect(0, baseH + 8, w, h - baseH);
}

function drawSkylineTerraces(ctx, w, h, baseH, pal, rand) {
  // Stepped terraces with warm window lines
  const steps = [
    { y: baseH - 36, x0: 0.08, x1: 0.92, col: '#2a2236' },
    { y: baseH - 18, x0: 0.02, x1: 0.98, col: '#211a2c' },
    { y: baseH + 2, x0: 0, x1: 1, col: '#171221' },
  ];
  for (const st of steps) {
    ctx.fillStyle = st.col;
    ctx.fillRect(w * st.x0, st.y, w * (st.x1 - st.x0), h - st.y);
    // Warm window lines along each terrace
    ctx.fillStyle = pal.cityCol;
    for (let x = w * st.x0 + 14; x < w * st.x1 - 14; x += 14) {
      if (rand() > 0.22) {
        ctx.fillRect(x, st.y + 6, 7, 2.5);
      }
    }
  }

  // Windbreak towers
  for (const tx of [0.2, 0.42, 0.78]) {
    const x = w * tx;
    ctx.fillStyle = '#241c30';
    ctx.beginPath();
    ctx.moveTo(x - 10, baseH + 4);
    ctx.lineTo(x - 5, h * 0.36);
    ctx.lineTo(x + 5, h * 0.36);
    ctx.lineTo(x + 10, baseH + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = pal.glowCol;
    ctx.fillRect(x - 2, h * 0.39, 4, 8);
  }

  // Paired observatory needles on highest shelf
  for (const ox of [0.58, 0.65]) {
    const x = w * ox;
    ctx.fillStyle = '#322640';
    ctx.beginPath();
    ctx.arc(x, baseH - 36, 11, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = pal.landCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, baseH - 47);
    ctx.lineTo(x, baseH - 68);
    ctx.stroke();
  }
}

function drawSkylineSpires(ctx, w, h, baseH, pal) {
  // Turquoise cloud deck band
  ctx.fillStyle = hexToRgba(pal.atmCol, 0.28);
  ctx.fillRect(0, baseH - 26, w, 16);

  const spires = [
    { x: 0.16, top: 0.32, width: 18 },
    { x: 0.34, top: 0.18, width: 22 },
    { x: 0.52, top: 0.24, width: 20 },
    { x: 0.7, top: 0.16, width: 24 },
    { x: 0.86, top: 0.3, width: 16 },
  ];

  // Suspended bridges between spires
  ctx.strokeStyle = pal.landCol;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < spires.length - 1; i += 1) {
    const a = spires[i];
    const b = spires[i + 1];
    const yBridge = h * (Math.max(a.top, b.top) + 0.18);
    ctx.beginPath();
    ctx.moveTo(w * a.x, yBridge);
    ctx.quadraticCurveTo(w * ((a.x + b.x) / 2), yBridge + 10, w * b.x, yBridge);
    ctx.stroke();
  }

  // Needle towers & tide vanes
  for (const sp of spires) {
    const x = w * sp.x;
    const topY = h * sp.top;
    ctx.fillStyle = '#112c3b';
    ctx.beginPath();
    ctx.moveTo(x - sp.width / 2, baseH + 8);
    ctx.lineTo(x - 2, topY);
    ctx.lineTo(x + 2, topY);
    ctx.lineTo(x + sp.width / 2, baseH + 8);
    ctx.closePath();
    ctx.fill();

    // Luminous tide vanes
    ctx.strokeStyle = pal.glowCol;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - 9, topY + 6);
    ctx.lineTo(x + 9, topY - 4);
    ctx.moveTo(x - 7, topY - 4);
    ctx.lineTo(x + 7, topY + 6);
    ctx.stroke();

    ctx.fillStyle = pal.cityCol;
    ctx.fillRect(x - 1.5, topY + 18, 3, 28);
  }

  // Ocean reflection at bottom
  ctx.fillStyle = '#0c2330';
  ctx.fillRect(0, baseH + 6, w, h - baseH);
  ctx.fillStyle = hexToRgba(pal.glowCol, 0.22);
  for (const sp of spires) {
    ctx.fillRect(w * sp.x - 4, baseH + 12, 8, 2);
  }
}

function drawSkylineFoundry(ctx, w, h, baseH, pal, rand) {
  // Foundry stacks & heat-haze plumes
  const stacks = [0.18, 0.3, 0.56, 0.72, 0.85];
  for (const sx of stacks) {
    const x = w * sx;
    const topY = h * (0.24 + rand() * 0.14);
    // Ember plume
    const plume = ctx.createRadialGradient(x, topY - 8, 2, x, topY - 12, 26);
    plume.addColorStop(0, hexToRgba(pal.glowCol, 0.5));
    plume.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = plume;
    ctx.beginPath();
    ctx.arc(x, topY - 12, 26, 0, Math.PI * 2);
    ctx.fill();

    // Stack silhouette
    ctx.fillStyle = '#241419';
    ctx.fillRect(x - 7, topY, 14, baseH - topY + 8);
  }

  // Industrial blocks with shielded furnace windows
  const blocks = [0.12, 0.38, 0.62, 0.78];
  for (const bx of blocks) {
    const x = w * bx;
    const bw = 48;
    const bh = 38;
    ctx.fillStyle = '#1b1014';
    ctx.fillRect(x, baseH - bh + 8, bw, bh);
    ctx.fillStyle = pal.glowCol;
    for (let wx = 6; wx < bw - 8; wx += 12) {
      ctx.fillRect(x + wx, baseH - bh + 18, 7, 5);
    }
  }

  // Overhead gantry crane
  ctx.strokeStyle = pal.landCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.42, baseH + 6);
  ctx.lineTo(w * 0.44, h * 0.3);
  ctx.lineTo(w * 0.66, h * 0.3);
  ctx.stroke();

  ctx.fillStyle = '#160c10';
  ctx.fillRect(0, baseH + 6, w, h - baseH);
}

function drawSkylineBastion(ctx, w, h, baseH, pal) {
  const cx = w * 0.5;

  // Orbital orrery arcs in sky
  ctx.strokeStyle = hexToRgba(pal.atmCol, 0.45);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, baseH - 22, w * 0.36, h * 0.36, 0, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, baseH - 22, w * 0.24, h * 0.24, 0, Math.PI, 0);
  ctx.stroke();

  // Central command needle
  ctx.fillStyle = '#252042';
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseH + 8);
  ctx.lineTo(cx - 4, h * 0.14);
  ctx.lineTo(cx + 4, h * 0.14);
  ctx.lineTo(cx + 18, baseH + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.glowCol;
  ctx.beginPath();
  ctx.arc(cx, h * 0.14, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Concentric stepped citadel walls
  const walls = [
    { halfW: w * 0.18, top: baseH - 36, col: '#2d2750' },
    { halfW: w * 0.3, top: baseH - 22, col: '#231e40' },
    { halfW: w * 0.42, top: baseH - 10, col: '#19152e' },
  ];
  for (const wall of walls) {
    ctx.fillStyle = wall.col;
    ctx.fillRect(cx - wall.halfW, wall.top, wall.halfW * 2, h - wall.top);
    ctx.strokeStyle = hexToRgba(pal.landCol, 0.55);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(cx - wall.halfW, wall.top, wall.halfW * 2, 10);
  }

  // Mirrored canal lights
  ctx.fillStyle = pal.cityCol;
  for (let x = cx - w * 0.36; x <= cx + w * 0.36; x += 22) {
    ctx.fillRect(x, baseH + 12, 8, 2.5);
  }
}

function drawSkylineCavern(ctx, w, h, baseH, pal) {
  // Pearl-colored cliff silhouette
  ctx.fillStyle = '#1b353c';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.38);
  ctx.lineTo(w * 0.18, h * 0.34);
  ctx.lineTo(w * 0.36, h * 0.42);
  ctx.lineTo(w * 0.56, h * 0.32);
  ctx.lineTo(w * 0.78, h * 0.39);
  ctx.lineTo(w, h * 0.35);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Thin signal pylons along ridge
  for (const px of [0.18, 0.56, 0.88]) {
    const x = w * px;
    ctx.strokeStyle = pal.landCol;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, h * 0.34);
    ctx.lineTo(x, h * 0.18);
    ctx.stroke();
    ctx.fillStyle = pal.glowCol;
    ctx.beginPath();
    ctx.arc(x, h * 0.18, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing crescent habitat mouths carved into the cliff
  const mouths = [
    { x: 0.16, y: 0.58, r: 18 },
    { x: 0.34, y: 0.64, r: 22 },
    { x: 0.54, y: 0.54, r: 24 },
    { x: 0.72, y: 0.62, r: 19 },
    { x: 0.86, y: 0.56, r: 15 },
  ];
  for (const m of mouths) {
    const mx = w * m.x;
    const my = h * m.y;
    const glow = ctx.createRadialGradient(mx, my, 2, mx, my, m.r * 1.6);
    glow.addColorStop(0, hexToRgba(pal.glowCol, 0.9));
    glow.addColorStop(0.5, hexToRgba(pal.cityCol, 0.45));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(mx, my, m.r * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.glowCol;
    ctx.beginPath();
    ctx.arc(mx, my, m.r * 0.55, Math.PI, 0);
    ctx.fill();
  }

  // Suspended cave-lantern catenary
  ctx.strokeStyle = hexToRgba(pal.landCol, 0.55);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h * 0.58);
  ctx.quadraticCurveTo(w * 0.35, h * 0.72, w * 0.54, h * 0.54);
  ctx.stroke();

  ctx.fillStyle = '#0d1e24';
  ctx.fillRect(0, baseH + 8, w, h - baseH);
}
