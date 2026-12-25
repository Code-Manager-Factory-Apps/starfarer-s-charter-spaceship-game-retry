(function (root) {
  'use strict';

  const TAU = Math.PI * 2;
  const WORLD_RADIUS = 2000;
  const MAX_FLEET_SIZE = 3;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const wrapAngle = (a) => {
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a;
  };
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const number = (v, fallback) => Number.isFinite(Number(v)) ? Number(v) : fallback;
  const byId = (list, id) => Array.isArray(list) ? list.find((v) => v && v.id === id) : null;

  function getWorld() {
    return root.StarfarersWorld || root.WorldData || root.worldData || root;
  }

  function createSpaceEngine(options) {
    const opts = options || {};
    const canvas = opts.canvas;
    const getState = typeof opts.getState === 'function' ? opts.getState : () => ({});
    const audio = opts.audio || { play() {} };
    const callbacks = opts.callbacks || {};
    const keys = new Set();
    const listeners = [];
    const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    let paused = false;
    let destroyed = false;
    let pointer = { x: 0, y: 0, active: false, down: false };
    let joystick = { x: 0, y: 0, active: false };
    let touchCleanup = [];
    let lastSaveAt = 0;
    let saveDirty = false;
    let battle = null;
    let shotId = 0;
    let targetIndex = 0;
    let fireHeld = false;
    let fireCooldown = 0;
    let playerShotCooldown = 0;
    let disabledSent = false;
    let lastSectorId = null;

    const world = getWorld();
    const getSectors = () => world.SECTORS || root.SECTORS || [];
    const getPlanets = () => world.PLANETS || root.PLANETS || [];
    const getSkirmishes = () => world.SKIRMISHES || root.SKIRMISHES || {};
    const sectorFor = (id) => typeof world.getSector === 'function' ? world.getSector(id) : byId(getSectors(), id);
    const planetList = (sectorId) => typeof world.getPlanetsInSector === 'function'
      ? world.getPlanetsInSector(sectorId) : getPlanets().filter((p) => p.sectorId === sectorId || p.sector === sectorId);
    const currentState = () => getState() || {};
    const currentSectorId = (s) => s.sectorId || s.currentSectorId || s.sector || 'calyx_reach';
    const readPosition = (s) => {
      const p = s.position || s.playerPosition || s.shipPosition || {};
      return {
        x: number(p.x, number(s.x, 0)),
        y: number(p.y, number(s.y, 0)),
        angle: number(p.angle, number(s.angle, -Math.PI / 2)),
        vx: number(p.vx, number(s.vx, 0)),
        vy: number(p.vy, number(s.vy, 0))
      };
    };
    const playerTemplate = () => world.FLAGSHIP_TEMPLATE || root.FLAGSHIP_TEMPLATE || {};
    const getFleet = (s) => Array.isArray(s.fleet) && s.fleet.length ? s.fleet : [s.flagship || playerTemplate()];
    const flagshipStats = (s) => {
      const t = playerTemplate();
      const ship = s.flagship || (Array.isArray(s.fleet) ? s.fleet[0] : null) || {};
      return {
        speed: number(ship.speed, number(t.speed, 220)),
        guns: number(ship.guns, number(t.guns, 12)),
        hull: number(ship.hull, number(ship.hullMax, number(t.hull, 120))),
        hullMax: number(ship.maxHull, number(ship.hullMax, number(t.hull, 120))),
        shield: number(ship.shield, number(ship.shieldMax, number(t.shield, 70))),
        shieldMax: number(ship.maxShield, number(ship.shieldMax, number(t.shield, 70)))
      };
    };
    const play = (name) => { if (audio && typeof audio.play === 'function') audio.play(name); };
    const savePosition = (force) => {
      if (!callbacks.onPositionSave || !saveDirty) return;
      const t = now();
      if (!force && t - lastSaveAt < 1200) return;
      const s = currentState();
      const p = readPosition(s);
      const pos = { x: p.x, y: p.y, angle: p.angle, vx: p.vx, vy: p.vy };
      callbacks.onPositionSave(pos, currentSectorId(s));
      lastSaveAt = t;
      saveDirty = false;
    };
    const markMoved = () => { saveDirty = true; };

    function bind(target, event, fn, optionsArg) {
      if (!target || !target.addEventListener) return;
      target.addEventListener(event, fn, optionsArg);
      listeners.push(() => target.removeEventListener(event, fn, optionsArg));
    }

    function canvasPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    bind(root, 'keydown', (e) => {
      const k = String(e.key || '').toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
      keys.add(k);
      if (k === ' ' || k === 'spacebar') fireHeld = true;
      if (k === 'tab' && !e.repeat) cycleTarget();
      if ((k === 'e' || k === 'enter') && !e.repeat) {
        const snap = getSnapshot();
        if (snap.nearPlanet) root.dispatchEvent(new CustomEvent('starfarers:land-nearby', { detail: snap.nearPlanet }));
        else if (snap.nearGate) root.dispatchEvent(new CustomEvent('starfarers:gate-nearby', { detail: snap.nearGate }));
      }
    });
    bind(root, 'keyup', (e) => {
      const k = String(e.key || '').toLowerCase();
      keys.delete(k);
      if (k === ' ' || k === 'spacebar') fireHeld = false;
    });
    bind(root, 'blur', () => { keys.clear(); fireHeld = false; joystick.active = false; });
    bind(canvas, 'pointermove', (e) => { pointer = { ...canvasPoint(e), active: true, down: pointer.down }; });
    bind(canvas, 'pointerdown', (e) => {
      pointer = { ...canvasPoint(e), active: true, down: true };
      if (e.button === 0) firePlayerWeapon();
    });
    bind(canvas, 'pointerup', () => { pointer.down = false; });
    bind(canvas, 'pointerleave', () => { pointer.active = false; pointer.down = false; });
    bind(canvas, 'contextmenu', (e) => e.preventDefault());

    function shipWorldPosition(index, player, fleet) {
      if (index === 0) return { x: player.x, y: player.y, angle: player.angle };
      const side = index % 2 ? -1 : 1;
      const row = Math.ceil(index / 2);
      const behind = 85 + row * 22;
      const lateral = side * (62 + row * 9);
      const ca = Math.cos(player.angle), sa = Math.sin(player.angle);
      const desired = { x: player.x - ca * behind - sa * lateral, y: player.y - sa * behind + ca * lateral };
      const ship = fleet[index] || {};
      ship._flight = ship._flight || { x: desired.x, y: desired.y, angle: player.angle, vx: 0, vy: 0, fire: 0 };
      const f = ship._flight;
      return f;
    }

    function currentEnemies() { return battle ? battle.enemies.filter((e) => !e.destroyed) : []; }
    function activeTarget() {
      const enemies = currentEnemies();
      if (!enemies.length) return null;
      const active = enemies.filter((e) => e.hull > 0);
      if (!active.length) return null;
      targetIndex = ((targetIndex % active.length) + active.length) % active.length;
      return active[targetIndex];
    }
    function cycleTarget() {
      const enemies = currentEnemies();
      if (!enemies.length) return null;
      targetIndex = (targetIndex + 1) % enemies.length;
      return activeTarget();
    }

    function firePlayerWeapon() {
      if (paused || destroyed || playerShotCooldown > 0 || !battle) return false;
      const target = activeTarget();
      if (!target) return false;
      const s = currentState();
      const stats = flagshipStats(s);
      const p = readPosition(s);
      battle.projectiles.push({ id: ++shotId, x: p.x, y: p.y, targetId: target.id, damage: Math.max(3, stats.guns * 0.62), speed: 610, ttl: 1.8, source: 'player' });
      playerShotCooldown = 0.34;
      play('fire');
      return true;
    }

    function makeEnemy(raw, index) {
      const template = raw || {};
      const p = readPosition(currentState());
      const a = -Math.PI / 2 + (index - 0.5) * 0.8;
      const spawnR = number(template.spawnDistance, 440);
      return {
        id: template.id || `hostile-${index + 1}`,
        name: template.name || template.title || `Hostile ${index + 1}`,
        className: template.className || template.class || 'Raider craft',
        color: template.color || '#ff795f',
        radius: number(template.radius, 18),
        speed: number(template.speed, 145),
        guns: number(template.guns, 7),
        hull: number(template.hull, 54), maxHull: number(template.maxHull, number(template.hull, 54)),
        shield: number(template.shield, 28), maxShield: number(template.maxShield, number(template.shield, 28)),
        rewardCredits: number(template.rewardCredits, 45), rewardGlory: number(template.rewardGlory, 8),
        x: p.x + Math.cos(a) * spawnR, y: p.y + Math.sin(a) * spawnR,
        angle: Math.atan2(p.y - (p.y + Math.sin(a) * spawnR), p.x - (p.x + Math.cos(a) * spawnR)),
        vx: 0, vy: 0, cooldown: 0.8 + index * 0.55, strafe: index % 2 ? 1 : -1, destroyed: false
      };
    }
    function startSkirmish(id) {
      const s = currentState();
      const sector = sectorFor(currentSectorId(s));
      const encounterId = id || (sector && (sector.skirmishId || sector.skirmish)) || currentSectorId(s);
      const all = getSkirmishes();
      let raw = all[encounterId] || byId(Array.isArray(all) ? all : Object.values(all), encounterId);
      if (!raw) raw = Object.values(all).find((v) => v && (v.id === encounterId || v.sectorId === currentSectorId(s) || v.sector === currentSectorId(s)));
      const roster = raw && (raw.enemies || raw.ships || raw.foes) || [];
      battle = { id: (raw && raw.id) || encounterId, title: (raw && (raw.title || raw.name)) || 'Open-space engagement', enemies: roster.map(makeEnemy), projectiles: [], startedAt: now(), retreating: false };
      if (!battle.enemies.length) battle.enemies = [makeEnemy({}, 0), makeEnemy({}, 1)];
      targetIndex = 0;
      return battle.id;
    }
    function retreatFromBattle() {
      if (!battle) return false;
      battle = null;
      play('warp');
      return true;
    }

    function damageEnemy(enemy, damage) {
      if (!enemy || enemy.destroyed) return;
      let left = damage;
      if (enemy.shield > 0) {
        const absorbed = Math.min(enemy.shield, left);
        enemy.shield -= absorbed;
        left -= absorbed;
      }
      if (left > 0) enemy.hull = Math.max(0, enemy.hull - left);
      enemy.hitFlash = 0.18;
      play('hit');
      if (enemy.hull <= 0) {
        enemy.destroyed = true;
        play('explosion');
        if (callbacks.onEnemyDestroyed) callbacks.onEnemyDestroyed({ ...enemy, hull: 0, shield: enemy.shield }, battle && battle.id);
      }
    }
    function damagePlayer(amount) {
      const s = currentState();
      const stats = flagshipStats(s);
      let left = amount;
      if (stats.shield > 0) {
        const absorbed = Math.min(stats.shield, left);
        stats.shield -= absorbed;
        left -= absorbed;
      }
      stats.hull = Math.max(0, stats.hull - left);
      const ship = s.flagship || (Array.isArray(s.fleet) ? s.fleet[0] : null);
      if (ship) {
        ship.hull = stats.hull;
        ship.shield = stats.shield;
      } else {
        s.hull = stats.hull;
        s.shield = stats.shield;
      }
      if (callbacks.onPlayerDamage) callbacks.onPlayerDamage({ hull: stats.hull, shield: stats.shield, damage: amount });
      if (stats.hull <= 0 && !disabledSent) {
        disabledSent = true;
        if (callbacks.onPlayerDisabled) callbacks.onPlayerDisabled();
      }
    }

    function step(dt) {
      if (destroyed || paused) return;
      const delta = clamp(number(dt, 0), 0, 0.05);
      if (!delta) return;
      const s = currentState();
      const sectorId = currentSectorId(s);
      if (lastSectorId !== sectorId) { lastSectorId = sectorId; battle = null; }
      const p = readPosition(s);
      const stats = flagshipStats(s);
      const maxSpeed = Math.max(80, stats.speed);
      const turn = (keys.has('a') || keys.has('arrowleft') ? -1 : 0) + (keys.has('d') || keys.has('arrowright') ? 1 : 0);
      const thrust = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
      p.angle = wrapAngle(p.angle + turn * 2.65 * delta);
      if (pointer.active && !battle && canvas) {
        const rect = canvas.getBoundingClientRect();
        const aimAngle = Math.atan2(pointer.y - rect.height / 2, pointer.x - rect.width / 2);
        if (pointer.down) p.angle = wrapAngle(p.angle + clamp(wrapAngle(aimAngle - p.angle), -2.2 * delta, 2.2 * delta));
      }
      const joyX = joystick.active ? joystick.x : 0;
      const joyY = joystick.active ? joystick.y : 0;
      if (Math.abs(joyX) > 0.08) p.angle = wrapAngle(p.angle + joyX * 2.65 * delta);
      const moveThrust = clamp(thrust + Math.max(0, -joyY), -1, 1);
      const accel = maxSpeed * 1.5;
      p.vx += Math.cos(p.angle) * accel * moveThrust * delta;
      p.vy += Math.sin(p.angle) * accel * moveThrust * delta;
      const drag = Math.pow(0.986, delta * 60);
      p.vx *= drag; p.vy *= drag;
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > maxSpeed) { p.vx *= maxSpeed / speed; p.vy *= maxSpeed / speed; }
      p.x += p.vx * delta; p.y += p.vy * delta;
      const radius = number(world.WORLD_RADIUS, WORLD_RADIUS);
      const radial = Math.hypot(p.x, p.y);
      if (radial > radius) { p.x *= radius / radial; p.y *= radius / radial; p.vx *= -0.25; p.vy *= -0.25; }
      if (Math.abs(moveThrust) > 0.03) { markMoved(); }
      const posOut = { x: p.x, y: p.y, angle: p.angle, vx: p.vx, vy: p.vy };
      if (s.position && typeof s.position === 'object') Object.assign(s.position, posOut);
      else { s.x = p.x; s.y = p.y; s.angle = p.angle; s.vx = p.vx; s.vy = p.vy; }

      const fleet = getFleet(s);
      for (let i = 1; i < Math.min(fleet.length, MAX_FLEET_SIZE); i += 1) {
        const f = shipWorldPosition(i, p, fleet);
        const side = i % 2 ? -1 : 1;
        const desired = { x: p.x - Math.cos(p.angle) * (90 + Math.ceil(i / 2) * 20) - Math.sin(p.angle) * side * 72, y: p.y - Math.sin(p.angle) * (90 + Math.ceil(i / 2) * 20) + Math.cos(p.angle) * side * 72 };
        f.vx += (desired.x - f.x) * 1.7 * delta;
        f.vy += (desired.y - f.y) * 1.7 * delta;
        f.vx *= Math.pow(0.91, delta * 60); f.vy *= Math.pow(0.91, delta * 60);
        f.x += f.vx * delta; f.y += f.vy * delta; f.angle = p.angle;
      }

      fireCooldown = Math.max(0, fireCooldown - delta);
      playerShotCooldown = Math.max(0, playerShotCooldown - delta);
      if (fireHeld && fireCooldown <= 0) { firePlayerWeapon(); fireCooldown = 0.13; }
      if (battle) updateBattle(delta, p, fleet);
      savePosition(false);
    }

    function updateBattle(dt, p, fleet) {
      if (!battle) return;
      const enemies = battle.enemies.filter((e) => !e.destroyed);
      enemies.forEach((e) => {
        const dx = p.x - e.x, dy = p.y - e.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        e.angle = Math.atan2(dy, dx);
        const desiredRange = 260 + (e.radius || 0);
        const forward = d > desiredRange ? 1 : d < desiredRange * 0.72 ? -0.55 : 0;
        const strafeX = -Math.sin(e.angle) * e.strafe;
        const strafeY = Math.cos(e.angle) * e.strafe;
        e.vx += (Math.cos(e.angle) * forward + strafeX * 0.44) * e.speed * 1.5 * dt;
        e.vy += (Math.sin(e.angle) * forward + strafeY * 0.44) * e.speed * 1.5 * dt;
        const ev = Math.hypot(e.vx, e.vy);
        if (ev > e.speed) { e.vx *= e.speed / ev; e.vy *= e.speed / ev; }
        e.x += e.vx * dt; e.y += e.vy * dt;
        e.cooldown -= dt;
        if (e.cooldown <= 0 && d < 560) {
          battle.projectiles.push({ id: ++shotId, x: e.x, y: e.y, targetPlayer: true, damage: Math.max(2, e.guns * 0.32), speed: 430, ttl: 1.7, source: 'enemy' });
          e.cooldown = 1.15 + Math.random() * 0.65;
        }
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      });
      fleet.slice(1, MAX_FLEET_SIZE).forEach((ship) => {
        const f = ship._flight;
        if (!f || !enemies.length) return;
        f.fire = (f.fire || 0) - dt;
        if (f.fire <= 0) {
          const target = enemies.reduce((best, enemy) => !best || distance(f, enemy) < distance(f, best) ? enemy : best, null);
          battle.projectiles.push({ id: ++shotId, x: f.x, y: f.y, targetId: target.id, damage: Math.max(2, number(ship.guns, 7) * 0.42), speed: 560, ttl: 1.8, source: 'escort' });
          f.fire = 0.82 + Math.random() * 0.35;
          play('escortFire');
        }
      });
      battle.projectiles = battle.projectiles.filter((shot) => {
        shot.ttl -= dt;
        let target;
        if (shot.targetPlayer) target = p;
        else target = battle.enemies.find((e) => e.id === shot.targetId && !e.destroyed);
        if (!target || shot.ttl <= 0) return false;
        const dx = target.x - shot.x, dy = target.y - shot.y;
        const d = Math.hypot(dx, dy);
        if (d < (target.radius || 14) + 10) {
          if (shot.targetPlayer) damagePlayer(shot.damage);
          else damageEnemy(target, shot.damage);
          return false;
        }
        const velocity = shot.speed * dt;
        shot.x += dx / Math.max(1, d) * velocity;
        shot.y += dy / Math.max(1, d) * velocity;
        return true;
      });
      if (battle && battle.enemies.every((e) => e.destroyed)) battle.won = true;
    }

    function getSnapshot() {
      const s = currentState();
      const p = readPosition(s);
      const sectorId = currentSectorId(s);
      const sector = sectorFor(sectorId) || { id: sectorId, name: sectorId };
      const planets = planetList(sectorId);
      const nearPlanet = planets.map((planet) => ({ planet, d: Math.hypot(p.x - number(planet.x, 0), p.y - number(planet.y, 0)) })).sort((a, b) => a.d - b.d)[0];
      const gate = sector.gate || sector.jumpGate || {};
      const gatePos = { x: number(gate.x, number(sector.gateX, 0)), y: number(gate.y, number(sector.gateY, 0)) };
      const planetRadius = nearPlanet ? number(nearPlanet.planet.r, 55) : 0;
      const nearPlanetNow = nearPlanet && nearPlanet.d <= planetRadius + 82 ? nearPlanet.planet : null;
      const gateDistance = Math.hypot(p.x - gatePos.x, p.y - gatePos.y);
      const gateRadius = number(gate.radius, 72);
      const fleet = getFleet(s);
      const escorts = fleet.slice(1, MAX_FLEET_SIZE).map((ship, index) => {
        const f = shipWorldPosition(index + 1, p, fleet);
        return { id: ship.id || `escort-${index + 1}`, name: ship.name || ship.classId || `Escort ${index + 1}`, classId: ship.classId || ship.id || 'escort', x: f.x, y: f.y, angle: f.angle, radius: 11, color: ship.color || '#82d9e8' };
      });
      const target = activeTarget();
      return {
        sectorId, sectorName: sector.name || sector.title || sectorId,
        player: { ...p, speed: Math.hypot(p.vx, p.vy), hull: flagshipStats(s).hull, hullMax: flagshipStats(s).hullMax, shield: flagshipStats(s).shield, shieldMax: flagshipStats(s).shieldMax },
        x: p.x, y: p.y, angle: p.angle, vx: p.vx, vy: p.vy, speed: Math.hypot(p.vx, p.vy),
        planets, nearPlanet: nearPlanetNow, planetDistance: nearPlanet ? nearPlanet.d : Infinity,
        gate: { ...gatePos, radius: gateRadius, name: gate.name || 'Jump gate' }, nearGate: gateDistance <= gateRadius ? gate : null, gateDistance,
        fleet: fleet.slice(0, MAX_FLEET_SIZE), escorts,
        battle: battle ? { id: battle.id, title: battle.title, won: Boolean(battle.won), targetId: target && target.id, enemies: battle.enemies, projectiles: battle.projectiles } : null,
        enemies: battle ? battle.enemies : [], projectiles: battle ? battle.projectiles : [], target: target || null,
        paused, worldRadius: number(world.WORLD_RADIUS, WORLD_RADIUS)
      };
    }

    function syncSectorFromState() { lastSectorId = currentSectorId(currentState()); battle = null; }
    function syncFleetFromState() {
      const fleet = getFleet(currentState());
      fleet.slice(1).forEach((ship, i) => {
        if (!ship._flight) ship._flight = { x: -80 * (i + 1), y: 45 * (i % 2 ? -1 : 1), angle: -Math.PI / 2, vx: 0, vy: 0, fire: 0 };
      });
    }
    function setPaused(value) { paused = Boolean(value); if (paused) { fireHeld = false; keys.clear(); } }
    function isPaused() { return paused; }

    function bindTouchControls(els) {
      touchCleanup.splice(0).forEach((fn) => fn());
      const cfg = els || {};
      const joyEl = cfg.joystickEl, knob = cfg.knobEl;
      if (joyEl) {
        const update = (e) => {
          const rect = joyEl.getBoundingClientRect();
          const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
          const max = Math.max(1, Math.min(rect.width, rect.height) * 0.34);
          const dx = e.clientX - cx, dy = e.clientY - cy;
          const len = Math.hypot(dx, dy), scale = len > max ? max / len : 1;
          joystick = { x: dx * scale / max, y: dy * scale / max, active: true };
          if (knob) knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
        };
        const up = () => { joystick = { x: 0, y: 0, active: false }; if (knob) knob.style.transform = ''; };
        const opts = { passive: false };
        const down = (e) => { e.preventDefault(); joyEl.setPointerCapture && joyEl.setPointerCapture(e.pointerId); update(e); };
        const move = (e) => { if (joystick.active) { e.preventDefault(); update(e); } };
        joyEl.addEventListener('pointerdown', down, opts);
        joyEl.addEventListener('pointermove', move, opts);
        joyEl.addEventListener('pointerup', up); joyEl.addEventListener('pointercancel', up);
        touchCleanup.push(() => { joyEl.removeEventListener('pointerdown', down); joyEl.removeEventListener('pointermove', move); joyEl.removeEventListener('pointerup', up); joyEl.removeEventListener('pointercancel', up); });
      }
      if (cfg.fireBtn) {
        const down = (e) => { e.preventDefault(); fireHeld = true; firePlayerWeapon(); };
        const up = () => { fireHeld = false; };
        cfg.fireBtn.addEventListener('pointerdown', down, { passive: false }); cfg.fireBtn.addEventListener('pointerup', up); cfg.fireBtn.addEventListener('pointercancel', up); cfg.fireBtn.addEventListener('pointerleave', up);
        touchCleanup.push(() => { cfg.fireBtn.removeEventListener('pointerdown', down); cfg.fireBtn.removeEventListener('pointerup', up); cfg.fireBtn.removeEventListener('pointercancel', up); cfg.fireBtn.removeEventListener('pointerleave', up); });
      }
      if (cfg.targetBtn) {
        const cycle = (e) => { e.preventDefault(); cycleTarget(); };
        cfg.targetBtn.addEventListener('click', cycle);
        touchCleanup.push(() => cfg.targetBtn.removeEventListener('click', cycle));
      }
    }

    return {
      step, setPaused, isPaused, syncSectorFromState, syncFleetFromState, startSkirmish, retreatFromBattle,
      cycleTarget, firePlayerWeapon, bindTouchControls, getSnapshot,
      destroy() {
        if (destroyed) return;
        savePosition(true);
        destroyed = true;
        listeners.splice(0).forEach((fn) => fn());
        touchCleanup.splice(0).forEach((fn) => fn());
      }
    };
  }

  root.createSpaceEngine = createSpaceEngine;
  if (typeof module !== 'undefined' && module.exports) module.exports = { createSpaceEngine };
})(typeof globalThis !== 'undefined' ? globalThis : window);
