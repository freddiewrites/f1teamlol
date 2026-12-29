// Connects the page to the generator: listens for clicks, then updates what you see.

import {
  generateTeam, leavingPosition, MAX_SPONSORS, nameParts, nextTeam, STYLES, teamFromQuery, teamName, teamToQuery,
} from './generator.js';
import { BRANDS_BY_ID } from './brands.js';
import { releaseImage } from './image.js';
import { NOTES, noteFromQuery, randomNote, releaseAsText, writeRelease } from './release.js';
import { keystrokes } from './typing.js';

const $ = (id) => document.getElementById(id);
const REMEMBERED_BRANDS = 24;
const INBOX_LIMIT = 40;
const NAMES_BEFORE_TIP = 3;
const PICTURE_DELAY = 500; // milliseconds

// Everything the page needs to remember. Change this, then call render().
const state = {
  inbox: [], // every email, newest first: { team, release, time, read, note }
  open: null, // the email you're reading
  held: new Set(), // ids of the sponsors you're keeping
  recent: [], // brand ids used lately, so they don't come straight back
};

const options = () => ({ region: $('region').value, recent: state.recent });
const isTouch = () => matchMedia('(pointer: coarse)').matches;

const newEmail = (team, minutesAgo = 0) => ({
  team,
  release: writeRelease(team),
  time: new Date(Date.now() - minutesAgo * 60_000),
  read: false,
  note: '', // what a friend wrote when they forwarded it to you
});

/** The end of a web address that brings back this team, with a note if there is one. */
const queryFor = (team, note) => teamToQuery(team) + (note ? `&note=${NOTES.indexOf(note)}` : '');
const linkTo = (team, note) => new URL(queryFor(team, note), location.href).href;

function openEmail(email) {
  state.open = email;
  email.read = true;
  preparePicture();
  // Let go of any sponsor that isn't in this email.
  state.held = new Set(email.team.brands.filter((id) => state.held.has(id)));
  history.replaceState(history.state, '', queryFor(email.team, email.note));
  render();
}

/** Puts a new email at the top of the inbox and opens it. */
function receive(team, note = '') {
  const email = { ...newEmail(team), note };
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

// --- The back button ---

// Going back once returns to the last name, and going back again leaves the site. So there are
// only ever two steps in the browser's history. The second one remembers which name came last.
let lastQuery = history.state?.last;

/** Call this just before moving on from the open email to another one. */
function addToHistory(team, note) {
  const query = queryFor(team, note);
  if (query === location.search) return;
  lastQuery = queryFor(state.open.team, state.open.note);
  const onSecondStep = Boolean(history.state);
  history[onSecondStep ? 'replaceState' : 'pushState']({ last: lastQuery }, '', query);
}

// Runs when somebody goes back or forward.
addEventListener('popstate', (event) => {
  const query = event.state ? location.search : lastQuery ?? location.search;
  stopTyping();
  document.querySelector('dialog[open]')?.close();
  showInbox(false);
  lastQuery = queryFor(state.open.team, state.open.note);
  const email = state.inbox.find(({ team, note }) => queryFor(team, note) === query);
  const team = teamFromQuery(query);
  if (email) openEmail(email);
  else if (team) receive(team, noteFromQuery(query)); // the page was reloaded since
  backToTop();
});
history.scrollRestoration = 'manual';

// --- The tip about keeping a sponsor ---

let newNames = 0;

// Private browsing can block saving. Then the tip might come back on another visit, which is fine.
function hasKeptBefore() {
  try { return Boolean(localStorage.getItem('has-kept')); } catch { return false; }
}
function rememberKeeping() {
  try { localStorage.setItem('has-kept', 'yes'); } catch { /* nothing to do */ }
}

/** Shows once per visit, after a few names, to people who have never kept a sponsor. */
function showKeepTip() {
  if (document.querySelector('dialog[open]')) return; // the settings would cover it
  newNames += 1;
  if (newNames === NAMES_BEFORE_TIP && !hasKeptBefore()) {
    toast('See a sponsor you like? Tap its name to keep it.', 6);
  }
}

// --- Drawing the page ---

// Only give append() and replaceChildren() elements, or text made with createTextNode(), never plain
// text. Some ad blockers swap in their own append(), which breaks on plain text. That stops this
// whole file, and the page is blank.

/** Makes an element with some text and attributes in one go. */
function make(tag, text = '', attributes = {}) {
  const element = document.createElement(tag);
  element.textContent = text;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

const plainText = (text) => document.createTextNode(text);

function renderSubject({ team, release }) {
  const pieces = nameParts(team).map((part) => {
    if (part.type === 'word') return make('span', part.text);
    const button = make('button', '', {
      type: 'button', 'data-keep': part.id, 'aria-pressed': state.held.has(part.id), title: 'Keep this sponsor',
    });
    button.append(make('u', part.text));
    return button;
  });
  // Spaces between the pieces let the subject wrap and copy like normal text.
  $('subject').replaceChildren(...pieces.flatMap((piece) => [piece, plainText(' ')]), plainText(release.headline));
}

function renderMessage({ release, time, note }) {
  $('forwarded').hidden = !note;
  $('note').textContent = note;
  $('badge').textContent = release.badge;
  $('badge').style.background = release.color;
  $('sender').textContent = release.sender;
  $('recipients').textContent = `To: ${release.recipients}`;
  $('time').textContent = clock(time);
  $('warning').textContent = release.warning;
  $('warning').hidden = !release.warning;
  $('story').replaceChildren(...[release.greeting, ...release.paragraphs].map((text) => make('p', text)));
}

const clock = (time) => time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function renderInbox() {
  const unread = state.inbox.filter((email) => !email.read).length;
  $('unread').textContent = unread || '';
  $('emails').replaceChildren(...state.inbox.map((email, i) => {
    const button = make('button', '', { type: 'button', 'data-email': i });
    if (email === state.open) button.setAttribute('aria-current', 'true');
    if (!email.read) button.classList.add('unread');
    button.append(
      make('b', email.release.sender),
      make('time', clock(email.time)),
      make('span', `${email.release.name} ${email.release.headline}`),
    );
    const item = make('li');
    item.append(button);
    return item;
  }));
}

function renderControls() {
  // While a new name is being typed, show its number of sponsors straight away.
  const { brands } = waitingTeam ?? state.open.team;
  const count = brands.length;
  const allHeld = brands.every((id) => state.held.has(id));
  $('count').textContent = count;
  $('fewer').disabled = count === 1;
  $('more').disabled = count === MAX_SPONSORS;
  // Looks disabled but can still be pressed, so it can explain itself.
  $('another').setAttribute('aria-disabled', allHeld);
}

function render() {
  renderSubject(state.open);
  renderMessage(state.open);
  renderInbox();
  renderControls();
}

let toastTimer;
function toast(message, seconds = 3) {
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), seconds * 1000);
}

