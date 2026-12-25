// Connects the page to the generator: listens for clicks, then updates what you see.

import { generateTeam, MAX_SPONSORS, nameParts, resizeTeam, STYLES, teamFromQuery, teamName, teamToQuery } from './generator.js';
import { BRANDS_BY_ID } from './brands.js';
import { releaseImage } from './image.js';
import { releaseAsText, writeRelease } from './release.js';
import { keystrokes } from './typing.js';

const $ = (id) => document.getElementById(id);
const REMEMBERED_BRANDS = 24;
const INBOX_LIMIT = 40;

// Everything the page needs to remember. Change this, then call render().
const state = {
  inbox: [], // every email, newest first: { team, release, time, read }
  open: null, // the email you're reading
  held: new Set(), // ids of the sponsors you're keeping
  recent: [], // brand ids used lately, so they don't come straight back
};

const options = () => ({ region: $('region').value, recent: state.recent });
const isTouch = () => matchMedia('(pointer: coarse)').matches;

const newEmail = (team, minutesAgo = 0) => ({
  team, release: writeRelease(team), time: new Date(Date.now() - minutesAgo * 60_000), read: false,
});

function openEmail(email) {
  state.open = email;
  email.read = true;
  // Let go of any sponsor that isn't in this email.
  state.held = new Set(email.team.brands.filter((id) => state.held.has(id)));
  history.replaceState(null, '', teamToQuery(email.team));
  render();
}

/** Puts a new email at the top of the inbox and opens it. */
function receive(team) {
  const email = newEmail(team);
  state.inbox = [email, ...state.inbox].slice(0, INBOX_LIMIT);
  state.recent = [...new Set([...team.brands, ...state.recent])].slice(0, REMEMBERED_BRANDS);
  openEmail(email);
  $('announcer').textContent = `New email: ${email.release.name} ${email.release.headline}`;
}

/** A few emails from other teams. */
function junkMail(howMany, minutesApart = 0) {
  const recent = [...state.recent];
  return Array.from({ length: howMany }, (_, i) => {
    const team = generateTeam({ region: $('region').value, count: 1 + Math.floor(Math.random() * 3), recent });
    recent.push(...team.brands);
    return newEmail(team, (i + 1) * minutesApart);
  });
}

// --- Drawing the page ---

/** Makes an element with some text and attributes in one go. */
function make(tag, text = '', attributes = {}) {
  const element = document.createElement(tag);
  element.textContent = text;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

function renderSubject({ team, release }) {
  const pieces = nameParts(team).map((part) => (part.type === 'word'
    ? make('span', part.text)
    : make('button', part.text, {
      type: 'button', 'data-keep': part.id, 'aria-pressed': state.held.has(part.id), title: 'Keep this sponsor',
    })));
  // Spaces between the pieces let the subject wrap and copy like normal text.
  $('subject').replaceChildren(...pieces.flatMap((piece) => [piece, ' ']), release.headline);
}

function renderMessage({ release, time }) {
  $('badge').textContent = release.badge;
  $('badge').style.background = release.color;
  $('sender').textContent = release.sender;
  $('recipients').textContent = `To: ${release.recipients}`;
  $('time').textContent = clock(time);
  $('warning').textContent = release.warning;
  $('warning').hidden = !release.warning;
  $('story').replaceChildren(...[release.greeting, ...release.paragraphs].map((text) => make('p', text)));
  $('partners').replaceChildren(...release.partners.flatMap(({ name, job }) => [make('dt', name), make('dd', job)]));
}

const clock = (time) => time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function renderInbox() {
  const unread = state.inbox.filter((email) => !email.read).length;
  $('unread').textContent = unread || '';
  $('emails').replaceChildren(...state.inbox.map((email, i) => {
    const button = make('button', '', { type: 'button', 'data-email': i });
    if (email === state.open) button.setAttribute('aria-current', 'true');
    if (!email.read) button.classList.add('unread');
    button.append(
      make('b', email.release.sender.replace(' Communications', '')),
      make('time', clock(email.time)),
      make('span', `${email.release.name} ${email.release.headline}`),
    );
    const item = make('li');
    item.append(button);
    return item;
  }));
}

function renderControls() {
  const count = state.open.team.brands.length;
  const allHeld = state.held.size === count;
  $('count').textContent = count === 1 ? '1 sponsor' : `${count} sponsors`;
  $('fewer').disabled = count === 1;
  $('more').disabled = count === MAX_SPONSORS;
  $('another').disabled = allHeld;
  $('hint').textContent = allHeld
    ? 'You’re keeping everyone. Let one go to get a new name.'
    : state.held.size
      ? 'Highlighted sponsors stay for the next email.'
      : 'Tap a sponsor in the subject line to keep it.';
}

function render() {
  renderSubject(state.open);
  renderMessage(state.open);
  renderInbox();
  renderControls();
}

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3000);
}

// --- Retyping the subject line ---

let typingFrame = null;
let waitingTeam = null;

/** If the subject is still being typed, skip to the end. Returns true if it was. */
function finishTyping() {
  if (!waitingTeam) return false;
  cancelAnimationFrame(typingFrame);
  const team = waitingTeam;
  waitingTeam = null;
  document.body.classList.remove('typing');
  $('subject').style.minHeight = '';
  receive(team);
  return true;
}

