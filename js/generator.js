// The rules for building a team name. Nothing in this file touches the page,
// which is what makes it easy to test (see tests/generator.test.js).
//
// A team is a small object:
//   { brands: ['greggs', 'hsbc'], style: 'f1-team', livery: 3 }
// Everything else (the name, the car, the share link) is worked out from it.

import { BRANDS, BRANDS_BY_ID } from './brands.js';

export const MAX_SPONSORS = 6;
export const LIVERY_COUNT = 8;
export const REGIONS = ['all', 'us', 'uk', 'au', 'dotcom'];

// How real teams arrange their sponsors. Numbers are sponsor positions, "rest"
// means every sponsor not already placed, and anything else is printed as is.
// A higher weight means the style comes up more often.
export const STYLES = {
  'f1-team': { weight: 6, min: 1, parts: ['rest', 'F1 Team'] }, // McLaren Mastercard F1 Team
  'formula-one': { weight: 3, min: 1, parts: ['rest', 'Formula One Team'] }, // Aston Martin Aramco Formula One Team
  racing: { weight: 2, min: 1, parts: ['rest', 'Racing'] }, // Oracle Red Bull Racing
  scuderia: { weight: 2, min: 1, parts: ['Scuderia', 'rest'] }, // Scuderia Ferrari HP
  'team-in-middle': { weight: 2, min: 2, parts: [0, 'F1 Team', 'rest'] }, // Stake F1 Team Kick Sauber
  'racing-in-middle': { weight: 2, min: 2, parts: [0, 'Racing', 'rest', 'F1 Team'] }, // Gucci Racing Alpine Formula One Team
};

const pick = (list, random) => list[Math.floor(random() * list.length)];

function pickStyle(sponsorCount, random) {
  // Put each style in the hat as many times as its weight, then draw one.
  const hat = Object.entries(STYLES)
    .filter(([, style]) => sponsorCount >= style.min)
    .flatMap(([id, style]) => Array(style.weight).fill(id));
  return pick(hat, random);
}

function pickBrand({ region, used, recent, random }) {
  const usedCategories = new Set(used.map((id) => BRANDS_BY_ID.get(id).category));
  const available = BRANDS.filter((brand) => !used.includes(brand.id));

  // Mostly local brands, with the odd global one thrown in.
  const wantLocal = region === 'dotcom' || random() < 0.8;
  const inRegion = (brand) =>
    region === 'all' || brand.region === region || (!wantLocal && brand.region === 'global');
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
  avoidLivery = null,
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

  const liveries = [...Array(LIVERY_COUNT).keys()].filter((n) => n !== avoidLivery);
  return { brands, style: pickStyle(size, random), livery: pick(liveries, random) };
}

/** Splits a team into pieces, so the page can tell sponsors from filler words. */
export function nameParts(team) {
  const placed = STYLES[team.style].parts.filter((part) => typeof part === 'number');
  const sponsor = (position) => {
    const { id, name } = BRANDS_BY_ID.get(team.brands[position]);
    return { type: 'sponsor', id, position, text: name };
  };
  return STYLES[team.style].parts.flatMap((part) => {
    if (part === 'rest') {
      return [...team.brands.keys()].filter((n) => !placed.includes(n)).map(sponsor);
    }
    return typeof part === 'number' ? [sponsor(part)] : [{ type: 'word', text: part }];
  });
}

export const teamName = (team) => nameParts(team).map((part) => part.text).join(' ');

/** Turns a team into the end of a web address, so a link brings back the same team. */
export function teamToQuery(team) {
  return `?team=${team.brands.join('.')}&style=${team.style}&livery=${team.livery}`;
}

/** The reverse of teamToQuery. Returns null if the link is broken or a brand has been removed. */
export function teamFromQuery(query) {
  const params = new URLSearchParams(query);
  const brands = (params.get('team') ?? '').split('.');
  const style = params.get('style');
  const livery = Number(params.get('livery') ?? NaN);

  const valid =
    brands.length <= MAX_SPONSORS &&
    new Set(brands).size === brands.length &&
    brands.every((id) => BRANDS_BY_ID.has(id)) &&
    Object.hasOwn(STYLES, style ?? '') &&
    brands.length >= STYLES[style].min &&
    Number.isInteger(livery) && livery >= 0 && livery < LIVERY_COUNT;
  return valid ? { brands, style, livery } : null;
}
