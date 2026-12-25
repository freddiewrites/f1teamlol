// Turns a team into the short code in "SGH Racing Communications", and avoids codes that
// spell something unfortunate.
//
// The words to avoid are in ROT13, so this file isn't a page of insults. ROT13 swaps each
// letter for the one 13 places along, and doing it twice gets you back to the start.
// To add a word, paste it into any ROT13 website and put the result in one of the lists.

const rot13 = (text) =>
  text.replace(/[A-Z]/g, (letter) => String.fromCharCode(((letter.charCodeAt(0) - 65 + 13) % 26) + 65));
const decode = (list) => rot13(list).trim().split(/\s+/);

// Never allowed, even as part of a longer code.
export const AVOID_ANYWHERE = decode(`
  XXX PHAG PAHG SHPX SHX SPHX SHK CUHX FUVG PBPX QVPX GJNG JNAX FYHG JUBER PHZ SNT AVT ARTEB ANMV WNC
  CNXV FCVP FCNP FCNM FCNFGVP ERGNEQ ZBAT PBBA XVXR TBBX PUVAX QLXR CBBS GENAAL JBT LVQ TLCB CVXRL ENCR
  ENCV CRQB CNRQB ABAPR VAPRFG YBYVGN NANY NAHF NEFR CRAVF INTVA IHYIN PYVG YNOVN OBBO GVGF GVGG AVCCYR
  CBEA CEBA FRK WVM WVFZ FRZRA FCHAX CVFF CHOR ZVYS OQFZ GHEQ PENC OVGPU CEVPX CHFF OBARE QVYQB SNAAL
  DHVZ ZVATR TNFU BETL BETNFZ AHQR UBZB YRFOB VFVF UNZNF UVGYRE NQBYS URVY AFQNC VAPRY XLF FGSH TGSB
  JGS SSF FYNT FXNAX UBBXRE RFPBEG ONFGNEQ ORYYRAQ OHTTRE OBYYBPX OYBJW UNAQW EVZW GJVAX UBEAL XABO
  JVYYL FUNT ZHSS FZHG FGENCBA FPEBG FZRTZN ERPGHZ ERPGNY GBFFRE FHVPVQ ZHEQRE PFNZ CGUP ZRGU KKK FPNG
  XHZ XBPX SRPX FHPX NFFU OHXXNX ENTURNQ WVTNOBB UBAXRL QNEXVR ORNARE JRGONPX FANGPU TEBC SVFGV QBTTVAT
  OERNFG REBGV URAGNV FURZNYR DHRRS JNAT ONYYF CNAGL CNAGVRF ZBSB CHANAL FCBBTR FCYBBTR FBQBZL SRYPU
  IVNTEN TBNGFR TNLYBEQ AHGFNPX NEEFR
`);

// Only a problem when it's the whole code.
export const AVOID_ALONE = decode(`
  FF XX UU SH OW IQ UB FZ QC NFF NFFRF OHGG GVG QVP QVX QVXR PBX PBK XBX ABO TNL YRF WRJ JBC NOB UBR
  CHF CVF TVZC QVR QRNQ QRNGU XVYY EVC FBO SZY VEN VFVY CYB OAC RQY OYZ ZNTN FGQ FGV UVI NVQF CZF JNC
  YFQ
`);

export const isUnfortunate = (code) =>
  AVOID_ALONE.includes(code) || AVOID_ANYWHERE.some((word) => code.includes(word));

/**
 * Takes the words that count, such as ["Scuderia", "Greggs", "HSBC"], and returns "SGH".
 * If that's too short or unfortunate, it uses the start of the first sponsor instead: "GRE".
 */
export function shortCode(words, firstSponsor) {
  const letters = (word) => word.replace(/^The /, '').replace(/[^\p{L}\p{N}]/gu, '').toUpperCase();
  const initials = words.map((word) => letters(word)[0]).join('');
  const choices = [initials, letters(firstSponsor).slice(0, 3), letters(firstSponsor).slice(0, 2)];
  return choices.find((code) => code.length > 1 && !isUnfortunate(code)) ?? 'F1';
}

/** The one or two letters in the round badge. */
export function badgeFor(code) {
  const pair = code.slice(0, 2);
  return isUnfortunate(pair) ? code[0] : pair;
}
