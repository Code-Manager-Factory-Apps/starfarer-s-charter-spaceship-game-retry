export const WORLD_RADIUS = 2000;
export const MAX_FLEET_SIZE = 3;

export const FLAGSHIP_TEMPLATE = {
  id: 'csv-meridian',
  name: 'CSV Meridian',
  classId: 'flagship',
  guns: 12,
  speed: 220,
  hull: 120,
  maxHull: 120,
  shield: 70,
  maxShield: 70,
  radius: 19,
  color: '#78d8e6',
};

export const SHIP_CATALOG = [
  {
    classId: 'lark', name: 'Lark Courier', cost: 120, guns: 7, speed: 260,
    hull: 55, shield: 30, radius: 11, color: '#8de1c1',
    description: 'A quick, spare-framed escort built to scout ahead, run messages, and leave danger behind before it can settle into a firing solution.',
  },
  {
    classId: 'halcyon', name: 'Halcyon Frigate', cost: 160, guns: 11, speed: 210,
    hull: 75, shield: 45, radius: 14, color: '#a9b9ff',
    description: 'A balanced patrol ship with enough armor to hold a lane and enough thrust to cover a vulnerable wingmate.',
  },
  {
    classId: 'bastion', name: 'Bastion Gunship', cost: 220, guns: 16, speed: 180,
    hull: 95, shield: 60, radius: 16, color: '#ffc47d',
    description: 'A compact gun platform that trades acceleration for a dense shield grid and a broad, confident forward battery.',
  },
];

export const SECTORS = [
  {
    id: 'calyx_reach', name: 'Calyx Reach', gate: { x: 740, y: 220 },
    skirmishId: 'calyx_raiders', color: '#f1b66b',
    description: 'A busy rimward corridor where old relay buoys and newer trade routes overlap. Pilots come here for work; raider crews come for the traffic.',
  },
  {
    id: 'pelagic_drift', name: 'Pelagic Drift', gate: { x: -680, y: -320 },
    skirmishId: 'pelagic_corsairs', color: '#69d3d5',
    description: 'A blue-black expanse of cold dust, tidal debris, and widely spaced settlements. Every approach is a negotiation with distance.',
  },
  {
    id: 'aegis_verge', name: 'Aegis Verge', gate: { x: 640, y: 420 },
    skirmishId: 'aegis_vanguard', color: '#b59bff',
    description: 'A defended frontier organized around fortress ports and carefully watched crossings. The line is stable, but never quiet.',
  },
];