/** The subject as a list of pieces with fixed positions, ready for keystrokes(). */
const wordsOf = (team, ids) => [
  STYLES[team.style].before,
  ...ids.map((id) => BRANDS_BY_ID.get(id)?.name ?? ''),
  STYLES[team.style].after,
  writeRelease(team).headline,
];

/** Rubs out the sponsors that are leaving and types in the new ones, then delivers the email. */
function typeInto(team) {
  const old = state.open.team;
  waitingTeam = team;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finishTyping();

  // Line the two names up. If one is shorter, leave a gap where the extra sponsor goes.
  const before = [...old.brands];
  const after = [...team.brands];
  if (after.length > before.length) before.push(null);
  if (after.length < before.length) after.splice(before.findIndex((id) => !after.includes(id)), 0, null);
  const keys = keystrokes(wordsOf(old, before), wordsOf(team, after));

  document.body.classList.add('typing');
  $('subject').style.minHeight = `${$('subject').offsetHeight}px`; // stops the page jumping
  scrollTo({ top: 0 });
  const start = performance.now();
  const draw = (now) => {
    const key = keys.findLast(({ time }) => time <= now - start) ?? { words: wordsOf(old, before), at: -1 };
    if (key === keys.at(-1) || !keys.length) return finishTyping();
    $('subject').replaceChildren(...key.words.flatMap((word, i) => {
      const id = before[i - 1];
      const piece = make(state.held.has(id) ? 'mark' : 'span', word);
      if (i === key.at) piece.classList.add('cursor');
      return word || i === key.at ? [piece, ' '] : [];
    }));
    typingFrame = requestAnimationFrame(draw);
  };
  typingFrame = requestAnimationFrame(draw);
}

// --- Buttons ---

$('another').addEventListener('click', () => {
  if (finishTyping()) return; // a second click skips the typing
  const { brands } = state.open.team;
  const keep = Object.fromEntries([...brands.entries()].filter(([, id]) => state.held.has(id)));
  typeInto(generateTeam({ ...options(), count: brands.length, keep }));
});

$('subject').addEventListener('click', (event) => {
  const id = event.target.dataset?.keep;
  if (!id) return;
  if (!state.held.delete(id)) state.held.add(id);
  event.target.setAttribute('aria-pressed', state.held.has(id));
  renderControls();
});

function resize(change) {
  finishTyping();
  const { team } = state.open;
  const target = team.brands.length + change;
  if (target >= 1 && target <= MAX_SPONSORS) typeInto(resizeTeam(team, change, { ...options(), held: [...state.held] }));
}
$('fewer').addEventListener('click', () => resize(-1));
$('more').addEventListener('click', () => resize(1));

$('region').addEventListener('change', () => {
  finishTyping();
  state.held.clear();
  typeInto(generateTeam({ ...options(), count: state.open.team.brands.length }));
});

// On phones the inbox and the email take turns. On bigger screens you see both.
const showInbox = (show) => {
  document.body.classList.toggle('show-inbox', show);
  $('inbox-button').setAttribute('aria-expanded', show);
};
$('inbox-button').addEventListener('click', () => {
  finishTyping();
  showInbox(!document.body.classList.contains('show-inbox'));
  scrollTo({ top: 0 });
});

$('emails').addEventListener('click', (event) => {
  const button = event.target.closest('[data-email]');
  if (!button) return;
  const email = state.inbox[button.dataset.email];
  finishTyping();
  state.held.clear();
  openEmail(email);
  showInbox(false);
  scrollTo({ top: 0 });
  // The list was redrawn, so put the keyboard focus back where it was.
  document.querySelector('#emails [aria-current]').focus({ preventScroll: true });
});

$('unsubscribe').addEventListener('click', () => {
  finishTyping();
  state.inbox = [...junkMail(3), ...state.inbox].slice(0, INBOX_LIMIT);
  renderInbox();
  toast('Done. You’re now subscribed to three more teams.');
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

$('forward').addEventListener('click', () => {
  finishTyping();
  const { name, headline } = state.open.release;
  if (navigator.share && isTouch()) openShareMenu({ text: `${name} ${headline}`, url: location.href });
  else copy(location.href, 'Link copied. Paste it anywhere to forward this email.');
});

$('copy').addEventListener('click', () => {
  finishTyping();
  copy(releaseAsText(state.open.release, location.href), 'Email text copied');
});

$('picture').addEventListener('click', async () => {
  finishTyping();
  try {
    const file = await releaseImage(state.open.release);
    if (isTouch() && navigator.canShare?.({ files: [file] })) return openShareMenu({ files: [file] });
    const url = URL.createObjectURL(file);
    make('a', '', { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } catch {
    toast('Couldn’t make the picture. Please try again.');
  }
});

if ('speechSynthesis' in window) {
  $('radio').addEventListener('click', () => {
    finishTyping();
    speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(`It’s lights out, and away goes ${teamName(state.open.team)}!`);
    line.rate = 1.25;
    speechSynthesis.speak(line);
  });
} else {
  $('radio').hidden = true;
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

labelTheme();
const first = teamFromQuery(location.search) ?? generateTeam(options());
state.recent = first.brands;
state.inbox = junkMail(4, 23);
receive(first);
