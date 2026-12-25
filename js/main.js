import {
  SKIRMISHES,
  getSector,
  getPlanet,
  getPlanetsInSector
} from './data/world.js';
import {
  loadState,
  saveState,
  resetState,
  buyShip,
  repairFlagship,
  recordDecision,
  recordEnemyKill,
  recoverDisabledShip,
  warpToSector
} from './state.js';
import { createAudioEngine } from './audio.js';
import { createSpaceEngine } from './engine.js';
import { createSpaceRenderer } from './renderer.js';
import { createUIController } from './ui.js';

function findSkirmish(skirmishId, sectorId) {
  const sector = getSector(sectorId);
  const targetId = skirmishId || (sector && sector.skirmishId);
  if (Array.isArray(SKIRMISHES)) {
    return SKIRMISHES.find((s) => s.id === targetId || s.sectorId === sectorId) || SKIRMISHES[0];
  }
  if (SKIRMISHES && typeof SKIRMISHES === 'object') {
    if (targetId && SKIRMISHES[targetId]) return SKIRMISHES[targetId];
    return Object.values(SKIRMISHES).find((s) => s.sectorId === sectorId) || null;
  }
  return null;
}

function findNearbyPlanet(state, snap) {
  if (snap && snap.nearbyPlanet) return snap.nearbyPlanet;
  const planets = getPlanetsInSector(state.sectorId) || [];
  const px = state.position?.x ?? 0;
  const py = state.position?.y ?? 0;
  let best = null;
  let bestDist = Infinity;
  for (const planet of planets) {
    const dist = Math.hypot(px - planet.x, py - planet.y);
    if (dist <= planet.landR && dist < bestDist) {
      best = planet;
      bestDist = dist;
    }
  }
  return best;
}

