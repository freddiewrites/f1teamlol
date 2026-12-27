import test from 'node:test';
import assert from 'node:assert/strict';
import { BRANDS, BRANDS_BY_ID } from '../js/brands.js';
import {
  generateTeam, MAX_SPONSORS, nameParts, nextTeam, REGIONS, STYLES, teamFromQuery, teamName, teamToQuery,
} from '../js/generator.js';
import { AVOID_ALONE, AVOID_ANYWHERE, badgeFor, isUnfortunate, shortCode } from '../js/abbreviations.js';
import { NOTES, noteFromQuery, randomNote, releaseAsText, writeRelease } from '../js/release.js';
import { randomSmallPrint, SMALL_PRINT } from '../js/image.js';
import { keystrokes, LONGEST_TYPING } from '../js/typing.js';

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
      }
    }
  }
});

test('a country only uses its own brands and global ones', () => {
  for (const country of ['us', 'uk', 'eu', 'au', 'jp']) {
    for (const team of manyTeams({ region: country })) {
      for (const id of team.brands) assert.ok(BRANDS_BY_ID.get(id).regions.some((region) => [country, 'global'].includes(region)));
    }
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

const TECH = ['tech', 'software', 'social', 'internet', 'websites', 'search', 'ai', 'science'];
const EVERYDAY = ['food', 'shops', 'home', 'toys'];
const categoriesOf = (team) => team.brands.map((id) => BRANDS_BY_ID.get(id).category);

test('outside the tech themes, a name has one tech sponsor at most and one everyday sponsor at least', () => {
  for (const region of REGIONS.filter((name) => !['valley', 'dotcom'].includes(name))) {
    for (const count of [2, 3, 4]) {
      for (const team of manyTeams({ region, count })) {
        const categories = categoriesOf(team);
        assert.ok(categories.filter((category) => TECH.includes(category)).length <= 1, teamName({ ...team }));
        assert.ok(categories.some((category) => EVERYDAY.includes(category)), teamName({ ...team }));
      }
    }
  }
});

test('Worldwide has more food than tech, however many tech brands there are', () => {
  const categories = manyTeams({ count: 3 }, 3000).flatMap(categoriesOf);
  const share = (list) => categories.filter((category) => list.includes(category)).length / categories.length;
  assert.ok(share(['food']) > share(TECH));
  assert.ok(share(TECH) < 0.15);
});

test('retired sponsors never come up, but their old links still work', () => {
  const retired = BRANDS.filter((brand) => brand.regions.includes('retired')).map((brand) => brand.id);
  for (const region of REGIONS) {
    for (const team of manyTeams({ region, count: 4 })) assert.ok(!team.brands.some((id) => retired.includes(id)));
  }
  assert.deepEqual(teamFromQuery('?supabase-stripe-racing&region=yc'), {
    brands: ['supabase', 'stripe'], style: 'racing', region: 'valley',
  });
});

test('old Germany links open as EU ones', () => {
  assert.deepEqual(teamFromQuery('?schufa-haribo-racing&region=de'), {
    brands: ['schufa', 'haribo'], style: 'racing', region: 'eu',
  });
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
  const name = (style) => teamName({ brands: ['greggs', 'hsbc', 'nandos'], style });
  assert.equal(name('f1-team'), 'Greggs HSBC Nando’s F1 Team');
  assert.equal(name('racing'), 'Greggs HSBC Nando’s Racing');
  assert.equal(name('scuderia'), 'Scuderia Greggs HSBC Nando’s');
  assert.equal(name('scuderia-racing'), 'Scuderia Greggs HSBC Nando’s Racing');
  assert.equal(name('scuderia-f1-team'), 'Scuderia Greggs HSBC Nando’s F1 Team');
  assert.equal(name('racing-f1-team'), 'Greggs HSBC Nando’s Racing F1 Team');
});

test('team words only go at the start or end, never between sponsors', () => {
  const seen = new Set();
  for (const team of manyTeams({ count: 4 })) {
    seen.add(team.style);
    const kinds = nameParts(team).map((part) => part.type).join(' ');
    assert.match(kinds, /^(word )?sponsor sponsor sponsor sponsor( word)?$/);
    assert.match(teamName(team), /^Scuderia | Racing$| F1 Team$/);
  }
  assert.equal(seen.size, Object.keys(STYLES).length);
});

test('held sponsors stay and every other one is new, whatever happens to the length', () => {
  const team = { brands: ['greggs', 'hsbc', 'nandos'], style: 'racing', region: 'uk' };
  for (const change of [-1, 0, 1]) {
    for (let run = 0; run < 100; run++) {
      const { brands } = nextTeam(team, { region: 'uk', change, held: ['hsbc'], recent: team.brands });
      assert.equal(brands.length, 3 + change);
      assert.equal(brands[1], 'hsbc');
      assert.ok(!brands.includes('greggs') && !brands.includes('nandos'));
    }
  }
});

test('making a name shorter drops a held sponsor only when they are all held', () => {
  const team = { brands: ['greggs', 'hsbc', 'nandos'], style: 'racing' };
  assert.deepEqual(nextTeam(team, { change: -1, held: ['greggs', 'nandos'] }).brands, ['greggs', 'nandos']);
  assert.deepEqual(nextTeam(team, { change: -1, held: team.brands }).brands, ['greggs', 'hsbc']);
});

test('the same team always gets the same email', () => {
  for (const region of REGIONS) {
    for (const team of manyTeams({ region, count: 6 }, 50)) {
      const release = writeRelease(team);
      assert.deepEqual(writeRelease({ ...team }), release);
      assert.doesNotMatch(releaseAsText(release, 'https://example.com'), /undefined|null|NaN/);
    }
  }
});

test('every sponsor appears exactly once in the name', () => {
  for (const team of manyTeams({ count: 5 })) {
    const shown = nameParts(team).filter((part) => part.type === 'sponsor').map((part) => part.id);
    assert.deepEqual(shown.sort(), [...team.brands].sort());
  }
});

test('a share link brings back the same team', () => {
  for (const region of REGIONS) {
    for (const team of manyTeams({ region, count: 4 }, 60)) assert.deepEqual(teamFromQuery(teamToQuery(team)), team);
  }
});

test('a share link reads like the name', () => {
  const team = { brands: ['burger-king', 'hsbc'], style: 'scuderia-f1-team', region: 'uk' };
  assert.equal(teamToQuery(team), '?scuderia-burger-king-hsbc-f1-team&region=uk');
  assert.deepEqual(teamFromQuery('?Greggs-HSBC-Racing='), { brands: ['greggs', 'hsbc'], style: 'racing', region: 'all' });
});

test('every style and every brand survives a trip through a link', () => {
  for (const { id } of BRANDS) {
    for (const style of Object.keys(STYLES)) {
      const team = { brands: id === 'hsbc' ? [id] : ['hsbc', id], style, region: 'all' };
      assert.deepEqual(teamFromQuery(teamToQuery(team)), team);
    }
  }
});

test('no brand id is the start of another, which would make links ambiguous', () => {
  for (const { id } of BRANDS) {
    const clash = BRANDS.find((other) => other.id.startsWith(`${id}-`));
    assert.equal(clash, undefined, `${id} and ${clash?.id}`);
  }
});

test('old share links still work', () => {
  for (const region of REGIONS) {
    for (const team of manyTeams({ region, count: 4 }, 60)) {
      const old = `?team=${team.brands.join('.')}&style=${team.style}&region=${team.region}&note=1`;
      assert.deepEqual(teamFromQuery(old), team);
      assert.equal(noteFromQuery(old), 'Is this legal?');
    }
  }
});

test('forwarding picks a different note each time, and never a retired one', () => {
  let last = '';
  for (let i = 0; i < 300; i++) {
    const note = randomNote(last);
    assert.ok(NOTES.includes(note) && note !== last && note !== 'Is this legal?', note);
    last = note;
  }
});

test('the picture gets different small print each time, and it always has the address', () => {
  assert.ok(SMALL_PRINT.every((line) => line.includes('manysponsors.com')));
  const seen = new Set();
  let last = '';
  for (let i = 0; i < 300; i++) {
    const line = randomSmallPrint(last);
    assert.ok(SMALL_PRINT.includes(line) && line !== last, line);
    seen.add(line);
    last = line;
  }
  assert.equal(seen.size, SMALL_PRINT.length);
});

test('the commentator line uses the units for the region', () => {
  const expected = {
    all: /320 km\/h.* meters/, us: /200 mph.* feet/, uk: /200 mph.* yards/, au: /320 km\/h.* meters/, valley: /200 mph.* feet/,
    eu: /320 km\/h.* meters/, dotcom: /200 mph.* feet/, jp: /320 km\/h.* meters/,
    bust: /320 km\/h.* meters/,
  };
  for (const region of REGIONS) assert.match(writeRelease(generateTeam({ region })).paragraphs.at(-1), expected[region]);
});

test('links with a missing or unknown region still work', () => {
  for (const end of ['', '&region=mars', '&region=constructor']) {
    assert.equal(teamFromQuery(`?team=greggs&style=racing${end}`).region, 'all');
  }
});

test('a link brings back the note, and ignores one that does not exist', () => {
  NOTES.forEach((note, i) => assert.equal(noteFromQuery(`?team=greggs&style=racing&note=${i}`), note));
  for (const query of ['', '?note=', '?note=99', '?note=length', '?note=hello']) assert.equal(noteFromQuery(query), '');
});

test('broken share links are ignored', () => {
  for (const query of [
    '', '?team=', '?team=not-a-brand&style=racing', '?team=greggs&style=nope', '?team=greggs&style=constructor',
    '?team=greggs', '?team=greggs.greggs&style=racing', '?greggs', '?racing', '?-racing', '?scuderia', '?scuderia-racing',
    '?greggs-greggs-racing', '?greggs-nope-racing', '?fbclid=123', '?greggs-hsbc-canva-kfc-boots-asda-tesco-racing',
  ]) assert.equal(teamFromQuery(query), null, query);
});

test('typing leaves held sponsors alone, retypes the rest, and ends on the new name', () => {
  const from = ['Scuderia', 'Greggs', 'HSBC', 'Racing'];
  const to = ['', 'Greggs', 'Canva', 'Racing'];
  const keys = keystrokes(from, to, [1]);
  for (const { words } of keys) assert.equal(words[1], 'Greggs');
  // "Racing" is in both names, but it's still rubbed out rather than left floating.
  assert.ok(keys.some(({ words }) => words.join('') === 'Greggs'));
  assert.deepEqual(keys.at(-1).words, to);
  // It rubs out bits of the old name first, then types bits of the new one.
  for (const { words, typing } of keys) words.forEach((word, i) => assert.ok((typing ? to : from)[i].startsWith(word)));
  assert.deepEqual([keys[0].typing, keys.at(-1).typing], [false, true]);
  assert.deepEqual(keystrokes(to, to), []);
  // The start of the name stays if it isn't changing.
  for (const { words } of keystrokes(from, ['Scuderia', 'Canva', 'KFC', 'Racing'])) assert.equal(words[0], 'Scuderia');
});

test('typing a very long name still finishes quickly', () => {
  const long = Array(6).fill('National Geographic');
  assert.ok(keystrokes(long, long.map((word) => `${word}!`.replace('N', 'n'))).at(-1).time <= LONGEST_TYPING + 1);
});

test('Silicon Valley, dot-com and gone bust names only use sponsors from that list', () => {
  for (const region of ['valley', 'dotcom', 'bust']) {
    for (const team of manyTeams({ region, count: 4 })) {
      for (const id of team.brands) assert.ok(BRANDS_BY_ID.get(id).regions.includes(region), `${id} in ${region}`);
    }
  }
});

test('a brand can belong to more than one region', () => {
  assert.deepEqual(BRANDS_BY_ID.get('airbnb').regions, ['global', 'valley']);
});

test('a held sponsor stays when the region changes, and the rest come from the new region', () => {
  const team = { brands: ['greggs', 'hsbc', 'nandos'], style: 'racing', region: 'uk' };
  for (let i = 0; i < 200; i++) {
    const { brands, region } = nextTeam(team, { region: 'valley', held: ['hsbc'], recent: team.brands });
    assert.equal(region, 'valley');
    assert.equal(brands[1], 'hsbc');
    for (const id of [brands[0], brands[2]]) assert.ok(BRANDS_BY_ID.get(id).regions.includes('valley'));
  }
});

test('emails come from the sponsors\' initials', () => {
  const from = (style, ...brands) => writeRelease({ brands, style, region: 'all' }).sender;
  assert.equal(from('scuderia-racing', 'greggs', 'hsbc'), 'SGH Racing');
  assert.equal(from('racing', 'greggs', 'the-ivy'), 'GI Racing');
  assert.equal(from('racing', 'greggs'), 'GRE Racing');
  assert.equal(from('racing', 'the-ivy'), 'IVY Racing');
});

test('unfortunate initials are swapped for the start of the first sponsor', () => {
  const release = writeRelease({ brands: ['kfc', 'klarna', 'klm'], style: 'racing', region: 'all' });
  assert.equal(release.sender, 'KFC Racing');
  assert.equal(release.badge, 'KF');
  // This one is fine as three letters, but not as the two in the badge.
  assert.equal(writeRelease({ brands: ['subway', 'greggs'], style: 'scuderia', region: 'all' }).badge, 'S');
});

test('no word on the list can end up in an email, whichever sponsors are first', () => {
  for (const word of [...AVOID_ANYWHERE, ...AVOID_ALONE]) {
    assert.match(word, /^[A-Z]{2,}$/);
    assert.ok(isUnfortunate(word));
    assert.notEqual(shortCode([...word], 'Greggs'), word);
  }
  for (const { name } of BRANDS) {
    const code = shortCode([name], name);
    assert.ok(!isUnfortunate(code) && !isUnfortunate(badgeFor(code)) && code !== 'F1', `${name}: ${code}`);
  }
});