/** The page scrolls on small screens. On big ones, the email scrolls inside its window. */
function backToTop() {
  scrollTo({ top: 0 });
  document.querySelector('main').scrollTop = 0;
}

// --- Movement ---

/** False for people who have asked their device for less movement. */
const canMove = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(0.2, 0.9, 0.25, 1)';

/** Makes a change to the subject. If that moves the email up or down, it glides there instead of jumping. */
function glide(change) {
  if (!canMove()) return change();
  const article = document.querySelector('article');
  const before = article.getBoundingClientRect().top;
  change();
  article.getAnimations().filter(({ id }) => id === 'glide').forEach((animation) => animation.cancel());
  const distance = before - article.getBoundingClientRect().top;
  if (Math.abs(distance) < 1) return;
  article.animate({ translate: [`0 ${distance}px`, '0 0'] }, { duration: 220, easing: EASE, id: 'glide' });
}

/** Slides the inbox down to make room for new emails at the top. */
function makeRoom(howMany) {
  const list = $('emails');
  const room = (list.children[howMany]?.offsetTop ?? 0) - list.children[0].offsetTop;
  if (!canMove() || !room) return;
  list.animate(
    { translate: [`0 ${-room}px`, '0 0'], clipPath: [`inset(${room}px 0 0)`, 'inset(0 0 0)'] },
    { duration: 240, easing: EASE },
  );
}

// --- Retyping the subject line ---

let typingFrame = null;
let waitingTeam = null;

/** Stops the typing and returns the team that was on its way, or null if nothing was. */
function stopTyping() {
  const team = waitingTeam;
  waitingTeam = null;
  cancelAnimationFrame(typingFrame);
  document.body.classList.remove('typing');
  $('subject').classList.remove('fixed-lines');
  return team;
}

/** If the subject is still being typed, skip to the end. Returns true if it was. */
function finishTyping() {
  const team = waitingTeam;
  if (!team) return false;
  glide(() => {
    stopTyping();
    receive(team);
  });
  makeRoom(1);
  showKeepTip();
  return true;
}

/** The subject as a list of pieces with fixed positions, ready for keystrokes(). */
const wordsOf = (team, ids) => [
  STYLES[team.style].before,
  ...ids.map((id) => BRANDS_BY_ID.get(id)?.name ?? ''),
  STYLES[team.style].after,
  writeRelease(team).headline,
];

