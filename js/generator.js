// The rules for building a team name. Nothing in this file touches the page,
// which is what makes it easy to test (see tests/generator.test.js).
//
// A team is a small object:
//   { brands: ['greggs', 'hsbc'], style: 'f1-team', region: 'uk' }
// Everything else (the name, the email, the share link) is worked out from it.

import { BRANDS, BRANDS_BY_ID, slugify } from './brands.js';

export const MAX_SPONSORS = 6;
export const REGIONS = ['all', 'us', 'uk', 'au', 'de', 'jp', 'valley', 'yc', 'dotcom', 'bust'];

// These are themes more than places, so they never get a global sponsor mixed in.
const THEMES = ['valley', 'yc', 'dotcom', 'bust'];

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

function pickBrand({ region, used, recent, random }) {
  const usedCategories = new Set(used.map((id) => BRANDS_BY_ID.get(id).category));
  const available = BRANDS.filter((brand) => !used.includes(brand.id));

  // Mostly local brands, with the odd global one thrown in.
  const wantLocal = THEMES.includes(region) || random() < 0.8;
  const inRegion = (brand) =>
    region === 'all' || brand.regions.includes(region) || (!wantLocal && brand.regions.includes('global'));
  const isFresh = (brand) => !recent.includes(brand.id);
  const isDifferent = (brand) => !usedCategories.has(brand.category);

  // Try the strictest rules first, and relax them if nothing fits.
  const attempts = [
    (brand) => inRegion(brand) && isFresh(brand) && isDifferent(brand),
    (brand) => inRegion(brand) && isDifferent(brand),
    inRegion,
  ];
  for (const rule of attempts) {
    const candidates = available.filter(rule);
    if (candidates.length) return pick(candidates, random).id;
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
    brands[i] ??= pickBrand({ region, used: brands.filter(Boolean), recent, random });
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
  const region = REGIONS.find((name) => name === params.get('region')) ?? 'all';

  const valid =
    team &&
    team.brands.length <= MAX_SPONSORS &&
    new Set(team.brands).size === team.brands.length &&
    team.brands.every((id) => BRANDS_BY_ID.has(id)) &&
    Object.hasOwn(STYLES, team.style);
  return valid ? { ...team, region } : null;
}
