import {
  FLAGSHIP_TEMPLATE,
  MAX_FLEET_SIZE,
  SHIP_CATALOG,
  getPlanet,
  getSector,
  getShipTemplate,
} from './data/world.js';

export const SAVE_KEY = 'starfarers_charter_v2_save';

const START_SECTOR = 'calyx_reach';
const START_CREDITS = 480;
const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;

function templateValue(key, fallback) {
  return finite(FLAGSHIP_TEMPLATE?.[key], fallback);
}

function makeFlagship() {
  const source = FLAGSHIP_TEMPLATE || {};
  const maxHull = templateValue('hull', 120);
  const maxShield = templateValue('shield', 70);
  return {
    id: 'flagship',
    name: source.name || 'CSV Meridian',
    classId: source.classId || 'meridian',
    guns: templateValue('guns', 12),
    speed: templateValue('speed', 220),
    hull: maxHull,
    maxHull,
    shield: maxShield,
    maxShield,
    disabled: false,
  };
}

function freshState() {
  const flagship = makeFlagship();
  return {
    version: 2,
    sectorId: START_SECTOR,
    position: { x: 0, y: 0 },
    angle: -Math.PI / 2,
    credits: START_CREDITS,
    glory: 0,
    flagship,
    // Root-level resource mirrors keep the public state convenient for HUDs.
    hull: flagship.hull,
    maxHull: flagship.maxHull,
    shield: flagship.shield,
    maxShield: flagship.maxShield,
    fleet: [flagship],
    flags: {},
    log: [],
    landedPlanetId: null,
    lastLandedPlanetId: null,
    disabled: false,
    updatedAt: Date.now(),
  };
}

export function createInitialState() {
  return freshState();
}

function synchronizeFlagship(state) {
  if (!state.flagship || typeof state.flagship !== 'object') state.flagship = makeFlagship();
  const flagship = state.flagship;
  flagship.maxHull = Math.max(0, finite(flagship.maxHull, templateValue('hull', 120)));
  flagship.maxShield = Math.max(0, finite(flagship.maxShield, templateValue('shield', 70)));
  flagship.hull = Math.max(0, Math.min(flagship.maxHull, finite(flagship.hull, flagship.maxHull)));
  flagship.shield = Math.max(0, Math.min(flagship.maxShield, finite(flagship.shield, flagship.maxShield)));
  state.hull = flagship.hull;
  state.maxHull = flagship.maxHull;
  state.shield = flagship.shield;
  state.maxShield = flagship.maxShield;
  state.disabled = flagship.hull <= 0 || Boolean(flagship.disabled);
  flagship.disabled = state.disabled;
}

function normalizeState(raw) {
  const state = freshState();
  if (!raw || typeof raw !== 'object') return state;
  state.sectorId = typeof raw.sectorId === 'string' && getSector(raw.sectorId) ? raw.sectorId : START_SECTOR;
  const position = raw.position || {};
  state.position = { x: finite(position.x), y: finite(position.y) };
  state.angle = finite(raw.angle, -Math.PI / 2);
  state.credits = Math.max(0, finite(raw.credits, START_CREDITS));
  state.glory = finite(raw.glory);
  state.flagship = { ...state.flagship, ...(raw.flagship || {}) };
  // Older saves may have stored flagship resources only at the root.
  if (!raw.flagship && raw.hull != null) state.flagship.hull = finite(raw.hull, state.flagship.hull);
  if (!raw.flagship && raw.shield != null) state.flagship.shield = finite(raw.shield, state.flagship.shield);
  const savedFleet = Array.isArray(raw.fleet) ? raw.fleet : [state.flagship];
  state.fleet = savedFleet.slice(0, MAX_FLEET_SIZE).map((ship, index) => ({
    ...ship,
    id: ship?.id || (index === 0 ? 'flagship' : `escort-${index}`),
  }));
  if (!state.fleet.length) state.fleet = [state.flagship];
  state.flagship = state.fleet[0];
  state.flags = raw.flags && typeof raw.flags === 'object' && !Array.isArray(raw.flags) ? { ...raw.flags } : {};
  state.log = Array.isArray(raw.log) ? raw.log.slice(-120).map(entry => ({
    title: String(entry?.title || 'Captain’s Log'),
    text: String(entry?.text || ''),
    at: finite(entry?.at, Date.now()),
    type: entry?.type || 'record',
  })) : [];
  const validPlanet = id => typeof id === 'string' && getPlanet(id) ? id : null;
  state.landedPlanetId = validPlanet(raw.landedPlanetId);
  state.lastLandedPlanetId = validPlanet(raw.lastLandedPlanetId) || state.landedPlanetId;
  state.updatedAt = finite(raw.updatedAt, Date.now());
  synchronizeFlagship(state);
  return state;
}