/**
 * Finds where each line of a full subject starts, as a list of letter positions for each word.
 * The lines are then fixed while typing. Otherwise a tight line could wrap back and forth, because
 * a half-typed word is a hair wider or narrower than a whole one.
 */
function lineStarts(fullWords, sponsors) {
  $('subject').classList.remove('fixed-lines');
  renderTyping({ words: fullWords }, fullWords, sponsors, []);
  const range = document.createRange();
  let lineTop = null;
  let piece = $('subject').firstElementChild;
  const starts = fullWords.map((full) => {
    if (!full) return [];
    const text = piece.firstElementChild.firstChild;
    piece = piece.nextElementSibling;
    return [...full.matchAll(/\S/g)].map(({ index }) => index).filter((index) => {
      range.setStart(text, index);
      range.setEnd(text, index + 1);
      const { top } = range.getBoundingClientRect();
      const isNewLine = lineTop !== null && top - lineTop > 4;
      lineTop = top;
      return isNewLine;
    });
  });
  $('subject').classList.add('fixed-lines');
  return starts;
}

/**
 * Shows the subject partway through typing. The letters that aren't there yet still take up their
 * space, invisibly. So every word starts out on the right line instead of jumping down to it later.
 */
function renderTyping({ words, at }, fullWords, sponsors, starts) {
  $('subject').replaceChildren(...fullWords.flatMap((full, i) => {
    if (!full) return [];
    const isSponsor = i > 0 && i <= sponsors.length;
    const held = state.held.has(sponsors[i - 1]);
    const startsLine = (index) => starts[i]?.includes(index);
    const letters = [...full.split('').entries()].map(([index, letter]) => {
      if (letter === ' ' && startsLine(index + 1)) return '\n';
      return index > 0 && full[index - 1] !== ' ' && startsLine(index) ? `\n${letter}` : letter;
    });
    const typed = words[i].length;
    const piece = make(held ? 'mark' : 'span');
    if (isSponsor) piece.classList.add('sponsor');
    piece.append(make(isSponsor && !held ? 'u' : 'span', letters.slice(0, typed).join('')));
    if (i === at) piece.append(make('span', '', { class: 'cursor' }));
    if (typed < full.length) piece.append(make('span', letters.slice(typed).join(''), { class: 'untyped' }));
    return [plainText(startsLine(0) ? '\n' : ' '), piece];
  }).slice(1));
}

/**
 * Leaves the cursor beside the last letter for a moment. It's put there by position, because in
 * the flow of the text, some browsers move it to a line of its own when they balance the lines.
 */
function showLeavingCursor() {
  const headline = $('subject').lastChild;
  const lastLetter = document.createRange();
  lastLetter.setStart(headline, headline.length - 1);
  lastLetter.setEnd(headline, headline.length);
  const letter = lastLetter.getBoundingClientRect();
  const subject = $('subject').getBoundingClientRect();
  const cursor = make('span', '', { class: 'cursor leaving' });
  cursor.style.left = `${letter.right - subject.left}px`;
  cursor.style.top = `${letter.top + letter.height / 2 - subject.top}px`;
  $('subject').append(cursor);
}

/** Rubs out the sponsors that are leaving and types in the new ones, then delivers the email. */
function typeInto(team) {
  const old = state.open.team;
  waitingTeam = team;
  clearTimeout(pictureTimer); // this email is on its way out, so it won't need a picture
  addToHistory(team);
  renderControls();
  if (!canMove()) return finishTyping();

  // Line the two names up. If one is shorter, leave a gap where the extra sponsor goes.
  const before = [...old.brands];
  const after = [...team.brands];
  if (after.length > before.length) before.push(null);
  if (after.length < before.length) after.splice(leavingPosition(before, [...state.held]), 0, null);
  const from = wordsOf(old, before);
  const to = wordsOf(team, after);
  const held = before.flatMap((id, i) => (state.held.has(id) ? [i + 1] : [])); // the first word is before the sponsors
  const keys = keystrokes(from, to, held);

  document.body.classList.add('typing');
  backToTop();
  const start = performance.now();
  let shown = null;
  let starts;
  const draw = (now) => {
    const key = keys.findLast(({ time }) => time <= now - start);
    if (key === keys.at(-1)) { // also true if there was nothing to type
      finishTyping();
      if (key?.at === to.length - 1) showLeavingCursor();
      return;
    }
    if (key && key !== shown) { // there's a new letter
      const fullWords = key.typing ? to : from;
      glide(() => {
        if (key.typing !== shown?.typing) starts = lineStarts(fullWords, before);
        renderTyping(key, fullWords, before, starts);
      });
      shown = key;
    }
    typingFrame = requestAnimationFrame(draw);
  };
  typingFrame = requestAnimationFrame(draw);
}

