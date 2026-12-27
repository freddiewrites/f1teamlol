// The rules for building a team name. Nothing in this file touches the page,
// which is what makes it easy to test (see tests/generator.test.js).
//
// A team is a small object:
//   { brands: ['greggs', 'hsbc'], style: 'f1-team', region: 'uk' }
// Everything else (the name, the email, the share link) is worked out from it.

import { BRANDS, BRANDS_BY_ID, slugify } from './brands.js';

export const MAX_SPONSORS = 6;
export const REGIONS = ['all', 'us', 'uk', 'eu', 'au', 'jp', 'valley', 'dotcom', 'bust'];

// Regions that have gone, and where their old links go now.
const RENAMED_REGIONS = { yc: 'valley', de: 'eu' };

// These are themes more than places, so they never get a global sponsor mixed in.
const THEMES = ['valley', 'dotcom', 'bust'];

// These all sound like tech, so they share one place in a name: "Greggs HSBC Slack" and never
// "Slack Nvidia Reddit". The two tech themes are the exception, because there it's the whole point.
const TECH = ['tech', 'software', 'social', 'internet', 'websites', 'search', 'ai', 'science'];
const TECH_THEMES = ['valley', 'dotcom'];

// How often each kind of sponsor comes up. A higher weight comes up more often, however many
// brands are in its list. The everyday ones are the funniest, so they lead.
const WEIGHTS = {
  food: 5, shops: 4, home: 4, money: 4, travel: 3, tech: 2, media: 2, business: 2, delivery: 2, toys: 1,
};

// Longer names always get at least one of these, so there's something silly next to the serious ones.
const EVERYDAY = ['food', 'shops', 'home', 'toys'];

// How often Worldwide insists on a brand that's known everywhere.
const WELL_KNOWN = 0.4;

// Every name starts with "Scuderia", ends with "Racing" or "F1 Team", or does both.
// Sponsors always sit together in between. A higher weight comes up more often.
export const STYLES = {
  'f1-team': { weight: 6, before: '', after: 'F1 Team' },
  racing: { weight: 4, before: '', after: 'Racing' },
  scuderia: { weight: 3, before: 'Scuderia', after: '' },
  'scuderia-racing': { weight: 2, before: 'Scuderia', after: 'Racing' },
  'scuderia-f1-team': { weight: 2, before: 'Scuderia', after: 'F1 Team' },
  'racing-f1-team': { weight: 1, before: '', after: 'Racing F1 Team' },
};

const pick = (list, random) => list[Math.floor(random() * list.length)];

function pickStyle(random) {
  // Put each style in the hat as many times as its weight, then draw one.
  const hat = Object.entries(STYLES).flatMap(([id, style]) => Array(style.weight).fill(id));
  return pick(hat, random);
}

/** What kind of sponsor this is. All the tech ones count as the same kind, except in a tech theme. */
const kindOf = (brand, region) =>
  TECH.includes(brand.category) && !TECH_THEMES.includes(region) ? 'tech' : brand.category;

/** Draws a kind of sponsor first, then a brand of that kind. That way long lists don't win. */
function pickByKind(candidates, region, random) {
  const kinds = {};
  for (const brand of candidates) (kinds[kindOf(brand, region)] ??= []).push(brand);
  // A kind with only a brand or two left gets fewer tickets, so those brands don't keep coming back.
  const hat = Object.entries(kinds).flatMap(([kind, brands]) =>
    Array(Math.min(WEIGHTS[kind] ?? WEIGHTS.tech, Math.ceil(brands.length / 3))).fill(kind),
  );
  return pick(kinds[pick(hat, random)], random);
}

function pickBrand({ region, used, size, recent, random }) {
  const usedKinds = new Set(used.map((id) => kindOf(BRANDS_BY_ID.get(id), region)));
  const available = BRANDS.filter((brand) => !used.includes(brand.id) && !brand.regions.includes('retired'));

  // Countries use mostly local brands, with the odd global one thrown in. Themes only use their own.
  const allowGlobal = !THEMES.includes(region) && random() >= 0.8;
  const wantWellKnown = region === 'all' && random() < WELL_KNOWN;
  const inRegion = (brand) =>
    region === 'all' || brand.regions.includes(region) || (allowGlobal && brand.regions.includes('global'));

  // The last sponsor has to be an everyday one if none of the others are, except in a tech theme.
  const isLast = size > 1 && used.length === size - 1 && !TECH_THEMES.includes(region);
  const needsEveryday = isLast && !EVERYDAY.some((kind) => usedKinds.has(kind));

  const isFresh = (brand) => !recent.includes(brand.id);
  const isDifferent = (brand) => !usedKinds.has(kindOf(brand, region));
  const isFunny = (brand) =>
    (!wantWellKnown || brand.regions.includes('global')) && (!needsEveryday || EVERYDAY.includes(brand.category));

  // Try the strictest rules first, and relax them if nothing fits.
  const attempts = [
    (brand) => inRegion(brand) && isDifferent(brand) && isFresh(brand) && isFunny(brand),
    (brand) => inRegion(brand) && isDifferent(brand) && isFresh(brand),
    (brand) => inRegion(brand) && isDifferent(brand),
    inRegion,
  ];
  for (const rule of attempts) {
    const candidates = available.filter(rule);
    if (candidates.length) return pickByKind(candidates, region, random).id;
  }
  throw new Error(`No brands left for region "${region}"`);
}

