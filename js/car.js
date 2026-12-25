// Draws the car as an SVG (a picture made of shapes described in text) and
// prints each sponsor on it, sized to fit its panel.

import { BRANDS_BY_ID } from './brands.js';

// Each livery sets the page color as well as the car.
//   bg, ink            the page background and the text on it
//   body, decal        the car and the sponsor names on it
//   trim, trimDecal    the wings and stripe, and the sponsor names on them
export const LIVERIES = [
  { bg: '#e6331f', ink: '#ffffff', body: '#fff3dc', decal: '#14245e', trim: '#14245e', trimDecal: '#ffffff' },
  { bg: '#1f3fd0', ink: '#ffffff', body: '#ffd426', decal: '#14245e', trim: '#e6331f', trimDecal: '#ffffff' },
  { bg: '#ff94bd', ink: '#3b0828', body: '#6a1248', decal: '#ffe3ee', trim: '#ffe14d', trimDecal: '#3b0828' },
  { bg: '#ffd21f', ink: '#1a1a1a', body: '#1552d6', decal: '#ffffff', trim: '#ffffff', trimDecal: '#1552d6' },
  { bg: '#b8a4ff', ink: '#1f0f52', body: '#ff6a3d', decal: '#1f0f52', trim: '#1f0f52', trimDecal: '#ffffff' },
  { bg: '#0b6b47', ink: '#ffffff', body: '#ffb5d2', decal: '#0b3b2b', trim: '#ffffff', trimDecal: '#0b6b47' },
  { bg: '#83d2ff', ink: '#0a1d4a', body: '#de2140', decal: '#ffffff', trim: '#ffffff', trimDecal: '#de2140' },
  { bg: '#f3f0e8', ink: '#151515', body: '#0a8a68', decal: '#ffffff', trim: '#ffd21f', trimDecal: '#151515' },
];

// Where sponsors go, best spot first. x and y are the center of the panel.
const PANELS = [
  { x: 712, y: 262, width: 270, size: 58, on: 'decal' }, // sidepod
  { x: 775, y: 187, width: 175, size: 34, on: 'decal', tilt: 9 }, // engine cover
  { x: 1068, y: 160, width: 92, size: 30, on: 'trimDecal' }, // rear wing
  { x: 382, y: 240, width: 112, size: 28, on: 'decal', tilt: -9 }, // nose
  { x: 660, y: 311, width: 230, size: 17, on: 'trimDecal' }, // floor
  { x: 124, y: 297, width: 88, size: 20, on: 'trimDecal' }, // front wing
];

const SVG = 'http://www.w3.org/2000/svg';

const wheel = (x) => `
  <g transform="translate(${x} 255)">
    <circle r="71" fill="#121316"/>
    <circle r="61" fill="none" stroke="#f4c81f" stroke-width="4" stroke-dasharray="118 74" transform="rotate(-150)"/>
    <circle r="46" fill="#2c2f36"/>
    <g class="spokes">
      ${[0, 45, 90, 135].map((turn) => `<path d="M-42-4H42V4H-42z" fill="#7d838f" transform="rotate(${turn})"/>`).join('')}
    </g>
    <circle r="46" fill="none" stroke="#9aa1ad" stroke-width="3"/>
    <circle r="10" fill="#d9dde4"/>
    <path d="M-71 0A71 71 0 0 0 71 0A71 58 0 0 1-71 0z" fill="#000" opacity=".35"/>
  </g>`;

