import test from 'node:test';
import assert from 'node:assert/strict';
import { BRANDS, BRANDS_BY_ID } from '../js/brands.js';
import {
  generateTeam, MAX_SPONSORS, nameParts, REGIONS, STYLES, teamFromQuery, teamName, teamToQuery,
} from '../js/generator.js';
import { LIVERIES } from '../js/car.js';
import { LIVERY_COUNT } from '../js/generator.js';

// Same "random" numbers every run, so a failure can be repeated.
function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function manyTeams(options, runs = 300) {
  const random = seededRandom(42);
  return Array.from({ length: runs }, () => generateTeam({ ...options, random }));
}

test('no brand is listed twice', () => {
  const ids = BRANDS.map((brand) => brand.id);
  const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(repeated, []);
});

test('every region and length gives the right number of different sponsors', () => {
  for (const region of REGIONS) {
    for (let count = 1; count <= MAX_SPONSORS; count++) {
      for (const team of manyTeams({ region, count }, 100)) {
        assert.equal(team.brands.length, count);
        assert.equal(new Set(team.brands).size, count);
        assert.ok(count >= STYLES[team.style].min);
      }
    }
  }
});

test('a country only uses its own brands and global ones', () => {
  for (const team of manyTeams({ region: 'uk' })) {
    for (const id of team.brands) assert.ok(['uk', 'global'].includes(BRANDS_BY_ID.get(id).region));
  }
});

test('sponsors in a name come from different categories', () => {
  for (const region of REGIONS) {
    for (const team of manyTeams({ region, count: 3 })) {
      const categories = team.brands.map((id) => BRANDS_BY_ID.get(id).category);
      assert.equal(new Set(categories).size, 3);
    }
  }
});

test('recently used sponsors are avoided', () => {
  const recent = ['greggs', 'tesco', 'hsbc'];
  for (const team of manyTeams({ region: 'uk', recent })) {
    assert.ok(!team.brands.some((id) => recent.includes(id)));
  }
});

test('kept sponsors stay in place', () => {
  for (const team of manyTeams({ count: 4, keep: { 2: 'greggs' } })) {
    assert.equal(team.brands[2], 'greggs');
  }
});

test('kept sponsors survive a shorter name', () => {
  for (const team of manyTeams({ count: 1, keep: { 0: 'tesco', 5: 'greggs' } }, 20)) {
    assert.deepEqual(team.brands, ['tesco', 'greggs']);
  }
});

test('names follow the pattern of their style', () => {
  const name = (style) => teamName({ brands: ['greggs', 'hsbc', 'nandos'], style, livery: 0 });
  assert.equal(name('f1-team'), 'Greggs HSBC Nando’s F1 Team');
  assert.equal(name('scuderia'), 'Scuderia Greggs HSBC Nando’s');
  assert.equal(name('team-in-middle'), 'Greggs F1 Team HSBC Nando’s');
  assert.equal(name('racing-in-middle'), 'Greggs Racing HSBC Nando’s F1 Team');
});

test('every sponsor appears exactly once in the name', () => {
  for (const team of manyTeams({ count: 5 })) {
    const shown = nameParts(team).filter((part) => part.type === 'sponsor').map((part) => part.id);
    assert.deepEqual(shown.sort(), [...team.brands].sort());
  }
});

test('a share link brings back the same team', () => {
  for (const team of manyTeams({ count: 4 })) assert.deepEqual(teamFromQuery(teamToQuery(team)), team);
});

test('broken share links are ignored', () => {
  for (const query of [
    '', '?team=', '?team=not-a-brand&style=racing&livery=1', '?team=greggs&style=nope&livery=1',
    '?team=greggs&style=constructor&livery=1', '?team=greggs&style=racing', '?team=greggs&style=racing&livery=99',
    '?team=greggs.greggs&style=racing&livery=1', '?team=greggs&style=team-in-middle&livery=1',
  ]) assert.equal(teamFromQuery(query), null, query);
});

test('there is a set of car colors for every livery number', () => {
  assert.equal(LIVERIES.length, LIVERY_COUNT);
});