function bootstrap() {
  let state = loadState();
  let pendingSkirmish = null;
  let planetModalOpen = false;
  let modalOpen = false;

  const canvas = document.getElementById('space-canvas');
  const audio = createAudioEngine();
  const renderer = createSpaceRenderer(canvas);

  const getState = () => state;

  let ui = null;
  let engine = null;

  engine = createSpaceEngine({
    canvas,
    getState,
    audio,
    callbacks: {
      onEnemyDestroyed(enemy) {
        const res = recordEnemyKill(state, enemy);
        saveState(state);
        audio.play('victory');
        engine.setPaused(true);

        const skirmish = findSkirmish(enemy.skirmishId, state.sectorId);
        const victoryProse =
          (skirmish && skirmish.victoryProse) ||
          'Your squadron batteries punch through the raider’s failing screens and silence its main drive. Salvage crews recover intact charter scrip and navigational plates from the drifting wreck while the harbor guild logs another verified victory under your pennant.';

        ui.updateHUD(state, engine.getSnapshot());
        ui.showOutcomeModal({
          tag: 'Skirmish Victory',
          title: `${enemy.name || 'Hostile Raider'} Destroyed`,
          body: victoryProse,
          deltas: res.appliedDeltas,
          context: 'combat',
          extraNote: `Confirmed kill in ${getSector(state.sectorId)?.name || state.sectorId}.`
        });
      },

      onPlayerDisabled() {
        const recovery = recoverDisabledShip(state);
        saveState(state);
        audio.play('alert');
        engine.syncSectorFromState();
        engine.syncFleetFromState();
        engine.setPaused(true);

        const body = `With the CSV Meridian's hull breached and main reactors scrammed, the automated Charter distress buoy fires across the sea-lanes. Within the hour, a guild salvage tug locks tractor lines onto your frigate and tows the battered vessel back to ${recovery.planetName} in ${recovery.sectorName}. Harborwrights weld emergency plates over your ribs and recharge the forward deflector coils so your charter can continue.`;

        ui.updateHUD(state, engine.getSnapshot());
        ui.showOutcomeModal({
          tag: 'Hull Critical — Emergency Tow',
          title: 'Flagship Recovered to Port',
          body,
          deltas: {
            credits: -(recovery.towFee || 0),
            glory: 0,
            hull: state.flagship.hull,
            shield: state.flagship.shield
          },
          context: 'recovery',
          extraNote: `Salvage tow fee: ${recovery.towFee} Credits. Recovered at ${recovery.planetName}.`
        });
      },

      onPositionSave() {
        saveState(state);
      }
    }
  });

  ui = createUIController({
    getState,
    audio,
    actions: {
      onBuyShip(classId) {
        const result = buyShip(state, classId);
        if (!result.ok) {
          audio.play('alert');
          ui.showToast(result.reason || 'Fleet full (3/3)', 'warn');
          return result;
        }
        audio.play('buy');
        saveState(state);
        engine.syncFleetFromState();
        ui.refreshPlanetModal();
        ui.updateHUD(state, engine.getSnapshot());
        ui.showToast(
          `${result.ship.name} commissioned (${result.fleetCount}/${result.maxFleet}).`,
          'ok'
        );
        return result;
      },

      onRepair(cost) {
        const result = repairFlagship(state, cost);
        if (!result.ok) {
          audio.play('alert');
          ui.showToast(result.reason || 'Unable to complete repairs.', 'warn');
          return result;
        }
        audio.play('dock');
        saveState(state);
        ui.refreshPlanetModal();
        ui.updateHUD(state, engine.getSnapshot());
        ui.showToast('Flagship hull and shields restored.', 'ok');
        return result;
      },

      onChooseDecision(encounter, choice) {
        const res = recordDecision(state, encounter, choice);
        saveState(state);
        audio.play('ui');
        if (choice.startBattle) {
          pendingSkirmish = choice.startBattle;
        }
        ui.updateHUD(state, engine.getSnapshot());
        ui.showOutcomeModal({
          tag: encounter.tag || 'Charter Dispatch',
          title: choice.outcomeTitle || encounter.title,
          body: choice.outcomeText,
          deltas: res.appliedDeltas,
          context: 'encounter',
          extraNote: choice.logTitle ? `Logged: ${choice.logTitle}` : undefined
        });
      },

      onDepartPlanet() {
        planetModalOpen = false;
        ui.closeAllModals();
        engine.setPaused(false);
        audio.play('ui');
      },

      onWarpSector(sectorId) {
        const res = warpToSector(state, sectorId);
        if (!res.ok) {
          audio.play('alert');
          ui.showToast('Unable to plot jump coordinates.', 'warn');
          return;
        }
        audio.play('warp');
        saveState(state);
        planetModalOpen = false;
        engine.syncSectorFromState();
        ui.closeAllModals();
        engine.setPaused(false);
        ui.updateHUD(state, engine.getSnapshot());
        ui.showToast(`Arrived in ${res.sector.name}.`, 'ok');
      },

      onEngageBattle(skirmishId) {
        planetModalOpen = false;
        ui.closeAllModals();
        engine.setPaused(false);
        engine.startSkirmish(skirmishId);
        audio.play('alert');
        ui.updateHUD(state, engine.getSnapshot());
      },

      onRetreatBattle() {
        engine.retreatFromBattle();
        audio.play('warp');
        ui.updateHUD(state, engine.getSnapshot());
        ui.showToast('Disengaged from skirmish.', 'info');
      },

      onLandPlanet() {
        const snap = engine.getSnapshot();
        const planet = findNearbyPlanet(state, snap);
        if (!planet) {
          audio.play('alert');
          ui.showToast('Fly inside a planet approach ring to land.', 'info');
          return;
        }
        state.lastPlanetId = planet.id;
        saveState(state);
        audio.play('dock');
        planetModalOpen = true;
        engine.setPaused(true);
        ui.openPlanetModal(planet);
      },

      onUseGate() {
        audio.play('ui');
        engine.setPaused(true);
        ui.openChartModal();
      },

      onNewGame() {
        state = resetState();
        pendingSkirmish = null;
        planetModalOpen = false;
        engine.syncSectorFromState();
        engine.syncFleetFromState();
        ui.closeAllModals();
        engine.setPaused(false);
        ui.setManualCollapsed(false);
        ui.syncSoundButton(audio.isMuted());
        ui.updateHUD(state, engine.getSnapshot());
        ui.showToast('New Starfarer’s Charter begun.', 'ok');
      },

      onManualToggle(collapsed) {
        state.manualCollapsed = Boolean(collapsed);
        saveState(state);
      },

      onOutcomeClosed() {
        if (pendingSkirmish) {
          const skirmishArg = typeof pendingSkirmish === 'string' ? pendingSkirmish : undefined;
          pendingSkirmish = null;
          planetModalOpen = false;
          ui.closeAllModals();
          engine.setPaused(false);
          engine.startSkirmish(skirmishArg);
          audio.play('alert');
          return;
        }
        if (planetModalOpen && state.lastPlanetId) {
          const planet = getPlanet(state.lastPlanetId);
          if (planet) {
            ui.openPlanetModal(planet);
            return;
          }
        }
        engine.setPaused(false);
      },

      onModalVisibilityChange(isOpen) {
        modalOpen = Boolean(isOpen);
        if (!modalOpen) {
          planetModalOpen = false;
        }
        engine.setPaused(modalOpen);
      }
    }
  });

  // Unlock Web Audio on first user interaction
  const unlockOnce = () => {
    audio.unlock();
  };
  window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
  window.addEventListener('keydown', unlockOnce, { once: true, passive: true });
  window.addEventListener('touchstart', unlockOnce, { once: true, passive: true });

  // Bind touch controls
  engine.bindTouchControls({
    joystickEl: document.getElementById('touch-joystick'),
    knobEl: document.getElementById('touch-stick-knob'),
    fireBtn: document.getElementById('btn-touch-fire'),
    targetBtn: document.getElementById('btn-touch-target')
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      return;
    }

    if (e.code === 'Escape') {
      if (modalOpen) {
        planetModalOpen = false;
        ui.closeAllModals();
        engine.setPaused(false);
      } else {
        engine.setPaused(true);
        ui.openMenuModal();
      }
      return;
    }

    if (modalOpen) return;

    if (e.code === 'Tab') {
      e.preventDefault();
      engine.cycleTarget();
    } else if (e.code === 'KeyE') {
      const snap = engine.getSnapshot();
      const planet = findNearbyPlanet(state, snap);
      if (planet) {
        state.lastPlanetId = planet.id;
        saveState(state);
        audio.play('dock');
        planetModalOpen = true;
        engine.setPaused(true);
        ui.openPlanetModal(planet);
      }
    } else if (e.code === 'KeyG') {
      const snap = engine.getSnapshot();
      if (snap && snap.nearGate) {
        audio.play('ui');
        engine.setPaused(true);
        ui.openChartModal();
      }
    } else if (e.code === 'KeyM') {
      audio.toggleMute();
      ui.syncSoundButton(audio.isMuted());
    }
  });

  window.addEventListener('resize', () => {
    renderer.resize();
  });

  // Initialize UI & Renderer
  renderer.resize();
  ui.init();
  ui.syncSoundButton(audio.isMuted());
  ui.setManualCollapsed(Boolean(state.manualCollapsed));
  ui.updateHUD(state, engine.getSnapshot());

  // Main animation loop
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    engine.step(dt);
    const snap = engine.getSnapshot();
    renderer.render(snap, state);
    ui.updateHUD(state, snap);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