const carShapes = ({ body, trim, trimDecal }) => `
  <defs>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".34"/>
      <stop offset=".45" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".3"/>
    </linearGradient>
  </defs>
  <ellipse cx="590" cy="327" rx="540" ry="11" fill="#000" opacity=".45"/>

  <!-- rear wing: pillar, beam, then the endplate -->
  <path d="M955 215L1012 118H1030L990 235z" fill="#1c1e23"/>
  <path d="M985 262H1085V276H985z" fill="#1c1e23"/>
  <path d="M1004 104Q1008 96 1018 96H1112Q1122 96 1122 106V200Q1122 212 1111 216L1076 232Q1066 236 1060 226L1040 196H1014Q1004 196 1004 186z" fill="${trim}"/>
  <path d="M1004 104Q1008 96 1018 96H1112Q1122 96 1122 106V118L1004 134z" fill="${body}"/>
  <path d="M1104 96H1112Q1122 96 1122 106V200Q1122 212 1111 216L1104 219z" fill="#000" opacity=".18"/>

  <!-- floor -->
  <path d="M395 296L430 284H1000L1048 262V318H420z" fill="#1c1e23"/>
  <path d="M432 302H985L996 319H424z" fill="${trim}"/>

  <!-- suspension arms -->
  <path d="M225 252L430 226M225 262L430 262M985 250L880 226M985 262L880 270" stroke="#26292f" stroke-width="8" fill="none"/>

  <!-- body: nose, cockpit, airbox, engine cover, tail -->
  <path id="shell" d="M78 284Q74 268 100 261L300 213Q390 192 452 188L486 201H596L618 150Q626 126 652 122L682 120Q704 120 730 131Q860 178 950 212L1032 238V262L940 292H452Q400 292 340 283L150 291Q84 294 78 284z" fill="${body}"/>
  <path d="M78 284Q74 268 100 261L170 244L196 289L150 291Q84 294 78 284z" fill="${trim}"/>
  <path d="M640 124L682 120Q704 120 730 131Q860 178 950 212L1032 238V250Q880 200 716 152Q680 142 634 146z" fill="${trim}"/>
  <path d="M78 284Q74 268 100 261L300 213Q390 192 452 188L486 201H596L618 150Q626 126 652 122L682 120Q704 120 730 131Q860 178 950 212L1032 238V262L940 292H452Q400 292 340 283L150 291Q84 294 78 284z" fill="url(#shine)"/>

  <!-- sidepod -->
  <path d="M540 226Q548 214 572 214H770Q850 220 930 262L940 292H600Q556 288 540 256z" fill="${body}"/>
  <path d="M540 226Q548 214 572 214H770Q850 220 930 262L940 292H600Q556 288 540 256z" fill="url(#shine)" opacity=".7"/>
  <path d="M540 226Q546 216 562 214Q552 236 566 270Q546 262 540 252z" fill="#121316"/>
  <path d="M572 214H770Q850 220 930 262" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>

  <!-- airbox opening -->
  <path d="M620 150Q626 130 642 126Q650 140 640 162L616 166z" fill="#121316"/>

  <!-- driver and halo -->
  <path d="M484 202Q492 186 512 186H590L584 206H488z" fill="#121316"/>
  <path d="M508 194Q500 150 542 146Q580 146 582 194z" fill="${trim}"/>
  <path d="M504 178Q502 162 512 158L548 160V176Q530 182 504 178z" fill="#101a2c"/>
  <path d="M510 162L540 163V167L508 168z" fill="#8fd0ff"/>
  <path d="M436 197Q474 146 520 140L618 143" fill="none" stroke="#1c1e23" stroke-width="13" stroke-linecap="round"/>
  <path d="M446 184Q478 144 520 136L610 138" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>
  <path d="M404 186L432 178L440 188L410 196z" fill="${trim}"/>

  ${wheel(238)}
  ${wheel(955)}

  <!-- front wing -->
  <path d="M34 306L168 300V318H40Q32 318 34 306z" fill="#1c1e23"/>
  <path d="M62 281Q66 276 74 276H166Q174 276 174 284V312H56z" fill="${trim}"/>
  <path d="M62 281Q66 276 74 276H166Q174 276 174 284H60z" fill="${trimDecal}" opacity=".35"/>`;

/** Shrinks a sponsor name until it fits its panel. */
function fitText(text, panel) {
  const width = text.getComputedTextLength();
  if (width > panel.width) text.setAttribute('font-size', (panel.size * panel.width) / width);
}

/** Redraws the car inside the given <svg> element. */
export function drawCar(svg, team) {
  const livery = LIVERIES[team.livery];
  svg.innerHTML = carShapes(livery);
  PANELS.forEach((panel, i) => {
    // With fewer sponsors than panels, go round again so no panel is left empty.
    const id = team.brands[i % team.brands.length];
    const text = document.createElementNS(SVG, 'text');
    text.textContent = BRANDS_BY_ID.get(id).name;
    text.setAttribute('font-size', panel.size);
    text.setAttribute('fill', livery[panel.on]);
    text.setAttribute('transform', `translate(${panel.x} ${panel.y}) rotate(${panel.tilt ?? 0})`);
    svg.append(text);
    fitText(text, panel);
  });
}
