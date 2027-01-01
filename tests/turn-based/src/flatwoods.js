// Pine flatwoods, stored as data so other ecosystems can be added later.
// Populations are an index: 100 is a typical healthy size for that species.
// All numbers are game-balance values, not field measurements.

export const SEASONS = ['Winter', 'Spring', 'Summer', 'Fall'];

// energy: energy held at population 100. Eaters can use 10% of it.
// grow:   fastest normal growth per season.   cap: crowding limit.
// diet:   what it eats, with preference weights.
// browse: how much feeding harms the plant (eating acorns costs an oak little).
// hit:    share lost in a full-strength event (before strength is applied).
export const SPECIES = {
  pine: {
    name: 'Pine', niche: 'producer', start: 90, energy: 400, grow: 0.12, cap: 115,
    litter: 4.5, fuel: 1.6, browse: 0.2, hit: { hurricane: 0.65, flood: 0.05, drought: 0.2 },
  },
  wiregrass: {
    name: 'Wiregrass', niche: 'producer', start: 85, energy: 470, grow: 0.5, cap: 130,
    litter: 3, fuel: 0.6, groundcover: true, hit: { hurricane: 0.1, flood: 0.45, drought: 0.65 },
  },
  yaupon: {
    name: 'Yaupon', niche: 'producer', start: 65, energy: 250, grow: 0.3, cap: 190,
    litter: 2.5, fuel: 2.6, shade: 1, hit: { hurricane: 0.1, flood: 0.1, drought: 0.2 },
  },
  pea: {
    name: 'Partridge Pea', niche: 'producer', energy: 120, grow: 0.6, cap: 120,
    litter: 1, fuel: 0.2, groundcover: true, fixesNitrogen: 0.8,
    hit: { hurricane: 0.2, flood: 0.55, drought: 0.25 },
  },
  oak: {
    name: 'Oak', niche: 'producer', energy: 220, grow: 0.3, cap: 130,
    litter: 2.5, fuel: 0.7, shade: 0.5, browse: 0.2, hit: { hurricane: 0.55, flood: 0.1, drought: 0.1 },
  },
  grasshopper: {
    name: 'Grasshopper', niche: 'primary consumer', start: 60, energy: 14, grow: 0.7, cap: 170,
    diet: { wiregrass: 0.8, pea: 0.8 }, hit: { hurricane: 0.6, flood: 0.75, drought: 0.15 },
  },
  mouse: {
    name: 'Mouse', niche: 'primary consumer', start: 65, energy: 22, grow: 0.95, cap: 170,
    diet: { wiregrass: 1, pea: 1, oak: 1, yaupon: 0.3 },
    hit: { hurricane: 0.3, flood: 0.8, drought: 0.45 },
  },
  deer: {
    name: 'Deer', niche: 'primary consumer', start: 60, energy: 26, grow: 0.22, cap: 200,
    diet: { pea: 1, yaupon: 0.6, wiregrass: 0.5, oak: 0.8 },
    hit: { hurricane: 0.3, flood: 0.15, drought: 0.45 },
  },
  squirrel: {
    name: 'Squirrel', niche: 'primary consumer', energy: 12, grow: 0.5, cap: 150,
    diet: { oak: 1, pine: 0.03 }, hit: { hurricane: 0.65, flood: 0.05, drought: 0.15 },
  },
  toad: {
    name: 'Toad', niche: 'insect eater', energy: 1.1, grow: 0.5, cap: 140,
    diet: { grasshopper: 1, fly: 1 }, hit: { hurricane: 0.15, flood: 0.05, drought: 0.7 },
  },
  ratsnake: {
    name: 'Rat Snake', niche: 'predator', start: 60, energy: 1.2, grow: 0.35, cap: 140,
    diet: { mouse: 1, squirrel: 0.8 }, hit: { hurricane: 0.5, flood: 0.4, drought: 0.2 },
  },
  coyote: {
    name: 'Coyote', niche: 'predator', energy: 1.4, grow: 0.3, cap: 130,
    diet: { mouse: 0.5, squirrel: 0.5, deer: 1 }, hit: { hurricane: 0.1, flood: 0.2, drought: 0.2 },
  },
  fungus: {
    name: 'Fungus', niche: 'decomposer', start: 70, grow: 0.4, cap: 95,
    decay: 0.115, hit: { hurricane: 0.05, flood: 0.45, drought: 0.75 },
  },
  earthworm: {
    name: 'Earthworm', niche: 'decomposer', grow: 0.4, cap: 130,
    decay: 0.13, hit: { hurricane: 0.1, flood: 0.8, drought: 0.5 },
  },
  fly: {
    name: 'Fly', niche: 'decomposer', energy: 9, grow: 0.7, cap: 140,
    decay: 0.08, hit: { hurricane: 0.6, flood: 0.05, drought: 0.15 },
  },
  vulture: {
    name: 'Vulture', niche: 'scavenger', grow: 0.35, cap: 120,
    carrion: true, hit: { hurricane: 0.4, flood: 0.05, drought: 0.05 },
  },
};

export const NICHES = [...new Set(Object.values(SPECIES).map((s) => s.niche))];

export const RULES = {
  turns: 20,
  minHealthy: 40,        // below this a species does not count
  smallBelow: 50,        // small populations grow more slowly
  lostBelow: 6,          // below this a species is gone
  introducedAt: 32,      // starting size of an introduced species
  settleSeasons: 2,
  burnRest: 4,           // seasons groundcover needs between fires
  delicateHit: 1.5,      // delicate species lose this much more in events
  maxNormalChange: 0.35, // most a population can change in a normal season
  income: 1,
  actionsPerSeason: 4,
  costs: { introduce: 2, burn: 1, thin: 1, fertilize: 1, reduce: 1 },
  recoveryFloor: 60,     // species that were already failing need to do better than before
  strength: { minor: 0.35, moderate: 0.65, major: 1 },
  seasonGrowth: [0.4, 1.3, 1.1, 0.8],
  start: { soil: 38, plantN: 1, animalN: 1, deadMatter: 45, fuel: 34, freedom: 2 },
  soilBand: [28, 52],    // healthy soil nitrogen: low on purpose
  tissueBand: [0.8, 1.25],
};
