// Connects the page to the generator: listens for clicks, then updates what you see.

import { drawCar, LIVERIES } from './car.js';
import { generateTeam, nameParts, teamFromQuery, teamName, teamToQuery } from './generator.js';
import { teamImage } from './image.js';

const $ = (id) => document.getElementById(id);
const RIVALS = 10;
const REMEMBERED_BRANDS = 24;

const BUDGETS = [
  'One sponsor. Very 1960s.',
  'Two sponsors. Restrained.',
  'Three sponsors. About right these days.',
  'Four sponsors. The commentators are struggling.',
  'Five sponsors. There’s no room left on the car.',
  'Six sponsors. The accountants would like a word.',
];

// Everything the page needs to remember. Change this, then call render().
const state = {
  team: null,
  previous: [], // teams you can go back to
  kept: new Set(), // brand ids you've chosen to keep
  recent: [], // brand ids used lately, so they don't come straight back
  rivals: [],
};

const settings = () => ({ region: $('region').value, count: Number($('sponsors').value) });

function newTeam() {
  const keep = {};
  state.team?.brands.forEach((id, position) => {
    if (state.kept.has(id)) keep[position] = id;
  });
  const team = generateTeam({
    ...settings(), keep, recent: state.recent, avoidLivery: state.team?.livery ?? null,
  });
  state.recent = [...team.brands, ...state.recent].slice(0, REMEMBERED_BRANDS);
  return team;
}

function newRivals() {
  const recent = [];
  return Array.from({ length: RIVALS }, () => {
    const team = generateTeam({
      region: $('region').value, count: 1 + Math.floor(Math.random() * 4), recent,
    });
    recent.push(...team.brands);
    return team;
  });
}

/** Makes a team the main one, remembering the one it replaces. */
function show(team) {
  if (state.team) state.previous.push(state.team);
  state.team = team;
  render({ arrive: true });
}

// --- Drawing the page ---

function renderName() {
  const pieces = nameParts(state.team).map((part) => {
    if (part.type === 'word') {
      const span = document.createElement('span');
      span.textContent = part.text;
      return span;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = part.text;
    button.dataset.brand = part.id;
    button.title = 'Click to keep this sponsor';
    button.setAttribute('aria-pressed', state.kept.has(part.id));
    return button;
  });
  // Spaces between the pieces let the name wrap, and copy, like normal text.
  $('name').replaceChildren(...pieces.flatMap((piece) => [piece, ' ']));
  fitName();
}

/** Finds the biggest type size that fits the space, by halving the range each time. */
function fitName() {
  const name = $('name');
  const box = name.parentElement;
  let [low, high] = [24, 220];
  while (high - low > 1) {
    const size = (low + high) / 2;
    name.style.fontSize = `${size}px`;
    const fits = name.offsetHeight <= box.clientHeight && name.scrollWidth <= box.clientWidth;
    if (fits) low = size;
    else high = size;
  }
  name.style.fontSize = `${low}px`;
}

function renderRivals() {
  $('rivals').replaceChildren(...state.rivals.map((team, i) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.rival = i;
    button.style.setProperty('--team', LIVERIES[team.livery].bg);
    button.style.setProperty('--car', LIVERIES[team.livery].body);
    button.textContent = teamName(team);
    item.append(button);
    return item;
  }));
}

function render({ arrive = false } = {}) {
  const { bg, ink } = LIVERIES[state.team.livery];
  document.documentElement.style.setProperty('--bg', bg);
  document.documentElement.style.setProperty('--ink', ink);
  document.querySelector('meta[name="theme-color"]').content = bg;

  renderName();
  drawCar($('car'), state.team);
  $('car').setAttribute('aria-label', `A race car covered in logos for ${teamName(state.team)}`);
  if (arrive) {
    // Removing the class, reading a size and adding it back restarts the animation.
    $('car').classList.remove('arrive');
    void $('car').getBoundingClientRect();
    $('car').classList.add('arrive');
  }

  $('sponsors').value = state.team.brands.length;
  $('budget').textContent = BUDGETS[state.team.brands.length - 1];
  $('back').disabled = state.previous.length === 0;
  history.replaceState(null, '', teamToQuery(state.team));
}

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 2500);
}

// --- Buttons ---

$('generate').addEventListener('click', () => show(newTeam()));

$('back').addEventListener('click', () => {
  state.team = state.previous.pop();
  render({ arrive: true });
});

$('name').addEventListener('click', (event) => {
  const id = event.target.dataset.brand;
  if (!id) return;
  if (!state.kept.delete(id)) state.kept.add(id);
  event.target.setAttribute('aria-pressed', state.kept.has(id));
});

$('sponsors').addEventListener('input', () => show(newTeam()));

$('region').addEventListener('change', () => {
  state.kept.clear();
  state.rivals = newRivals();
  renderRivals();
  show(newTeam());
});

$('reshuffle').addEventListener('click', () => {
  state.rivals = newRivals();
  renderRivals();
});

$('rivals').addEventListener('click', (event) => {
  const { rival } = event.target.dataset;
  if (rival === undefined) return;
  state.kept.clear();
  const team = state.rivals[rival];
  show(team);
  scrollTo({ top: 0 });
  $('generate').focus({ preventScroll: true });
});

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(teamName(state.team));
    toast('Name copied');
  } catch {
    toast('Your browser blocked copying. Select the name instead.');
  }
});

$('share').addEventListener('click', async () => {
  const link = { title: 'Random F1 team name', text: teamName(state.team), url: location.href };
  try {
    // Phones open their share menu. Most computers copy the link instead.
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      await navigator.share(link);
    } else {
      await navigator.clipboard.writeText(link.url);
      toast('Link copied');
    }
  } catch (error) {
    // AbortError only means someone closed the share menu.
    if (error.name !== 'AbortError') toast('Couldn’t share. Copy the address bar instead.');
  }
});

$('save').addEventListener('click', async () => {
  try {
    const url = URL.createObjectURL(await teamImage($('car'), state.team));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'my-f1-team.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } catch {
    toast('Couldn’t make the picture. Please try again.');
  }
});

// Refit when the space changes, such as when a phone is turned sideways.
new ResizeObserver(() => state.team && fitName()).observe($('name').parentElement);

// --- Start ---

// Wait for the font (or a failed download) so the type is measured correctly.
await document.fonts.load('italic 900 20px "Sofia Sans Extra Condensed"').catch(() => {});
state.rivals = newRivals();
renderRivals();
const shared = teamFromQuery(location.search);
show(shared ?? newTeam());