// --- Buttons ---

$('another').addEventListener('click', () => {
  if (finishTyping()) return; // a second click skips the typing
  if (state.open.team.brands.every((id) => state.held.has(id))) {
    return toast('You’ll need to let go of a sponsor first.');
  }
  typeInto(nextTeam(state.open.team, { ...options(), held: [...state.held] }));
});

$('subject').addEventListener('click', (event) => {
  const button = event.target.closest('[data-keep]');
  if (!button) return;
  const id = button.dataset.keep;
  if (!state.held.delete(id)) state.held.add(id);
  rememberKeeping();
  button.setAttribute('aria-pressed', state.held.has(id));
  renderControls();
});

function resize(change) {
  finishTyping();
  const { team } = state.open;
  const target = team.brands.length + change;
  if (target >= 1 && target <= MAX_SPONSORS) typeInto(nextTeam(team, { ...options(), change, held: [...state.held] }));
}
$('fewer').addEventListener('click', () => resize(-1));
$('more').addEventListener('click', () => resize(1));

$('region').addEventListener('change', () => {
  finishTyping();
  typeInto(nextTeam(state.open.team, { ...options(), held: [...state.held] }));
});

// On phones the inbox and the email take turns. On bigger screens you see both.
const showInbox = (show) => {
  document.body.classList.toggle('show-inbox', show);
  $('inbox-button').setAttribute('aria-expanded', show);
};
$('inbox-button').addEventListener('click', () => {
  finishTyping();
  showInbox(!document.body.classList.contains('show-inbox'));
  backToTop();
});

$('emails').addEventListener('click', (event) => {
  const button = event.target.closest('[data-email]');
  if (!button) return;
  const email = state.inbox[button.dataset.email];
  finishTyping();
  state.held.clear();
  addToHistory(email.team, email.note);
  openEmail(email);
  showInbox(false);
  backToTop();
  // The list was redrawn, so put the focus back for anyone using a keyboard (detail is 0 for key presses).
  if (event.detail === 0) document.querySelector('#emails [aria-current]').focus({ preventScroll: true });
});

$('unsubscribe').addEventListener('click', () => {
  finishTyping();
  state.inbox = [...junkMail(3), ...state.inbox].slice(0, INBOX_LIMIT);
  renderInbox();
  makeRoom(3);
  toast('Done. You’re now subscribed to three more teams.');
});

// --- Sharing ---

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    toast(message);
  } catch {
    toast('Your browser blocked copying');
  }
}

/** Opens a phone's share menu. Returns false if it couldn't. */
async function openShareMenu(content) {
  try {
    await navigator.share(content);
    return true;
  } catch (error) {
    // They closed the menu, or it was already open. Both are fine.
    return ['AbortError', 'InvalidStateError'].includes(error.name);
  }
}

const hasShareMenu = () => Boolean(navigator.share) && isTouch();

/** Some browsers have a share menu that can't take a picture, so ask before offering it. */
const canSharePictures = () =>
  hasShareMenu() && Boolean(navigator.canShare?.({ files: [new File([''], 'test.png', { type: 'image/png' })] }));

let picture = null; // the picture of the open email, or null if nobody has started drawing it
let pictureTimer = null;
let note = ''; // the note your friend sees when they open the link

/** Draws the picture of the open email and puts it in the Share box. It can wait for something else first. */
async function drawPicture(waitFor) {
  clearTimeout(pictureTimer);
  const { release } = state.open;
  const thisPicture = Promise.resolve(waitFor).then(() => releaseImage(release)).catch(() => null);
  picture = thisPicture;
  const file = await thisPicture;
  if (thisPicture !== picture) return; // another email was opened since
  if (file) $('share-picture').src = URL.createObjectURL(file);
  else picture = null; // it failed, so try again next time
}

/**
 * Gets the picture ready while you're reading, so it's already there when you press Share. The short
 * wait lets the page finish moving, and skips emails that you go straight past.
 */
function preparePicture() {
  URL.revokeObjectURL($('share-picture').src); // forget the last one
  $('share-picture').removeAttribute('src');
  picture = null;
  clearTimeout(pictureTimer);
  pictureTimer = setTimeout(drawPicture, PICTURE_DELAY);
}