export function loadState() {
  try {
    const saved = globalThis.localStorage?.getItem(SAVE_KEY);
    return saved ? normalizeState(JSON.parse(saved)) : createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(state) {
  synchronizeFlagship(state);
  state.updatedAt = Date.now();
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetState() {
  try { globalThis.localStorage?.removeItem(SAVE_KEY); } catch { /* Storage can be unavailable. */ }
  return createInitialState();
}

function currentValue(state, key) {
  synchronizeFlagship(state);
  return key === 'hull' ? state.flagship.hull : key === 'shield' ? state.flagship.shield : finite(state[key]);
}

export function applyDeltas(state, deltas = {}) {
  synchronizeFlagship(state);
  const applied = { credits: 0, glory: 0, hull: 0, shield: 0 };
  for (const key of Object.keys(applied)) {
    const requested = finite(deltas[key]);
    const before = currentValue(state, key);
    let after = before + requested;
    if (key === 'credits') after = Math.max(0, after);
    if (key === 'hull') after = Math.max(0, Math.min(state.flagship.maxHull, after));
    if (key === 'shield') after = Math.max(0, Math.min(state.flagship.maxShield, after));
    if (key === 'credits' || key === 'glory') state[key] = after;
    else state.flagship[key] = after;
    applied[key] = after - before;
  }
  synchronizeFlagship(state);
  saveState(state);
  return applied;
}

function catalogTemplate(classId) {
  if (typeof getShipTemplate === 'function') return getShipTemplate(classId);
  if (Array.isArray(SHIP_CATALOG)) return SHIP_CATALOG.find(ship => ship.id === classId || ship.classId === classId);
  return SHIP_CATALOG?.[classId];
}

export function buyShip(state, classId) {
  if (!Array.isArray(state.fleet)) state.fleet = [state.flagship || makeFlagship()];
  if (state.fleet.length >= MAX_FLEET_SIZE) {
    return { ok: false, reason: 'Fleet full (3/3)' };
  }
  const template = catalogTemplate(classId);
  if (!template) return { ok: false, reason: 'Unknown ship class' };
  const cost = Math.max(0, finite(template.cost));
  if (finite(state.credits) < cost) return { ok: false, reason: 'Not enough Credits' };
  const ship = {
    id: `escort-${Date.now().toString(36)}-${state.fleet.length}`,
    classId: template.classId || template.id || classId,
    name: template.name || template.label || classId,
    guns: finite(template.guns),
    speed: finite(template.speed),
    hull: finite(template.hull),
    maxHull: finite(template.hull),
    shield: finite(template.shield),
    maxShield: finite(template.shield),
    disabled: false,
  };
  state.credits -= cost;
  state.fleet.push(ship);
  saveState(state);
  return { ok: true, ship, fleetCount: state.fleet.length, maxFleet: MAX_FLEET_SIZE };
}

export function repairFlagship(state, cost) {
  synchronizeFlagship(state);
  const paid = Math.max(0, finite(cost));
  if (state.credits < paid) return { ok: false, reason: 'Not enough Credits', costPaid: 0 };
  if (state.flagship.hull >= state.flagship.maxHull && state.flagship.shield >= state.flagship.maxShield) {
    return { ok: false, reason: 'Flagship already repaired', costPaid: 0 };
  }
  state.credits -= paid;
  state.flagship.hull = state.flagship.maxHull;
  state.flagship.shield = state.flagship.maxShield;
  state.flagship.disabled = false;
  synchronizeFlagship(state);
  saveState(state);
  return { ok: true, costPaid: paid };
}

export function addLogEntry(state, title, text, type = 'record') {
  if (!Array.isArray(state.log)) state.log = [];
  const entry = { title: String(title || 'Captain’s Log'), text: String(text || ''), type, at: Date.now() };
  state.log.push(entry);
  if (state.log.length > 120) state.log.splice(0, state.log.length - 120);
  saveState(state);
  return entry;
}

export function recordDecision(state, encounter, choice) {
  const appliedDeltas = applyDeltas(state, choice?.deltas || {});
  if (!state.flags || typeof state.flags !== 'object') state.flags = {};
  if (choice?.flag) state.flags[choice.flag] = true;
  const title = choice?.logTitle || choice?.outcomeTitle || encounter?.title || 'Planetary decision';
  const note = choice?.logNote || choice?.outcomeText || choice?.preview || '';
  if (choice?.logType) addLogEntry(state, title, note, choice.logType);
  else saveState(state);
  return { appliedDeltas };
}

export function recordEnemyKill(state, enemy) {
  const appliedDeltas = applyDeltas(state, {
    credits: finite(enemy?.rewardCredits),
    glory: finite(enemy?.rewardGlory),
  });
  addLogEntry(state, `Victory: ${enemy?.name || enemy?.id || 'Hostile vessel'}`, enemy?.victoryProse || 'The hostile vessel broke apart under concentrated fleet fire. Its transponder went quiet, and the recovered salvage has been entered into the ship’s ledger.', 'victory');
  return { appliedDeltas };
}

export function recoverDisabledShip(state) {
  synchronizeFlagship(state);
  const planet = getPlanet(state.lastLandedPlanetId || state.landedPlanetId || 'vespera_anchorage') || getPlanet('vespera_anchorage');
  const sector = planet ? getSector(planet.sectorId) : getSector(START_SECTOR);
  const towFee = Math.min(Math.max(0, finite(state.credits)), Math.max(20, Math.round(START_CREDITS * 0.1)));
  state.credits -= towFee;
  state.sectorId = planet?.sectorId || START_SECTOR;
  state.position = planet ? { x: finite(planet.x), y: finite(planet.y) } : { x: 0, y: 0 };
  state.landedPlanetId = planet?.id || null;
  state.lastLandedPlanetId = planet?.id || null;
  state.flagship.hull = Math.max(1, Math.ceil(state.flagship.maxHull * 0.35));
  state.flagship.shield = Math.ceil(state.flagship.maxShield * 0.25);
  state.flagship.disabled = false;
  state.disabled = false;
  addLogEntry(state, 'Tow and recovery', `A tow crew brought the Meridian to ${planet?.name || 'Vespera Anchorage'} after the flagship was disabled. The recovery fee was ${towFee} Credits; the crew restored enough Hull and Shield to resume flight.`, 'recovery');
  return { towFee, planetName: planet?.name || 'Vespera Anchorage', sectorName: sector?.name || 'Calyx Reach' };
}

export function warpToSector(state, sectorId) {
  const sector = getSector(sectorId);
  if (!sector) return { ok: false, reason: 'Unknown sector' };
  state.sectorId = sectorId;
  const gate = sector.gate || {};
  state.position = {
    x: finite(Array.isArray(gate) ? gate[0] : gate.x ?? sector.gateX),
    y: finite(Array.isArray(gate) ? gate[1] : gate.y ?? sector.gateY),
  };
  state.landedPlanetId = null;
  saveState(state);
  return { ok: true, sector };
}
