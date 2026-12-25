import {
  MAX_FLEET_SIZE, SHIP_CATALOG, SECTORS, getSector, getPlanet,
} from './data/world.js';
import { getEncountersForPlanet } from './data/encounters.js';
import { renderPlanetSkyline } from './renderer.js';

const byId = (id) => document.getElementById(id);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));
const num = (v, fallback = 0) => Number.isFinite(Number(v)) ? Number(v) : fallback;

function fleetOf(state) {
  if (Array.isArray(state?.fleet) && state.fleet.length) return state.fleet;
  return state?.flagship ? [state.flagship] : [];
}

function flagshipOf(state) {
  return state?.flagship || fleetOf(state)[0] || {};
}

function signed(value, suffix = '') {
  const n = num(value);
  return `${n > 0 ? '+' : ''}${n}${suffix}`;
}

function deltaMarkup(deltas = {}) {
  const entries = [
    ['Credits', deltas.credits, ' Cr'], ['Glory', deltas.glory, ''],
    ['Hull', deltas.hull, ''], ['Shield', deltas.shield, ''],
  ].filter(([, value]) => Number(value) !== 0);
  if (!entries.length) return '<span class="delta-pill">No direct stat change</span>';
  return entries.map(([label, value, suffix]) => {
    const n = num(value);
    return `<span class="delta-pill ${n > 0 ? 'delta-pos' : n < 0 ? 'delta-neg' : ''}">${label} ${signed(n, suffix)}</span>`;
  }).join('');
}