export const PLANETS = [
  {
    id: 'vespera_anchorage', name: 'Vespera Anchorage', sectorId: 'calyx_reach', sector: 'calyx_reach',
    x: 260, y: -240, r: 58, landR: 135, hasShipyard: true, shipyard: true, repairCost: 35, repair: 35, style: 'anchorage',
    palette: { space: '#171d38', planet: '#b95e64', land: '#e8a96d', city: '#65d9d2', glow: '#ffcf91', atmosphere: '#e9858d' },
    skyline: 'A close-packed harbor crown of gantries, beacon masts, and squat pressure domes; a bright shipyard arm rises over the western docks.',
    dossier: `Vespera Anchorage is the first safe harbor many independent captains learn to trust. Its rust-red world is wrapped in a chain of orbital docks, fuel barges, and habitation drums that gather around the equatorial port like lanterns around a quay. The surface city climbs the dry escarpment in layered apricot terraces, while the shipyard keeps a permanent blue worklight burning above its outer gantries. Vesperan dockmasters are practical people: they quote a price, explain the risk, and expect a captain to keep their word. Pilots can find escort contracts, replacement parts, and frank advice here, though none of it is free. The anchorage welcomes newcomers because trade keeps its lights on, but it remembers every ship that leaves a debt unpaid.`,
  },
  {
    id: 'sable_moor', name: 'Sable Moor', sectorId: 'calyx_reach', sector: 'calyx_reach',
    x: -720, y: 460, r: 54, landR: 130, hasShipyard: false, shipyard: false, repairCost: 40, repair: 40, style: 'terraces',
    palette: { space: '#1e1729', planet: '#6f526a', land: '#d49b7b', city: '#d2c080', glow: '#f1c294', atmosphere: '#b87984' },
    skyline: 'Long stepped ridges carry warm window-lines between windbreak towers, with paired observatory needles on the highest shelf.',
    dossier: `Sable Moor circles a dim amber star, its broad dusk plains cut by ridges of dark glass and pale mineral soil. The settlements are built as terraces that follow the wind rather than resist it: each shelf shelters the next, and every public stair is marked with a line of low gold lamps. Moorfolk keep careful records of favors, cargo, and weather, believing that a community survives by remembering what it owes. There is no shipyard, but visiting crews can buy provisions or seek a quiet repair berth from the cooperative on the eastern shelf. The local pilots know the Reach's drifting hazards better than most charts admit. They share that knowledge with captains who listen first and boast later.`,
  },
  {
    id: 'thalassa_spires', name: 'Thalassa Spires', sectorId: 'pelagic_drift', sector: 'pelagic_drift',
    x: 340, y: -300, r: 60, landR: 138, hasShipyard: true, shipyard: true, repairCost: 45, repair: 45, style: 'spires',
    palette: { space: '#102a3a', planet: '#327e91', land: '#65c9c4', city: '#e3d29c', glow: '#86f0e2', atmosphere: '#57bed0' },
    skyline: 'Needle towers and suspended bridges pierce a turquoise cloud deck; luminous tide vanes turn above the high harbor.',
    dossier: `Thalassa Spires rises above an ocean of deep teal water, where narrow island shelves hold towers connected by bridges high over the surf. The planet's famous tide vanes turn slowly in the upper winds, measuring pressure shifts that can arrive a full day before a storm. Its shipyard specializes in hulls built for long crossings, and its mechanics have a reputation for making sensible repairs instead of fashionable ones. Residents speak softly in the open galleries because the sea carries voices farther than expected. Visiting crews are invited to trade route notes at the harbor exchange, where a good warning may be worth more than a credit. The Spires are generous hosts, though they expect guests to respect the water and the people who work it.`,
  },
  {
    id: 'cinder_kiln', name: 'Cinder Kiln', sectorId: 'pelagic_drift', sector: 'pelagic_drift',
    x: -540, y: 520, r: 56, landR: 132, hasShipyard: false, shipyard: false, repairCost: 45, repair: 45, style: 'foundry',
    palette: { space: '#2a1820', planet: '#8e443c', land: '#e37d4f', city: '#f3bd75', glow: '#ff9e59', atmosphere: '#cc6555' },
    skyline: 'Foundry stacks, heat exchangers, and crane silhouettes stand against a copper haze, punctuated by shielded furnace windows.',
    dossier: `Cinder Kiln is an industrial settlement on a volcanic moon whose black ridges still breathe warmth after sunset. Its foundries refine salvaged alloys and cast replacement fittings for ships that cannot afford to wait for a distant yard. The skyline is all vents, cranes, and shielded furnace windows, each district lit by a different shade of orange according to its shift. Kiln workers value a clear job description and a fair share of the risk; vague promises are treated as an insult. There is no full shipyard, but the union repair crews can patch a damaged hull if the captain brings usable stock or pays the rush fee. The local pilots know where debris from old storms collects, and sometimes that knowledge leads to profitable salvage.`,
  },
  {
    id: 'orrery_bastion', name: 'Orrery Bastion', sectorId: 'aegis_verge', sector: 'aegis_verge',
    x: -300, y: -320, r: 62, landR: 140, hasShipyard: true, shipyard: true, repairCost: 50, repair: 50, style: 'bastion',
    palette: { space: '#201b39', planet: '#625a9e', land: '#aba1d3', city: '#f1d58f', glow: '#b6a7ff', atmosphere: '#9386db' },
    skyline: "Concentric citadel walls frame a central command needle, with small orbital rings mirrored in the planet's pale night lights.",
    dossier: `Orrery Bastion is a fortified world whose capital was planned around a working model of the local system. From orbit, its concentric walls and lighted canals resemble the paths of miniature planets. The model is not ornamental: its old survey mechanisms still track dust streams and predict safe windows through the Verge. Bastion's shipyard is efficient and heavily audited, offering dependable refits to crews willing to file their papers in order. The defense council treats independent captains with measured courtesy, asking for evidence before accepting a story and paying promptly when a contract is complete. Visitors may study the public star tables or attend a watch briefing. The world is proud of its discipline, but the people behind its walls are not blind to the strain of constant vigilance.`,
  },
  {
    id: 'nacre_hollow', name: 'Nacre Hollow', sectorId: 'aegis_verge', sector: 'aegis_verge',
    x: 560, y: -360, r: 52, landR: 128, hasShipyard: false, shipyard: false, repairCost: 50, repair: 50, style: 'cavern',
    palette: { space: '#112531', planet: '#568d91', land: '#9ed3c6', city: '#e6c6a0', glow: '#c4f4df', atmosphere: '#74c3bb' },
    skyline: 'Low crescent habitat mouths glow from a pearl-colored cliff, with thin signal pylons and suspended cave lights above them.',
    dossier: `Nacre Hollow takes its name from the pale mineral lining the caverns beneath its green-blue crust. The surface is severe and windy, so nearly all permanent homes open into sheltered hollows connected by pressure doors and narrow tram tunnels. At night, those entrances shine like a string of small moons along the cliffside. Nacre has no shipyard, yet its crews are skilled at restoring life-support systems and shield regulators with parts other ports would discard. The Hollow's archivists keep a remarkable collection of beacon logs, including testimony from survey crews who mapped the Verge before its borders were agreed. They welcome patient listeners and distrust anyone who mistakes a quiet voice for a lack of resolve. Captains who help maintain the beacon chain earn lasting goodwill.`,
  },
];

