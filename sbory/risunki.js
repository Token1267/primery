/* Детские рисунки мелками вместо фотографий. В готовой версии здесь фото с согласия родителей. */
(function (g) {
  'use strict';
  const melok = `<defs><filter id="melok" x="-4%" y="-4%" width="108%" height="108%">
    <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="5" result="volna"/>
    <feDisplacementMap in="SourceGraphic" in2="volna" scale="13" xChannelSelector="R" yChannelSelector="G" result="krivo"/>
    <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="9" result="zerno"/>
    <feColorMatrix in="zerno" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3.35" result="maska"/>
    <feComposite in="krivo" in2="maska" operator="in"/></filter></defs>`;
  const l = (d, c, w = 9, dop = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${dop}/>`;
  const k = (x, y, r, c, w = 9) => `<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}"/>`;
  const S = '#3f86d8', O = '#ef9a2a', Z = '#4fa35a', K = '#d8432f', B = '#a8563a', R = '#c4479c', T = '#2b3654';

  const solnce = (x, y) => k(x, y, 44, O, 10) +
    l(`M${x - 30} ${y - 16}l58 -8l-62 20l66 -4l-62 18l56 0l-44 14l32 2`, O, 9) +
    [0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return l(`M${x + c * 60} ${y + s * 60}L${x + c * 86} ${y + s * 86}`, O, 8); }).join('');
  const trava = y => l(`M10 ${y}q50 -14 100 0t100 0t100 -2t100 2t100 -2t100 2t100 0t80 0`, Z, 12) +
    [40, 96, 150, 214, 268, 560, 602, 716, 760].map((x, i) => l(`M${x} ${y - 4}l-7 -${20 + i % 3 * 6}M${x + 4} ${y - 4}l6 -${24 + i % 2 * 8}`, Z, 6)).join('');
  const cvetok = (x, y, c) => l(`M${x} ${y}l2 -34`, Z, 6) + k(x + 2, y - 44, 9, c, 9);
  const ptica = (x, y) => l(`M${x} ${y}q11 -14 22 0q11 -14 22 0`, T, 5);
  const chelovek = (x, y, r, c, h) => k(x, y, r, T, 6) + l(`M${x - r * .5} ${y + r * .25}q${r * .5} ${r * .55} ${r} 0`, K, 5) +
    l(`M${x - r * .35} ${y - r * .2}v2M${x + r * .35} ${y - r * .2}v2`, T, 6) +
    l(`M${x} ${y + r + 4}L${x - h * .42} ${y + r + h}L${x + h * .42} ${y + r + h}Z`, c, 8) +
    l(`M${x - h * .2} ${y + r + h * .62}h${h * .36}M${x - h * .26} ${y + r + h * .8}h${h * .5}`, c, 7) +
    l(`M${x - h * .16} ${y + r + h + 4}v18M${x + h * .16} ${y + r + h + 4}v18`, T, 6);

  const oblozhka = (opis, telo) => `<svg viewBox="0 0 800 500" role="img" aria-label="${opis}" preserveAspectRatio="xMidYMid slice">${melok}
    <rect width="800" height="500" fill="#fffaf0"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#melok)">${telo}</g></svg>`;

  g.Risunki = {
    aidana: oblozhka('Детский рисунок: горы, юрта, солнце, мама держит дочку за руку',
      l('M24 352L150 150L238 276L338 112L486 344', S, 11) +
      l('M112 226l34 -42M96 262l62 -78M86 300l92 -112M120 306l74 -92M160 312l48 -62M300 196l36 -46M276 246l76 -96M296 270l74 -92M340 268l44 -56M330 310l82 -100M386 300l34 -44', '#a5ccf6', 8) +
      l('M118 204l20 16l14 -22l16 22l16 -16M302 176l20 18l16 -26l18 26l20 -14', S, 7) +
      solnce(660, 104) + ptica(520, 92) + ptica(566, 130) + trava(424) +
      l('M322 424V352M514 424V352', B, 10) + l('M312 354Q340 274 418 266Q496 274 524 354Z', B, 10) + l('M396 266q22 -20 44 0', B, 8) +
      l('M330 372l15 -14l15 14l15 -14l15 14l15 -14l15 14l15 -14l15 14l15 -14l15 14l15 -14l12 12', K, 7) +
      l('M396 424V386H442V424M406 396l26 6M406 408l28 4', S, 8) +
      l('M350 330l40 -46M388 340l44 -58M430 340l34 -48M470 340l20 -30', '#e7b39c', 8) +
      chelovek(612, 316, 19, R, 72) + chelovek(690, 350, 16, O, 46) + l('M626 356L674 380M598 356l-28 26M706 380l20 -16', T, 6) +
      cvetok(236, 420, K) + cvetok(284, 424, R) + cvetok(548, 424, K)),
    timur: oblozhka('Детский рисунок: ракета летит среди звёзд',
      k(150, 130, 52, O, 10) + l('M84 152q70 34 136 -34', K, 9) + l('M122 112l44 -10M112 134l70 -14M126 154l54 -12', '#f6c77e', 8) +
      l('M470 86Q560 150 528 292L412 292Q380 150 470 86Z', S, 11) + k(470, 188, 26, K, 10) +
      l('M456 180l26 -4M454 192l30 -2', '#a5ccf6', 8) + l('M412 240L352 318L414 306M528 240L588 318L526 306', K, 10) +
      l('M430 296l-10 72l24 -36l10 72l16 -66l18 70l12 -74l22 36l-8 -74', O, 10) + l('M444 300l6 40M470 300v44M494 300l-6 40', K, 8) +
      l('M428 268h84M432 254h78', '#a5ccf6', 8) +
      [[270, 90], [320, 210], [640, 120], [710, 250], [240, 300], [650, 380], [130, 330]].map(([x, y]) => l(`M${x - 15} ${y}h30M${x} ${y - 15}v30M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18`, O, 5)).join('') +
      l('M20 470q90 -44 190 -22t200 6t200 -10t180 14', Z, 12) + chelovek(230, 392, 16, S, 40) + l('M246 420l26 -26M214 420l-22 14', T, 6)),
    adel: oblozhka('Детский рисунок: девочка с шариками и кошка',
      [[356, 118, K], [430, 82, S], [502, 128, O], [430, 168, R]].map(([x, y, c]) => k(x, y, 36, c, 10) + l(`M${x - 20} ${y - 8}l38 -10M${x - 22} ${y + 6}l44 -10M${x - 14} ${y + 18}l32 -8`, c, 7) + l(`M${x} ${y + 38}Q${(x + 424) / 2 + 12} ${y + 110} 424 326`, T, 4)).join('') +
      solnce(680, 100) + trava(432) + chelovek(384, 306, 24, R, 78) + l('M400 352L424 326M368 354l-26 20', T, 6) +
      l('M560 428q-10 -62 40 -62h34q44 0 38 62', B, 9) + k(560, 356, 24, B, 9) + l('M542 340l-4 -24l18 14M566 332l16 -16l2 24', B, 8) +
      l('M552 354v2M568 354v2M556 366q5 5 10 0', T, 6) + l('M672 420q44 -10 30 -58', B, 9) + l('M590 384l10 34M612 382l8 38M634 384l8 34', '#e7b39c', 8) +
      cvetok(150, 430, K) + cvetok(206, 432, O) + cvetok(254, 430, R) + ptica(120, 110) + ptica(190, 150))
  };
})(window);
