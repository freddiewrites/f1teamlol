// Makes the picture people can save or share: the name, in the team's colors.

import { nameParts } from './generator.js';
import { LIVERIES } from './liveries.js';

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 60;
const DISPLAY = '"Sofia Sans Extra Condensed"';

/** Splits words into lines that fit. Each part (a sponsor, or "F1 Team") stays in one piece. */
function wrap(context, parts, maxWidth) {
  const lines = [''];
  for (const part of parts) {
    const longer = `${lines.at(-1)} ${part}`.trim();
    if (!lines.at(-1) || context.measureText(longer).width <= maxWidth) lines[lines.length - 1] = longer;
    else lines.push(part);
  }
  return lines;
}

/** Returns a PNG file of the team's announcement. */
export async function teamImage(team, release) {
  const { main, mainInk } = LIVERIES[team.livery];
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  context.fillStyle = main;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  // Start with huge type and shrink it until the name fits.
  const parts = nameParts(team).map((part) => part.text);
  const maxWidth = WIDTH - MARGIN * 2;
  let size = 230;
  let lines;
  do {
    size -= 4;
    context.font = `italic 900 ${size}px ${DISPLAY}`;
    lines = wrap(context, parts, maxWidth);
  } while (size > 40 && (lines.length * size * 0.9 > 390
    || lines.some((line) => context.measureText(line).width > maxWidth)));

  context.fillStyle = mainInk;
  context.textBaseline = 'alphabetic';
  lines.forEach((line, i) => context.fillText(line, MARGIN, 40 + size * 0.8 + i * size * 0.9));
  context.font = `italic 800 58px ${DISPLAY}`;
  context.fillText(release.headline, MARGIN, 512);

  // Kerb and small print
  for (let x = 0, i = 0; x < WIDTH; x += 60, i++) {
    context.fillStyle = i % 2 ? '#ffffff' : '#d8202c';
    context.fillRect(x, 550, 60, 16);
  }
  context.fillStyle = '#16171b';
  context.fillRect(0, 566, WIDTH, 64);
  context.fillStyle = '#ffffff';
  context.font = '600 26px "Sofia Sans"';
  context.fillText('Parody press release. Not a real team, sadly.', MARGIN, 607);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new File([blob], 'my-f1-team.png', { type: 'image/png' });
}
