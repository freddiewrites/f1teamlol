// The voice for the team radio message. Every phone and computer comes with its own set of
// voices, so this asks for a calm British one and takes whatever the browser suggests if it's missing.

const SPEED = 0.9; // 1 is the voice's normal speed

// Best first: iPhones and Macs have Daniel or Arthur, Edge has Ryan, Chrome has its own, and Windows has George.
const FAVORITES = [/\bDaniel\b/, /\bArthur\b/, /\bRyan\b/, /Google UK English Male/, /\bGeorge\b/];

/** Picks the first favorite this device has. Android writes languages as "en_GB", so allow both. */
export function pickVoice(voices) {
  const british = voices.filter((voice) => /^en[-_]GB/i.test(voice.lang));
  for (const name of FAVORITES) {
    const match = british.find((voice) => name.test(voice.name));
    if (match) return match;
  }
  return null;
}

export const canSpeak = () => 'speechSynthesis' in window;

/** Some browsers only start loading their voices when you first ask, so ask before they're needed. */
export const loadVoices = () => speechSynthesis.getVoices();

export function speak(text) {
  speechSynthesis.cancel(); // stop the last message if it's still going
  const line = new SpeechSynthesisUtterance(text);
  line.lang = 'en-GB';
  line.voice = pickVoice(speechSynthesis.getVoices());
  line.rate = SPEED;
  speechSynthesis.speak(line);
}