function makeModal(title, body, options = {}) {
  const root = byId('modal-root');
  if (!root) return null;
  root.innerHTML = '';
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <header class="modal-header"><div><div class="modal-kicker">${esc(options.kicker || 'Charter Interface')}</div><h2 id="modal-title">${esc(title)}</h2></div>
    ${options.close === false ? '' : '<button type="button" class="btn-secondary" data-action="close" aria-label="Close dialog">Close</button>'}</header>
    <div class="modal-body">${body}</div><footer class="modal-footer">${options.footer || ''}</footer></section>`;
  root.appendChild(backdrop);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop && options.close !== false) options.onClose?.();
  });
  backdrop.querySelector('[data-action="close"]')?.addEventListener('click', () => options.onClose?.());
  root.querySelectorAll('[data-action="continue"]').forEach((button) => {
    button.addEventListener('click', () => options.onContinue?.());
  });
  options.bind?.(backdrop);
  return backdrop;
}

export function createUIController({ getState, audio, actions = {} }) {
  let activePlanet = null;
  let toastTimer = 0;
  let manualCollapsed = false;
  let newGameConfirm = false;
  const stateNow = () => getState?.() || {};
  const root = () => byId('modal-root');
  const notifyVisibility = () => actions.onModalVisibilityChange?.(Boolean(root()?.childElementCount));
  const closeAllModals = () => {
    if (root()) root().innerHTML = '';
    activePlanet = null;
    newGameConfirm = false;
    notifyVisibility();
  };
  const showModal = (...args) => {
    const result = makeModal(...args);
    notifyVisibility();
    return result;
  };
  const closeAction = () => { closeAllModals(); actions.onOutcomeClosed?.(); };

  function updateHUD(state = stateNow(), snap = {}) {
    const flag = flagshipOf(state);
    const hull = num(flag.hull ?? state.hull), maxHull = Math.max(1, num(flag.maxHull ?? state.maxHull, 120));
    const shield = num(flag.shield ?? state.shield), maxShield = Math.max(1, num(flag.maxShield ?? state.maxShield, 70));
    const sector = getSector(state.sectorId);
    const text = (id, value) => { const el = byId(id); if (el) el.textContent = value; };
    const bar = (id, value, max) => { const el = byId(id); if (el) el.style.width = `${Math.max(0, Math.min(100, value / max * 100))}%`; };
    text('hud-sector', sector?.name || state.sectorId || 'Uncharted');
    text('hud-credits', `${Math.floor(num(state.credits))}`);
    text('hud-glory', `${Math.floor(num(state.glory))}`);
    text('hud-fleet', `Fleet: ${fleetOf(state).length}/${MAX_FLEET_SIZE}`);
    text('hud-hull', `${Math.ceil(hull)}/${maxHull}`); bar('hud-hull-bar', hull, maxHull);
    text('hud-shield', `${Math.ceil(shield)}/${maxShield}`); bar('hud-shield-bar', shield, maxShield);
    text('hud-speed', `${Math.round(Math.abs(num(snap.speed ?? snap.velocity?.speed ?? snap.velocity)))}`);
    const show = (id, visible) => byId(id)?.classList.toggle('hidden', !visible);
    show('btn-land', Boolean(snap.nearPlanet || snap.nearbyPlanet));
    show('btn-gate', Boolean(snap.nearGate));
    show('btn-engage', !snap.battle);
    show('btn-retreat', Boolean(snap.battle));
    const target = snap.target || snap.targetEnemy;
    const targetHud = byId('target-hud');
    if (targetHud) targetHud.classList.toggle('hidden', !target);
    if (target) {
      text('target-name', target.name || 'Hostile Contact'); text('target-class', target.className || target.class || 'Unknown hull');
      const th = num(target.hull), tmh = Math.max(1, num(target.maxHull, th));
      const ts = num(target.shield), tms = Math.max(1, num(target.maxShield, ts));
      text('target-hull', `${Math.ceil(th)}/${tmh}`); bar('target-hull-bar', th, tmh);
      text('target-shield', `${Math.ceil(ts)}/${tms}`); bar('target-shield-bar', ts, tms);
    }
  }

  function refreshPlanetModal() {
    if (activePlanet) openPlanetModal(activePlanet);
  }

  function openPlanetModal(planet) {
    if (!planet) return;
    activePlanet = planet;
    const state = stateNow();
    const fleet = fleetOf(state);
    const full = fleet.length >= MAX_FLEET_SIZE;
    const yard = planet.shipyard || planet.hasShipyard;
    const repairCost = num(planet.repairCost ?? planet.repair);
    const encounters = getEncountersForPlanet(planet.id) || [];
    const choicesHtml = encounters.map((enc) => {
      const completed = Boolean(state.flags?.[enc.flag] || enc.choices?.some((choice) => choice.flag && state.flags?.[choice.flag]));
      return `<article class="choice-card"><div class="modal-kicker">${esc(enc.tag || 'Dispatch')}</div><h3>${esc(enc.title)}</h3><p>${esc(enc.body)}</p>${(enc.choices || []).map((choice) => `<div class="choice-option"><p><strong>${esc(choice.label)}</strong> <span class="choice-preview">${esc(choice.preview || '')}</span></p><div class="delta-row">${deltaMarkup(choice.deltas)}</div><button type="button" class="btn-primary" data-choice="${esc(enc.id)}" data-pick="${esc(choice.id)}" ${completed ? 'disabled' : ''}>${completed ? 'Decision recorded' : 'Choose this course'}</button></div>`).join('')}</article>`;
    }).join('') || '<p>No dispatches are posted at this harbor today. The port office invites you to return after the next convoy cycle.</p>';
    const shipyard = yard ? `<section class="shipyard-card"><div class="section-heading"><div><div class="modal-kicker">Commissioning Office</div><h3>Shipyard</h3></div><strong>Fleet ${fleet.length}/${MAX_FLEET_SIZE}</strong></div><p>Escorts join the Meridian on patrol and bring their guns to a fleet engagement. Charter law permits one flagship and two escorts.</p>${full ? '<p class="fleet-cap-notice" role="status">Fleet full (3/3) — no additional ship can be commissioned.</p>' : ''}<div class="ship-list">${SHIP_CATALOG.map((ship) => `<article class="shipyard-card ship-option"><div><h4>${esc(ship.name)}</h4><p>${esc(ship.className || ship.description || `${ship.guns} guns · ${ship.speed} speed`)}</p><div class="ship-stats">Guns ${num(ship.guns)} · Speed ${num(ship.speed)} · Hull ${num(ship.hull)} · Shield ${num(ship.shield)}</div></div><button type="button" class="btn-primary" data-buy="${esc(ship.classId)}" ${full || num(state.credits) < num(ship.cost) ? 'disabled' : ''}>${full ? 'Fleet full (3/3)' : `Commission · ${num(ship.cost)} Cr`}</button></article>`).join('')}</div></section>` : `<section class="shipyard-card"><h3>Independent Port</h3><p>This harbor has no commissioning slip. Local crews can still repair the flagship and post charter work below.</p></section>`;
    const body = `<canvas class="planet-skyline-canvas" width="900" height="240" aria-label="${esc(planet.name)} skyline"></canvas>
      <section class="dossier-box"><div class="modal-kicker">${esc(getSector(planet.sectorId)?.name || planet.sector || 'Frontier')} · Planet dossier</div><h3>${esc(planet.name)}</h3><p>${esc(planet.dossier || 'The harbor registry is still assembling this world’s dossier.')}</p><p class="skyline-caption">${esc(planet.skyline || 'A harbor skyline marks the inhabited approach.')}</p></section>
      <section class="repair-card"><div><h3>Repair Berth</h3><p>Patch flagship hull and recharge its shields for <strong>${repairCost} Credits</strong>.</p></div><button type="button" class="btn-secondary" data-repair="${repairCost}" ${num(state.credits) < repairCost ? 'disabled' : ''}>Repair · ${repairCost} Cr</button></section>
      ${shipyard}${choicesHtml}`;
    const modal = showModal(planet.name, body, { kicker: 'Planetary Port', footer: '<button type="button" class="btn-primary" data-action="depart">Depart for open space</button>', onClose: () => actions.onDepartPlanet?.(), bind: (el) => {
      const canvas = el.querySelector('.planet-skyline-canvas');
      if (canvas) renderPlanetSkyline(canvas, planet);
      el.querySelector('[data-action="depart"]')?.addEventListener('click', () => actions.onDepartPlanet?.());
      el.querySelectorAll('[data-buy]').forEach((button) => button.addEventListener('click', () => actions.onBuyShip?.(button.dataset.buy)));
      el.querySelector('[data-repair]')?.addEventListener('click', (event) => actions.onRepair?.(num(event.currentTarget.dataset.repair)));
      el.querySelectorAll('[data-choice]').forEach((button) => button.addEventListener('click', () => {
        const enc = encounters.find((item) => item.id === button.dataset.choice);
        const choice = enc?.choices?.find((item) => item.id === button.dataset.pick);
        if (enc && choice) actions.onChooseDecision?.(enc, choice);
      }));
    }});
    return modal;
  }

  function openChartModal() {
    const current = stateNow().sectorId;
    const body = `<p>Three charter corridors connect the Lantern Sea. Plot a jump to any surveyed gate; your current position and fleet travel together.</p>${SECTORS.map((sector) => `<article class="chart-sector"><div><div class="modal-kicker">${sector.id === current ? 'Current sector' : 'Gate coordinates'}</div><h3>${esc(sector.name)}</h3><p>${esc(sector.description || sector.dossier || `A frontier corridor with a registered jump gate and a local patrol contract.`)}</p><p>Gate: ${num(sector.gate?.x ?? sector.gateX)}, ${num(sector.gate?.y ?? sector.gateY)}</p></div><button type="button" class="btn-primary" data-warp="${esc(sector.id)}" ${sector.id === current ? 'disabled' : ''}>${sector.id === current ? 'Here' : 'Warp here'}</button></article>`).join('')}`;
    return showModal('Sector Chart', body, { kicker: 'Navigation office', onClose: closeAllModals, bind: (el) => el.querySelectorAll('[data-warp]').forEach((button) => button.addEventListener('click', () => actions.onWarpSector?.(button.dataset.warp))) });
  }

  function openFleetModal() {
    const state = stateNow(); const fleet = fleetOf(state);
    const body = `<p><strong>Fleet: ${fleet.length}/${MAX_FLEET_SIZE}</strong> · One flagship, up to two commissioned escorts.</p>${fleet.map((ship, index) => `<article class="fleet-card"><div class="modal-kicker">${index === 0 ? 'Flagship' : `Escort ${index}`}</div><h3>${esc(ship.name || ship.classId || 'Charter vessel')}</h3><p>${esc(ship.className || ship.classId || 'Commissioned vessel')}</p><div class="ship-stats">Guns ${num(ship.guns)} · Speed ${num(ship.speed)} · Hull ${num(ship.hull)}/${num(ship.maxHull, ship.hull)} · Shield ${num(ship.shield)}/${num(ship.maxShield, ship.shield)}</div>${ship.disabled ? '<p class="fleet-cap-notice">Disabled · awaiting recovery</p>' : ''}</article>`).join('')}`;
    return showModal('Charter Fleet', body, { kicker: 'Squadron roster', onClose: closeAllModals });
  }

  function openLogModal() {
    const entries = [...(stateNow().log || [])].reverse();
    const body = entries.length ? entries.map((entry) => `<article class="log-entry"><div class="modal-kicker">${esc(entry.type || 'Captain’s record')}</div><h3>${esc(entry.title || 'Voyage entry')}</h3><p>${esc(entry.text || entry.note || '')}</p></article>`).join('') : '<article class="log-entry"><h3>First page, still blank</h3><p>Contracts, favours, grudges, and verified battle records will appear here as your charter takes shape.</p></article>';
    return showModal('Captain’s Log', body, { kicker: 'Shipboard archive', onClose: closeAllModals });
  }

  function openMenuModal() {
    const body = `<p>The CSV Meridian is holding station under charter. Resume your course, review the flight manual, or begin a fresh commission.</p>${newGameConfirm ? '<section class="confirm-box"><h3>Start a new charter?</h3><p>This resets your fleet, credits, decisions, log, and current position.</p><button type="button" class="btn-danger" data-new-confirm>Begin New Game</button><button type="button" class="btn-secondary" data-cancel-confirm>Keep Current Voyage</button></section>' : ''}`;
    return showModal('Captain’s Menu', body, { kicker: 'Ship systems', footer: '<button type="button" class="btn-secondary" data-action="manual">How to Play</button><button type="button" class="btn-secondary" data-action="sound">Toggle Sound</button><button type="button" class="btn-primary" data-action="resume">Resume flight</button>', onClose: closeAllModals, bind: (el) => {
      el.querySelector('[data-action="resume"]')?.addEventListener('click', closeAllModals);
      el.querySelector('[data-action="manual"]')?.addEventListener('click', () => { closeAllModals(); setManualCollapsed(false); byId('manual-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      el.querySelector('[data-action="sound"]')?.addEventListener('click', () => { audio?.toggleMute?.(); syncSoundButton(audio?.isMuted?.()); });
      el.querySelector('[data-new-confirm]')?.addEventListener('click', () => actions.onNewGame?.());
      el.querySelector('[data-cancel-confirm]')?.addEventListener('click', () => { newGameConfirm = false; openMenuModal(); });
      if (!newGameConfirm) {
        const footer = el.querySelector('.modal-footer');
        const button = document.createElement('button'); button.type = 'button'; button.className = 'btn-danger'; button.textContent = 'New Game';
        button.addEventListener('click', () => { newGameConfirm = true; openMenuModal(); }); footer?.prepend(button);
      }
    }});
  }

  function showOutcomeModal({ tag = 'Charter Result', title = 'Decision recorded', body = '', deltas = {}, context = 'encounter', extraNote = '' } = {}) {
    const labels = { encounter: 'Outcome report', combat: 'Battle confirmation', recovery: 'Recovery report' };
    const prose = body || 'The decision has been entered in the ship’s record. Your crew has received the confirmed result and is ready to continue the voyage.';
    return showModal(title, `<div class="modal-kicker">${esc(tag)}</div><p class="outcome-prose">${esc(prose)}</p><section class="outcome-ledger"><h3>Confirmed change</h3><div class="delta-row">${deltaMarkup(deltas)}</div>${extraNote ? `<p>${esc(extraNote)}</p>` : ''}</section><p class="continue-hint">${esc(labels[context] || 'Charter result')} · Continue when ready.</p>`, { kicker: labels[context] || 'Charter result', close: false, footer: '<button type="button" class="btn-primary" data-action="continue">Continue</button>', onContinue: closeAction });
  }

  function setManualCollapsed(collapsed) {
    manualCollapsed = Boolean(collapsed);
    const panel = byId('manual-panel'), body = byId('manual-body'), button = byId('btn-toggle-manual');
    if (panel) panel.classList.toggle('manual-collapsed', manualCollapsed);
    if (body) body.hidden = manualCollapsed;
    if (button) { button.textContent = manualCollapsed ? 'Show Manual' : 'Hide Manual'; button.setAttribute('aria-expanded', String(!manualCollapsed)); }
  }

  function syncSoundButton(muted) {
    const button = byId('btn-mute');
    if (button) { button.textContent = muted ? 'Sound: Off' : 'Sound: On'; button.setAttribute('aria-pressed', String(Boolean(muted))); }
  }

  function showToast(message, tone = 'info') {
    const container = byId('toast-container'); if (!container) return;
    const toast = document.createElement('div'); toast.className = `toast toast-${esc(tone)}`; toast.setAttribute('role', 'status'); toast.textContent = message;
    container.replaceChildren(toast); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.remove(), 3200);
  }

  function init() {
    byId('btn-chart')?.addEventListener('click', openChartModal);
    byId('btn-fleet')?.addEventListener('click', openFleetModal);
    byId('btn-log')?.addEventListener('click', openLogModal);
    byId('btn-menu')?.addEventListener('click', openMenuModal);
    byId('btn-mute')?.addEventListener('click', () => { audio?.toggleMute?.(); syncSoundButton(audio?.isMuted?.()); });
    byId('btn-toggle-manual')?.addEventListener('click', () => { setManualCollapsed(!manualCollapsed); actions.onManualToggle?.(manualCollapsed); });
    byId('btn-land')?.addEventListener('click', () => actions.onLandPlanet?.());
    byId('btn-gate')?.addEventListener('click', () => actions.onUseGate?.());
    byId('btn-engage')?.addEventListener('click', () => actions.onEngageBattle?.());
    byId('btn-retreat')?.addEventListener('click', () => actions.onRetreatBattle?.());
  }

  return { init, updateHUD, openPlanetModal, refreshPlanetModal, openChartModal, openFleetModal, openLogModal, openMenuModal, showOutcomeModal, closeAllModals, setManualCollapsed, syncSoundButton, showToast };
}
