// Writes the press release. The jokes live here, so this is the file to edit
// if you want to change what the team says.
//
// The same team always gets the same release. That way a shared link shows
// your friend exactly what you saw.

import { BRANDS_BY_ID } from './brands.js';
import { teamName } from './generator.js';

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

// Indexed by how many sponsors there are.
const STEWARDS = [
  null,
  'The stewards reviewed the name and took no further action.',
  'The stewards noted the name and took no further action.',
  'The stewards have noted the length of this name.',
  'This name is under investigation for exceeding track limits.',
  'This name has been given a five-second penalty.',
  'This name has been shown the black flag.',
];

const JOBS = {
  food: 'Catering',
  tech: 'Turning It Off and On Again',
  social: 'Oversharing',
  media: 'Something to Watch',
  shops: 'Retail Therapy',
  money: 'Counting',
  travel: 'Getting There',
  home: 'Odd Jobs',
  search: 'Looking Things Up',
  internet: 'Dial-Up',
  websites: 'Under Construction',
  software: 'Buffering',
};

const LETTERS_PER_SECOND = 14; // a brisk commentator
const METERS_PER_SECOND = 89.4; // 200 mph

/** Roughly how long some text takes to say, in seconds. */
export const secondsToSay = (text) => text.length / LETTERS_PER_SECOND;

/** The three-letter code a timing screen would use: "Taco Bell" becomes "TAC". */
export const shortCode = (name) => name.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 3).toUpperCase();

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
  const meters = Math.round((seconds * METERS_PER_SECOND) / 10) * 10;

  const partners = team.brands.map((id) => {
    const brand = BRANDS_BY_ID.get(id);
    return {
      id,
      name: brand.name,
      code: shortCode(brand.name),
      job: `Official ${JOBS[brand.category]} Partner`,
      seconds: secondsToSay(brand.name),
    };
  });

  return {
    name,
    headline: choose(HEADLINES, 'headline'),
    paragraphs: [
      `The racing team you knew by a shorter name will compete as ${name} ${choose(INTROS, 'intro')}.`,
      choose(PRINCIPAL, 'principal'),
      choose(DRIVER, 'driver'),
      `The name takes a commentator about ${seconds.toFixed(1)} seconds to say. In that time, a car at 200 mph covers about ${meters} meters.`,
    ],
    stewards: STEWARDS[team.brands.length],
    partners,
  };
}

/** The whole release as plain text, for pasting into a message. */
export function releaseAsText({ name, headline, paragraphs, stewards, partners }, url) {
  return [
    `${name} ${headline}`,
    ...paragraphs,
    partners.map((partner) => `${partner.name}: ${partner.job}`).join('\n'),
    `Stewards’ note: ${stewards}`,
    `This is a parody. Make your own: ${url}`,
  ].join('\n\n');
}
