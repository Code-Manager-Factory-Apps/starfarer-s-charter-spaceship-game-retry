/**
 * Authored planetary decision cards and outcomes for Starfarer's Charter.
 * 18 cards total (3 per planet across 6 planets), each with 2 choices,
 * exact stat deltas, unique charter flags, log entries, and outcome prose.
 */

export const ENCOUNTERS = [
  // =========================================================================
  // VESPERA ANCHORAGE (calyx_reach)
  // =========================================================================
  {
    id: 'vespera_berth_ledger',
    planetId: 'vespera_anchorage',
    title: 'The Unstamped Slipway',
    tag: 'Harbor Charter',
    body:
      'Harbormaster Orin Vane flags your pinnace down beside Ring Four, where a battered cargo lighter sits chained to an unstamped mooring buoy. Its master claims the Reach customs clerks lost his transit writ during last week’s solar squall, while Vane’s bailiffs prepare to impound the hull and auction its hold of spiced grain. Both men look to the CSV Meridian’s charter pennant to settle the dispute.',
    choices: [
      {
        id: 'vouch_for_lighter',
        label: 'Countersign the Cargo Writ',
        preview: '+45 Cr, +3 Glory, Favour',
        deltas: { credits: 45, glory: 3, hull: 0, shield: 0 },
        flag: 'vespera_vouched_grain_lighter',
        logType: 'favour',
        logTitle: 'Countersigned Vespera Grain Writ',
        logNote: 'Stood surety for an unstamped cargo lighter at Ring Four; its captain owes the Meridian a favour.',
        outcomeTitle: 'Chains Struck from the Buoy',
        outcomeText:
          'You press your charter seal into the wax tablet and log the lighter under the Meridian’s temporary escort bond. Vane grumbles into his collar but orders the bailiffs to stand down, unwilling to challenge a licensed starfarer on the open quay. Before the lighter slips into the shipping lane, its master transfers a purse of silver scrip and promises word of your fairness will travel across Calyx Reach.'
      },
      {
        id: 'assist_impound',
        label: 'Back the Harbor Bailiffs',
        preview: '+70 Cr, -2 Glory, Grudge',
        deltas: { credits: 70, glory: -2, hull: 0, shield: 0 },
        flag: 'vespera_backed_bailiffs',
        logType: 'grudge',
        logTitle: 'Impounded Grain Lighter at Vespera',
        logNote: 'Aided Harbormaster Vane in seizing an uncertified hull; free-traders in the Reach took notice.',
        outcomeTitle: 'Auction on Ring Four',
        outcomeText:
          'Your marines take position along the gangway while Vane’s clerks chalk seizure marks across the lighter’s bow plates. The stranded captain spits at your boots and swears no honest coaster will share a berth with the Meridian again. Within an hour the grain lots sell to local factors, and Vane pays out your finder’s percentage in crisp harbor notes, though the tavern chatter turns cold.'
      }
    ]
  },
  {
    id: 'vespera_beacon_oil',
    planetId: 'vespera_anchorage',
    title: 'Lanterns of the Outer Buoy',
    tag: 'Navigation Duty',
    body:
      'A keeper from the Anchorage guildhall approaches your berth carrying a dented brass canister and a worried frown. Two approach beacons beyond the debris shoal have gone dark after micrometeorite punctures drained their xenon reservoirs. Inbound freighters arriving from the sector gate risk scraping the iron reefs unless a nimble vessel threads the shoal to top up the cells before the next convoy window opens tonight.',
    choices: [
      {
        id: 'service_beacons',
        label: 'Refuel the Outer Beacons',
        preview: '+55 Cr, +5 Glory, -8 Shield, Contract',
        deltas: { credits: 55, glory: 5, hull: 0, shield: -8 },
        flag: 'vespera_repaired_outer_beacons',
        logType: 'contract',
        logTitle: 'Lit the Vespera Approach Buoys',
        logNote: 'Navigated the iron shoals to recharge two dark beacons ahead of the inbound convoy.',
        outcomeTitle: 'Amber Lamps Rekindled',
        outcomeText:
          'You ease the Meridian between jagged reef splinters while gravel-sized grit patters across your forward deflector screens. Your deckhands couple the xenon hoses and bleed the valves until both lanterns flare bright amber against the dark. Back at the anchorage, the guildmaster settles the navigation bounty in full and enters your ship’s name on the brass honor roll beside the main slipway.'
      },
      {
        id: 'sell_reserve_cells',
        label: 'Sell Your Spare Cells Instead',
        preview: '+90 Cr, -3 Glory, Grudge',
        deltas: { credits: 90, glory: -3, hull: 0, shield: 0 },
        flag: 'vespera_sold_beacon_cells',
        logType: 'grudge',
        logTitle: 'Profiteered on Vespera Beacon Gas',
        logNote: 'Sold reserve xenon canisters at markup rather than flying the shoal run personally.',
        outcomeTitle: 'A Steep Price for Light',
        outcomeText:
          'Declining the reef run, you uncrate two reserve xenon cylinders from your own locker and name a steep wartime price. The desperate keeper counts out the coins with stiff fingers and hires a slower tug to haul the canisters out. Your strongbox grows heavier, yet the harbor pilots watch your departure in silence, muttering that a charter captain ought to keep the lanes clear.'
      }
    ]
  },
  {
    id: 'vespera_raider_ultimatum',
    planetId: 'vespera_anchorage',
    title: 'Toll at the Calyx Mooring',
    tag: 'Border Standoff',
    body:
      'As your boarding ramp retracts, a scarred cutter wearing rusted Calyx Raider stripes drifts within hailing range of the outer mooring ring. Its spokesperson demands a hundred credits in "anchorage protection" from every outbound ship carrying brass charter plates. The harbor defense batteries are offline for quarterly calibration, leaving Vespera’s dockworkers watching from the observation galleries to see whether you pay up or answer with iron.',
    choices: [
      {
        id: 'pay_raider_toll',
        label: 'Pay the Protection Toll',
        preview: '-60 Cr, -4 Glory, Grudge',
        deltas: { credits: -60, glory: -4, hull: 0, shield: 0 },
        flag: 'vespera_paid_raider_toll',
        logType: 'grudge',
        logTitle: 'Paid Calyx Raider Protection',
        logNote: 'Settled a sixty-credit extortion demand outside Vespera rather than risking the anchorage.',
        outcomeTitle: 'Safe Passage Bought',
        outcomeText:
          'You haggle the demand down to sixty credits and beam the transfer code across the dark water of the mooring lane. The raider cutter dips its nose in mockery before sliding back behind the asteroid shadow. Vespera’s dockhands lower their gaze as you clear the ring; your hull remains unscratched, though every tavern in the Reach will hear that the Meridian bought its way out.'
      },
      {
        id: 'defy_raider_cutter',
        label: 'Clear Guns and Engage',
        preview: '+6 Glory, -10 Shield, Battle, Contract',
        deltas: { credits: 0, glory: 6, hull: 0, shield: -10 },
        flag: 'vespera_defied_raider_cutter',
        logType: 'contract',
        logTitle: 'Challenged Calyx Raiders at Vespera',
        logNote: 'Refused the extortion toll and answered the raider picket with live weapons.',
        outcomeTitle: 'Battle Stations Sounded',
        outcomeText:
          'You snap the comm channel shut and order your gunnery crew to run the batteries hot. The raider cutter fires a warning burst that scorches your port deflector before banking hard toward open space. Cheers crackle over the harbor frequency as Vespera’s dockworkers lock the quay gates, clear the outer lane, and wish you good hunting. Your sensors paint incoming hostiles dead ahead.',
        startBattle: true
      }
    ]
  },

  // =========================================================================
  // SABLE MOOR (calyx_reach)
  // =========================================================================
  {
    id: 'sable_terrace_sluice',
    planetId: 'sable_moor',
    title: 'Floodgate on Terrace Four',
    tag: 'Civic Petition',
    body:
      'Mist clings to the basalt steps of Sable Moor as a delegation of terrace farmers flags down your landing party. A seized atmospheric condenser gate threatens to drown three seasons of black-barley seedlings unless someone lends heavy winch cables and a ship’s auxiliary power tap to haul the sluice beam clear. The planetary factor insists the farmers pay for commercial rigging out of their own meager reserve.',
    choices: [
      {
        id: 'lend_ship_winch',
        label: 'Rig the Meridian’s Winch',
        preview: '-25 Cr, +6 Glory, -6 Hull, Favour',
        deltas: { credits: -25, glory: 6, hull: -6, shield: 0 },
        flag: 'sable_saved_terrace_four',
        logType: 'favour',
        logTitle: 'Saved Sable Moor Barley Terraces',
        logNote: 'Used shipboard winches to free a jammed sluice gate, sparing three seasons of crops.',
        outcomeTitle: 'Sluice Gate Raised',
        outcomeText:
          'You run high-tensile tow cables from the Meridian’s ventral cleats down into the steaming basalt trench. When the thrusters pulse, the rusted beam shrieks free, bruising your lower plating with flying shale while pent-up meltwater roars harmlessly into the spillways. The farmers press woven reed tokens into your hands and promise free berthage and fresh provisions whenever your keel touches Sable Moor.'
      },
      {
        id: 'charge_rigging_fee',
        label: 'Broker Factor’s Rigging Loan',
        preview: '+65 Cr, -2 Glory, Contract',
        deltas: { credits: 65, glory: -2, hull: 0, shield: 0 },
        flag: 'sable_brokered_sluice_loan',
        logType: 'contract',
        logTitle: 'Brokered Sluice Loan at Sable Moor',
        logNote: 'Arranged high-interest rigging credit through the planetary factor for Terrace Four.',
        outcomeTitle: 'Ink Before Iron',
        outcomeText:
          'Refusing to risk your hull plates in the basalt canyon, you escort the village elders to the factor’s stone office and witness a formal rigging loan. The factor pays you a crisp brokerage fee on the spot while dispatching slow surface crawlers to clear the gate. Half the lower terrace floods before the machines arrive, leaving the farmers bitter at your measured caution.'
      }
    ]
  },
  {
    id: 'sable_spore_cargo',
    planetId: 'sable_moor',
    title: 'Sealed Crates of Amber Lichen',
    tag: 'Trade Assay',
    body:
      'Down in the peat-smoke market beneath Terrace Two, a weathered apothecary offers you three lead-lined crates of dried amber lichen harvested from the windward cliffs. The spores fetch high prices among ship surgeons for sealing radiation burns, yet the crates lack an official excise stamp from the Calyx Reach guild. Carrying them aboard promises brisk profit if you trust the apothecary’s word on their purity.',
    choices: [
      {
        id: 'buy_unsealed_lichen',
        label: 'Purchase the Lead Crates',
        preview: '+75 Cr, +1 Glory, -8 Shield, Contract',
        deltas: { credits: 75, glory: 1, hull: 0, shield: -8 },
        flag: 'sable_traded_amber_lichen',
        logType: 'contract',
        logTitle: 'Cleared Amber Lichen Lot',
        logNote: 'Bought unsealed medicinal lichen at Sable Moor and resold it to passing infirmary tenders.',
        outcomeTitle: 'Profit in the Peat Smoke',
        outcomeText:
          'You pry one corner lid to verify the dry golden fronds, then pay the apothecary and stow the crates beside your forward capacitor bay. Faint static from the lead-lined boxes ticks against your shield emitter during ascent, forcing a brief bleed-off in high orbit, yet a hospital tender at the outer marker buys the entire lot at a handsome margin.'
      },
      {
        id: 'report_unlicensed_lot',
        label: 'Report Lot to the Assay Warden',
        preview: '+35 Cr, +4 Glory, Favour',
        deltas: { credits: 35, glory: 4, hull: 0, shield: 0 },
        flag: 'sable_reported_unsealed_lichen',
        logType: 'favour',
        logTitle: 'Upheld Sable Moor Excise',
        logNote: 'Turned in uninspected lichen crates to the terrace warden, earning civic commendation.',
        outcomeTitle: 'Clean Ledger on the Moor',
        outcomeText:
          'You seal the stall with a charter chalk mark and summon the terrace assay warden before a single crate moves. Inspection reveals damp rot beneath the top layer that would have spoiled a medical bay’s air filters. The warden awards you a modest informer’s stipend and logs your diligence in the sector register, while the apothecary vanishes into the terraced fog.'
      }
    ]
  },
  {
    id: 'sable_survey_marker',
    planetId: 'sable_moor',
    title: 'The Sunken Boundary Stone',
    tag: 'Charter Claim',
    body:
      'While your crew calibrates the Meridian’s landing struts on a windswept basalt ledge, your ground radar picks up a pre-charter brass survey obelisk half-buried in wet peat moss. Two rival prospectors from neighboring ridges are already arguing fiercely over which clan owns the mineral rights beneath the ledge. As a neutral starfarer, your astrometric reading could establish the true boundary line once and for all.',
    choices: [
      {
        id: 'publish_true_bearing',
        label: 'Record True Astrometric Line',
        preview: '+20 Cr, +5 Glory, Favour',
        deltas: { credits: 20, glory: 5, hull: 0, shield: 0 },
        flag: 'sable_published_true_bearing',
        logType: 'favour',
        logTitle: 'Settled Sable Moor Boundary',
        logNote: 'Delivered an impartial astrometric survey for the sunken brass obelisk.',
        outcomeTitle: 'Iron and Ink Aligned',
        outcomeText:
          'You drop a plumb laser from the Meridian’s dorsal mast and plot the obelisk’s exact coordinates onto stamped parchment. Though the losing clan mutters over its lost trench, both houses sign the witness line rather than dispute a ship’s calibrated instruments. They pool a modest surveyor’s purse, and your reputation for fair dealing spreads cleanly across the misty terraces of Sable Moor.'
      },
      {
        id: 'auction_survey_seal',
        label: 'Favor the Wealthier Syndicate',
        preview: '+95 Cr, -4 Glory, Grudge',
        deltas: { credits: 95, glory: -4, hull: 0, shield: 0 },
        flag: 'sable_sold_survey_seal',
        logType: 'grudge',
        logTitle: 'Tilted the Sable Moor Survey',
        logNote: 'Accepted a private syndicate retainer to nudge a disputed mineral boundary.',
        outcomeTitle: 'A Bent Compass',
        outcomeText:
          'The wealthier syndicate’s steward slips a heavy pouch of silver into your coat pocket before you even uncork your inkhorn. By citing magnetic drift in the basalt ridge, you shift the boundary line thirty paces east, handing them the richest seam. Your purse swells, yet the cheated prospectors carve your ship’s name onto a grievance post beside the landing pad.'
      }
    ]
  },

  // =========================================================================
  // THALASSA SPIRES (pelagic_drift)
  // =========================================================================
  {
    id: 'thalassa_keel_auction',
    planetId: 'thalassa_spires',
    title: 'Salvage of the Brine-Runner',
    tag: 'Dockyard Broker',
    body:
      'Storm-spray lashes the sea-glass drydocks of Thalassa Spires as a heavy tidal crane hoists the cracked ribs of a courier yacht out of the churning surf. Her salvage broker offers your engineers first pick of her intact shield coils and brass trim before the hull is melted down for spire glass. Alternatively, the yacht’s surviving navigator begs for passage funds to reach her home port.',
    choices: [
      {
        id: 'claim_salvage_coils',
        label: 'Buy the Intact Shield Coils',
        preview: '-55 Cr, +2 Glory, +18 Shield, Contract',
        deltas: { credits: -55, glory: 2, hull: 0, shield: 18 },
        flag: 'thalassa_bought_salvage_coils',
        logType: 'contract',
        logTitle: 'Fitted Brine-Runner Shield Coils',
        logNote: 'Purchased salvaged deflector windings at Thalassa Spires to reinforce the flagship.',
        outcomeTitle: 'Woven for the Gale',
        outcomeText:
          'Your chief bosun inspects the copper windings under a storm lantern and pronounces them salt-free and true. You count out fifty-five credits to the broker, and dockyard riggers splice the salvaged coils straight into the Meridian’s forward emitter bank. When you test the capacitor surge in drydock, the deflector hums with a cleaner, brighter resonance against the roaring ocean squalls.'
      },
      {
        id: 'fund_navigator_passage',
        label: 'Sponsor the Stranded Navigator',
        preview: '-35 Cr, +6 Glory, Favour',
        deltas: { credits: -35, glory: 6, hull: 0, shield: 0 },
        flag: 'thalassa_aided_navigator',
        logType: 'favour',
        logTitle: 'Rescued Thalassa Navigator',
        logNote: 'Paid passage and replacement charts for the shipwrecked navigator of the Brine-Runner.',
        outcomeTitle: 'A Debt Written in Salt',
        outcomeText:
          'Passing over the salvage auction, you settle the navigator’s dock fees and buy her a berth aboard an outbound packet ship. Tears cut through the salt crust on her cheeks as she presses her brass dividers into your palm as a token of kinship. Spire pilots salute from the catwalks as you return aboard, admiring a captain who puts mariners before scrap.'
      }
    ]
  },
  {
    id: 'thalassa_storm_ballast',
    planetId: 'thalassa_spires',
    title: 'Ballast for the Spire Lift',
    tag: 'Harbor Relief',
    body:
      'A cyclone rolling across Pelagic Drift has snapped the counterweights on Spire Three’s tidal elevator, stranding forty glass-divers on the lower sea platform while waves climb the pilings. The dockmaster asks if the Meridian can hover in the crosswind and lower anchor chains to steady the lift carriage until the emergency steam winches catch. Holding station in the gale will tax your hull and thrusters.',
    choices: [
      {
        id: 'steady_tidal_lift',
        label: 'Anchor the Lift in the Gale',
        preview: '+60 Cr, +7 Glory, -12 Hull, Favour',
        deltas: { credits: 60, glory: 7, hull: -12, shield: 0 },
        flag: 'thalassa_steadied_spire_lift',
        logType: 'favour',
        logTitle: 'Saved Spire Three Divers',
        logNote: 'Held hover station in a Pelagic cyclone to haul forty glass-divers off the sea platform.',
        outcomeTitle: 'Forty Souls Above the Surf',
        outcomeText:
          'Fighting forty-knot gusts, you dip the Meridian’s stern until salt foam hisses across your radiator fins. Hail drums against the hull plates while your winch crew locks onto the swaying carriage and drags it clear of the cresting swell. All forty divers scramble onto the upper gallery unharmed, and the grateful guild pays for your hull repairs plus a hero’s purse.'
      },
      {
        id: 'donate_tow_cable',
        label: 'Lend Cables and Clear Harbor',
        preview: '+25 Cr, +1 Glory, Contract',
        deltas: { credits: 25, glory: 1, hull: 0, shield: 0 },
        flag: 'thalassa_lent_cables_only',
        logType: 'contract',
        logTitle: 'Supplied Spire Lift Rigging',
        logNote: 'Provided spare tow cables to Thalassa dock crews without risking the flagship in the gale.',
        outcomeTitle: 'Rigging from Safe Mooring',
        outcomeText:
          'You unreel two spools of spare steel cable onto the quay and let the dockmaster’s steam cranes do the perilous work in the spray. The divers are hauled up soggy and shaken an hour later, though two crates of harvested sea-glass wash into the abyss. The guild pays a modest equipment rental, while your ship remains dry and intact above the storm.'
      }
    ]
  },
  {
    id: 'thalassa_cartographer',
    planetId: 'thalassa_spires',
    title: 'Charts of the Abyssal Trench',
    tag: 'Guild Contract',
    body:
      'In a quiet tea-alcove high inside Spire Seven, a blind cartographer unrolls a wide, weathered oilskin scroll etched with sunken current lines, tidal eddies, and forgotten gate echoes across Pelagic Drift. She offers to share her latest fathom-readings in exchange for a fresh barometer sweep of the outer shoals, or else she will sell the finished folio exclusively to whichever wealthy merchant house bids highest tonight.',
    choices: [
      {
        id: 'fly_barometer_sweep',
        label: 'Run the Outer Fathom Sweep',
        preview: '+50 Cr, +5 Glory, -6 Shield, Contract',
        deltas: { credits: 50, glory: 5, hull: 0, shield: -6 },
        flag: 'thalassa_mapped_abyssal_trench',
        logType: 'contract',
        logTitle: 'Completed Pelagic Fathom Sweep',
        logNote: 'Recorded outer shoal pressure readings for the blind cartographer of Spire Seven.',
        outcomeTitle: 'Ink on Fresh Oilskin',
        outcomeText:
          'You skim low over the storm-whipped breakers for half an hour, letting corrosive spray pit your outer shields while the Meridian’s barometers log every eddy. Upon your return, the cartographer reads the embossed tape by fingertip and rewards you with both guild silver and a clear lane chart. Future pilots crossing Pelagic Drift will steer by the lines you helped verify.'
      },
      {
        id: 'outbid_merchants',
        label: 'Buy the Folio Outright',
        preview: '-70 Cr, +4 Glory, Favour',
        deltas: { credits: -70, glory: 4, hull: 0, shield: 0 },
        flag: 'thalassa_bought_trench_folio',
        logType: 'favour',
        logTitle: 'Acquired Abyssal Trench Folio',
        logNote: 'Outbid local merchant syndicates to keep the Spire Seven charts open to free captains.',
        outcomeTitle: 'Open Waters Preserved',
        outcomeText:
          'Rather than let a trading syndicate lock the charts behind private tariffs, you count out seventy credits and place the folio in the public harbor archive. The cartographer smiles warmly as she stamps your personal copy for the Meridian’s own chart table. Though your treasury feels the pinch, independent skippers across the spires toast your name over spiced kelp tea.'
      }
    ]
  },

  // =========================================================================
  // CINDER KILN (pelagic_drift)
  // =========================================================================
  {
    id: 'cinder_crucible_seal',
    planetId: 'cinder_kiln',
    title: 'Cracked Lining at Kiln Seven',
    tag: 'Foundry Emergency',
    body:
      'Red glow pulses through the thick ash haze of Cinder Kiln as warning klaxons echo across the basalt slag-fields. A sudden thermal fracture has split the outer jacket of Crucible Seven, threatening to spill molten pig-iron onto the lower ore-dock unless an orbital ship can hover overhead and use its deflector wake to cool the seam long enough for smiths to clamp an iron patch.',
    choices: [
      {
        id: 'cool_crucible_seam',
        label: 'Vent Deflectors Over the Seam',
        preview: '+70 Cr, +6 Glory, -12 Shield, Favour',
        deltas: { credits: 70, glory: 6, hull: 0, shield: -12 },
        flag: 'cinder_cooled_crucible_seven',
        logType: 'favour',
        logTitle: 'Saved Crucible Seven at Cinder Kiln',
        logNote: 'Used shipboard shield wash to chill a cracked smelter jacket before it spilled.',
        outcomeTitle: 'Iron Held in the Mold',
        outcomeText:
          'You nose the Meridian above the blistering vent and cycle your deflector emitters into a wide cooling fan. Superheated slag sparks against your screens, draining your shield banks as foundry smiths dash beneath the wash to bolt iron straps across the fissure. When the seam holds, the forge-master pays a generous hazard bounty and marks your ship welcome at every furnace.'
      },
      {
        id: 'evacuate_ore_clerks',
        label: 'Ferry the Dock Clerks Clear',
        preview: '+30 Cr, +2 Glory, Contract',
        deltas: { credits: 30, glory: 2, hull: 0, shield: 0 },
        flag: 'cinder_evacuated_dock_clerks',
        logType: 'contract',
        logTitle: 'Evacuated Cinder Kiln Ore Dock',
        logNote: 'Air-lifted foundry clerks away from the Crucible Seven spill zone.',
        outcomeTitle: 'Ledger Books Saved',
        outcomeText:
          'Unwilling to scorch your shield emitters over an open furnace, you drop onto the outer apron and pack twenty frightened clerks and their brass ledger cases into your cargo bay. You lift clear just as slag spills across the lower rail-spur, ruining a week’s iron pour. The foundry guild pays a standard ferry fee, though the smiths grumble that the metal could have been saved.'
      }
    ]
  },
  {
    id: 'cinder_slag_pirates',
    planetId: 'cinder_kiln',
    title: 'Ash-Barge Hijackers',
    tag: 'Convoy Defense',
    body:
      'As you prep for departure from Cinder Kiln’s high gantry, bright red distress flares bloom above the outer ore-lane. Two pelagic corsair skiffs have boxed in a slow slag-barge hauling refined tungsten ingots toward Thalassa Spires. The foundry factor offers an immediate salvage warrant if you intercept the raiders, while a cautious trader suggests slipping out behind the smoke plume while the corsairs are busy.',
    choices: [
      {
        id: 'slip_past_smoke',
        label: 'Slip Out Under Ash Cover',
        preview: '+20 Cr, -3 Glory, Grudge',
        deltas: { credits: 20, glory: -3, hull: 0, shield: 0 },
        flag: 'cinder_abandoned_slag_barge',
        logType: 'grudge',
        logTitle: 'Left Slag-Barge to Corsairs',
        logNote: 'Slipped through Cinder Kiln’s ash cloud rather than engaging pelagic corsairs.',
        outcomeTitle: 'Quietly Clear of the Plume',
        outcomeText:
          'You bank the Meridian into the thick volcanic exhaust rising from the northern stacks and throttle smoothly past the fray. Behind you, the corsairs board the helpless barge and strip its tungsten racks before fading into the drift. A passing courier pays twenty credits for your sighting report, yet the foundry crews remember who turned away when the flares went up.'
      },
      {
        id: 'intercept_corsairs',
        label: 'Intercept the Corsair Skiffs',
        preview: '+7 Glory, -8 Hull, Battle, Contract',
        deltas: { credits: 0, glory: 7, hull: -8, shield: 0 },
        flag: 'cinder_intercepted_corsairs',
        logType: 'contract',
        logTitle: 'Engaged Corsairs Over Cinder Kiln',
        logNote: 'Drove the Meridian into the ore-lane to break a corsair ambush on a tungsten barge.',
        outcomeTitle: 'Tungsten and Gunfire',
        outcomeText:
          'You shove the throttles to the stop and dive straight out of the ash cloud with your forward batteries cycling. A stray corsair flak burst clips your port strake as you scatter their formation, forcing them to break off from the wounded barge and turn to meet you. The foundry tower clears the lane and locks your targeting slate onto the hostile wing.',
        startBattle: true
      }
    ]
  },
  {
    id: 'cinder_cinder_alloy',
    planetId: 'cinder_kiln',
    title: 'Tempered Hull Plates',
    tag: 'Smithy Offer',
    body:
      'Master Smith Kaelen waits beside your forward landing skid with a heavy iron wheelbarrow stacked high with dark, quenched kiln-plate forged from dense meteoric ore. He needs a trustworthy charter captain to carry a sealed sample ingot to Orrery Bastion, or else he will weld the surplus armor plates directly onto the Meridian’s ribs at cost so he can test how the alloy endures open-space cold.',
    choices: [
      {
        id: 'weld_kiln_plates',
        label: 'Fit the Experimental Plating',
        preview: '-45 Cr, +2 Glory, +20 Hull, Contract',
        deltas: { credits: -45, glory: 2, hull: 20, shield: 0 },
        flag: 'cinder_fitted_kiln_plates',
        logType: 'contract',
        logTitle: 'Riveted Kiln-Plate Armor',
        logNote: 'Had Master Smith Kaelen weld quenched meteoric plating onto the Meridian’s ribs.',
        outcomeTitle: 'Forged for the Void',
        outcomeText:
          'For three hours the landing apron rings with heavy rivet hammers and arc-torches as Kaelen’s apprentices seam dark, mottled plates along your vulnerable amidships. You pay forty-five credits for the labor and flux, watching your hull gauge climb steadily as the last seam cools. Kaelen pats the warm iron and bids you bring back honest scratches from real void combat.',
      },
      {
        id: 'accept_ingot_dispatch',
        label: 'Carry the Sealed Sample Ingot',
        preview: '+55 Cr, +3 Glory, Contract',
        deltas: { credits: 55, glory: 3, hull: 0, shield: 0 },
        flag: 'cinder_carried_sample_ingot',
        logType: 'contract',
        logTitle: 'Accepted Cinder Kiln Assay Dispatch',
        logNote: 'Took custody of a stamped meteoric alloy sample bound for guild assayers.',
        outcomeTitle: 'A Heavy Waxed Box',
        outcomeText:
          'You lock the velvet-lined iron box inside your captain’s safe and sign Kaelen’s dispatch manifest in neat triplicate. The smith pays half your courier fee up front in stamped foundry scrip, trusting the Meridian’s charter seal to protect his trade secret from prying eyes. Your hull stays as it was, yet your coffers gain welcome weight for the jump ahead.',
      }
    ]
  },

  // =========================================================================
  // ORRERY BASTION (aegis_verge)
  // =========================================================================
  {
    id: 'orrery_watch_rotation',
    planetId: 'orrery_bastion',
    title: 'The Misaligned Astrolabe',
    tag: 'Garrison Audit',
    body:
      'Brass gears groan inside the great clockwork dome of Orrery Bastion, where Watch-Captain Sera finds a troubling three-second drift in the sector’s primary brass astrolabe. Someone on the night shift tampered with the counterweight pins, risking misfired gate jumps across Aegis Verge. Sera quietly asks whether you will lend your ship’s chronometer to recalibrate the dome or sell the discrepancy to a nervous insurance broker.',
    choices: [
      {
        id: 'recalibrate_astrolabe',
        label: 'Sync with Ship Chronometer',
        preview: '+50 Cr, +6 Glory, Favour',
        deltas: { credits: 50, glory: 6, hull: 0, shield: 0 },
        flag: 'orrery_synced_astrolabe',
        logType: 'favour',
        logTitle: 'Calibrated Orrery Astrolabe',
        logNote: 'Lent the Meridian’s precision chronometer to restore Aegis Verge gate timing.',
        outcomeTitle: 'Clockwork True Again',
        outcomeText:
          'Your navigator carries the Meridian’s gimbaled brass chronometer up the narrow spiral iron stair and couples it cleanly to the bastion’s master escapement. Within twenty minutes the heavy pendulum settles back into dead-true rhythm, saving outbound convoys from costly jump drift across the Verge. Watch-Captain Sera signs a formal garrison commendation and awards fifty credits from the bastion’s maintenance chest.'
      },
      {
        id: 'tip_insurance_broker',
        label: 'Alert the Marine Insurers',
        preview: '+95 Cr, -4 Glory, Grudge',
        deltas: { credits: 95, glory: -4, hull: 0, shield: 0 },
        flag: 'orrery_sold_clockwork_tip',
        logType: 'grudge',
        logTitle: 'Profited on Orrery Drift',
        logNote: 'Warned private marine underwriters of gate-clock drift before notifying the garrison.',
        outcomeTitle: 'Quiet Gold in the Arcade',
        outcomeText:
          'Before Sera can seal the watchtower doors, you slip down to the brass arcade and sell the timing anomaly to a syndicate underwriter. He hikes freight premiums within the hour, netting you a hefty finder’s fee before the bastion’s own technicians spot the slipped pin. Sera’s cold stare as you board tells you the garrison will not forget the delay.'
      }
    ]
  },
  {
    id: 'orrery_deserter_skiff',
    planetId: 'orrery_bastion',
    title: 'A Drifting Signal Pinnace',
    tag: 'Patrol Warrant',
    body:
      'Garrison lookouts hail you from the high slate ramparts as a dark signal pinnace coasts silently past the outer bastion rings without running lights or transponder codes. Watch-Captain Sera suspects it carries stolen cipher wheels bound for Aegis Vanguard raiders and offers a formal patrol warrant if you pursue immediately. Alternatively, you can turn over your docking logs and stay clear of a shooting match.',
    choices: [
      {
        id: 'decline_pursuit_warrant',
        label: 'Decline the Pursuit Warrant',
        preview: '+15 Cr, -2 Glory, Contract',
        deltas: { credits: 15, glory: -2, hull: 0, shield: 0 },
        flag: 'orrery_declined_pinnace_pursuit',
        logType: 'contract',
        logTitle: 'Logged Sighting at Orrery Bastion',
        logNote: 'Filed sensor bearings on a suspect pinnace but declined active pursuit.',
        outcomeTitle: 'Safe Behind the Ramparts',
        outcomeText:
          'You transmit your passive radar bearings to the bastion watchtower and keep your heavy docking clamps locked tight. Sera dispatches a slower patrol brig that loses the pinnace behind the outer slate moons, leaving the garrison officers sour over lost cipher keys. You collect a small clerical fee for the sensor tape and prepare for calmer business in the Verge.'
      },
      {
        id: 'pursue_signal_pinnace',
        label: 'Cast Off and Intercept',
        preview: '+8 Glory, -10 Shield, Battle, Contract',
        deltas: { credits: 0, glory: 8, hull: 0, shield: -10 },
        flag: 'orrery_pursued_signal_pinnace',
        logType: 'contract',
        logTitle: 'Pursued Cipher Pinnace at Orrery',
        logNote: 'Accepted Watch-Captain Sera’s warrant to intercept a suspect vessel in the Verge.',
        outcomeTitle: 'Warrant Drawn in Fire',
        outcomeText:
          'You blow the docking bolts and surge clear of the brass ramparts with bright amber patrol beacons flashing along your bow. The suspect pinnace’s armed escort wing rises from behind a slate ridge, raking your forward screens with pulse fire before breaking into attack formation. Sera’s warrant is live on your console—destroy the hostiles and claim the Verge’s lasting gratitude.',
        startBattle: true
      }
    ]
  },
  {
    id: 'orrery_charter_seal',
    planetId: 'orrery_bastion',
    title: 'Tribute of the Verge Wardens',
    tag: 'Charter Renewal',
    body:
      'Every vessel flying a Starfarer’s Charter through Aegis Verge is invited once a season to present its stamped logbook before the Warden’s Brass Table inside the high citadel. Senior Clerk Halcyon offers two formal paths: pay the ceremonial maintenance tithe to fund the outer watch-towers, or submit your ship’s gunnery and cargo records for a merit audit that waives the fee if your standing holds.',
    choices: [
      {
        id: 'pay_warden_tithe',
        label: 'Pay the Watch-Tower Tithe',
        preview: '-40 Cr, +4 Glory, +12 Shield, Favour',
        deltas: { credits: -40, glory: 4, hull: 0, shield: 12 },
        flag: 'orrery_paid_warden_tithe',
        logType: 'favour',
        logTitle: 'Tithed to the Verge Wardens',
        logNote: 'Contributed forty credits to Orrery Bastion’s watch-tower upkeep and capacitor banks.',
        outcomeTitle: 'Shields Topped at the Gate',
        outcomeText:
          'You lay forty silver credits beside the brass scales and sign the seasonal garrison roll in neat, steady, unhurried ink. Pleased by your promptness, the wardens invite your ship to couple onto the bastion’s high-voltage umbilical for a complimentary shield overcharge. As you depart, the brass lanterns along the high parapet dip in formal salute to a faithful charter holder.'
      },
      {
        id: 'demand_merit_audit',
        label: 'Claim Merit Audit Exemption',
        preview: '+35 Cr, +3 Glory, Contract',
        deltas: { credits: 35, glory: 3, hull: 0, shield: 0 },
        flag: 'orrery_passed_merit_audit',
        logType: 'contract',
        logTitle: 'Cleared Verge Merit Audit',
        logNote: 'Presented the Meridian’s charter logs to waive the seasonal bastion tithe.',
        outcomeTitle: 'Ink Weighs as Much as Silver',
        outcomeText:
          'You spread your stamped logbook across the Brass Table and cite clause seven of the Starfarer’s Charter in full. Clerk Halcyon adjusts his brass spectacles, verifies every dockyard seal page by page, and reluctantly stamps your exemption—even refunding a small transit deposit from your last gate passage. The wardens respect a captain who knows the exact letter of the law.'
      }
    ]
  },

  // =========================================================================
  // NACRE HOLLOW (aegis_verge)
  // =========================================================================
  {
    id: 'nacre_echo_vault',
    planetId: 'nacre_hollow',
    title: 'Resonance in the Pearl Vault',
    tag: 'Archive Request',
    body:
      'Inside the iridescent caverns of Nacre Hollow, acoustic archivists tend miles of spiral pearl-stone shelves that hum softly with recorded star-songs and ancient navigation chants. A deep tremor from the outer crust has cracked a load-bearing ceiling rib high above the oldest vault, and the head archivist begs for your ship’s harmonic dampeners to stabilize the cavern walls while masons pour lime-grout into the widening split.',
    choices: [
      {
        id: 'run_harmonic_dampeners',
        label: 'Project Shield Harmonics',
        preview: '+45 Cr, +6 Glory, -10 Shield, Favour',
        deltas: { credits: 45, glory: 6, hull: 0, shield: -10 },
        flag: 'nacre_stabilized_pearl_vault',
        logType: 'favour',
        logTitle: 'Saved the Nacre Pearl Vault',
        logNote: 'Used shipboard deflector harmonics to quiet cavern tremors while masons sealed the arch.',
        outcomeTitle: 'Silence in the Iridescent Arch',
        outcomeText:
          'You hover at the cavern throat and tune your shield emitters to counter the low-frequency rumble rolling through the stone. Your capacitor banks groan under the strain, yet the pearl shelves stop trembling long enough for the masons to key the arch. The archivists press a pouch of pearl-silver into your hand and weave your ship’s name into their evening chant.'
      },
      {
        id: 'salvage_loose_tablets',
        label: 'Cart Out Loose Pearl Tablets',
        preview: '+85 Cr, -3 Glory, Grudge',
        deltas: { credits: 85, glory: -3, hull: 0, shield: 0 },
        flag: 'nacre_bought_fallen_tablets',
        logType: 'grudge',
        logTitle: 'Bought Fallen Nacre Tablets',
        logNote: 'Purchased cracked pearl-stone records from the outer vault rather than bracing the arch.',
        outcomeTitle: 'Shards in the Cargo Hold',
        outcomeText:
          'Seeing the arch already shedding dust, you offer hard coin to salvage two crates of fallen pearl-stone tablets before the shelf collapses entirely. The archivists weep as half an alcove crumbles into chalk, though your rare-antiquities buyer at the cavern mouth pays handsomely for the surviving fragments. You lift off with full coffers and cold stares following from the spore-lamps.'
      }
    ]
  },
  {
    id: 'nacre_smuggler_cove',
    planetId: 'nacre_hollow',
    title: 'Lanterns in the Lower Grotto',
    tag: 'Contraband Tip',
    body:
      'While your crew refills freshwater tanks from a subterranean spring, a hooded diver beckons from behind a stalagmite curtain. She knows of a sunken pirate cache wedged in the lower grotto—crates of untraceable hull patches and copper wire left by a wrecked vanguard scout. She wants half the take to guide your skiff in, or you can alert the cavern wardens to claim the official reward.',
    choices: [
      {
        id: 'dive_sunken_cache',
        label: 'Split the Grotto Cache',
        preview: '+40 Cr, +1 Glory, +15 Hull, Contract',
        deltas: { credits: 40, glory: 1, hull: 15, shield: 0 },
        flag: 'nacre_raided_grotto_cache',
        logType: 'contract',
        logTitle: 'Recovered Nacre Grotto Cache',
        logNote: 'Guided a salvage skiff into the lower cavern to recover hull patches and silver coin.',
        outcomeTitle: 'Treasure Beneath the Spore-Lamps',
        outcomeText:
          'Your bosun takes the skiff down through glowing turquoise pools and grapples two waterproof chests out of the silt. Inside lie fresh copper busbars, naval hull patches, and a heavy sack of stamped coins. You pay the diver her promised share, bolt the spare patches onto the Meridian’s bruised ribs, and slip out of the grotto without waking a single warden.'
      },
      {
        id: 'alert_cavern_wardens',
        label: 'Turn In the Cache Coordinates',
        preview: '+55 Cr, +5 Glory, Favour',
        deltas: { credits: 55, glory: 5, hull: 0, shield: 0 },
        flag: 'nacre_reported_grotto_cache',
        logType: 'favour',
        logTitle: 'Secured Nacre Grotto Cache',
        logNote: 'Handed over hidden pirate cache bearings to the Nacre Hollow cavern wardens.',
        outcomeTitle: 'Clean Waters Kept',
        outcomeText:
          'You memorize the grotto landmarks and walk straight to the warden’s bell-post above the cool subterranean freshwater spring. Armed divers recover the vanguard cache before nightfall, seizing encoded signal flares that could have guided raiders straight into the hollow. The wardens pay a clean fifty-five credit bounty and enter your ship’s name into the cavern’s permanent roll of trusted captains.'
      }
    ]
  },
  {
    id: 'nacre_choir_tribute',
    planetId: 'nacre_hollow',
    title: 'The Glass-Reed Canticle',
    tag: 'Cultural Patronage',
    body:
      'Once every orbit, the blind musicians of Nacre Hollow gather beneath the great stalactite organ to perform the traditional Glass-Reed Canticle for departing starfarer crews. Their elder asks whether the Meridian will sponsor fresh silver reeds for the coming winter season, or carry a crate of fragile crystal tuning forks to the music conservatory at Vespera Anchorage on your next return run across the sector.',
    choices: [
      {
        id: 'sponsor_silver_reeds',
        label: 'Fund the Silver Organ Reeds',
        preview: '-35 Cr, +6 Glory, +10 Shield, Favour',
        deltas: { credits: -35, glory: 6, hull: 0, shield: 10 },
        flag: 'nacre_sponsored_silver_reeds',
        logType: 'favour',
        logTitle: 'Patron of the Nacre Choir',
        logNote: 'Funded new silver organ reeds for the blind musicians of Nacre Hollow.',
        outcomeTitle: 'Music Through the Stone',
        outcomeText:
          'You count out thirty-five credits onto the elder’s velvet cloth and stay to hear the evening rehearsal echo softly through the tall pearlescent vault. Before you board, the cavern’s acoustic engineers repay your kindness by tuning your ship’s shield harmonics to match the hollow’s clear, steady resonance, adding welcome extra charge to your deflector banks for the dark road ahead.'
      },
      {
        id: 'carry_tuning_forks',
        label: 'Courier the Crystal Forks',
        preview: '+50 Cr, +3 Glory, Contract',
        deltas: { credits: 50, glory: 3, hull: 0, shield: 0 },
        flag: 'nacre_couriered_tuning_forks',
        logType: 'contract',
        logTitle: 'Contracted Nacre Instrument Freight',
        logNote: 'Accepted delicate crystal tuning forks for insured transit across the sector.',
        outcomeTitle: 'Fragile Freight Secured',
        outcomeText:
          'Your crew packs the velvet-lined case of crystal tuning forks inside the captain’s cabin, suspended in taut hemp slings to absorb jump vibration and landing shock. The elder pays fifty credits in advance courier scrip and seals your manifest with a gleaming pearl-wax stamp. Though your shields gain no extra tuning, the Meridian’s strongbox feels noticeably heavier for the voyage.'
      }
    ]
  }
];

export function getEncountersForPlanet(planetId) {
  return ENCOUNTERS.filter((enc) => enc.planetId === planetId);
}

export function getEncounterById(id) {
  return ENCOUNTERS.find((enc) => enc.id === id) || null;
}
