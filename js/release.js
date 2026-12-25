// Writes the press release email. The jokes live here, so this is the file to edit
// if you want to change what the team says.
//
// The same team always gets the same release. That way a shared link shows
// your friend exactly what you saw.

import { nameParts, teamName } from './generator.js';

const HEADLINES = [
  'unveils simple new name',
  'confirms yet another new name',
  'reveals bold new identity',
  'would like you to use its full name',
  'finds room for one more logo',
  'announces name, runs out of breath',
];

const INTROS = [
  'from the next race, or until somebody offers more money',
  'with immediate effect, pending a check that it fits on the car',
  'for the rest of the season, budget cap permitting',
  'on a multi-year deal that nobody has read to the end',
];

const PRINCIPAL = [
  '“We wanted something the fans could chant,” said the team principal, who needed a drink of water halfway through.',
  '“This name has been in the wind tunnel for months,” said the team principal. “The numbers look really strong.”',
  '“We’re not here to talk about the money,” said the team principal, standing in front of all of the logos.',
  '“For sure, it’s a long name,” said the team principal. “But we believe there’s more length to come.”',
  '“We left nothing on the table,” said the team principal. “Mostly because there’s a logo on the table.”',
  '“It’s an evolution of last week’s name,” said the team principal. “We’ve kept the best bits, which were the invoices.”',
];

const DRIVER = [
  'The driver called the name “positive overall” but reported some understeer in the middle.',
  'The driver said the team would take the name “word by word” and see where it was on Sunday.',
  'The driver confirmed there’s still a small gap on the left glove.',
  'The driver asked the garage to repeat the name, then asked again, then said “copy”.',
  'The driver said the new name “feels quick” but is still losing time in the final syllables.',
  'The driver is learning the name in the simulator and hopes to finish it by qualifying.',
];

const GREETINGS = ['Dear all,', 'Dear media colleagues,', 'Hi all,', 'Dear sponsor (delete as appropriate),'];

const RECIPIENTS = [
  'Accredited media, sponsors, sponsors’ sponsors',
  'Everyone we’ve ever met',
  'All media, two drivers, one accountant',
  'Undisclosed sponsors',
];

// The warning at the top of the email, by number of sponsors. Short names don't get one.
const WARNINGS = {
  4: 'The stewards have noted the length of this name.',
  5: 'This name is under investigation for exceeding track limits.',
  6: 'This name has been given a five-second penalty.',
};

// The note that goes with a forwarded email, picked at random. Links store a note's position
// in this list, so add new ones at the end. To stop using one, add it to RETIRED_NOTES
// rather than deleting it, so old links still show it.
export const NOTES = [
  'Thoughts?',
  'Is this legal?',
  'Does this fit on a cap?',
  'This is my team now.',
  'Please advise.',
  'Per my last email, no.',
  'The stewards are investigating this name for exceeding track limits.',
];
const RETIRED_NOTES = ['Is this legal?'];

// Background colors for the round initials. White text is readable on all of them.
const COLORS = ['#c4121f', '#1c4f9c', '#0b6b47', '#6b3fa0', '#a34700', '#0f6674', '#a3195b', '#4a5568'];

const LETTERS_PER_SECOND = 14; // a brisk commentator

// The commentator line uses the units people know in each region. "covers" is how far a car
// goes in one second at that speed.
const METRIC = { speed: '320 km/h', covers: 88.9, distance: 'meters' };
const FEET = { speed: '200 mph', covers: 293.3, distance: 'feet' };
const YARDS = { speed: '200 mph', covers: 97.8, distance: 'yards' };
const UNITS = { all: METRIC, us: FEET, uk: YARDS, au: METRIC, valley: FEET, yc: FEET, dotcom: FEET };

/** Roughly how long some text takes to say, in seconds. */
const secondsToSay = (text) => text.length / LETTERS_PER_SECOND;

/** "Scuderia Greggs HSBC Racing" becomes "SGH". A single letter looks odd, so "Greggs Racing" becomes "GRE". */
function initials(team) {
  const words = nameParts(team).filter((part, i) => part.type === 'sponsor' || i === 0).map((part) => part.text);
  const letters = words.map((word) => word.replace(/^The /, '').match(/[\p{L}\p{N}]/u)[0]).join('');
  return (letters.length > 1 ? letters : words[0].slice(0, 3)).toUpperCase();
}

/** Turns text into a number that is always the same for the same text. */
function numberFrom(text) {
  let number = 7;
  for (const letter of text) number = (number * 31 + letter.codePointAt(0)) % 1_000_003;
  return number;
}

export function writeRelease(team) {
  const name = teamName(team);
  // A different label each time, so the headline and quotes don't always match up in the same pairs.
  const choose = (list, label) => list[numberFrom(label + name) % list.length];
  const seconds = secondsToSay(name);
  const { speed, covers, distance } = UNITS[team.region];
  const howFar = Math.round((seconds * covers) / 10) * 10;

  const code = initials(team);

  return {
    name,
    headline: choose(HEADLINES, 'headline'),
    sender: `${code} Racing Communications`,
    badge: code.slice(0, 2),
    color: choose(COLORS, 'color'),
    recipients: choose(RECIPIENTS, 'recipients'),
    warning: WARNINGS[team.brands.length] ?? '',
    greeting: choose(GREETINGS, 'greeting'),
    paragraphs: [
      `The racing team you knew by a shorter name will compete as ${name} ${choose(INTROS, 'intro')}.`,
      choose(PRINCIPAL, 'principal'),
      choose(DRIVER, 'driver'),
      `The name takes a commentator about ${seconds.toFixed(1)} seconds to say. In that time, a car at ${speed} covers about ${howFar} ${distance}.`,
    ],
  };
}

/** Picks a note to forward an email with. Pass in the last one to avoid repeating it. */
export function randomNote(last = '', random = Math.random) {
  const choices = NOTES.filter((note) => note !== last && !RETIRED_NOTES.includes(note));
  return choices[Math.floor(random() * choices.length)];
}

/** Finds the friend's note in a link such as "?greggs-racing&note=2". Returns '' if there isn't one. */
export const noteFromQuery = (query) => NOTES[parseInt(new URLSearchParams(query).get('note'), 10)] ?? '';

/** The whole email as plain text, for pasting into a message. */
export function releaseAsText({ name, headline, greeting, paragraphs }, url) {
  return [
    `${name} ${headline}`,
    greeting,
    ...paragraphs,
    'Kind regards,\nThe communications team',
    `This is a parody. Make your own: ${url}`,
  ].join('\n\n');
}
