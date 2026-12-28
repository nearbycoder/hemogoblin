const BIG = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion', 'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion', 'vigintillion', 'unvigintillion', 'duovigintillion', 'trevigintillion', 'quattuorvigintillion', 'quinvigintillion', 'sexvigintillion', 'septenvigintillion', 'octovigintillion', 'novemvigintillion'];
const TINY = ['', 'k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'UDc', 'DDc', 'TDc', 'QaD', 'QiD', 'SxD', 'SpD', 'OcD', 'NoD', 'Vg', 'UVg', 'DVg', 'TVg', 'QaV', 'QiV', 'SxV', 'SpV', 'OcV', 'NoV'];
const cut = (x, d) => { const f = 10 ** d; return Math.floor(x * f + 1e-6) / f; };
/** [digits, word]; under a million it is just digits. */
export function split(x, words = BIG, from = 2) {
  if (!(x > 0)) return ['0', ''];
  let e = Math.max(0, Math.floor(Math.log10(x) / 3 + 1e-9)); if (e < from) return [x < 10 && x % 1 ? cut(x, 1).toString() : Math.floor(x).toLocaleString('en'), ''];
  if (e >= words.length) return [cut(x / 10 ** Math.floor(Math.log10(x)), 2) + 'e' + Math.floor(Math.log10(x)), ''];
  const m = x / 10 ** (e * 3); return [cut(m, m < 10 ? 3 : m < 100 ? 2 : 1).toFixed(m < 10 ? 3 : m < 100 ? 2 : 1), words[e]];
}
export const long = x => split(x).filter(Boolean).join(' ');
export const short = x => split(x, TINY, 2).filter(Boolean).join(' ');
export function time(s) { s = Math.max(0, Math.round(s)); if (s < 60) return s + 's'; if (s < 3600) return Math.floor(s / 60) + 'm ' + (s % 60) + 's'; if (s < 172800) return Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm'; return Math.floor(s / 86400) + 'd ' + Math.floor(s % 86400 / 3600) + 'h'; }
