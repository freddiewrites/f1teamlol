// Connects the page to the generator: listens for clicks, then updates what you see.

import { generateTeam, MAX_SPONSORS, nameParts, resizeTeam, teamFromQuery, teamName, teamToQuery } from './generator.js';
import { teamImage } from './image.js';
import { LIVERIES } from './liveries.js';
import { releaseAsText, writeRelease } from './release.js';

const $ = (id) => document.getElementById(id);
const LIGHTS = 5;
const LIGHT_DELAY = 130; // milliseconds between start lights
const REMEMBERED_BRANDS = 24;
const RIVALS = 4;

// Everything the page needs to remember. Change this, then call render().
const state = {
  team: null,
  release: null, // the press release for that team
  previous: [], // teams you can go back to
  held: new Set(), // ids of the sponsors you're holding
  recent: [], // brand ids used lately, so they don't come straight back
  rivals: [],
};

const options = () => ({ region: $('region').value, recent: state.recent });
const isTouch = () => matchMedia('(pointer: coarse)').matches;

/** Makes a team the current one, remembering the one it replaces. */
function show(team) {
  if (state.team) state.previous.push(state.team);
  setTeam(team);
}

function setTeam(team) {
  state.team = team;
  state.release = writeRelease(team);
  state.recent = [...new Set([...team.brands, ...state.recent])].slice(0, REMEMBERED_BRANDS);
  // Let go of any sponsor that's no longer in the name.
  state.held = new Set(team.brands.filter((id) => state.held.has(id)));
  history.replaceState(null, '', teamToQuery(team));
  render();
  $('announcer').textContent = teamName(team);
}

// --- Drawing the page ---

/** Makes an element with some text and attributes in one go. */
function make(tag, text = '', attributes = {}) {
  const element = document.createElement(tag);
  element.textContent = text;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

function renderHeadline() {
  const pieces = nameParts(state.team).map((part) => (part.type === 'word'
    ? make('span', part.text, { class: 'word' })
    : make('button', part.text, {
      type: 'button', 'data-hold': part.id, 'aria-pressed': state.held.has(part.id), title: 'Hold this sponsor',
    })));
  // Spaces between the pieces let the name wrap and copy like normal text.
  $('name').replaceChildren(...pieces.flatMap((piece) => [piece, ' ']));
  $('headline').textContent = state.release.headline;
  fitName();
}

/** Bigger type for short names, smaller for long ones, so they fill a similar space. */
function fitName() {
  const box = $('name').parentElement;
  const letters = teamName(state.team).length;
  const longest = Math.max(...nameParts(state.team).map((part) => part.text.length));
  const roomy = Math.sqrt((box.clientWidth * innerHeight * 0.4) / (letters * 0.5));
  const widest = box.clientWidth / (longest * 0.43);
  $('name').style.fontSize = `${Math.max(38, Math.min(roomy, widest, 210))}px`;
}

function renderPartners() {
  // Like a real classification, the quickest goes first.
  const partners = state.release.partners.toSorted((a, b) => a.seconds - b.seconds);
  $('partners').replaceChildren(...partners.map((partner, i) => {
    const held = state.held.has(partner.id);
    const row = make('li');
    const about = make('span', '', { class: 'about' });
    about.append(make('b', partner.name), make('span', partner.job));
    const time = make('span', `${partner.seconds.toFixed(3)}`, { class: 'time', title: 'Seconds to say' });
    if (i === 0 && partners.length > 1) time.classList.add('fastest');
    row.append(
      make('span', i + 1, { class: 'position' }),
      make('span', partner.code, { class: 'code', 'aria-hidden': 'true' }),
      about,
      time,
      make('button', held ? 'Held' : 'Hold', {
        type: 'button', 'data-hold': partner.id, 'aria-pressed': held, 'aria-label': `Hold ${partner.name}`,
      }),
    );
    return row;
  }));
}

function renderControls() {
  const count = state.team.brands.length;
  const allHeld = state.held.size === count;
  $('count').textContent = count === 1 ? '1 sponsor' : `${count} sponsors`;
  $('fewer').disabled = count === 1;
  $('more').disabled = count === MAX_SPONSORS;
  $('undo').disabled = state.previous.length === 0;
  $('spin').disabled = allHeld;
  $('spin').textContent = allHeld ? 'Let go of one first' : state.held.size ? 'Spin the rest' : 'Spin';
}

function render() {
  const livery = LIVERIES[state.team.livery];
  const style = document.documentElement.style;
  style.setProperty('--main', livery.main);
  style.setProperty('--main-ink', livery.mainInk);
  style.setProperty('--accent', livery.accent);
  style.setProperty('--accent-ink', livery.accentInk);
  renderHeadline();
  $('story').replaceChildren(...state.release.paragraphs.map((text) => make('p', text)));
  $('stewards').textContent = state.release.stewards;
  renderPartners();
  renderControls();
}

function renderRivals() {
  $('rivals').replaceChildren(...state.rivals.map((team, i) => {
    const item = make('li');
    item.style.setProperty('--rival', LIVERIES[team.livery].main);
    item.append(make('button', `${teamName(team)} ${writeRelease(team).headline}`, { type: 'button', 'data-rival': i }));
    return item;
  }));
}

function newRivals() {
  const recent = [];
  return Array.from({ length: RIVALS }, () => {
    const team = generateTeam({ region: $('region').value, count: 1 + Math.floor(Math.random() * 4), recent });
    recent.push(...team.brands);
    return team;
  });
}

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 2500);
}

