// The rules for building a team name. Nothing in this file touches the page,
// which is what makes it easy to test (see tests/generator.test.js).
//
// A team is a small object:
//   { brands: ['greggs', 'hsbc'], style: 'f1-team', livery: 3 }
// Everything else (the name, the press release, the share link) is worked out from it.

import { BRANDS, BRANDS_BY_ID } from './brands.js';

export const MAX_SPONSORS = 6;
export const LIVERY_COUNT = 8;
export const REGIONS = ['all', 'us', 'uk', 'au', 'dotcom'];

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
  return { brands, style: pickStyle(random), livery: pick(liveries, random) };
}

/** Adds or removes one sponsor and leaves everything else alone. Held sponsors go last. */
export function resizeTeam(team, change, { held = [], ...options } = {}) {
  let { brands } = team;
  if (change < 0) {
    const loose = brands.findLastIndex((id) => !held.includes(id));
    brands = brands.toSpliced(loose === -1 ? brands.length - 1 : loose, 1);
  }
  const count = brands.length + (change > 0 ? 1 : 0);
  return { ...team, brands: generateTeam({ ...options, count, keep: { ...brands } }).brands };
}

/** Splits a team's name into pieces, so the page can tell sponsors from filler words. */
export function nameParts(team) {
  const { before, after } = STYLES[team.style];
  const word = (text) => (text ? [{ type: 'word', text }] : []);
  const sponsors = team.brands.map((id) => ({ type: 'sponsor', id, text: BRANDS_BY_ID.get(id).name }));
  return [...word(before), ...sponsors, ...word(after)];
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
    Number.isInteger(livery) && livery >= 0 && livery < LIVERY_COUNT;
  return valid ? { brands, style, livery } : null;
}