$('share').addEventListener('click', () => {
  finishTyping();
  const { release } = state.open;
  note = randomNote(note);

  // Phones send things with their share menu. Computers copy and save instead.
  $('send-link').textContent = hasShareMenu() ? 'Send the link' : 'Copy the link';
  $('send-picture').textContent = canSharePictures() ? 'Send the picture' : 'Save the picture';
  $('copy').hidden = hasShareMenu();
  $('share-picture').alt = `${release.name} ${release.headline}`;
  $('share-box').showModal();

  // If you were too quick, draw the picture now. That takes a moment, so let the box finish sliding first.
  if (!picture) {
    drawPicture(Promise.allSettled($('share-box').getAnimations().map((animation) => animation.finished)));
  }
});

// Send one thing at a time. An iPhone names its share menu after whatever is in it, and with
// a picture and a link together it just says "Image".
$('send-link').addEventListener('click', async () => {
  $('share-box').close();
  const { team, release } = state.open;
  const url = linkTo(team, note);
  if (hasShareMenu() && await openShareMenu({ title: release.name, url })) return;
  copy(url, 'Link copied. Now paste it to a friend.');
});

$('send-picture').addEventListener('click', async () => {
  $('share-box').close();
  const file = await picture;
  if (!file) return toast('Couldn’t make the picture. Please try again.');
  if (canSharePictures() && await openShareMenu({ files: [file] })) return;
  const url = URL.createObjectURL(file);
  make('a', '', { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
});

$('copy').addEventListener('click', () => {
  $('share-box').close();
  copy(releaseAsText(state.open.release, linkTo(state.open.team)), 'Email text copied');
});

let playing = null;
function showPlaying(isPlaying) {
  if (!isPlaying) playing = null;
  $('radio').classList.toggle('playing', isPlaying);
  $('radio').lastChild.textContent = isPlaying ? ' Stop team radio' : ' Play team radio';
}

if ('speechSynthesis' in window) {
  $('radio').addEventListener('click', () => {
    finishTyping();
    const wasPlaying = $('radio').classList.contains('playing');
    speechSynthesis.cancel();
    showPlaying(false);
    if (wasPlaying) return; // a second press stops it
    const line = new SpeechSynthesisUtterance(`It’s lights out, and away goes ${teamName(state.open.team)}!`);
    line.rate = 0.9; // a little slower than normal, so long names are easy to follow
    playing = line; // some browsers forget to say it ended unless we keep hold of it
    line.onend = line.onerror = () => { if (playing === line) showPlaying(false); };
    showPlaying(true);
    speechSynthesis.speak(line);
  });
} else {
  $('radio').hidden = true;
}

// --- Desktop files ---

$('desktop').addEventListener('click', (event) => {
  const file = event.target.closest('[data-says]');
  if (file) toast(file.dataset.says);
});

// --- Emailing Freddie ---

// The address is spelled backward and only put together when somebody clicks, so programs
// that collect email addresses won't find it in the code or on the page.
function emailFreddie(subject, body = '') {
  const address = ['olleh', 'se.tirweidderf'].map((part) => [...part].reverse().join('')).join('@');
  const href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  make('a', '', { href }).click();
  toast(`Opening an email to ${address}`); // so people without an email app can still see it
}

$('contact').addEventListener('click', (event) => {
  event.preventDefault();
  emailFreddie('F1 team name generator');
});

$('suggest').addEventListener('click', () => {
  $('settings').close();
  emailFreddie('F1 sponsor', 'Hi Freddie,\n\nPlease add this sponsor: ');
});

// --- Boxes that open over the page ---

$('help-button').addEventListener('click', () => $('help').showModal());

$('settings-button').addEventListener('click', (event) => {
  finishTyping();
  // On bigger screens the box opens just above the button. Phones ignore this and use the bottom of the screen.
  const button = event.currentTarget.getBoundingClientRect();
  $('settings').style.setProperty('--right', `${document.documentElement.clientWidth - button.right}px`);
  $('settings').style.setProperty('--bottom', `${innerHeight - button.top + 12}px`);
  $('settings').showModal();
});

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  // Clicking the dimmed page around the box closes it too.
  dialog.addEventListener('click', (event) => {
    const box = dialog.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right
      && event.clientY >= box.top && event.clientY <= box.bottom;
    if (event.target === dialog && !inside) dialog.close();
  });
}

addEventListener('touchstart', () => {}, { passive: true }); // iPhones only show a press if something listens for touches

// --- Start ---

const first = teamFromQuery(location.search) ?? generateTeam(options());
$('region').value = first.region;
state.recent = first.brands;
state.inbox = junkMail(4, 23);
receive(first, noteFromQuery(location.search));
