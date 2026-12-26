// Works out the retyping effect, one key press at a time.
//
// It only does the planning: which letters are showing, and when. js/app.js puts them on the page.

const RUB_OUT = 22; // milliseconds per letter
const TYPE = 48;
const PAUSE = 180; // between rubbing out and typing
export const LONGEST_TYPING = 2000; // long names speed up so nobody has to wait

/**
 * Both names are lists of words with matching positions, such as
 * ['Scuderia', 'Greggs', 'HSBC', 'Racing']. An empty string means nothing goes there.
 * held lists the positions of the words to leave alone: the sponsors somebody is keeping. Any other word
 * is retyped even if the new name has it too, so it isn't left floating while the rest changes. The
 * exception is the start of the name, such as "Scuderia", because you'd stop deleting when you got there.
 * Returns a list of { words, at, time, typing }: what to show, which word the cursor is in, when, and
 * whether it's typing the new name (true) or still rubbing out the old one (false).
 */
export function keystrokes(from, to, held = []) {
  const firstChange = from.findIndex((word, i) => word !== to[i]);
  if (firstChange === -1) return [];
  const changing = from.map((_, i) => i).filter((i) => i >= firstChange && !held.includes(i));
  const words = [...from];
  const keys = [];
  let time = 0;
  let typing = false;
  const press = (at, text, wait) => {
    words[at] = text;
    time += wait;
    keys.push({ words: [...words], at, time, typing });
  };

  // Rub out from the end, as you would with the delete key.
  for (const i of changing.toReversed()) {
    while (words[i]) press(i, words[i].slice(0, -1), RUB_OUT);
  }
  time += PAUSE;
  typing = true;
  for (const i of changing) {
    for (let length = 1; length <= to[i].length; length++) {
      // Slightly uneven gaps feel more like a person typing.
      press(i, to[i].slice(0, length), TYPE + ((length * 29 + i * 17) % 21) - 10);
    }
  }

  const speedUp = Math.min(1, LONGEST_TYPING / time);
  return keys.map((key) => ({ ...key, time: key.time * speedUp }));
}
