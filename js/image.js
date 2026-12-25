// Makes the picture people can download: the name, the car and nothing else.

import { LIVERIES } from './car.js';
import { teamName } from './generator.js';

const WIDTH = 1200;
const HEIGHT = 630;
const FONT = 'Sofia Sans Extra Condensed';

async function fontAsDataUrl() {
  const url = new URL('../fonts/sofia-sans-extra-condensed-italic.woff2', import.meta.url);
  const blob = await (await fetch(url)).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// An SVG loaded as an image can't see the page's fonts, so the font travels inside it.
async function carAsImage(svg) {
  const copy = svg.cloneNode(true);
  const [, , width, height] = svg.getAttribute('viewBox').split(' ');
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', width);
  copy.setAttribute('height', height);
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = `
    @font-face { font-family: Decal; src: url(${await fontAsDataUrl()}); font-weight: 1 1000; }
    text { font-family: Decal; font-weight: 900; text-anchor: middle; dominant-baseline: central; }`;
  copy.prepend(style);

  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();
  return image;
}

function wrap(context, text, maxWidth) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (context.measureText(longer).width <= maxWidth || !lines.at(-1)) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Returns a PNG file of the team. */
export async function teamImage(svg, team) {
  const { bg, ink } = LIVERIES[team.livery];
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  context.fillStyle = bg;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = '#1b1c20';
  context.fillRect(0, 545, WIDTH, 85);

  // Find the biggest type that fits above the car.
  const setFont = (size) => { context.font = `italic 900 ${size}px "${FONT}"`; };
  let size = 170;
  let lines;
  do {
    size -= 4;
    setFont(size);
    lines = wrap(context, teamName(team), WIDTH - 100);
  } while (size > 40 && (lines.length * size * 0.88 > 240
    || lines.some((line) => context.measureText(line).width > WIDTH - 100)));

  context.fillStyle = ink;
  context.textBaseline = 'top';
  lines.forEach((line, i) => context.fillText(line, 50, 30 + i * size * 0.88));

  const car = await carAsImage(svg);
  const carWidth = 1000;
  const carHeight = (carWidth * car.height) / car.width;
  context.drawImage(car, 100, 585 - carHeight, carWidth, carHeight);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new File([blob], 'my-f1-team.png', { type: 'image/png' });
}
