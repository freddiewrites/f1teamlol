// Makes the picture people can save or share. It looks like the top of the email in dark mode,
// whatever the device is set to.

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 72;

// The dark mode colors from styles.css
const PAPER = '#17181b';
const INK = '#eceef1';
const QUIET = '#a0a5b0';
const LINE = '#33363c';

const ADDRESS = /(manysponsors\.com)/; // shown in bold

// The line at the bottom of the shared picture, picked at random. It has to fit on one line.
export const SMALL_PRINT = [
  'Anyone can start a team at manysponsors.com. That’s how this one happened.',
  'Teams are formed at manysponsors.com, where nobody asks to see the money.',
  'If you’ve received this in error, you may be owed a team at manysponsors.com.',
  'This name was made at manysponsors.com. The stewards let anyone have a go.',
  'Drivers unhappy with this name can make another at manysponsors.com.',
];

/** Picks the small print for a picture. Pass in the last one to avoid repeating it. */
export function randomSmallPrint(last = '', random = Math.random) {
  const choices = SMALL_PRINT.filter((line) => line !== last);
  return choices[Math.floor(random() * choices.length)];
}

let smallPrint = ''; // the last one used

function wrap(context, text, maxWidth) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (!lines.at(-1) || context.measureText(longer).width <= maxWidth) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Returns a PNG file of the email, with a line of small print at the bottom. */
export async function releaseImage({ name, headline, sender, badge, color, recipients }) {
  await document.fonts.load('600 28px Inter').catch(() => {}); // on a slow connection it may still be on its way
  smallPrint = randomSmallPrint(smallPrint);
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  const write = (text, x, y, font, fill) => {
    context.font = `${font} Inter, sans-serif`;
    context.fillStyle = fill;
    context.fillText(text, x, y);
  };

  context.fillStyle = PAPER;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  // Who it's from
  context.fillStyle = color;
  context.beginPath();
  context.arc(MARGIN + 38, 106, 38, 0, Math.PI * 2);
  context.fill();
  context.textAlign = 'center';
  write(badge, MARGIN + 38, 116, '600 28px', '#ffffff');
  context.textAlign = 'left';
  write(sender, MARGIN + 98, 98, '600 28px', INK);
  write(`To: ${recipients}`, MARGIN + 98, 134, '400 25px', QUIET);

  // The subject, as big as will fit
  let size = 92;
  let lines;
  do {
    size -= 2;
    context.font = `600 ${size}px Inter, sans-serif`;
    lines = wrap(context, `${name} ${headline}`, WIDTH - MARGIN * 2);
  } while (lines.length * size * 1.18 > 340);
  lines.forEach((line, i) => write(line, MARGIN, 200 + size * 0.85 + i * size * 1.18, `600 ${size}px`, INK));

  context.fillStyle = LINE;
  context.fillRect(MARGIN, 558, WIDTH - MARGIN * 2, 2);
  let x = MARGIN;
  for (const text of smallPrint.split(ADDRESS)) {
    if (ADDRESS.test(text)) write(text, x, 598, '600 25px', INK);
    else write(text, x, 598, '400 25px', QUIET);
    x += context.measureText(text).width;
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new File([blob], 'announcement.png', { type: 'image/png' });
}