export const SKIRMISHES = [
  {
    id: 'calyx_raiders', sectorId: 'calyx_reach', name: 'The Toll at Glasswake',
    enemies: [
      { id: 'glasswake_skiff', name: 'Glasswake Skiff', className: 'Needle Raider', hull: 48, maxHull: 48, shield: 22, maxShield: 22, speed: 205, guns: 6, radius: 12, color: '#ff8b79', rewardCredits: 55, rewardGlory: 2 },
      { id: 'glasswake_brute', name: 'Glasswake Brute', className: 'Salvage Gunboat', hull: 82, maxHull: 82, shield: 34, maxShield: 34, speed: 145, guns: 10, radius: 17, color: '#e9b46b', rewardCredits: 85, rewardGlory: 4 },
    ],
    victoryProse: `The Glasswake raiders scatter when their lead gunboat loses its shield and the skiff can no longer cover the retreat. Their toll beacon goes dark, leaving the corridor open to ordinary traffic again. A salvage clerk at Vespera confirms the bounty and quietly adds a second payment for the navigation records recovered from the wreck. The win earns more than credits: nearby haulers have seen the Meridian stand its ground, and word travels quickly between ships that share the same narrow lanes. The debris field still needs marking, but for now the Reach can breathe without paying tribute.`,
  },
  {
    id: 'pelagic_corsairs', sectorId: 'pelagic_drift', name: 'Blue Wake Intercept',
    enemies: [
      { id: 'bluewake_cutter', name: 'Bluewake Cutter', className: 'Corsair Cutter', hull: 58, maxHull: 58, shield: 30, maxShield: 30, speed: 225, guns: 7, radius: 13, color: '#71e0dd', rewardCredits: 65, rewardGlory: 3 },
      { id: 'bluewake_carrier', name: 'Bluewake Tender', className: 'Armed Tender', hull: 92, maxHull: 92, shield: 48, maxShield: 48, speed: 155, guns: 11, radius: 18, color: '#82a8ff', rewardCredits: 95, rewardGlory: 5 },
    ],
    victoryProse: `The corsairs break formation as soon as their tender can no longer hold a protective screen over the cutter. Their captured beacon is recovered intact, along with a list of vessels they planned to intercept next. Thalassa's harbor exchange sends a clean bounty transfer and offers the Meridian's crew a place in its tide-watch briefing. The Drift remains wide and dangerous, but the intercepted schedule gives local pilots a chance to change course before the next ambush. You leave the wreckage with a modest purse, a stronger name, and a useful reminder that distance makes preparation its own kind of armor.`,
  },
  {
    id: 'aegis_vanguard', sectorId: 'aegis_verge', name: 'The Unmarked Vanguard',
    enemies: [
      { id: 'unmarked_lancer', name: 'Unmarked Lancer', className: 'Lancer Escort', hull: 64, maxHull: 64, shield: 38, maxShield: 38, speed: 215, guns: 8, radius: 14, color: '#d18bff', rewardCredits: 75, rewardGlory: 4 },
      { id: 'unmarked_anchor', name: 'Unmarked Anchor', className: 'Linebreaker', hull: 105, maxHull: 105, shield: 55, maxShield: 55, speed: 150, guns: 13, radius: 19, color: '#ff9d9f', rewardCredits: 110, rewardGlory: 6 },
    ],
    victoryProse: `The unidentified formation finally withdraws after its linebreaker is disabled and the lancer loses its clean escape vector. Their weapons are unfamiliar, but the captured transponder hardware carries enough evidence for Orrery's defense council to open an inquiry. The council honors the posted contract immediately and credits the Meridian for preventing an unknown force from testing the gate under cover of silence. Bastion's watch officers will want a full account, while Nacre's archivists may recognize the beacon cadence. The Verge is still on alert, though your victory has turned a tense mystery into a question the sector can investigate together.`,
  },
];

export function getSector(id) {
  return SECTORS.find((sector) => sector.id === id) ?? null;
}

export function getPlanet(id) {
  return PLANETS.find((planet) => planet.id === id) ?? null;
}

export function getPlanetsInSector(sectorId) {
  return PLANETS.filter((planet) => planet.sectorId === sectorId);
}

export function getShipTemplate(classId) {
  return SHIP_CATALOG.find((ship) => ship.classId === classId) ?? null;
}