// --- The start lights ---

let startTimer = null;
let waitingTeam = null;

function setLights(on) {
  [...$('lights').children].forEach((light, i) => light.classList.toggle('on', i < on));
}

/** If the lights are still counting up, skip to the end. Returns true if they were. */
function finishStart() {
  if (!waitingTeam) return false;
  clearInterval(startTimer);
  setLights(0);
  document.body.classList.remove('starting');
  const team = waitingTeam;
  waitingTeam = null;
  show(team);
  return true;
}

/** Five lights on, one by one. When they go out, the new name appears. */
function lightsOut(team) {
  waitingTeam = team;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finishStart();
  document.body.classList.add('starting');
  let on = 1;
  setLights(on);
  startTimer = setInterval(() => {
    on += 1;
    if (on > LIGHTS) finishStart();
    else setLights(on);
  }, LIGHT_DELAY);
}

// --- Buttons ---

$('spin').addEventListener('click', () => {
  if (finishStart()) return; // a second click skips the lights
  const { brands, livery } = state.team;
  const keep = Object.fromEntries([...brands.entries()].filter(([, id]) => state.held.has(id)));
  lightsOut(generateTeam({ ...options(), count: brands.length, keep, avoidLivery: livery }));
});

// Holding works from both the headline and the timing board.
document.addEventListener('click', (event) => {
  const id = event.target.dataset?.hold;
  if (!id) return;
  const place = event.target.closest('#name') ? '#name' : '#partners';
  finishStart();
  if (!state.team.brands.includes(id)) return;
  if (!state.held.delete(id)) state.held.add(id);
  render();
  document.querySelector(`${place} [data-hold="${id}"]`).focus({ preventScroll: true }); // render() replaced the button
});

function resize(change) {
  finishStart();
  const target = state.team.brands.length + change;
  if (target >= 1 && target <= MAX_SPONSORS) show(resizeTeam(state.team, change, { ...options(), held: [...state.held] }));
}
$('fewer').addEventListener('click', () => resize(-1));
$('more').addEventListener('click', () => resize(1));

$('undo').addEventListener('click', () => {
  finishStart();
  if (state.previous.length) setTeam(state.previous.pop());
});

$('region').addEventListener('change', () => {
  finishStart();
  state.held.clear();
  state.rivals = newRivals();
  renderRivals();
  show(generateTeam({ ...options(), count: state.team.brands.length, avoidLivery: state.team.livery }));
});

$('rivals').addEventListener('click', (event) => {
  const index = event.target.dataset.rival;
  if (index === undefined) return;
  finishStart();
  const team = state.rivals[index];
  state.held.clear();
  state.rivals = newRivals();
  renderRivals();
  show(team);
  scrollTo({ top: 0 });
  $('spin').focus({ preventScroll: true });
});

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    toast(message);
  } catch {
    toast('Your browser blocked copying');
  }
}

/** Opens a phone's share menu. AbortError only means someone closed it. */
async function openShareMenu(content) {
  try {
    await navigator.share(content);
  } catch (error) {
    if (error.name !== 'AbortError') toast('Couldn’t open the share menu');
  }
}

$('share').addEventListener('click', () => {
  finishStart();
  const { name, headline } = state.release;
  if (navigator.share && isTouch()) openShareMenu({ text: `${name} ${headline}`, url: location.href });
  else copy(location.href, 'Link copied');
});

$('copy').addEventListener('click', () => {
  finishStart();
  copy(releaseAsText(state.release, location.href), 'Press release copied');
});

$('save').addEventListener('click', async () => {
  finishStart();
  try {
    const file = await teamImage(state.team, state.release);
    if (isTouch() && navigator.canShare?.({ files: [file] })) return openShareMenu({ files: [file] });
    const url = URL.createObjectURL(file);
    make('a', '', { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } catch {
    toast('Couldn’t make the picture. Please try again.');
  }
});

if ('speechSynthesis' in window) {
  $('hear').addEventListener('click', () => {
    finishStart();
    speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(`It’s lights out, and away goes ${state.release.name}!`);
    line.rate = 1.25;
    speechSynthesis.speak(line);
  });
} else {
  $('hear').hidden = true;
}

// --- Light and dark ---

const systemDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (document.documentElement.dataset.theme ?? (systemDark.matches ? 'dark' : 'light')) === 'dark';
const labelTheme = () => { $('theme').textContent = isDark() ? 'Light mode' : 'Dark mode'; };

$('theme').addEventListener('click', () => {
  const theme = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Private browsing can block this. The choice just won't be remembered.
  }
  labelTheme();
});
systemDark.addEventListener('change', labelTheme);

// --- Start ---

new ResizeObserver(() => state.team && fitName()).observe($('name').parentElement);
document.fonts.load('italic 900 20px "Sofia Sans Extra Condensed"').catch(() => {});
labelTheme();
state.rivals = newRivals();
renderRivals();
setTeam(teamFromQuery(location.search) ?? generateTeam(options()));
