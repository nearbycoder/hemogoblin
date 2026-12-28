// Every icon in the game, drawn by hand in SVG. K is the outline, everything else is a mess.
import { EMBLEMS } from './emblems.js';
const K = '#1d0b12';
const eye = (x, y, r = 4, dx = 0, dy = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y + dy}" r="${r * .42}" fill="${K}" stroke="none"/>`;
const drip = (x, y, h = 8, c = '#c8102e') => `<path d="M${x - 2.5} ${y}v${h}a2.5 2.5 0 0 0 5 0v-${h}z" fill="${c}" stroke="none"/>`;
const blood = 'fill="#c8102e"';
const B = [
  // syringe
  `<path d="M12 52 24 40" stroke-width="3"/><path d="m22 34 8 8 22-22-8-8z" fill="#e9f6f2"/><path d="m22 34 8 8 13-13-8-8z" ${blood}/><path d="m41 9 14 14M50 14l8-8M52 2l10 10"/>${eye(37, 24, 3.5, 1, 1)}${eye(42, 29, 3.5, 1, 1)}${drip(12, 52, 5)}`,
  // mosquito
  `<path d="M30 22C14 2 4 12 26 28M36 22C54 2 62 14 38 28" fill="#cfe9ee"/><ellipse cx="38" cy="40" rx="14" ry="10" ${blood}/><path d="M32 32v17M40 30v20" stroke-width="2"/><circle cx="22" cy="32" r="9" fill="#6b5a4e"/><path d="M15 37 4 52"/>${eye(18, 29, 4, -1, 1)}${eye(26, 29, 4, -1, 1)}<path d="m30 49-6 10M40 50v10M48 46l8 9"/><path d="m22 40 3 8 3-8z" fill="#ffd23f" stroke-width="2"/>`,
  // papercut clerk
  `<path d="M12 8h30l10 10v38H12z" fill="#fff8e6"/><path d="M42 8v10h10" fill="#e4d5b0"/><path d="M20 44h22M20 50h14" stroke-width="2"/>${eye(26, 27, 5, 1, 0)}${eye(39, 27, 5, 1, 0)}<path d="M26 37q6 4 13 0"/><path d="m2 30 14-6-3 9z" fill="#f2b591"/>${drip(12, 31, 9)}${drip(17, 30, 4)}`,
  // nosebleed kid
  `<circle cx="32" cy="32" r="22" fill="#f6c39c"/><path d="M11 24C14 4 50 2 54 26c-8-8-12-4-18-8-6 6-14 2-25 6z" fill="#e07a1f"/>${eye(24, 30, 5, 0, -1)}${eye(40, 30, 5, 0, -1)}<path d="M29 36q3 5 7 0" fill="#eba57c"/><path d="M29 38v14q0 3 2 3t2-3V38zM34 38v8q0 3 2 3t2-3v-8z" ${blood} stroke-width="2"/><path d="M40 49q5 0 6-4" />`,
  // leech daycare
  `<path d="M8 30 32 8l24 22v26H8z" fill="#ffd23f"/><path d="M4 32 32 6l28 26" fill="none" stroke="${K}" stroke-width="5"/><path d="M4 32 32 6l28 26" fill="none" stroke="#e8505b" stroke-width="2"/><path d="M22 56c-2-22 20-22 18-4 0 8 12 6 10-4" fill="#4b3b5b"/><path d="M22 56c-2-22 20-22 18 0z" fill="#4b3b5b"/>${eye(27, 44, 3.5)}${eye(35, 44, 3.5)}<circle cx="31" cy="51" r="3" fill="#ff9db0" stroke-width="2"/>`,
  // blood bank
  `<path d="M6 24 32 6l26 18z" fill="#f4e4c1"/><path d="M10 24h44v26H10z" fill="#fff8e6"/><path d="M16 26v22M26 26v22M38 26v22M48 26v22" stroke-width="5" stroke="#d8c394"/><path d="M6 50h52v8H6z" fill="#f4e4c1"/><path d="M32 10q6 7 0 10-6-3 0-10z" ${blood} stroke-width="2"/><path d="M25 32h14v18H25z" ${blood}/>${eye(29, 38, 2.5)}${eye(35, 38, 2.5)}${drip(20, 24, 10)}${drip(44, 24, 6)}`,
  // vampire dentist
  `<path d="M8 40 2 22l14 8zM56 40l6-18-14 8z" fill="#5a1230"/><path d="M16 16c4-8 28-8 32 0l-2 22c-4 14-24 14-28 0z" fill="#dfe9d8"/><path d="M14 22C14 2 50 2 50 22L40 14l-8 8-8-8z" fill="${K}"/>${eye(25, 27, 4, 0, 1)}${eye(39, 27, 4, 0, 1)}<path d="M22 36h20l-3 7H25z" fill="#7d0a20"/><path d="m25 36 2 6 3-6zM34 36l3 6 2-6z" fill="#fff" stroke-width="1.5"/><circle cx="32" cy="10" r="5" fill="#cfe9ee"/>`,
  // organ juicer
  `<path d="M16 8h32l-4 34H20z" fill="#cfe9ee"/><path d="M18 22h28l-2 20H20z" ${blood}/><circle cx="27" cy="28" r="5" fill="#ffb3c1"/><circle cx="38" cy="33" r="6" fill="#a83279"/>${eye(37, 24, 4, 0, 1)}<path d="M14 42h36l4 16H10z" fill="#8fa3a8"/><circle cx="32" cy="50" r="4" fill="#ffd23f"/><path d="M14 8h36" stroke-width="5"/><path d="M48 14h8v14h-9" fill="none"/>`,
  // scab mine
  `<path d="M2 58 20 18l10 10L40 10l22 48z" fill="#8a3324"/><path d="m20 18 5 5-6 10-8 5zM40 10l8 18-8-2-6 6-3-6z" fill="#b5533c" stroke-width="2"/><path d="M22 58V44q10-12 20 0v14z" fill="${K}"/>${eye(29, 49, 3, 1, 0)}${eye(37, 49, 3, 1, 0)}<path d="m46 36 12-12M50 22q8-2 10 8" stroke="#ffd9a0"/>`,
  // clown hospital
  `<circle cx="10" cy="26" r="9" fill="#ff7a1a"/><circle cx="54" cy="26" r="9" fill="#ff7a1a"/><circle cx="32" cy="34" r="21" fill="#fff"/><path d="M20 12h24v8H20z" fill="#e9f6f2"/><path d="M32 13v6M29 16h6" stroke="#c8102e"/>${eye(24, 30, 5, 1, 1)}${eye(40, 30, 5, -1, 1)}<path d="M24 22v-3M40 22v-3M24 36v3M40 36v3" stroke="#2a7fff"/><circle cx="32" cy="37" r="5" ${blood}/><path d="M20 43q12 14 24 0-12 5-24 0z" ${blood}/>`,
  // meat volcano
  `<path d="M6 58 22 22h20l16 36z" fill="#a8412f"/><path d="M22 22h20l3 8-5 8-5-5-5 12-5-12-5 4z" ${blood}/><path d="M20 22q12-8 24 0" fill="#ffb3a0"/><path d="M24 14q0-10 8-8 8-4 8 6 6 2 2 8H22q-4-4 2-6z" fill="#e8505b"/>${eye(25, 47, 4)}${eye(39, 47, 4)}<path d="M27 54h10"/><path d="M50 12q6 0 6 6t-6 4-4-8z" fill="#f4a6a0" stroke-width="2"/>`,
  // haunted elevator
  `<path d="M8 4h48v56H8z" fill="#7a5c3e"/><path d="M14 12h36v48H14z" fill="${K}"/><path d="M14 12h12v48H14zM38 12h12v48H38z" fill="#d9a441"/><path d="M14 60V42q6-8 12 0t12-4 12 4v18z" ${blood}/>${eye(29, 28, 3)}${eye(36, 28, 3)}<path d="M24 8h16" stroke="#ffd23f"/>${drip(20, 12, 16)}${drip(45, 12, 10)}`,
  // kidney vendor
  `<path d="M10 4h44v54H10z" fill="#e8505b"/><path d="M15 10h24v34H15z" fill="#cfe9ee"/><path d="M20 14q8-2 6 6-6 6-7 0zM30 14q8-2 6 6-6 6-7 0zM20 27q8-2 6 6-6 6-7 0zM30 27q8-2 6 6-6 6-7 0z" fill="#a3324f" stroke-width="2"/><path d="M15 24h24M15 37h24" stroke-width="2"/><path d="M43 14h7v8h-7z" fill="#ffd23f"/><path d="M15 48h24v6H15z" fill="${K}"/>${eye(44, 32, 3)}${eye(50, 32, 3)}<path d="M43 40h8M14 58v4M50 58v4"/>`,
  // werewolf wax
  `<path d="m12 26-4-20 14 10h20L56 6l-4 20c4 20-8 32-20 32S8 46 12 26z" fill="#7c5c46"/><path d="M22 38q10-10 20 0 2 14-10 16-12-2-10-16z" fill="#f2c9a8"/>${eye(23, 28, 5, 0, -1)}${eye(41, 28, 5, 0, -1)}<path d="M28 39h8l-4 5z" fill="${K}"/><path d="M26 49q6 4 12 0M28 49v4M36 49v4" stroke-width="2"/><path d="m34 8 16-2-2 14-15 2z" fill="#fff1b8" transform="rotate(12 42 14)"/>`,
  // blood moon
  `<circle cx="32" cy="32" r="25" ${blood}/><path d="M32 7a25 25 0 0 1 0 50 34 34 0 0 0 0-50z" fill="#8c0a22" stroke="none"/><circle cx="22" cy="18" r="4" fill="#8c0a22" stroke-width="2"/><circle cx="42" cy="46" r="5" fill="#6d071a" stroke-width="2"/>${eye(23, 31, 5, 1, 0)}${eye(39, 31, 5, -1, 0)}<ellipse cx="31" cy="43" rx="6" ry="5" fill="${K}"/>${drip(20, 55, 5)}${drip(36, 56, 6)}`,
  // cloning vat
  `<path d="M12 10h40v44H12z" fill="#9fe3c4"/><path d="M8 4h48v8H8zM8 52h48v8H8z" fill="#8fa3a8"/><path d="M32 46C14 32 20 20 28 22l4 4 4-4c8-2 14 10-4 24z" ${blood}/>${eye(28, 31, 4)}${eye(37, 31, 4)}<path d="M29 39q3-3 6 0"/><circle cx="18" cy="22" r="2" fill="#fff" stroke="none"/><circle cx="46" cy="40" r="3" fill="#fff" stroke="none"/><circle cx="17" cy="44" r="2" fill="#fff" stroke="none"/>`,
  // interstate vein
  `<path d="M2 58C14 30 26 44 28 24 30 8 48 6 62 4v20C46 24 50 34 42 44 36 52 30 54 28 60z" fill="#8c0a22"/><path d="M12 58c8-20 22-14 26-32C40 16 52 14 62 13" fill="none" stroke="#ffd23f" stroke-dasharray="6 5"/><path d="M34 30h16q6 0 6 8v6H30v-6q0-8 4-8z" fill="#ff6b7d"/><circle cx="36" cy="45" r="4" fill="${K}"/><circle cx="50" cy="45" r="4" fill="${K}"/>${eye(38, 35, 3, 1, 0)}${eye(47, 35, 3, 1, 0)}`,
  // bloodchain
  `<g fill="#e8505b"><rect x="4" y="22" width="24" height="18" rx="9"/><rect x="36" y="22" width="24" height="18" rx="9"/></g><g fill="#7d0a20"><rect x="11" y="28" width="10" height="6" rx="3"/><rect x="43" y="28" width="10" height="6" rx="3"/></g><rect x="20" y="25" width="24" height="12" rx="6" fill="#ffd23f"/>${eye(28, 31, 3)}${eye(36, 31, 3)}<path d="M8 14 32 4l24 10" fill="none"/>${drip(12, 40, 12)}${drip(52, 40, 8)}${drip(32, 37, 16)}`,
  // elder nostril
  `<path d="M10 56C2 40 22 24 26 6q6-4 12 0c4 18 24 34 16 50z" fill="#4e8f6b"/><ellipse cx="22" cy="48" rx="8" ry="7" fill="${K}"/><ellipse cx="42" cy="48" rx="8" ry="7" fill="${K}"/>${eye(22, 47, 3.5)}${eye(42, 47, 3.5)}<path d="M17 54q-6 8 2 8M44 55q8 8-2 7" stroke="#d7e04a" stroke-width="4"/><path d="M28 18h8M26 25h12" stroke-width="2"/><circle cx="36" cy="33" r="3" fill="#7ec498" stroke-width="2"/>`,
  // big bleed
  `<path d="m32 2 6 14 15-6-7 14 16 7-16 6 8 15-15-7-6 17-7-17-15 8 8-16L2 31l16-7-7-14 15 6z" ${blood}/><path d="m32 14 4 9 9-3-4 9 9 3-9 4 4 9-9-4-4 9-4-9-9 4 4-9-9-4 9-3-4-9 9 3z" fill="#ffd23f"/><circle cx="32" cy="32" r="8" fill="#fff"/><circle cx="33" cy="32" r="3.5" fill="${K}"/>`,
];
const U = {
  finger: `<path d="M24 60V30l-4-22q0-6 6-5t6 6l2 18 14 4q8 3 6 12l-4 17z" fill="#f2b591"/><path d="M20 8q0-6 6-5t6 6l1 4-12 1z" ${blood}/><path d="M34 28v10M42 30v9" />${drip(24, 14, 6)}`,
  crit: `<circle cx="32" cy="32" r="24" fill="#fff8e6"/><circle cx="32" cy="32" r="15" ${blood}/><circle cx="32" cy="32" r="6" fill="#fff8e6"/><path d="M32 32 58 6M50 6l8 0 0 8" />${drip(26, 46, 12)}`,
  clot: `<path d="M12 36C8 18 24 8 36 12c16-2 24 16 16 28-4 14-20 18-30 12-8-1-10-8-10-16z" fill="#ffc93c"/><path d="M18 30c0-8 8-12 14-12" stroke="#fff6c9" fill="none" stroke-width="4"/>${eye(28, 36, 4)}${eye(41, 35, 4)}<path d="M30 45q5 3 10-1"/>`,
  leech: `<path d="M8 50C4 20 30 40 32 20 34 4 56 6 56 22c0 20-20 38-48 28z" fill="#4b3b5b"/><path d="M16 46q14 4 26-12" stroke="#7a6391" fill="none"/>${eye(44, 18, 4)}<circle cx="54" cy="22" r="5" fill="#ff9db0"/><circle cx="54" cy="22" r="2" fill="${K}"/>`,
  zit: `<path d="M4 56C10 30 20 24 32 24s22 6 28 32z" fill="#e8707a"/><path d="M20 30q2-16 12-16t12 16q-12 8-24 0z" fill="#e8f08a"/><path d="M32 12V4M22 14l-5-7M42 14l5-7" stroke="#d7e04a"/>${eye(25, 44, 3)}${eye(39, 44, 3)}<path d="M28 51h8"/>`,
  pulse: `<path d="M32 58C-6 30 12 4 30 16l2 3 2-3c18-12 36 14-2 42z" ${blood}/><path d="M6 34h14l5-12 8 24 6-16 3 4h16" stroke="#fff" fill="none" stroke-width="4"/>`,
  type: h => `<path d="M32 4C44 22 54 30 54 42a22 20 0 0 1-44 0C10 30 20 22 32 4z" fill="hsl(${[350, 5, 340, 20, 330, 355, 12, 0, 25, 345, 45, 215, 130, 300, 18, 70, 260, 28, 320, 355, 10, 290, 95, 240, 180, 270, 200, 48, 160, 0][h] ?? 0} 80% ${h > 9 ? 50 : 42}%)"/><path d="M20 42q0-8 6-14" stroke="#fff" opacity=".7" fill="none" stroke-width="4"/>${eye(27, 42, 4)}${eye(39, 42, 4)}<path d="M29 51q4 3 8 0"/>`,
  bone: `<path d="M14 40 40 14c-6-10 10-14 10-4 10 0 6 16-4 10L20 46c6 10-10 14-10 4-10 0-6-16 4-10z" fill="#fff8e6"/>`,
  shop: `<path d="M8 22h48l-5 34H13z" fill="#fff8e6"/><path d="M20 26V14q12-14 24 0v12" fill="none"/><path d="M8 22h48l-1 8q-8 10-12 0-6 10-12 0-6 10-12 0-6 8-10 0z" ${blood}/>`,
  works: `<path d="M6 58V28l14 8v-8l14 8V8h14l4 50z" fill="#8fa3a8"/><path d="M34 8h14v8H34z" ${blood}/><path d="M14 44h6v6h-6zM28 44h6v6h-6zM42 44h4v6h-4z" fill="#ffd23f"/>${drip(37, 16, 14)}`,
  trophy: `<path d="M16 6h32v16q0 16-16 16T16 22z" fill="#ffc93c"/><path d="M16 10H6q0 14 12 16M48 10h10q0 14-12 16" fill="none"/><path d="M28 38h8v8h-8zM18 46h28v12H18z" fill="#ffc93c"/>${eye(26, 19, 4)}${eye(38, 19, 4)}<path d="M28 28q4 3 8 0"/>`,
  gear: `<path d="m27 4h10l2 8 7 3 7-4 7 7-4 7 3 7 1 9-8 2-3 7 4 7-7 7-7-4-7 3-2 1H27l-2-8-7-3-7 4-7-7 4-7-3-7-1-9 8-2 3-7-4-7 7-7 7 4 7-3z" fill="#8fa3a8" transform="scale(.94) translate(2 0)"/><circle cx="32" cy="33" r="10" fill="#fff"/><circle cx="33" cy="33" r="4.5" fill="${K}"/>`,
};
// Every icon is lit from the top left: brightness becomes height, height becomes highlights and shade.
const WET = `<filter id="wet" x="-6%" y="-6%" width="112%" height="118%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 1.3 1.1 0 -.18" result="h0"/><feComposite in="h0" in2="SourceAlpha" operator="in" result="h1"/><feGaussianBlur in="h1" stdDeviation="1.5" result="h"/><feDiffuseLighting in="h" surfaceScale="5.5" diffuseConstant="1.42" lighting-color="#fff" result="d"><feDistantLight azimuth="232" elevation="52"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".92" k2=".26" result="m"/><feSpecularLighting in="h" surfaceScale="6" specularConstant=".85" specularExponent="26" lighting-color="#fff" result="s"><feDistantLight azimuth="232" elevation="46"/></feSpecularLighting><feComposite in="m" in2="s" operator="arithmetic" k2="1" k3=".8" result="q"/><feComposite in="q" in2="SourceAlpha" operator="in" result="z"/><feDropShadow in="z" dx=".6" dy="1.8" stdDeviation="1.1" flood-color="#1d0b12" flood-opacity=".45"/></filter>`;
if (typeof document !== 'undefined') document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${WET}</svg>`);
const wrap = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 68 68" width="68" height="68" fill="none" stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><g filter="url(#wet)">${s}</g></svg>`;
export const buildingSvg = b => wrap(B[b]);
export const uiSvg = (name, h) => wrap(name === 'type' ? U.type(h) : U[name]);
export const upgradeSvg = u => wrap(EMBLEMS[u]);
export const dataUrl = svg => 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<g filter', WET + '<g filter').replace('width="68" height="68"', 'width="136" height="136"'));
export const NICONS = B.length;