/**
 * Makes a new team.
 *
 * keep    sponsors to hold on to, as { position: brandId }
 * recent  brand ids to avoid because they were just used
 * random  a function like Math.random; the tests pass in a predictable one
 */
export function generateTeam({
  region = 'all',
  count = 3,
  keep = {},
  recent = [],
  random = Math.random,
} = {}) {
  const kept = Object.entries(keep).map(([position, id]) => [Number(position), id]);
  const size = Math.min(MAX_SPONSORS, Math.max(1, count, kept.length));
  const brands = Array(size).fill(null);

  // Kept sponsors go back where they were, or in the first gap if that spot has gone.
  for (const [position, id] of kept) {
    const spot = position < size && brands[position] === null ? position : brands.indexOf(null);
    brands[spot] = id;
  }
  for (let i = 0; i < size; i++) {
    brands[i] ??= pickBrand({ region, used: brands.filter(Boolean), size, recent, random });
  }

  return { brands, style: pickStyle(random), region };
}

/** Which sponsor goes when the name gets shorter: the last one you're not keeping, or just the last one. */
export function leavingPosition(brands, held) {
  const loose = brands.findLastIndex((id) => !held.includes(id));
  return loose === -1 ? brands.length - 1 : loose;
}

/** The next team after this one. Held sponsors stay and all the others are new. change can be 1 or -1 to add or remove one. */
export function nextTeam(team, { change = 0, held = [], ...options } = {}) {
  const brands = change < 0 ? team.brands.toSpliced(leavingPosition(team.brands, held), 1) : team.brands;
  const keep = Object.fromEntries([...brands.entries()].filter(([, id]) => held.includes(id)));
  return generateTeam({ ...options, count: brands.length + Math.max(0, change), keep });
}

/** Splits a team's name into pieces, so the page can tell sponsors from filler words. */
export function nameParts(team) {
  const { before, after } = STYLES[team.style];
  const word = (text) => (text ? [{ type: 'word', text }] : []);
  const sponsors = team.brands.map((id) => ({ type: 'sponsor', id, text: BRANDS_BY_ID.get(id).name }));
  return [...word(before), ...sponsors, ...word(after)];
}

export const teamName = (team) => nameParts(team).map((part) => part.text).join(' ');

/**
 * Turns a team into the end of a web address, so a link brings back the same team.
 * It reads like the name: "?scuderia-greggs-hsbc-racing", then "&region=uk" if you chose one.
 */
export function teamToQuery(team) {
  const { before, after } = STYLES[team.style];
  const name = [slugify(before), ...team.brands, slugify(after)].filter(Boolean).join('-');
  return `?${name}${team.region === 'all' ? '' : `&region=${team.region}`}`;
}

/** Finds the brands in "burger-king-hsbc". Returns null if any part of it isn't a brand. */
function brandsFromSlug(slug) {
  const brands = [];
  let rest = slug;
  while (rest) {
    // No brand's id is the start of another's (there's a test for that), so only one can match.
    const brand = BRANDS.find(({ id }) => rest === id || rest.startsWith(`${id}-`));
    if (!brand) return null;
    brands.push(brand.id);
    rest = rest.slice(brand.id.length + 1);
  }
  return brands;
}

/** Finds the team in "scuderia-greggs-hsbc-racing" by trying each style until one fits. */
function teamFromSlug(slug) {
  for (const [style, { before, after }] of Object.entries(STYLES)) {
    const start = before && `${slugify(before)}-`;
    const end = after && `-${slugify(after)}`;
    if (slug.length <= start.length + end.length || !slug.startsWith(start) || !slug.endsWith(end)) continue;
    const brands = brandsFromSlug(slug.slice(start.length, slug.length - end.length));
    if (brands) return { brands, style };
  }
  return null;
}

/** The reverse of teamToQuery. Returns null if the link is broken or a brand has been removed. */
export function teamFromQuery(query) {
  const params = new URLSearchParams(query);
  // The first links looked like "?team=greggs.hsbc&style=racing". They still work.
  const team = params.has('team')
    ? { brands: params.get('team').split('.'), style: params.get('style') ?? '' }
    : teamFromSlug([...params.keys()][0]?.toLowerCase() ?? '');
  const asked = params.get('region');
  const region = REGIONS.find((name) => name === asked || name === RENAMED_REGIONS[asked]) ?? 'all';

  const valid =
    team &&
    team.brands.length <= MAX_SPONSORS &&
    new Set(team.brands).size === team.brands.length &&
    team.brands.every((id) => BRANDS_BY_ID.has(id)) &&
    Object.hasOwn(STYLES, team.style);
  return valid ? { ...team, region } : null;
}
