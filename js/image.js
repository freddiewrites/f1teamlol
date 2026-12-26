// Makes the picture people can save or share. It looks like the top of the email.

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 72;

// The line at the bottom, in pieces so the address can be bold.
const SMALL_PRINT = [
  ['Anyone can start a team at ', 400, '#646872'],
  ['manysponsors.com', 600, '#1b1d21'],
  ['. That’s how this one happened.', 400, '#646872'],
];

function wrap(context, text, maxWidth) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (!lines.at(-1) || context.measureText(longer).width <= maxWidth) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Returns a PNG file of the email. */
export async function releaseImage({ name, headline, sender, badge, color, recipients }) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  const write = (text, x, y, font, fill) => {
    context.font = `${font} Inter, sans-serif`;
    context.fillStyle = fill;
    context.fillText(text, x, y);
  };

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, WIDTH, HEIGHT);

  // Who it's from
  context.fillStyle = color;
  context.beginPath();
  context.arc(MARGIN + 38, 106, 38, 0, Math.PI * 2);
  context.fill();
  context.textAlign = 'center';
  write(badge, MARGIN + 38, 116, '600 28px', '#ffffff');
  context.textAlign = 'left';
  write(sender, MARGIN + 98, 98, '600 28px', '#1b1d21');
  write(`To: ${recipients}`, MARGIN + 98, 134, '400 25px', '#646872');

  // The subject, as big as will fit
  let size = 92;
  let lines;
  do {
    size -= 2;
    context.font = `600 ${size}px Inter, sans-serif`;
    lines = wrap(context, `${name} ${headline}`, WIDTH - MARGIN * 2);
  } while (lines.length * size * 1.18 > 340);
  lines.forEach((line, i) => write(line, MARGIN, 200 + size * 0.85 + i * size * 1.18, `600 ${size}px`, '#1b1d21'));

  context.fillStyle = '#e3e5e9';
  context.fillRect(MARGIN, 558, WIDTH - MARGIN * 2, 2);
  let x = MARGIN;
  for (const [text, weight, fill] of SMALL_PRINT) {
    write(text, x, 598, `${weight} 25px`, fill);
    x += context.measureText(text).width;
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new File([blob], 'announcement.png', { type: 'image/png' });
}
