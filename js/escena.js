// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «CIRCUITOS ELÉCTRICOS» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Física: js/fisica.js. Dibujos del boceto aprobado: js/dibujo.js. ★ Retos: js/retos.js.
//
//  Retícula «escena grande» (la de Órbitas y Caída libre, aprobada por Juanra
//  el 2-12-2026 para Circuitos): tarjeta de la escena de 880 × 680 a la
//  izquierda (tablero de 520 arriba y mandos debajo) y columna de 434 a la
//  derecha con el panel de estado, el modelo del cable por dentro y la
//  tarjeta de la gráfica (Gráfica · Tabla, ampliable ⤢).
//  Móvil: una columna de 370 (tablero → mandos → panel → modelo → gráfica).
//  Tres modos: Ley de Ohm, Serie y Paralelo. Dos vistas: Montaje y Esquema.
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;
const MAX_MED = 12;
const SUB = ['₁', '₂', '₃'];

const S = {
    c: circuitoNuevo(), sol: null,
    receptor: 'bombilla',           // bombilla | resistencia
    vista: 'montaje',               // montaje | esquema
    electrones: true,
    medidas: [],                    // Ley de Ohm: { R, V, I }
    verG: 'grafica',                // grafica | tabla
    zoom: null,                     // 'g1' | 'g2' | null
    sello: null, tSello: -1e9,
    tag: '', tagT0: 0,
    tCierre: -1e9,                  // cuándo se cerró el interruptor (para «SE ENCIENDEN»)
    momento: null,                  // { tipo, hasta, i } (UNA RECTA, quitar…)
    angC: 0,                        // ángulo de la cuchilla (0 cerrada, −36 abierta)
    desp: [], despMod: 0, claveDesp: '',
    pares05: {},
    t: 0,
};

// Colores de cada tema para lo que rodea a la escena (panel, papel)
const TEMA_PROPIO = {
    pizarra:   { V: '#ffc061', I: '#7cc4ff', R: '#c99bff', P: '#5ee89a', cam: '#ffd84a', tagCam: '#ffd84a', ion: '#f0b07c', elec: '#7cc4ff', mut: '#b5d3ec', linea: '#2d6996', panelBg: '#15395a', tagAzul: '#8cc8ff', tagNeutro: '#9fc4e0', tagRojo: '#ff9a8f',
                 Vp: '#a86400', Ip: '#1f6fb8', Rp: '#7a3fd0', Pp: '#178a55', gris: '#4d6b85', ref: '#8a6a00' },
    dia:       { V: '#92400e', I: '#1d5fa8', R: '#6d28d9', P: '#0f7a46', cam: '#92400e', tagCam: '#ffd84a', ion: '#a4521c', elec: '#1d5fa8', mut: '#3f5f7a', linea: '#a9c6de', panelBg: '#f7fbff', tagAzul: '#8cc8ff', tagNeutro: '#9fc4e0', tagRojo: '#ff9a8f',
                 Vp: '#a86400', Ip: '#1f6fb8', Rp: '#7a3fd0', Pp: '#178a55', gris: '#4d6b85', ref: '#8a6a00' },
    marca:     { V: '#b45309', I: '#1d4ed8', R: '#7c3aed', P: '#047857', cam: '#6d28d9', tagCam: '#fde68a', ion: '#9a3412', elec: '#1d4ed8', mut: '#475569', linea: '#cbd5e1', panelBg: '#ffffff', tagAzul: '#bfdbfe', tagNeutro: '#cbd5e1', tagRojo: '#fecaca',
                 Vp: '#b45309', Ip: '#1d4ed8', Rp: '#7c3aed', Pp: '#047857', gris: '#475569', ref: '#8a6a00' },
    contraste: { V: '#ffd84a', I: '#66ccff', R: '#d9a8ff', P: '#00ff88', cam: '#ffff00', tagCam: '#ffff00', ion: '#ffb070', elec: '#66ccff', mut: '#dddddd', linea: '#ffff00', panelBg: '#000000', tagAzul: '#66ccff', tagNeutro: '#ffffff', tagRojo: '#ff9a8f',
                 Vp: '#ffd84a', Ip: '#66ccff', Rp: '#d9a8ff', Pp: '#00ff88', gris: '#ffffff', ref: '#ffff00' },
};

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    return { W: 1330, H: 680, movil: false, esc: { x: 0, y: 0, w: 880, h: 680 }, mundo: { w: 880, h: 520 },
        mandos: { x: 0, y: 520, w: 880, h: 160 }, panel: { x: 896, y: 0, w: 434, h: 250 },
        modelo: { x: 896, y: 266, w: 434, h: 190 }, graf: { x: 896, y: 472, w: 434, h: 208 } };
}
let ALTO_MANDOS_M = 0;   // alto medido de los mandos en el móvil (unidades del lienzo)
function retMovil() {
    const HE = (S.c.modo === 'ohm' ? 600 : 660) + 20;
    const hM = Math.max(S.c.modo === 'ohm' ? 210 : 290, ALTO_MANDOS_M ? ALTO_MANDOS_M + 28 : 0), hP = 250, hMo = 200, hG = 290;
    const y1 = HE + 14, y2 = y1 + hM + 14, y3 = y2 + hP + 14, y4 = y3 + hMo + 14;
    return { W: 370, H: y4 + hG + 6, movil: true, esc: { x: 0, y: 0, w: 370, h: HE }, mundo: { w: 370, h: HE },
        mandos: { x: 0, y: y1, w: 370, h: hM }, panel: { x: 0, y: y2, w: 370, h: hP },
        modelo: { x: 0, y: y3, w: 370, h: hMo }, graf: { x: 0, y: y4, w: 370, h: hG } };
}
function colocarMandos() {
    if (!LAY) return;
    const m = LAY.movil, Mn = LAY.mandos, G_ = LAY.graf;
    if (m) colocarSobreLienzo($('mandos'), { x: Mn.x + 18, y: Mn.y + 14, w: Mn.w - 36 }, CV_W, CV_H);
    else colocarSobreLienzo($('mandos'), { x: 24, y: Mn.y + 12, w: Mn.w - 48 }, CV_W, CV_H);
    const cw = m ? 170 : 196;
    colocarSobreLienzo($('carril-g'), { x: G_.x + G_.w - 18 - cw, y: G_.y + 9, w: cw }, CV_W, CV_H);
    colocarZoom();
    colocarZonas();
}
function ajustarAltoMandos() {
    if (!LAY || !LAY.movil) return;
    const u = parseFloat(getComputedStyle($('escena')).getPropertyValue('--u')) || 1;
    const alto = $('mandos').offsetHeight / u;
    if (Math.abs(alto - ALTO_MANDOS_M) > 2) { ALTO_MANDOS_M = alto; rehacerComposicion(); }
}

// ═════════ PLANOS: dónde va cada objeto en cada modo (escritorio y móvil) ═════════
// Coordenadas del boceto. tramos: [x1, y1, x2, y2, c] en el sentido de la corriente
// (de + a −); c = 'T' (corriente total) o lista de ramas. Los electrones van al revés.
const n_ = () => S.c.n;
function pOhm() {
    const yT = 176, yB = 438, xL = 56, xR = 820, Ax = 310, Bx = 560, Sx = 470;
    return {
        off: [0, 0], tab: { x: 16, y: 16, w: 848, h: 492 }, fuente: { x: 86, y: 220, k: 1 }, bornas: [[156, 333], [214, 333]],
        cables: [
            [[[156, 333], [156, 400, 18], [xL, 400, 18], [xL, yT, 18], [Ax - 24, yT, 13], [Ax - 24, yT - 31]], ROJO],
            [[[Ax + 24, yT - 31], [Ax + 24, yT, 13], [Bx - 40, yT]]],
            [[[Bx + 40, yT], [xR, yT, 18], [xR, yB, 18], [Sx + 44, yB]]],
            [[[Sx - 44, yB], [214, yB, 18], [214, 333]], NEGRO]],
        tramos: [[xL, yT, Ax - 36, yT, 'T'], [Ax + 38, yT, Bx - 48, yT, 'T'], [Bx + 48, yT, xR, yT, 'T'], [xR, yT, xR, yB, 'T'], [xR, yB, Sx + 52, yB, 'T'],
            [Sx - 52, yB, 214, yB, 'T'], [214, yB, 214, 340, 'T'], [xL, 400, xL, yT, 'T'], [156, 332, 156, 400, 'T'], [156, 400, xL, 400, 'T']],
        sentidos: [[xL, 300, 'u', 'T'], [700, yT, 'r', 'T'], [xR, 320, 'd', 'T'], [640, yB, 'l', 'T']],
        rec: [{ i: 0, x: Bx, y: yT, k: 1 }],
        amps: [{ x: Ax, y: yT, k: 1, cap: i18n.t('amperímetro'), capPos: 'izq', c: 'T' }],
        volt: { x: Bx - 46, y: 262, k: 1, cap: i18n.t('voltímetro'),
            puntas: [`M${Bx - 40} ${yT + 8}C${Bx - 74} ${yT + 40} ${Bx - 54} ${262 + 150} ${Bx - 16} ${262 + 99}`, `M${Bx + 40} ${yT + 8}C${Bx + 80} ${yT + 44} ${Bx + 50} ${262 + 150} ${Bx + 16} ${262 + 99}`] },
        pchip: [Bx + 86, yT - 120],
        cuch: { x: Sx, y: yB, k: 1 }, nudos: [], marca: { x: 440, y: yT, dir: 'l', c: 'T' }, ley: [160, 466], sello: () => [266, 300],
        esq: { lineas: [[[xL, yT], [xR, yT], [xR, yB], [xL, yB], [xL, yT]], [[Bx - 60, yT], [Bx - 60, 300], [Bx + 60, 300], [Bx + 60, yT]]],
            pila: [xL, 300], A: [[Ax, yT, 'A']], V: [Bx, 300], rec: [[Bx, yT]], int: [Sx, yB], nudos: [[Bx - 60, yT], [Bx + 60, yT]] },
    };
}
function pSerie() {
    const yT = 176, yB = 438, xL = 56, xR = 830, A1 = 300, Bs = [420, 580, 740], Sx = 380, A2 = 660, n = n_();
    const cab = [
        [[[156, 333], [156, 400, 18], [xL, 400, 18], [xL, yT, 18], [A1 - 24, yT, 13], [A1 - 24, yT - 31]], ROJO],
        [[[A1 + 24, yT - 31], [A1 + 24, yT, 13], [Bs[0] - 40, yT]]],
        [[[Bs[0] + 40, yT], [Bs[1] - 40, yT]]]];
    const finT = [[xR, yT, 18], [xR, yB, 18], [A2 + 24, yB, 13], [A2 + 24, yB - 31]];
    if (n === 3) cab.push([[[Bs[1] + 40, yT], [Bs[2] - 40, yT]]], [[[Bs[2] + 40, yT]].concat(finT)]);
    else cab.push([[[Bs[1] + 40, yT]].concat(finT)]);
    cab.push([[[A2 - 24, yB - 31], [A2 - 24, yB, 13], [Sx + 44, yB]]], [[[Sx - 44, yB], [214, yB, 18], [214, 333]], NEGRO]);
    const tr = [[xL, yT, A1 - 36, yT, 'T'], [A1 + 38, yT, Bs[0] - 48, yT, 'T'], [Bs[0] + 48, yT, Bs[1] - 48, yT, 'T']];
    if (n === 3) tr.push([Bs[1] + 48, yT, Bs[2] - 48, yT, 'T'], [Bs[2] + 48, yT, xR, yT, 'T']); else tr.push([Bs[1] + 48, yT, xR, yT, 'T']);
    tr.push([xR, yT, xR, yB, 'T'], [xR, yB, A2 + 38, yB, 'T'], [A2 - 38, yB, Sx + 52, yB, 'T'], [Sx - 52, yB, 214, yB, 'T'], [214, yB, 214, 340, 'T'],
        [xL, 400, xL, yT, 'T'], [156, 332, 156, 400, 'T'], [156, 400, xL, 400, 'T']);
    return {
        off: [0, 0], tab: { x: 16, y: 16, w: 848, h: 492 }, fuente: { x: 86, y: 220, k: 1 }, bornas: [[156, 333], [214, 333]],
        cables: cab, tramos: tr,
        sentidos: [[xL, 300, 'u', 'T'], [xR, 320, 'd', 'T'], [500, yB, 'l', 'T']],
        rec: Bs.slice(0, n).map((x, i) => ({ i, x, y: yT, k: 1, nombre: true, lect: [x, yT + 30, 112] })),
        amps: [{ x: A1, y: yT, k: 1, cap: i18n.t('A₁ · entra'), capPos: 'izq', c: 'T' }, { x: A2, y: yB, k: 1, cap: i18n.t('A₂ · sale'), capPos: 'der', c: 'T' }],
        cuch: { x: Sx, y: yB, k: 1 }, nudos: [], marca: { x: 500, y: yT, dir: 'l', c: 'T' }, ley: [160, 466], sello: () => [266, 300],
        esq: { lineas: [[[xL, yT], [xR, yT], [xR, yB], [xL, yB], [xL, yT]]], pila: [xL, 300], A: [[A1, yT, 'A₁'], [A2, yB, 'A₂']], rec: Bs.slice(0, n).map(x => [x, yT]), int: [Sx, yB], nudos: [] },
    };
}
function pPar() {
    const n = n_(), ys = n === 3 ? [164, 284, 404] : [172, 330], yT = ys[0], xL = 56, Ax = 280, xa = 420, xb = 820, bx = 590, k = n === 3 ? 0.74 : 0.8, yB = 448, Sx = 360, uy = ys[n - 1];
    const cab = [
        [[[156, 333], [156, 400, 18], [xL, 400, 18], [xL, yT, 18], [Ax - 24, yT, 13], [Ax - 24, yT - 31]], ROJO],
        [[[Ax + 24, yT - 31], [Ax + 24, yT, 13], [bx - 40, yT]]],
        [[[xa, yT], [xa, uy]]],
        [[[bx + 40, yT], [xb, yT, 18], [xb, yB, 18], [Sx + 52, yB]]],
        [[[Sx - 52, yB], [214, yB, 18], [214, 333]], NEGRO]];
    const tr = [[156, 332, 156, 400, 'T'], [156, 400, xL, 400, 'T'], [xL, 400, xL, yT, 'T'], [xL, yT, Ax - 36, yT, 'T'], [Ax + 38, yT, xa, yT, 'T']];
    const nudos = [[xa, yT]];
    const rango = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
    for (let i = 1; i < n; i++) { cab.push([[[xa, ys[i]], [bx - 40, ys[i]]]], [[[bx + 40, ys[i]], [xb, ys[i]]]]); nudos.push([xa, ys[i]], [xb, ys[i]]); }
    for (let j = 0; j < n - 1; j++) tr.push([xa, ys[j] + 6, xa, ys[j + 1] - 6, rango(j + 1, n - 1)]);
    for (let i = 0; i < n; i++) tr.push([xa + 8, ys[i], bx - 44, ys[i], [i]], [bx + 44, ys[i], xb - (i ? 8 : 0), ys[i], [i]]);
    for (let j = 0; j < n - 1; j++) tr.push([xb, ys[j] + (j ? 6 : 0), xb, ys[j + 1] - 6, rango(0, j)]);
    tr.push([xb, uy + 6, xb, yB, 'T'], [xb, yB, Sx + 56, yB, 'T'], [Sx - 56, yB, 214, yB, 'T'], [214, yB, 214, 340, 'T']);
    const lado = [[xL, 300, 'u', 'T'], [620, yB, 'l', 'T'], [xb, (uy + yB) / 2, 'd', 'T']];
    for (let i = 0; i < n; i++) lado.push([790, ys[i], 'r', [i]]);
    return {
        off: [0, 0], tab: { x: 16, y: 16, w: 848, h: 492 }, fuente: { x: 86, y: 220, k: 1 }, bornas: [[156, 333], [214, 333]],
        cables: cab, tramos: tr, sentidos: lado,
        rec: ys.map((y, i) => ({ i, x: bx, y, k, nombre: true, nomDx: -82, nomDy: 0, lect: [720, y - 80, 112], quit: [720, y - 30] })),
        amps: [{ x: Ax, y: yT, k: 1, cap: i18n.t('A · total'), capPos: 'izq', c: 'T' }],
        cuch: { x: Sx, y: yB, k: 1 }, nudos, marca: { x: 372, y: yT, dir: 'l', c: 'T' }, ley: [160, 466],
        sello: (q) => q != null ? [450, ys[q] - 112] : [60, 282],
        esq: { lineas: [[[xL, yB], [xL, yT], [xa, yT]], [[xa, yT], [xa, uy]], [[xb, yT], [xb, yB], [xL, yB]]].concat(ys.map(y => [[xa, y], [xb, y]])),
            pila: [xL, 310], A: [[Ax, yT, 'A']], rec: ys.map(y => [bx, y]), int: [Sx, yB], nudos },
    };
}
// ── Móvil (tablero de 350 de ancho; coordenadas dentro del tablero)
function pOhmM() {
    const xl = 30, xr = 320, yT = 200, Ax = 90, ka = 0.75, bx = 210, yF = 570, Sx = 268, kc = 0.72, lA = Ax - 24 * ka, rA = Ax + 24 * ka, tA = yT - 31 * ka;
    return {
        off: [10, 10], tab: { x: 0, y: 0, w: 350, h: 600 }, fuente: { x: 100, y: 420, k: 0.8 }, bornas: [[156, 510.4], [202.4, 510.4]],
        cables: [
            [[[156, 510], [156, 552, 14], [xl, 552, 14], [xl, yT, 16], [lA, yT, 10], [lA, tA]], ROJO],
            [[[rA, tA], [rA, yT, 10], [bx - 40, yT]]],
            [[[bx + 40, yT], [xr, yT, 16], [xr, yF, 16], [Sx + 52 * kc, yF]]],
            [[[Sx - 52 * kc, yF], [202.4, yF, 14], [202.4, 510]], NEGRO]],
        tramos: [[156, 516, 156, 552, 'T'], [156, 552, xl, 552, 'T'], [xl, 552, xl, yT, 'T'], [rA + 12, yT, bx - 48, yT, 'T'], [bx + 48, yT, xr, yT, 'T'], [xr, yT, xr, yF, 'T'], [202.4, yF, 202.4, 516, 'T']],
        sentidos: [[xl, 380, 'u', 'T'], [290, yT, 'r', 'T'], [xr, 400, 'd', 'T']],
        rec: [{ i: 0, x: bx, y: yT, k: 1 }],
        amps: [{ x: Ax, y: yT, k: ka, cap: i18n.t('amperímetro'), capPos: 'arriba', c: 'T' }],
        volt: { x: bx - 37, y: 262, k: 0.8, cap: i18n.t('voltímetro'),
            puntas: [`M${bx - 40} ${yT + 8}C${bx - 76} ${yT + 50} ${bx - 50} ${376} ${bx - 18} ${341}`, `M${bx + 40} ${yT + 8}C${bx + 76} ${yT + 50} ${bx + 50} ${376} ${bx + 17} ${341}`] },
        pchip: [bx + 70, yT - 132],
        cuch: { x: Sx, y: yF, k: kc }, nudos: [], marca: { x: 134, y: yT, dir: 'l', c: 'T' }, ley: [14, 14], sello: () => [50, 400],
        esq: { lineas: [[[xl, yT], [xr, yT], [xr, yF], [xl, yF], [xl, yT]], [[bx - 50, yT], [bx - 50, 300], [bx + 50, 300], [bx + 50, yT]]],
            pila: [xl, 400], A: [[Ax, yT, 'A']], V: [bx, 300], rec: [[bx, yT]], int: [Sx, yF], nudos: [[bx - 50, yT], [bx + 50, yT]] },
    };
}
function pSerieM() {
    const xl = 22, xs = 62, xr = 328, ys = [150, 290, 430], bx = 150, k = 0.78, yF = 630, n = n_();
    const A1 = 70, ka1 = 0.6, A2 = 285, ka2 = 0.75, Sx = 190, kc = 0.72;
    const l1 = A1 - 24 * ka1, r1 = A1 + 24 * ka1, t1 = ys[0] - 31 * ka1, l2 = A2 - 24 * ka2, r2 = A2 + 24 * ka2, t2 = yF - 31 * ka2, hb = 39;
    const finR = [[xr, ys[2], 16], [xr, yF, 16], [r2, yF, 9], [r2, t2]];
    const cab = [
        [[[96, 570], [96, 612, 14], [xl, 612, 14], [xl, ys[0], 16], [l1, ys[0], 8], [l1, t1]], ROJO],
        [[[r1, t1], [r1, ys[0], 8], [bx - hb, ys[0]]]],
        [[[bx + hb, ys[0]], [xr, ys[0], 16], [xr, ys[1], 16], [bx + hb, ys[1]]]]];
    if (n === 3) cab.push([[[bx - hb, ys[1]], [xs, ys[1], 16], [xs, ys[2], 16], [bx - hb, ys[2]]]], [[[bx + hb, ys[2]]].concat(finR)]);
    else cab.push([[[bx - hb, ys[1]], [xs, ys[1], 16], [xs, ys[2], 16]].concat(finR)]);
    cab.push([[[l2, t2], [l2, yF, 9], [Sx + 52 * kc, yF]]], [[[Sx - 52 * kc, yF], [142.4, yF, 10], [142.4, 570]], NEGRO]);
    const tr = [[96, 576, 96, 612, 'T'], [96, 612, xl, 612, 'T'], [xl, 612, xl, ys[0], 'T'], [bx + 46, ys[0], xr, ys[0], 'T'], [xr, ys[0], xr, ys[1], 'T'],
        [xr, ys[1], bx + 46, ys[1], 'T'], [bx - 46, ys[1], xs, ys[1], 'T'], [xs, ys[1], xs, ys[2], 'T']];
    if (n === 3) tr.push([xs, ys[2], bx - 46, ys[2], 'T'], [bx + 46, ys[2], xr, ys[2], 'T']); else tr.push([xs, ys[2], xr, ys[2], 'T']);
    tr.push([xr, ys[2], xr, yF, 'T'], [142.4, yF, 142.4, 576, 'T']);
    return {
        off: [10, 10], tab: { x: 0, y: 0, w: 350, h: 660 }, fuente: { x: 40, y: 480, k: 0.8 }, bornas: [[96, 570.4], [142.4, 570.4]],
        cables: cab, tramos: tr,
        sentidos: [[xl, 380, 'u', 'T'], [xr, 220, 'd', 'T'], [xs, 360, 'd', 'T'], [xr, 530, 'd', 'T']],
        rec: ys.slice(0, n).map((y, i) => ({ i, x: bx, y, k, nombre: true, lect: [258, y - 80, 112], nomDx: i ? null : -40, nomDy: i ? null : 28 })),
        amps: [{ x: A1, y: ys[0], k: ka1, cap: i18n.t('A₁ · entra'), capPos: 'arriba', c: 'T' }, { x: A2, y: yF, k: ka2, cap: i18n.t('A₂ · sale'), capPos: 'arriba', c: 'T' }],
        cuch: { x: Sx, y: yF, k: kc }, nudos: [], marca: { x: xl, y: 520, dir: 'd', c: 'T' }, ley: [14, 14], sello: () => [50, 330],
        esq: { lineas: [[[xl, yF], [xl, ys[0]], [xr, ys[0]], [xr, ys[1]], [xs, ys[1]], [xs, ys[2]], [xr, ys[2]], [xr, yF], [xl, yF]]],
            pila: [xl, 500], A: [[A1, ys[0], 'A₁'], [A2, yF, 'A₂']], rec: ys.slice(0, n).map(y => [bx, y]), int: [Sx, yF], nudos: [] },
    };
}
function pParM() {
    const xl = 30, xr = 320, n = n_(), ys = n === 3 ? [150, 300, 450] : [150, 330], bx = 150, k = 0.78, yF = 630, Sx = 268, kc = 0.72, uy = ys[n - 1];
    const rango = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
    const cab = [
        [[[156, 570], [156, yF, 16], [xl, yF, 16], [xl, ys[0], 16], [bx - 31, ys[0]]], ROJO],
        [[[bx + 31, ys[0]], [xr, ys[0], 16], [xr, yF, 16], [Sx + 38, yF]]],
        [[[Sx - 38, yF], [202.4, yF, 14], [202.4, 570]], NEGRO]];
    const nudos = [];
    for (let i = 1; i < n; i++) { cab.push([[[xl, ys[i]], [bx - 31, ys[i]]]], [[[bx + 31, ys[i]], [xr, ys[i]]]]); nudos.push([xl, ys[i]], [xr, ys[i]]); }
    const tr = [[156, 576, 156, yF, 'T'], [156, yF, xl, yF, 'T'], [xl, yF, xl, uy + 6, 'T']];
    for (let j = n - 2; j >= 0; j--) tr.push([xl, ys[j + 1] - 6, xl, ys[j] + (j ? 6 : 0), rango(0, j)]);
    for (let i = 0; i < n; i++) tr.push([xl + (i ? 8 : 0), ys[i], bx - 38, ys[i], [i]], [bx + 38, ys[i], xr - (i ? 8 : 0), ys[i], [i]]);
    for (let j = 0; j < n - 1; j++) tr.push([xr, ys[j] + (j ? 6 : 0), xr, ys[j + 1] - 6, rango(0, j)]);
    tr.push([xr, uy + 6, xr, yF, 'T'], [202.4, yF, 202.4, 576, 'T']);
    const lado = [[xl, 225, 'u', [0]], [xr, (uy + yF) / 2, 'd', 'T']];
    for (let i = 0; i < n; i++) lado.push([250, ys[i], 'r', [i]]);
    return {
        off: [10, 10], tab: { x: 0, y: 0, w: 350, h: 660 }, fuente: { x: 100, y: 480, k: 0.8 }, bornas: [[156, 570.4], [202.4, 570.4]],
        cables: cab, tramos: tr, sentidos: lado,
        rec: ys.map((y, i) => ({ i, x: bx, y, k, nombre: true, lect: [258, y - 80, 112], quit: [258, y - 30] })),
        amps: [], cuch: { x: Sx, y: yF, k: kc }, nudos, marca: { x: xl, y: 545, dir: 'd', c: 'T' }, ley: [14, 14],
        sello: (q) => [50, q != null ? ys[q] - 110 : 190],
        esq: { lineas: [[[xl, yF], [xl, ys[0]]], [[xr, ys[0]], [xr, yF], [xl, yF]]].concat(ys.map(y => [[xl, y], [xr, y]])),
            pila: [xl, 545], A: [], rec: ys.map(y => [bx, y]), int: [Sx, yF], nudos },
    };
}
function planoActual() {
    const md = S.c.modo;
    if (LAY.movil) return md === 'ohm' ? pOhmM() : md === 'serie' ? pSerieM() : pParM();
    return md === 'ohm' ? pOhm() : md === 'serie' ? pSerie() : pPar();
}

// ═════════ CORRIENTES de cada tramo ═════════
function corriente(c) {
    const s = S.sol;
    if (c === 'T') return s.I;
    return c.reduce((a, i) => a + (s.el[i] ? s.el[i].I : 0), 0);
}
const nombreR = (i) => (S.c.modo === 'ohm' ? 'R' : 'R' + SUB[i]);

// ═════════ EL MONTAJE ═════════
// Lo que no se mueve (tablero, fuente, cables, aparatos, lecturas) se pinta una vez en dos capas
// auxiliares y solo se vuelve a pintar cuando cambia el estado; en cada fotograma solo se
// dibujan los electrones y lo que depende del tiempo (anillo, sello). Antes se repintaba todo.
function claveCirc() {
    const c = S.c;
    return [c.modo, c.V, c.R, c.Rs.join(','), c.n, c.pres.join(','), c.cerrado, S.receptor, S.vista, S.electrones, LAY.movil, temaActual(),
        document.fonts ? document.fonts.status : ''].join('|');
}
const claveEscena = () => claveCirc() + '|' + S.angC.toFixed(1);
// Igual que capaMundo pero para un rectángulo cualquiera del lienzo (con margen para la sombra de la tarjeta)
function capaRect(nombre, clave, x, y, w, h, fn) {
    const cv = enCache(nombre, clave, w + 12, h + 12, () => grupo({ x: 2 - x, y: 2 - y }, fn));
    pegar(cv, x - 2, y - 2, w + 12, h + 12);
}
// Pinta fn en una capa del tamaño del mundo y la pega (las coordenadas de fn son las del plano, con su desplazamiento)
function capaMundo(nombre, Pl, fn) {
    const W = LAY.mundo.w, H = LAY.mundo.h;
    const cv = enCache(nombre, claveEscena(), W, H, () => grupo({ x: Pl.off[0], y: Pl.off[1] }, fn));
    pegar(cv, -Pl.off[0], -Pl.off[1], W, H);
}
function montajeBase(Pl) {
    tablero(Pl.tab.x, Pl.tab.y, Pl.tab.w, Pl.tab.h);
    const F = Pl.fuente;
    escalado(F.x, F.y, F.k, () => fuente(F.x, F.y, S.c.V));
    Pl.cables.forEach(([pts, t]) => cable(redondo(pts), ...(t || [])));
    if (Pl.volt) Pl.volt.puntas.forEach((d, i) => { forma(d, { s: INK, sw: 6, lc: 'round' }); forma(d, { s: i ? '#e2342c' : '#2a3139', sw: 3.2, lc: 'round' }); });
    Pl.nudos.forEach(([x, y]) => nudo(x, y));
}
function montajeAlto(Pl) {
    const s = S.sol, m = LAY.movil, F = Pl.fuente;
    Pl.sentidos.forEach(([x, y, d, c]) => { if (corriente(c) > 1e-9) sentido(x, y, d, m ? 0.85 : 1); });
    Pl.bornas.forEach(([x, y], i) => escalado(x, y, F.k, () => borna(x, y, i === 0)));
    Pl.amps.forEach(a => dibujarAmp(a, corriente(a.c)));
    Pl.rec.forEach(r => dibujarReceptor(r));
    if (Pl.volt) {
        const v = Pl.volt;
        escalado(v.x, v.y, v.k, () => multimetro(v.x, v.y, fx(s.el[0].V, 2), 'V'));
        chip(v.x + 46 * v.k, v.y + 112 * v.k + 15, v.cap, M.V, 12.5);
    }
    const C = Pl.cuch;
    escalado(C.x, C.y, C.k, () => cuchilla(C.x, C.y, S.angC));
    if (Pl.pchip && s.el[0].P > 0) chip(Pl.pchip[0], Pl.pchip[1], S.receptor === 'bombilla' ? 'P = ' + fx(s.el[0].P, 2) + ' W' : i18n.t('se calienta · {p} W', { p: fx(s.el[0].P, 2) }), M.P, m ? 12.5 : 13.5);
    Pl.rec.forEach(r => dibujarLecturas(r));
    marcaModelo(Pl.marca.x, Pl.marca.y);
    if (S.vista === 'montaje') leyendaT(Pl.ley[0], Pl.ley[1], S.electrones, m);
}
function dibujarMontaje(Pl) {
    const m = LAY.movil;
    capaMundo('montaje-base', Pl, () => montajeBase(Pl));
    // electrones: en todos los cables desde el principio, quietos si no hay corriente; ninguno dentro de la fuente
    if (S.electrones) {
        const sp = electronSprite(), ctx = cx2(), sz = 14 * (m ? 0.92 : 1);
        Pl.tramos.forEach(([x1, y1, x2, y2], j) => {
            const L = Math.hypot(x2 - x1, y2 - y1), ph = ((S.desp[j] || 0) % 22 + 22) % 22;
            for (let t = 14 - ph + 22; t < L - 10; t += 22) { if (t < 8) continue; ctx.drawImage(sp, x1 + (x2 - x1) * t / L - sz / 2, y1 + (y2 - y1) * t / L - sz / 2, sz, sz); }
        });
    }
    capaMundo('montaje-alto', Pl, () => montajeAlto(Pl));
    // el anillo de «receptor quitado» dura unos segundos: va fuera de la capa
    Pl.rec.forEach(r => { const e = S.sol.el[r.i]; if (e && S.momento && S.momento.i === r.i && millis() < S.momento.hasta && !e.pres) anillo(r.x, r.y - 40 * r.k, 34 * r.k); });
}
function dibujarAmp(a, I) {
    escalado(a.x, a.y, a.k, () => multimetro(a.x - 46, a.y - 143, fx(I, 3), 'A'));
    const xm = a.x - 46 * a.k, ym = a.y - 143 * a.k, cw = anchoT(a.cap, { fs: 12.5, w: 600 }) + 18;
    if (a.capPos === 'der') chip(xm + 92 * a.k + cw / 2 + 8, ym + 30 * a.k, a.cap, M.I, 12.5);
    else if (a.capPos === 'arriba') chip(a.x, ym - 14, a.cap, M.I, LAY.movil ? 11.5 : 12.5);
    else chip(xm - cw / 2 - 8, ym + 30 * a.k, a.cap, M.I, 12.5);
}
function dibujarReceptor(r) {
    const e = S.sol.el[r.i]; if (!e) return;
    const placa = e.R + ' Ω', o = { sin: !e.pres };
    if (r.nombre) { o.nombre = nombreR(r.i); if (r.nomDx != null) { o.nomDx = r.nomDx; o.nomDy = r.nomDy; } }
    escalado(r.x, r.y, r.k, () => {
        if (S.receptor === 'bombilla') { manchaBombilla(r.x, r.y, e.pres ? brillo(e.P) : 0); bombilla(r.x, r.y, brillo(e.P), placa, o); }
        else resistencia(r.x, r.y, e.R, e.P / (e.P + 2), o);
    });
}
function anillo(x, y, r) {
    forma(E(x, y, r, r), { s: INK, sw: 7 });
    forma(E(x, y, r, r), { s: CF.cam, sw: 3.5 });
    chispaB(x + r * 0.95, y - r * 0.85, 8); chispaB(x - r * 0.95, y + r * 0.6, 6);
}
function dibujarLecturas(r) {
    const e = S.sol.el[r.i]; if (!e || !r.lect) return;
    const [x, y, w] = r.lect, n = SUB[r.i];
    if (!e.pres) {
        const q = r.quit || [x, y + 30];
        chip(q[0], q[1], i18n.t('{r} quitada · 0 A', { r: 'R' + n }), '#cfe3f3', 12.5);
        return;
    }
    lecturas(x, y, n, fx(e.V, 2), fx(e.I, 3), fx(e.P, 2), w);
}

// ═════════ EL ESQUEMA (símbolos normalizados sobre papel azul, con el mismo estado) ═════════
function dibujarEsquema(Pl) {
    const T_ = Pl.tab, s = S.sol, m = LAY.movil, E_ = Pl.esq, ink = '#13304a';
    forma(R(T_.x + 5, T_.y + 6, T_.w, T_.h, 18), { f: INK, op: 0.55 });
    forma(R(T_.x, T_.y, T_.w, T_.h, 18), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 4 : 1.5 });
    recortar(R(T_.x, T_.y, T_.w, T_.h, 18), () => {
        let g = '';
        for (let x = T_.x + 20; x < T_.x + T_.w; x += 20) g += `M${x} ${T_.y}V${T_.y + T_.h}`;
        for (let y = T_.y + 20; y < T_.y + T_.h; y += 20) g += `M${T_.x} ${y}H${T_.x + T_.w}`;
        forma(g, { s: THEME.paperGrid, sw: 1 });
    });
    const tinta2 = THEME.fun || THEME.paper === '#d6e6f3' || THEME.paper === '#eef4fa' ? ink : THEME.paperInk;
    E_.lineas.forEach(pts => forma('M' + pts.map(p => p[0] + ' ' + p[1]).join('L'), { s: tinta2, sw: 3, lj: 'round', lc: 'round' }));
    E_.nudos.forEach(([x, y]) => forma(E(x, y, 4.5, 4.5), { f: tinta2 }));
    // sentido de la corriente
    Pl.sentidos.forEach(([x, y, d, c]) => { if (corriente(c) > 1e-9) sentido(x, y, d, 0.75); });
    // fuente (hace de pila): placa larga +, corta −
    const [px, py] = E_.pila;
    forma(R(px - 24, py - 14, 48, 28), { f: THEME.paper });
    forma(`M${px - 20} ${py - 7}H${px + 20}`, { s: tinta2, sw: 3 });
    forma(`M${px - 11} ${py + 7}H${px + 11}`, { s: tinta2, sw: 6 });
    T(px + 26, py - 2, '+', { fs: 16, w: 700, c: '#b42318', sys: true });
    T(px + 18, py + 14, '−', { fs: 16, w: 700, c: tinta2, sys: true });
    etiquetaPapel(px + (m ? 40 : 48), py + 34, i18n.t('fuente · {v} V', { v: fx(S.c.V, 1) }), THEME.Vp, m ? 12 : 13, true);
    // aparatos de medida
    E_.A.forEach(([x, y, lab], i) => {
        simbolo('A', x, y, 0);
        etiquetaPapel(x, y - 30, lab + ' · ' + fx(s.I, 3) + ' A', THEME.Ip, m ? 11.5 : 13);
    });
    if (E_.V) { simbolo('V', E_.V[0], E_.V[1], 0); etiquetaPapel(E_.V[0], E_.V[1] + 32, 'V · ' + fx(s.el[0].V, 2) + ' V', THEME.Vp, m ? 11.5 : 13); }
    // receptores
    E_.rec.forEach(([x, y], i) => {
        const e = s.el[i]; if (!e) return;
        const tipo = !e.pres ? 'hueco' : S.receptor === 'bombilla' ? 'lampara' : 'resistencia';
        simbolo(tipo, x, y, 0, { luz: e.P > 0 });
        const lab = (S.c.modo === 'ohm' ? 'R' : 'R' + SUB[i]) + ' = ' + e.R + ' Ω';
        etiquetaPapel(x, y + (S.c.modo === 'paralelo' ? 26 : -30), lab, THEME.Rp, m ? 11.5 : 13);
    });
    const [sx, sy] = E_.int;
    simbolo('int', sx, sy, 0, { abierto: !S.c.cerrado });
    etiquetaPapel(sx, sy + 24, i18n.t(S.c.cerrado ? 'interruptor cerrado' : 'interruptor abierto'), THEME.paperInk, m ? 11.5 : 12.5);
    Pl.rec.forEach(r => { if (S.c.modo !== 'ohm') dibujarLecturas(r); });
}

// ═════════ EL MUNDO ═════════
function dibujarMundo() {
    const W = LAY.mundo.w, H = LAY.mundo.h, m = LAY.movil, Pl = planoActual();
    if (S.claveDesp !== S.c.modo + m + S.c.n) { S.claveDesp = S.c.modo + m + S.c.n; S.desp = []; }
    const clip = m ? R(0, 0, W, H, 22) : `M0 24A24 24 0 0 1 24 0H${W - 24}A24 24 0 0 1 ${W} 24V${H}H0Z`;
    recortar(clip, () => {
        grupo({ x: Pl.off[0], y: Pl.off[1] }, () => {
            if (S.vista === 'esquema') capaMundo('esquema', Pl, () => dibujarEsquema(Pl)); else dibujarMontaje(Pl);
            if (m && S.vista === 'montaje') {} // la leyenda ya va dentro
            dibujarSello(Pl);
        });
    });
}
function ponerSello(t, sub, q) { S.sello = { t, sub, q }; S.tSello = millis(); }
function dibujarSello(Pl) {
    if (!S.sello) return;
    const dt = millis() - S.tSello;
    if (dt > 4600) return;
    const [x, y] = Pl.sello(S.sello.q), op = dt > 4200 ? (4600 - dt) / 400 : 1;
    grupo({ op }, () => selloEsc(x, y, S.sello.t, S.sello.sub, LAY.movil, S.tSello));
}

// ═════════ AVANCE: electrones, cuchilla y modelo ═════════
function avanzar() {
    const dt = Math.min(deltaTime || 16.7, 50) / 1000;
    S.t += dt;
    const obj = S.c.cerrado ? 0 : -36;
    S.angC += (obj - S.angC) * Math.min(1, dt * 14);
    if (Math.abs(obj - S.angC) < 0.05) S.angC = obj;
    if (MOV_REDUCIDO) return;
    const Pl = planoActual(), Imax = Math.max(1e-9, ...Pl.tramos.map(t => corriente(t[4])));
    const k = factorVisual(Imax);
    Pl.tramos.forEach((t, j) => { S.desp[j] = (S.desp[j] || 0) + k * corriente(t[4]) * dt; });
    S.despMod += Math.min(22, 26 * corriente(Pl.marca.c)) * dt;
}

// ═════════ PANEL DE ESTADO ═════════
const r6 = (tag, col, tag2, msg, datos, nota) => ({ tag, col, tag2, msg, datos, nota });
const fV = (v) => fx(v, 1) + ' V', fI = (v) => fx(v, 3) + ' A', fP = (v) => fx(v, 2) + ' W';
const fR = (v) => isFinite(v) ? (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : fx(v, 1)) + ' Ω' : '∞';
function recienCerrado() { return millis() - S.tCierre < 4500; }
function momentoActivo(tipo) { return S.momento && S.momento.tipo === tipo && millis() < S.momento.hasta; }
function estadoPanel() { return ({ ohm: panelOhm, serie: panelSerie, paralelo: panelParalelo })[S.c.modo](); }
function panelOhm() {
    const s = S.sol, c = S.c, e = s.el[0], bomb = S.receptor === 'bombilla';
    const datos = [
        [i18n.t('tensión V'), fx(c.V, 2) + ' V', THEME.V], [i18n.t('intensidad I'), fI(s.I), THEME.I], [i18n.t('resistencia R'), c.R + ' Ω', THEME.R],
        ['V / I', s.I > 0 ? fx(c.V / s.I, 1) + ' Ω' : '—', THEME.R, s.I > 0 ? '= R' : ''], [i18n.t('potencia P'), fP(e.P), THEME.P], [i18n.t('medidas'), String(S.medidas.length), THEME.mut],
    ];
    const nota = bomb ? i18n.t('Bombilla ideal: en una real, R sube con el calor.') : '';
    if (!c.cerrado) return r6(i18n.t('CIRCUITO ABIERTO'), THEME.tagRojo, i18n.t('no pasa corriente'),
        i18n.t('Con el interruptor abierto no hay camino: los electrones se quedan quietos. La fuente sigue marcando {v} V.', { v: fx(c.V, 1) }), datos);
    if (c.V === 0) return r6(i18n.t('SIN TENSIÓN'), THEME.tagNeutro, i18n.t('la fuente marca 0 V'),
        i18n.t('Con 0 V la fuente no empuja: los electrones siguen en el cable, pero quietos. Sube la tensión.'), datos);
    if (momentoActivo('recta')) return r6(i18n.t('UNA RECTA'), THEME.tagCam, i18n.t('cinco medidas con {r} Ω', { r: c.R }),
        i18n.t('Todos los puntos caen en la misma recta: V / I vale siempre {r} Ω. Eso es la resistencia.', { r: c.R }), datos);
    if (recienCerrado()) return r6(i18n.t('SE ENCIENDE'), THEME.tagCam, i18n.t(bomb ? 'al instante' : 'empieza a calentarse'),
        i18n.t('Al cerrar, todos los electrones del cable empiezan a moverse a la vez: ya estaban allí, no salen de la fuente.'), datos, nota);
    return r6(i18n.t('CIRCUITO CERRADO'), THEME.tagAzul, i18n.t(bomb ? 'la bombilla brilla' : 'la resistencia se calienta'),
        i18n.t('La fuente empuja a los electrones con {v} V; {q} se opone con {r} Ω. Circula {v} / {r} = {i} A.', { v: fx(c.V, 1), r: c.R, i: fx(s.I, 3), q: i18n.t(bomb ? 'la bombilla' : 'la resistencia') }), datos, nota);
}
function panelSerie() {
    const s = S.sol, c = S.c, n = c.n, quitadas = s.el.map((e, i) => e.pres ? -1 : i).filter(i => i >= 0);
    const suma = s.el.map((e, i) => 'V' + SUB[i]).join(' + ');
    const datos = [
        [i18n.t('intensidad I'), fI(s.I), THEME.I, i18n.t('en todas')], [suma, fV(s.el.reduce((a, e) => a + (e.pres ? e.V : 0), 0)), THEME.V], [i18n.t('R equivalente'), quitadas.length ? '∞' : fR(s.Req), THEME.R, quitadas.length ? i18n.t('cortado') : ''],
        [i18n.t('entra (A₁)'), fI(s.I), THEME.I], [i18n.t('sale (A₂)'), fI(s.I), THEME.I], [i18n.t('potencia total'), fP(s.P), THEME.P],
    ];
    const lista = quitadas.map(i => 'R' + SUB[i]).join(i18n.t(' y '));
    if (quitadas.length) return r6(i18n.t('SE APAGAN TODAS'), THEME.tagCam, i18n.t('un solo camino, cortado'),
        s.huecos === 1 ? i18n.t('Sin {r}, el único camino queda cortado: no pasa corriente por ninguna. Entre los extremos del hueco hay {v} V, los de la fuente.', { r: lista, v: fx(c.V, 1) })
            : i18n.t('Sin {r}, el único camino queda cortado: no pasa corriente por ninguna.', { r: lista }), datos);
    if (!c.cerrado) return r6(i18n.t('CIRCUITO ABIERTO'), THEME.tagRojo, i18n.t('no pasa corriente'),
        i18n.t('Con el interruptor abierto no hay camino y ninguna brilla. Entre las dos cuchillas hay {v} V, los de la fuente.', { v: fx(c.V, 1) }), datos);
    if (c.V === 0) return r6(i18n.t('SIN TENSIÓN'), THEME.tagNeutro, i18n.t('la fuente marca 0 V'),
        i18n.t('Con 0 V la fuente no empuja: los electrones siguen en el cable, pero quietos. Sube la tensión.'), datos);
    if (recienCerrado()) return r6(i18n.t('SE ENCIENDEN'), THEME.tagCam, i18n.t(n === 3 ? 'las tres a la vez' : 'las dos a la vez'),
        i18n.t('Al cerrar, todos los electrones del circuito empiezan a moverse a la vez: no salen de la fuente ni tienen que «llegar» a ellas.'), datos);
    const vs = s.el.map(e => fx(e.V, 2)).join(' + ');
    return r6(i18n.t('UN SOLO CAMINO'), THEME.tagAzul, i18n.t('la misma corriente en todas'),
        i18n.t('A₁ y A₂ marcan lo mismo, {i} A: la corriente no se gasta. Las bombillas transforman energía y se reparten la tensión: {vs} = {v} V.', { i: fx(s.I, 3), vs, v: fx(c.V, 1) }), datos);
}
function panelParalelo() {
    const s = S.sol, c = S.c, pres = s.el.map((e, i) => e.pres ? i : -1).filter(i => i >= 0), quit = s.el.map((e, i) => e.pres ? -1 : i).filter(i => i >= 0);
    const sumaI = pres.map(i => 'I' + SUB[i]).join(' + ') || 'I';
    const datos = [[i18n.t('V en cada una'), fV(c.cerrado ? c.V : 0), THEME.V], [sumaI, fI(s.I), THEME.I], [i18n.t('R equivalente'), fR(s.Req), THEME.R]];
    pres.slice(0, 3).forEach(i => datos.push(['I' + SUB[i], fI(s.el[i].I), THEME.I]));
    if (datos.length < 6) datos.push([i18n.t('potencia total'), fP(s.P), THEME.P]);
    if (!c.cerrado) return r6(i18n.t('CIRCUITO ABIERTO'), THEME.tagRojo, i18n.t('no pasa corriente'),
        i18n.t('El interruptor está en la línea principal: abierto, no llega corriente a ninguna rama. La fuente sigue marcando {v} V.', { v: fx(c.V, 1) }), datos);
    if (!pres.length) return r6(i18n.t('SIN CAMINO'), THEME.tagRojo, i18n.t('todas quitadas'), i18n.t('No queda ninguna rama por la que pasar: no circula corriente.'), datos);
    if (c.V === 0) return r6(i18n.t('SIN TENSIÓN'), THEME.tagNeutro, i18n.t('la fuente marca 0 V'),
        i18n.t('Con 0 V la fuente no empuja: los electrones siguen en el cable, pero quietos. Sube la tensión.'), datos);
    if (quit.length) {
        const lista = quit.map(i => 'R' + SUB[i]).join(i18n.t(' y '));
        return r6(i18n.t('LAS DEMÁS SIGUEN'), THEME.tagCam, i18n.t('cada rama, su camino'),
            i18n.t(quit.length === 1 ? 'Sin {r}, su rama no conduce; las otras tienen la tensión de la fuente igual que antes y brillan lo mismo.' : 'Sin {r}, sus ramas no conducen; la otra tiene la tensión de la fuente igual que antes y brilla lo mismo.', { r: lista }), datos);
    }
    if (recienCerrado()) return r6(i18n.t('SE ENCIENDEN'), THEME.tagCam, i18n.t(c.n === 3 ? 'las tres a la vez' : 'las dos a la vez'),
        i18n.t('Al cerrar, todos los electrones del circuito empiezan a moverse a la vez: no salen de la fuente ni tienen que «llegar» a ellas.'), datos);
    return r6(i18n.t('EN PARALELO'), THEME.tagAzul, i18n.t('cada una en su rama'),
        i18n.t('Todas tienen la tensión de la fuente, {v} V. La corriente total se reparte entre las ramas: {is} = {i} A.', { v: fx(c.V, 1), is: pres.map(i => fx(s.el[i].I, 3)).join(' + '), i: fx(s.I, 3) }), datos);
}
function dibujarPanel() {
    const Pn = LAY.panel, st = estadoPanel();
    if (st.tag !== S.tag) { S.tag = st.tag; S.tagT0 = millis(); }
    anunciar({ tag: st.tag + '|' + st.msg.slice(0, 40), txt: st.tag + '. ' + st.msg });
    // el rótulo «salta» durante 450 ms; pasado ese rato el panel solo cambia con el estado: se pinta una vez
    if (!MOV_REDUCIDO && millis() - S.tagT0 < 500) pintarPanel(st);
    else capaRect('panel', claveCirc() + '|' + JSON.stringify(st), Pn.x, Pn.y, Pn.w, Pn.h, () => pintarPanel(st));
}
function pintarPanel(st) {
    const Pn = LAY.panel, m = LAY.movil, x = Pn.x, y = Pn.y, w = Pn.w, px = x + 24, iw = w - 48;
    card(x, y, w, Pn.h, m ? 22 : 24, THEME.panelBg);
    const fsT = m ? 15 : 16;
    const tw = anchoT(st.tag, { fs: fsT, w: 700 }) + (m ? 30 : 34), th = m ? 32 : 34;
    grupo({ x: px + tw / 2, y: y + (m ? 32 : 36), s: salto(S.tagT0) }, () => {
        if (THEME.fun) forma(R(-tw / 2 + 3, -th / 2 + 3, tw, th, th / 2), { f: INK });
        forma(R(-tw / 2, -th / 2, tw, th, th / 2), { f: st.col, s: INK, sw: 2.5 });
        TL(0, fsT * 0.36, st.tag, { fs: fsT, w: 700, a: 'middle', c: INK, ls: 0.6 });
    });
    const fsT2 = st.tag2 ? caber(st.tag2, iw - tw - 14, { fs: m ? 13 : 14, w: 600, sys: true }) : 0;
    if (fsT2 >= (window.LETRA_REAL ? 11 : 9)) T(px + tw + (m ? 12 : 14), y + (m ? 38 : 42), st.tag2, { fs: fsT2, w: 600, c: THEME.mut, sys: true });   // si no cabe legible, sobra: el mensaje lo dice
    const maxL = 3;
    // Mensaje y nota tienen que caber encima de la raya de los datos: si no caben, el mensaje se encoge un poco
    const tope = y + Pn.h - (m ? 96 : 100);
    const lnN = st.nota ? partir(st.nota, iw, { fs: 11, sys: true }).slice(0, 2) : [];
    const leadN = Math.max(16, letraLegible(11) * 1.18);   // interlineado de la nota con la letra ya agrandada
    const altoN = lnN.length ? 14 + (lnN.length - 1) * leadN : 0;
    let fs = st.nota ? (m ? 15.5 : 16.5) : (m ? 16.5 : 17.5), lin, my, lead;
    do {
        lin = partir(st.msg, iw, { fs, w: 500 });
        my = st.nota ? (m ? 72 : 80) : (m ? 76 : 84); lead = letraLegible(fs) * (st.nota ? 1.27 : 1.36);   // con la letra ya agrandada
        const fin = y + my + Math.max(2, lin.length) * lead - (m ? 4 : 6) + altoN;
        if (lin.length > maxL || fin > tope) fs -= 0.5; else break;
    } while (fs > 12);
    lin.forEach((t, i) => T(px, y + my + i * lead, t, { fs, w: 500 }));
    let yl = y + my + Math.max(2, lin.length) * lead - (m ? 4 : 6);
    if (lnN.length) {   // nota en una o dos líneas, sin encogerla (legible desde el fondo del aula)
        lnN.forEach((t, i) => T(px, yl + 6 + i * leadN, t, { fs: 11, c: THEME.mut, sys: true }));
        yl += altoN;
    }
    const ly = Math.min(yl, y + Pn.h - (m ? 96 : 100));
    forma(`M${px} ${ly}H${x + w - 24}`, { s: THEME.linea, sw: 1.4 });
    const cw = iw / 3;
    st.datos.forEach(([sym, val, col, sub], i) => {
        const cx = px + cw * (i % 3), yy = ly + (m ? 25 : 26) + Math.floor(i / 3) * (m ? 40 : 41);
        T(cx, yy, sym, { fs: caber(sym, cw - 4, { fs: m ? 13.5 : 14, w: 700 }), w: 700, c: col });
        const fsV = caber(val, cw - 6, { fs: m ? 15.5 : 16.5, w: 700 });
        T(cx, yy + 19, val, { fs: fsV, w: 700 });
        if (sub) {
            const xs = cx + anchoT(val, { fs: fsV, w: 700 }) + 6;
            if (xs + anchoT(sub, { fs: 12, sys: true }) < cx + cw + 6) T(xs, yy + 19, sub, { fs: 12, c: THEME.mut, sys: true });
        }
    });
}

// ═════════ MODELO: el cable por dentro ═════════
function dibujarModelo() {
    const Mo = LAY.modelo, Pl = planoActual(), I = corriente(Pl.marca.c);
    capaRect('modelo', claveCirc() + '|' + (I > 1e-9 ? I : 0), Mo.x, Mo.y, Mo.w, Mo.h, () => pintarModelo(Pl, I));
    const m = LAY.movil, r = m ? 68 : 70;
    modeloCable(Mo.x + 22 + r, Mo.y + Mo.h / 2 + 16, r, S.despMod, Pl.marca.dir, S.t, I > 1e-9);
}
// Lo fijo del modelo (tarjeta, rótulos y cifras); el cable por dentro se anima fuera, en cada fotograma
function pintarModelo(Pl, I) {
    const Mo = LAY.modelo, m = LAY.movil, x = Mo.x, y = Mo.y, w = Mo.w, h = Mo.h;
    card(x, y, w, h, m ? 22 : 24);
    const t = i18n.t(m ? 'Modelo: el cable por dentro' : 'Modelo: así imaginamos el cable por dentro');
    let fs = 14.5; while (fs > 11 && anchoT(t, { fs, w: 600 }) + 30 > w - 80) fs -= 0.25;   // que quepa con el «1» al lado
    const tw = anchoT(t, { fs, w: 600 }) + 30;
    forma(R(x + 16, y + 12, tw, 30, 15), { f: '#0f2c45', s: CF.cyan, sw: 2 });
    T(x + 31, y + 32, t, { fs, w: 600, c: '#eef7ff' });
    forma(E(x + 16 + tw + 18, y + 27, 11, 11), { f: CF.cyan, s: INK, sw: 2.2 });
    T(x + 16 + tw + 18, y + 31.5, '1', { fs: 13, w: 700, a: 'middle', c: INK });
    const r = m ? 68 : 70, cx = x + 22 + r, cy = y + h / 2 + 16, mov = I > 1e-9;
    const lx = cx + r + 22; let ly = cy - r + 26;
    const spI = ionSprite();
    pegar(spI, lx + 8 - 13, ly - 5 - 13, 26, 26);
    T(lx + 24, ly, i18n.t('iones de cobre:'), { fs: 14, w: 700, c: THEME.ion });
    T(lx + 24, ly + 18, i18n.t('vibran en su sitio'), { fs: 13, c: THEME.mut, sys: true }); ly += 46;
    electron(lx + 8, ly - 5, 1.1);
    T(lx + 24, ly, i18n.t('electrones libres:'), { fs: 14, w: 700, c: THEME.elec });
    T(lx + 24, ly + 18, mov ? i18n.t('avanzan muy despacio {f}', { f: Pl.marca.dir === 'd' ? '↓' : '←' }) : i18n.t('quietos: no hay corriente'), { fs: caber('avanzan muy despacio ←', x + w - lx - 30, { fs: 13, sys: true }), c: THEME.mut, sys: true }); ly += 41;
    forma(`M${lx} ${ly - 8}H${x + w - 18}`, { s: THEME.linea, sw: 1.2 });
    const v = velocidadReal(I) * 1000, nps = electronesPorSegundo(I);
    const vTxt = mov ? (v < 0.01 ? fx(v, 3) : fx(v, 2)) + ' mm/s' : '0', nTxt = mov ? potenciaDiez(nps) : '0';
    // el nombre, encogido lo justo para no montarse en la cifra
    const hueco = (val) => x + w - 18 - anchoT(val, { fs: 14.5, w: 700 }) - 8 - lx;
    T(lx, ly + 10, i18n.t('velocidad real'), { fs: caber(i18n.t('velocidad real'), hueco(vTxt), { fs: 13, sys: true }), c: THEME.mut, sys: true });
    T(x + w - 18, ly + 10, vTxt, { fs: 14.5, w: 700, a: 'end', c: THEME.text });
    T(lx, ly + 30, i18n.t('cada segundo'), { fs: caber(i18n.t('cada segundo'), hueco('1,9 · 10¹⁸'), { fs: 13, sys: true }), c: THEME.mut, sys: true });
    T(x + w - 18, ly + 30, nTxt, { fs: 14.5, w: 700, a: 'end', c: THEME.I });
}
const SUPER = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function potenciaDiez(v) {
    const e = Math.floor(Math.log10(v)), mnt = v / Math.pow(10, e);
    return fx(mnt, 1) + ' · 10' + String(e).split('').map(c => SUPER[c]).join('');
}

// ═════════ GRÁFICAS (en papel, ampliables) ═════════
function confGraficas() {
    if (S.c.modo === 'ohm') return [S.verG === 'tabla' ? tablaOhm() : grafOhm()];
    if (S.verG === 'tabla') return [tablaRec()];
    return grafBarras();
}
const PALETA_R = ['#1f6fb8', '#b45309', '#7a3fd0', '#178a55', '#b42318', '#0e7490'];
function grafOhm() {
    const c = S.c, Rs = [];
    S.medidas.forEach(md => { if (!Rs.includes(md.R)) Rs.push(md.R); });
    if (!Rs.includes(c.R)) Rs.push(c.R);
    const col = (R) => R === c.R ? THEME.Ip : PALETA_R[(Rs.indexOf(R) + 1) % PALETA_R.length];
    const Imax = Math.max(V_MAX / c.R, ...S.medidas.map(md => md.I), 0.01), y1 = tramoIV(Imax);
    const series = Rs.map(R => ({ fn: (v) => v / R, t0: 0, t1: V_MAX, gris: R !== c.R, c: col(R), discont: true }));
    const puntos = S.medidas.map((md, i) => [md.V, md.I, col(md.R), i === S.medidas.length - 1]);
    const yLab = Math.min(y1 * 0.9, V_MAX / c.R * 0.86);
    return { tit: i18n.t('Intensidad I (A)'), sub: i18n.t('frente a la tensión V'), x0: 0, x1: 12, rejX: 1, etX: 2, ux: 'V (V)', y0: 0, y1, rejY: y1 / 6, etY: y1 / 3,
        series, puntos, actual: S.sol.I > 0 || S.c.cerrado ? [S.sol.el[0].V, S.sol.I] : null,
        chips: [[Math.min(11, yLab * c.R) * 0.5 + 0.3, yLab, 'R = ' + c.R + ' Ω · I = V / R', THEME.Ip]],
        etR: Rs.filter(R => R !== c.R).map(R => [R, col(R)]) };
}
function grafBarras() {
    const s = S.sol, serie = S.c.modo === 'serie', n = S.c.n;
    const bv = s.el.map((e, i) => ({ lab: 'V' + SUB[i], v: e.pres ? e.V : (e.V || 0), c: '#ffc061', hueco: !e.pres, top: fx(e.pres ? e.V : (e.V || 0), 1) }));
    const fuenteB = { lab: i18n.t('fuente'), v: S.c.V, c: '#ffd84a', act: true, top: fx(S.c.V, 1) };
    if (serie && s.I > 0) { let acc = 0; fuenteB.seg = []; fuenteB.segLab = []; s.el.forEach((e, i) => { fuenteB.segLab.push([acc + e.V / 2, 'V' + SUB[i], e.V]); acc += e.V; if (i < n - 1) fuenteB.seg.push(acc); }); }
    bv.push(fuenteB);
    const bi = s.el.map((e, i) => ({ lab: 'I' + SUB[i], v: e.I, c: '#7cc4ff', hueco: !e.pres, top: fx(e.I, 2) }));
    const tot = { lab: i18n.t('total'), v: s.I, c: '#7cc4ff', act: true, top: fx(s.I, 2) };
    if (!serie && s.I > 0) { let acc = 0; tot.seg = []; tot.segLab = []; const pr = s.el.map((e, i) => [e, i]).filter(([e]) => e.I > 0); pr.forEach(([e, i], k) => { tot.segLab.push([acc + e.I / 2, 'I' + SUB[i], e.I]); acc += e.I; if (k < pr.length - 1) tot.seg.push(acc); }); }
    bi.push(tot);
    const Imx = tramoI(Math.max(...bi.map(b => b.v), 0)), dI = Imx <= 1 ? 2 : 1;
    return [
        { tit: i18n.t('Tensiones (V)'), y0: 0, y1: 12, rejY: 2, etY: 4, dec: 1, barras: bv },
        { tit: i18n.t('Intensidades (A)'), sub: i18n.t('escala 0–{m} A', { m: fx(Imx, Imx < 1 ? 1 : 0) }), y0: 0, y1: Imx, rejY: Imx / 10, etY: Imx / 2, dec: dI, barras: bi },
    ];
}
function tablaOhm() {
    const filas = S.medidas.map((md, i) => [String(i + 1), String(md.R), fx(md.V, 1), fx(md.I, 3), md.I > 0 ? fx(md.V / md.I, 1) : '—']);
    return { tabla: true, tit: i18n.t('Medidas anotadas'), cols: [i18n.t('N.º'), 'R (Ω)', 'V (V)', 'I (A)', 'V / I (Ω)'], filas,
        vacia: i18n.t('Pulsa «＋ Anotar medida» para añadir filas.') };
}
function tablaRec() {
    const s = S.sol, filas = s.el.map((e, i) => ['R' + SUB[i], String(e.R), e.pres ? fx(e.V, 2) : (e.V == null ? '—' : fx(e.V, 2)), fx(e.I, 3), fx(e.P, 2)]);
    filas.push([i18n.t('fuente'), fR(s.Req).replace(' Ω', ''), fx(S.c.V, 2), fx(s.I, 3), fx(s.P, 2)]);
    return { tabla: true, tit: i18n.t('Receptores'), cols: [i18n.t('Receptor'), 'R (Ω)', 'V (V)', 'I (A)', 'P (W)'], filas, total: true };
}
function papel(x, y, w, h, o, grande) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, grande ? 16 : 14), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, grande ? 16 : 14), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 2.5 : 1.5 });
    const fs = grande ? 19 : 13.5, x1 = x + (grande ? 22 : 14), yt = y + (grande ? 30 : 21);
    const fsT = caber(o.tit, w - (grande ? 90 : 56), { fs, w: 700 });
    T(x1, yt, o.tit, { fs: fsT, w: 700, c: THEME.paperInk });
    const wt = anchoT(o.tit, { fs: fsT, w: 700 }), libre = w - wt - (grande ? 110 : 66);
    if (o.sub && libre > 40) T(x1 + wt + 8, yt, o.sub, { fs: caber(o.sub, libre, { fs: grande ? 15 : 12, w: 500, sys: true }), w: 500, c: THEME.fun ? '#4d6b85' : THEME.paperInk, sys: true });
}
function etiquetaPapel(x, y, lab, col, fs, izq, der) {
    const w = anchoT(lab, { fs, w: 700, sys: true }) + 16, h = fs + 8;
    const x0 = der ? x - w : izq ? x : x - w / 2;
    forma(R(x0, y - h / 2, w, h, h / 2), { f: THEME.fun ? '#f4f9fd' : THEME.paper, s: col, sw: 1.6 });
    T(x0 + w / 2, y + fs * 0.36, lab, { fs, w: 700, a: 'middle', c: col, sys: true });
}
const numEje = (v, d) => i18n.num(Math.abs(v) < 1e-9 ? 0 : v, d);
function grafica(x, y, w, h, o, gr = {}) {
    const G_ = !!gr.grande;
    papel(x, y, w, h, o, G_);
    if (o.tabla) { tablaPapel(x, y, w, h, o, G_); return; }
    const fsE = G_ ? 15 : 11, ink = THEME.paperInk;
    const dY = o.dec != null ? o.dec : (o.etY < 0.1 ? 2 : o.etY < 1 ? 1 : 0);
    const anchoY = anchoT(numEje(o.y1, dY), { fs: fsE, sys: true });
    const L = x + Math.max(G_ ? 64 : 40, anchoY + (G_ ? 22 : 14)), Rr = x + w - (G_ ? 24 : 12), Tp = y + (G_ ? 56 : 38), B = y + h - (G_ ? 34 : 22);
    const Y = (v) => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
    let rej = '';
    for (let k = 1; k <= Math.round((o.y1 - o.y0) / o.rejY); k++) rej += `M${L} ${Y(o.y0 + k * o.rejY)}H${Rr}`;
    const pasoEt = G_ ? o.rejY * (o.barras ? 1 : 1) : o.etY;
    for (let k = 0; k <= Math.round((o.y1 - o.y0) / pasoEt); k++) { const v = o.y0 + k * pasoEt; T(L - 6, Y(v) + 4, numEje(v, dY), { fs: fsE, a: 'end', c: ink, sys: true }); }
    if (o.barras) {
        forma(rej, { s: THEME.paperGrid, sw: 1 });
        forma(`M${L} ${Y(0)}H${Rr}`, { s: '#6f8aa1', sw: 1.8 });
        const nb = o.barras.length, bw = (Rr - L) / nb;
        o.barras.forEach((b, i) => {
            const bx = L + i * bw + bw * 0.18, ww = bw * 0.64, yy = Y(Math.min(b.v, o.y1));
            if (b.hueco) {
                if (b.v > 0) forma(R(bx, yy, ww, B - yy, 3), { f: b.c, fo: 0.35, s: INK, sw: 1.2, dash: [4, 3] });
            } else if (b.v > 0) {
                forma(R(bx + 2, yy + 2, ww, B - yy, 3), { f: INK, op: 0.18 });
                forma(R(bx, yy, ww, B - yy, 3), { f: b.c, s: INK, sw: b.act ? 2.4 : 1.3 });
                forma(R(bx + 3, yy + 3, ww * 0.22, Math.max(0, B - yy - 6), 2), { f: '#fff', op: 0.3 });
                (b.seg || []).forEach(v => forma(`M${bx} ${Y(v)}h${ww}`, { s: INK, sw: 2 }));
                (b.segLab || []).forEach(([v, t, alto]) => { if (Y(0) - Y(alto) > (G_ ? 20 : 13)) T(bx + ww / 2, Y(v) + 4, t, { fs: G_ ? 13 : 10, w: 700, a: 'middle', c: '#3b2a00', sys: true }); });
            }
            if (b.top != null && (b.v > 0 || !b.hueco)) T(bx + ww / 2, yy - 5, b.top, { fs: caber(b.top, bw, { fs: G_ ? 14 : 10.5, w: 700, sys: true }), w: 700, a: 'middle', c: ink, sys: true });
            const lab = b.hueco ? b.lab + (G_ ? ' (' + i18n.t('hueco') + ')' : '') : b.lab;
            T(bx + ww / 2, B + (G_ ? 21 : 15), lab, { fs: caber(lab, bw + 4, { fs: G_ ? 14 : 10.5, w: b.act ? 800 : 500, sys: true }), w: b.act ? 800 : 500, a: 'middle', c: ink, sys: true });
        });
        return;
    }
    const X = (v) => L + (v - o.x0) / (o.x1 - o.x0) * (Rr - L);
    if (G_) { let f = ''; for (let v = o.x0 + o.rejX / 2; v < o.x1; v += o.rejX) f += `M${X(v)} ${Tp}V${B}`; forma(f, { s: THEME.paperGrid, sw: 1, op: 0.55 }); }
    for (let v = o.x0; v <= o.x1 + 1e-9; v += o.rejX) rej += `M${X(v)} ${Tp}V${B}`;
    forma(rej, { s: THEME.paperGrid, sw: 1 });
    forma(`M${L} ${Y(0)}H${Rr}`, { s: '#6f8aa1', sw: 1.8 });
    const pasoX = G_ ? o.rejX : o.etX, uw = anchoT(o.ux, { fs: fsE, w: 700, sys: true });
    for (let v = o.x0; v <= o.x1 + 1e-9; v += pasoX) { if (X(v) > Rr - uw - 12) break; T(X(v), B + (G_ ? 21 : 15), numEje(v, 0), { fs: fsE, a: 'middle', c: ink, sys: true }); }
    T(Rr, B + (G_ ? 21 : 15), o.ux, { fs: fsE, w: 700, a: 'end', c: ink, sys: true });
    recortar(R(L - 6, Tp - 8, Rr - L + 12, B - Tp + 16), () => {
        (o.series || []).forEach(se => {
            const d = `M${X(se.t0)} ${Y(se.fn(se.t0))}L${X(se.t1)} ${Y(se.fn(se.t1))}`;
            forma(d, { s: se.gris ? '#8496a6' : se.c, sw: G_ ? 2.6 : 2.2, dash: [6, 5], op: se.gris ? 0.8 : 0.9 });
        });
        (o.puntos || []).forEach(([px, py, col, ult]) => forma(E(X(px), Y(py), ult ? 6.5 : 5, ult ? 6.5 : 5), { f: col, s: INK, sw: ult ? 2.4 : 1.8 }));
        if (o.actual && o.actual[1] <= o.y1) { const [ax, ay] = o.actual; forma(E(X(ax), Y(ay), G_ ? 11 : 9, G_ ? 11 : 9), { s: INK, sw: 5 }); forma(E(X(ax), Y(ay), G_ ? 11 : 9, G_ ? 11 : 9), { s: '#e0a800', sw: 2.6 }); }
    });
    (o.chips || []).forEach(([cx_, cy_, lab, col]) => {
        const wl = anchoT(lab, { fs: G_ ? 15 : 12, w: 700, sys: true }) + 16;
        etiquetaPapel(Math.max(L + wl / 2 + 4, Math.min(Rr - wl / 2 - 4, X(cx_))), Math.max(Tp + 10, Y(cy_) - 14), lab, col, G_ ? 15 : 12);
    });
    if (G_) (o.etR || []).forEach(([R_, col]) => { const ve = Math.min(o.x1, o.y1 * R_ * 0.95); etiquetaPapel(X(ve) - 4, Y(ve / R_) + 16, R_ + ' Ω', col, 13, false, true); });
}
function tablaPapel(x, y, w, h, o, G_) {
    const fs = G_ ? 16 : 12, ink = THEME.paperInk, x0 = x + (G_ ? 22 : 12), x1 = x + w - (G_ ? 22 : 12), top = y + (G_ ? 50 : 34), fila = G_ ? 30 : 17.5;
    const cw = (x1 - x0) / o.cols.length;
    forma(R(x0 - 4, top, x1 - x0 + 8, fila, 6), { f: THEME.paperGrid, op: 0.7 });
    o.cols.forEach((c, j) => T(x0 + cw * (j + 1) - 6, top + fila * 0.7, c, { fs: caber(c, cw - 6, { fs, w: 700, sys: true }), w: 700, a: 'end', c: ink, sys: true }));
    if (!o.filas.length) { T(x + w / 2, top + fila * 2.4, o.vacia, { fs: caber(o.vacia, w - 30, { fs, sys: true }), a: 'middle', c: ink, sys: true }); return; }
    const caben = Math.floor((y + h - (G_ ? 20 : 8) - top - fila) / fila);
    let filas = o.filas;
    if (filas.length > caben) filas = filas.slice(filas.length - caben);
    filas.forEach((f, i) => {
        const yy = top + fila * (i + 1);
        const tot = o.total && i === filas.length - 1;
        if (tot) forma(`M${x0 - 4} ${yy}H${x1 + 4}`, { s: ink, sw: 1.4, op: 0.6 });
        else if (i % 2) forma(R(x0 - 4, yy, x1 - x0 + 8, fila, 4), { f: THEME.paperGrid, op: 0.3 });
        f.forEach((v, j) => T(x0 + cw * (j + 1) - 6, yy + fila * 0.7, v, { fs, w: tot || j === 0 ? 700 : 500, a: 'end', c: ink, sys: true }));
    });
    if (filas.length < o.filas.length) T(x1, y + h - 6, i18n.t('… y {n} más (amplía ⤢)', { n: o.filas.length - filas.length }), { fs: fs - 1, a: 'end', c: ink, sys: true, op: 0.8 });
}
function huecosGraficas() {
    const G_ = LAY.graf, m = LAY.movil, n = confGraficas().length;
    const px = G_.x + (m ? 12 : 18), gw0 = G_.w - (m ? 24 : 36), y0 = G_.y + 52, gh = G_.h - 52 - 14;
    const gw = n === 1 ? gw0 : (gw0 - 10) / 2;
    return { px, gw, y0, gh, n, pos: (i) => px + i * (gw + 10) };
}
function claveGraf() {
    return claveCirc() + '|' + S.verG + '|' + S.zoom + '|' + S.medidas.map(md => md.R + ':' + md.V + ':' + md.I).join(';');
}
function dibujarGraficas() {
    const G_ = LAY.graf, m = LAY.movil;
    if (S.zoom === 'g2' && S.c.modo === 'ohm') S.zoom = null;
    const k = claveGraf();
    capaRect('graf', k, G_.x, G_.y, G_.w, G_.h, () => pintarGraficas(false));
    // ampliada en escritorio: ocupa el sitio del tablero
    if (S.zoom && !m) { const Wm = LAY.mundo.w, Hm = LAY.mundo.h; capaRect('graf-zoom', k, 0, 0, Wm, Hm, () => pintarGraficas(true)); }
}
function pintarGraficas(soloZoom) {
    const G_ = LAY.graf, m = LAY.movil;
    if (soloZoom) {
        const g = confGraficas(), Z = zonaZoom(), Wm = LAY.mundo.w, Hm = LAY.mundo.h;
        forma(`M0 ${Hm}V24Q0 0 24 0H${Wm - 24}Q${Wm} 0 ${Wm} 24V${Hm}Z`, { f: THEME.panelBg });
        grafica(Z.x, Z.y, Z.w, Z.h, g[S.zoom === 'g1' ? 0 : 1], { grande: true });
        return;
    }
    card(G_.x, G_.y, G_.w, G_.h, m ? 22 : 24);
    T(G_.x + (m ? 18 : 22), G_.y + (m ? 32 : 31), i18n.t(S.c.modo === 'ohm' ? 'Ley de Ohm' : 'Barras'), { fs: m ? 17 : 18, w: 700 });
    const g = confGraficas(), H = huecosGraficas(), k = (id) => id === 'g1' ? 0 : 1;
    if (m && S.zoom) { grafica(H.px, H.y0, G_.w - 24, H.gh, g[k(S.zoom)], { grande: true }); return; }
    g.forEach((o, i) => grafica(H.pos(i), H.y0, H.gw, H.gh, o));
}
function zonaZoom() {
    if (LAY.movil) { const H = huecosGraficas(); return { x: H.px, y: H.y0, w: LAY.graf.w - 24, h: H.gh }; }
    return { x: 18, y: 18, w: LAY.mundo.w - 36, h: LAY.mundo.h - 36 };
}
function colocarZoom() {
    if (!LAY) return;
    const H = huecosGraficas(), m = LAY.movil;
    ['g1', 'g2'].forEach((kk, i) => {
        const b = $('zoom-' + kk); if (!b) return;
        const existe = i < H.n;
        const xx = m && S.zoom === kk ? H.px + LAY.graf.w - 24 : H.pos(i) + H.gw;
        colocarSobreLienzo(b, { x: xx - 34, y: H.y0 + 6, w: 28 }, CV_W, CV_H);
        b.hidden = !existe || !!(m && S.zoom && S.zoom !== kk);
        b.setAttribute('aria-pressed', String(S.zoom === kk));
        b.textContent = S.zoom === kk && m ? '✕' : '⤢';
    });
    const c = $('zoom-cerrar');
    if (c) { const Z = zonaZoom(); colocarSobreLienzo(c, { x: Z.x + Z.w - 40, y: Z.y + 8, w: 32 }, CV_W, CV_H); c.hidden = m || !S.zoom; }
}
function ampliar(kk) {
    S.zoom = S.zoom === kk ? null : kk;
    colocarZoom(); colocarZonas();
    const g = confGraficas()[kk === 'g2' ? 1 : 0];
    anunciar({ tag: 'zoom-' + S.zoom + '-' + Date.now(), txt: S.zoom ? i18n.t('{g}, ampliada. Esc para volver.', { g: g.tit }) : i18n.t('Gráfica de nuevo en su sitio.') });
}
function nombresZoom() {
    const g = confGraficas();
    ['g1', 'g2'].forEach((kk, i) => { const b = $('zoom-' + kk); if (b && g[i]) b.setAttribute('aria-label', i18n.t('Ampliar «{g}»', { g: g[i].tit })); });
}

// ═════════ ZONAS PULSABLES sobre el lienzo (bombillas e interruptor; Intro o Espacio) ═════════
function zonasActuales() {
    if (!LAY) return [];
    const Pl = planoActual(), [ox, oy] = Pl.off, z = [];
    if (S.zoom && !LAY.movil) return z;
    if (S.c.modo !== 'ohm') Pl.rec.forEach(r => z.push({ id: 'rec' + r.i, i: r.i, x: ox + r.x - 52 * r.k, y: oy + r.y - 132 * r.k, w: 104 * r.k, h: 152 * r.k }));
    const C = Pl.cuch;
    z.push({ id: 'int', x: ox + C.x - 56 * C.k, y: oy + C.y - 44 * C.k, w: 112 * C.k, h: 62 * C.k });
    return z;
}
function colocarZonas() {
    const cont = $('zonas'); if (!cont || !LAY) return;
    const z = zonasActuales();
    [...cont.children].forEach(b => { if (!z.find(q => q.id === b.dataset.z)) b.remove(); });
    z.forEach(q => {
        let b = cont.querySelector(`[data-z="${q.id}"]`);
        if (!b) {
            b = document.createElement('button'); b.type = 'button'; b.className = 'zona-lienzo'; b.dataset.z = q.id;
            b.addEventListener('click', () => { if (q.id === 'int') alternarInterruptor(); else alternarReceptor(+b.dataset.i); });
            cont.appendChild(b);
        }
        if (q.i != null) b.dataset.i = q.i;
        colocarSobreLienzo(b, { x: q.x, y: q.y, w: q.w }, CV_W, CV_H);
        b.style.height = `calc(var(--u) * ${q.h})`;
    });
    nombresZonas();
}
function nombresZonas() {
    document.querySelectorAll('.zona-lienzo').forEach(b => {
        if (b.dataset.z === 'int') { b.setAttribute('aria-label', i18n.t(S.c.cerrado ? 'Abrir el interruptor' : 'Cerrar el interruptor')); b.title = b.getAttribute('aria-label'); return; }
        const i = +b.dataset.i, e = S.c.Rs[i], pres = S.c.pres[i];
        b.setAttribute('aria-label', i18n.t(pres ? 'Quitar R{n} ({r} Ω)' : 'Poner R{n} ({r} Ω)', { n: SUB[i], r: e }));
        b.setAttribute('aria-pressed', String(pres));
        b.title = b.getAttribute('aria-label');
    });
}

// ═════════ ACCIONES ═════════
function recalcular() { S.sol = resolver(S.c); }
function cambiarCircuito() { recalcular(); actualizarUI(); comprobarRetos(); }
function alternarInterruptor() {
    S.c.cerrado = !S.c.cerrado;
    recalcular();
    if (S.c.cerrado) {
        S.tCierre = millis();
        const lit = S.sol.el.filter(e => e.pres && e.P > 0).length;
        if (S.c.modo !== 'ohm' && lit >= 2) ponerSello(i18n.t('¡TODAS A LA VEZ!'), i18n.t('los electrones ya estaban en el cable'));
        anunciar({ tag: 'int-' + Date.now(), txt: i18n.t('Interruptor cerrado.') });
    } else { S.tCierre = -1e9; anunciar({ tag: 'int-' + Date.now(), txt: i18n.t('Interruptor abierto.') }); }
    actualizarUI(); comprobarRetos();
}
function alternarReceptor(i) {
    if (S.c.modo === 'ohm' || i >= S.c.n) return;
    const antes = S.sol, I0 = antes.I;
    S.c.pres[i] = !S.c.pres[i];
    recalcular();
    if (!S.c.pres[i]) {
        S.momento = { tipo: 'quitar', i, hasta: millis() + 3500 };
        if (S.c.modo === 'serie' && I0 > 0) ponerSello(i18n.t('¡SE APAGAN TODAS!'), i18n.t('un solo camino: se corta para todas'), i);
        if (S.c.modo === 'paralelo' && S.sol.el.some(e => e.pres && e.P > 0)) ponerSello(i18n.t('¡LAS DEMÁS SIGUEN!'), i18n.t('cada rama es un camino aparte'), i);
    } else S.momento = null;
    actualizarUI(); comprobarRetos();
}
function anotarMedida() {
    if (S.c.modo !== 'ohm') return;
    const e = S.sol.el[0], ult = S.medidas[S.medidas.length - 1];
    if (ult && ult.R === e.R && ult.V === e.V && ult.I === e.I) { anunciar({ tag: 'med-rep-' + Date.now(), txt: i18n.t('Esa medida ya está anotada: cambia la tensión o la resistencia.') }); return; }
    S.medidas.push({ R: e.R, V: e.V, I: e.I });
    if (S.medidas.length > MAX_MED) S.medidas.shift();
    anunciar({ tag: 'med-' + Date.now(), txt: i18n.t('Medida {n}: {v} V y {i} A.', { n: S.medidas.length, v: fx(e.V, 1), i: fx(e.I, 3) }) });
    // ¡UNA RECTA!: cinco medidas distintas con la misma resistencia (y corriente)
    const conR = new Set(S.medidas.filter(md => md.R === e.R && md.I > 0).map(md => md.V));
    if (conR.size === 5 && e.I > 0) {
        S.momento = { tipo: 'recta', hasta: millis() + 5000 };
        ponerSello(i18n.t('¡UNA RECTA!'), i18n.t('V / I = {r} Ω siempre', { r: e.R }));
    }
    actualizarUI(); comprobarRetos();
}
function borrarMedidas() { S.medidas = []; S.momento = null; actualizarUI(); anunciar({ tag: 'borrar-' + Date.now(), txt: i18n.t('Medidas borradas.') }); }
function reiniciar() {
    const md = S.c.modo;
    S.c = circuitoNuevo(); S.c.modo = md;
    S.medidas = []; S.sello = null; S.momento = null; S.tCierre = -1e9; S.angC = 0; S.zoom = null;
    reiniciarOrden();
    recalcular(); actualizarUI(); rehacerComposicion();
}
function cambiarModo(md, forzar) {
    if (md === S.c.modo && !forzar) return;
    S.c.modo = md; S.zoom = null; S.sello = null; S.momento = null; S.tCierre = -1e9;
    reiniciarOrden();
    recalcular();
    ALTO_MANDOS_M = 0;
    actualizarUI();
    rehacerComposicion();
    colocarSello();
    setTimeout(ajustarAltoMandos, 0);
}
// ¿R₃ es la que más brilla por sus resistencias? (Serie: la mayor; Paralelo: la menor)
function ordenR3() {
    const Rs = S.c.Rs;
    if (S.c.modo === 'serie') return Rs[2] > Rs[0] && Rs[2] > Rs[1];
    if (S.c.modo === 'paralelo') return Rs[2] < Rs[0] && Rs[2] < Rs[1];
    return false;
}
function reiniciarOrden() { S.ordPrev = ordenR3(); S.ordHecho = false; }
function comprobarRetos() {
    const s = S.sol, c = S.c;
    if (c.modo === 'ohm' && c.cerrado && Math.abs(s.I - 0.5) < 1e-9) {
        S.pares05[c.V + '|' + c.R] = true;
        if (Object.keys(S.pares05).length >= 2) RETOS_ESCENA.hecho('medio');
    }
    if (c.modo === 'ohm') {
        const porR = {};
        S.medidas.forEach(md => { if (md.I > 0) (porR[md.R] = porR[md.R] || new Set()).add(md.V); });
        if (Object.values(porR).filter(st => st.size >= 5).length >= 2) RETOS_ESCENA.hecho('rectas');
    }
    // «La de atrás» y «Al revés»: hay que CAMBIAR el orden de las resistencias hasta que R₃ brille más
    // (con los valores de partida, 10-20-30 Ω, en Serie ya brillaba más R₃ y se conseguía sin hacer nada)
    const todas = s.el.length === 3 && s.el.every(e => e.pres) && s.I > 0, ord = ordenR3();
    if (ord && S.ordPrev === false) S.ordHecho = true;
    S.ordPrev = ord;
    if (c.modo === 'serie' && todas && ord && S.ordHecho) RETOS_ESCENA.hecho('atras');
    if (c.modo === 'paralelo' && todas && ord && S.ordHecho) RETOS_ESCENA.hecho('alreves');
    if (c.modo === 'paralelo' && c.n === 2 && c.cerrado && s.el.every(e => e.pres) && Math.abs(s.Req - 10) < 1e-9) RETOS_ESCENA.hecho('req10');
}

// ═════════ ENLACE PARA CLASE ═════════
// Los mismos nombres que lee aplicarParametrosUrl; la ruta y el panel los pone js/escena-comun.js (apartado 11).
function parametrosClase(p) {
    const c = S.c, num = (v) => String(+(+v).toFixed(2));
    p.set('modo', c.modo);
    p.set('voltaje', num(c.V));
    if (!c.cerrado) p.set('interruptor', 'abierto');
    if (S.receptor === 'resistencia') p.set('receptor', 'resistencias');
    if (c.modo === 'ohm') p.set('r', String(c.R));
    else {
        if (c.n !== 3) p.set('receptores', String(c.n));
        c.Rs.slice(0, c.n).forEach((r, i) => p.set('r' + (i + 1), String(r)));
        const q = c.pres.slice(0, c.n).map((x, i) => x ? null : i + 1).filter(Boolean);
        if (q.length) p.set('quitar', q.join(','));
    }
    if (S.vista === 'esquema') p.set('vista', 'esquema');
    if (!S.electrones) p.set('electrones', '0');
}
function notaClase(partes) {
    const c = S.c, modo = i18n.t({ ohm: 'Ley de Ohm', serie: 'Serie', paralelo: 'Paralelo' }[c.modo]);
    partes.push(i18n.t('«{m}» con {v} V', { m: modo, v: fx(c.V, 1) }));
    if (c.modo === 'ohm') partes.push(i18n.t('R = {r} Ω', { r: c.R }));
    else partes.push(c.Rs.slice(0, c.n).map((r, i) => 'R' + SUB[i] + ' = ' + r + ' Ω').join(', '));
    const q = c.pres.slice(0, c.n).map((x, i) => x || c.modo === 'ohm' ? null : 'R' + SUB[i]).filter(Boolean);
    if (q.length) partes.push(i18n.t('sin {r}', { r: q.join(i18n.t(' y ')) }));
    if (!c.cerrado) partes.push(i18n.t('con el interruptor abierto'));
    if (S.vista === 'esquema') partes.push(i18n.t('en la vista de esquema'));
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    recalcular();
    calcularEscena();
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', i18n.t('Escena: un tablero de madera con una fuente de alimentación, bombillas o resistencias, amperímetros, un voltímetro, un interruptor de cuchilla y cables con los electrones dentro; a la derecha, el panel de estado, el modelo del cable por dentro y la gráfica. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    iniciarEventos(cv.elt);
    cambiarModo('ohm', true);
    fitCanvas();
    aplicarUrl();
    // pestaña oculta: se detiene el dibujo; al volver, avanzar() acota el salto de tiempo
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(() => colocarSello()).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(() => { colocarSello(); ajustarAltoMandos(); }, 60);
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzar();
    const E1 = LAY.esc, m = LAY.movil;
    card(E1.x, E1.y, E1.w, E1.h, m ? 22 : 24);
    if (!S.zoom || m) dibujarMundo();   // con la gráfica ampliada en escritorio, tapa el tablero: no se dibuja
    if (m) card(LAY.mandos.x, LAY.mandos.y, LAY.mandos.w, LAY.mandos.h, 22);
    else forma(`M0 ${LAY.mandos.y}H${LAY.mandos.w}`, { s: THEME.cardEdge, sw: 1.5 });
    dibujarPanel();
    dibujarModelo();
    dibujarGraficas();
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') {
    document.querySelectorAll(sel).forEach(b => { const on = activo(b); b.classList.toggle('active', on); if (b.hasAttribute(attr)) b.setAttribute(attr, String(on)); });
}
function actualizarUI() {
    const b = document.body.classList, c = S.c;
    ['ohm', 'serie', 'paralelo'].forEach(k => b.toggle('modo-' + k, k === c.modo));
    b.toggle('n2', c.n === 2);
    marcar('[data-modo]', x => x.dataset.modo === c.modo, 'aria-selected');
    marcar('[data-receptor]', x => x.dataset.receptor === S.receptor);
    marcar('[data-vista]', x => x.dataset.vista === S.vista);
    marcar('[data-n]', x => +x.dataset.n === c.n);
    marcar('[data-verg]', x => x.dataset.verg === S.verG);
    document.querySelectorAll('[data-quitar]').forEach(x => {
        const i = +x.dataset.quitar, uso = i < c.n;
        x.disabled = !uso;
        x.setAttribute('aria-pressed', String(uso && c.pres[i]));
        x.classList.toggle('off', uso && !c.pres[i]);
        x.setAttribute('aria-label', i18n.t(c.pres[i] ? 'R{n} conectada: pulsa para quitarla' : 'R{n} quitada: pulsa para ponerla', { n: SUB[i] }));
    });
    $('sl-v').value = c.V; $('sl-r').value = c.R;
    ['sl-r1', 'sl-r2', 'sl-r3'].forEach((id, i) => { $(id).value = c.Rs[i]; $(id).disabled = i >= c.n; });
    $('val-v').textContent = fx(c.V, 1) + ' V';
    $('val-r').textContent = c.R + ' Ω';
    ['val-r1', 'val-r2', 'val-r3'].forEach((id, i) => { $(id).textContent = c.Rs[i] + ' Ω'; });
    document.querySelectorAll('#mandos input[type=range]').forEach(pintarRelleno);
    const bi = $('btn-int');
    bi.querySelector('.ico-int').textContent = c.cerrado ? '◯' : '●';
    bi.querySelector('.txt-int').textContent = i18n.t(c.cerrado ? 'Abrir interruptor' : 'Cerrar interruptor');
    bi.setAttribute('aria-pressed', String(!c.cerrado));
    $('sw-elec').setAttribute('aria-checked', String(S.electrones));
    $('btn-borrar-med').disabled = S.medidas.length === 0;
    escribirFrase();
    nombresZoom();
    colocarZoom();
    colocarZonas();
}
function escribirFrase() {
    const md = S.c.modo;
    const f = {
        ohm: ['Más tensión, más corriente; más resistencia, menos.', 'Anota medidas: los puntos forman una recta y V / I no cambia.'],
        serie: ['Un solo camino: la misma corriente pasa por todas.', 'Las tensiones de las bombillas suman la de la fuente.'],
        paralelo: ['Cada receptor tiene su camino.', 'Todas tienen la tensión de la fuente; las corrientes se suman.'],
    }[md];
    if (S.receptor === 'resistencia' && md === 'serie') f[1] = 'Las tensiones de las resistencias suman la de la fuente.';
    $('frase').innerHTML = '<strong></strong><em></em>';
    $('frase').querySelector('strong').textContent = i18n.t(f[0]);
    $('frase').querySelector('em').textContent = i18n.t(f[1]);
}
function coordsLienzo(e) {
    const cv = document.querySelector('#canvas-container canvas'), r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * CV_W, y: (e.clientY - r.top) / r.height * CV_H };
}
function iniciarEventos(cv) {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-receptor]').forEach(b => b.addEventListener('click', () => { S.receptor = b.dataset.receptor; actualizarUI(); }));
    document.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => { S.vista = b.dataset.vista; actualizarUI(); anunciar({ tag: 'vista-' + Date.now(), txt: i18n.t(S.vista === 'esquema' ? 'Vista de esquema.' : 'Vista de montaje.') }); }));
    document.querySelectorAll('[data-verg]').forEach(b => b.addEventListener('click', () => { S.verG = b.dataset.verg; S.zoom = null; actualizarUI(); }));
    document.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { S.c.n = +b.dataset.n; S.zoom = null; cambiarCircuito(); }));
    document.querySelectorAll('[data-quitar]').forEach(b => b.addEventListener('click', () => alternarReceptor(+b.dataset.quitar)));
    $('sl-v').addEventListener('input', (e) => { S.c.V = +e.target.value; cambiarCircuito(); });
    $('sl-r').addEventListener('input', (e) => { S.c.R = +e.target.value; cambiarCircuito(); });
    ['sl-r1', 'sl-r2', 'sl-r3'].forEach((id, i) => $(id).addEventListener('input', (e) => { S.c.Rs[i] = +e.target.value; cambiarCircuito(); }));
    $('btn-int').addEventListener('click', alternarInterruptor);
    $('btn-anotar').addEventListener('click', anotarMedida);
    $('btn-borrar-med').addEventListener('click', borrarMedidas);
    $('sw-elec').addEventListener('click', () => { S.electrones = !S.electrones; actualizarUI(); });
    $('btn-reiniciar').addEventListener('click', reiniciar);
    $('btn-pantalla').addEventListener('click', () => {
        try {
            if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    // pulsar sobre el lienzo: bombillas e interruptor (también con las zonas accesibles)
    cv.addEventListener('pointermove', (e) => {
        const p = coordsLienzo(e);
        cv.style.cursor = zonasActuales().some(z => p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) ? 'pointer' : 'default';
    });
    ['g1', 'g2'].forEach(kk => $('zoom-' + kk).addEventListener('click', () => ampliar(kk)));
    $('zoom-cerrar').addEventListener('click', () => { if (S.zoom) ampliar(S.zoom); });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    iniciarEnlaceClase({ ruta: 'circuitos', parametros: parametrosClase, nota: notaClase });
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    // teclado: espacio (interruptor), Intro (anotar medida), 1 2 3 (quitar o poner), R (reiniciar), Esc (gráfica ampliada)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && S.zoom && !document.querySelector('.panel-flotante:not([hidden]), .panel-retos:not([hidden])')) { ampliar(S.zoom); return; }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target.closest('input:not([type=range]), select, textarea')) return;
        if (e.target.closest('button, summary, a, input')) return;
        if (e.key === ' ') { e.preventDefault(); alternarInterruptor(); }
        else if (e.key === 'Enter' && S.c.modo === 'ohm') { e.preventDefault(); anotarMedida(); }
        else if (['1', '2', '3'].includes(e.key)) alternarReceptor(+e.key - 1);
        else if (e.key === 'r' || e.key === 'R') reiniciar();
    });
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(gr => {
        gr.addEventListener('keydown', (e) => {
            const pasoK = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!pasoK) return;
            const bs = [...gr.querySelectorAll('.carril-btn')].filter(x => x.offsetParent), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + pasoK + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { $('btn-pantalla').setAttribute('aria-pressed', String(!!document.fullscreenElement)); setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-circuitos-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}
// Dirección con ajustes: los parámetros de la versión anterior (fichas del alumnado) y los del «Enlace para clase»
function aplicarUrl() {
    const q = new URLSearchParams(location.search);
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
    const rR = (v) => { const n = num(v); return n === null ? null : Math.max(R_MIN, Math.min(R_MAX, Math.round(n / 5) * 5)); };
    aplicarParametrosUrl({
        tema:        (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo:        (v) => { const k = { ohm: 'ohm', 'ley-de-ohm': 'ohm', serie: 'serie', paralelo: 'paralelo' }[v]; if (k) cambiarModo(k); },
        voltaje:     (v) => { const n = num(v); if (n !== null) S.c.V = Math.max(0, Math.min(V_MAX, Math.round(n * 2) / 2)); },
        interruptor: (v) => { S.c.cerrado = !['abierto', '0', 'no'].includes(v); },
        receptor:    (v) => { const k = { bombillas: 'bombilla', bombilla: 'bombilla', resistencias: 'resistencia', resistencia: 'resistencia' }[v]; if (k) S.receptor = k; },
        r:           (v) => { const n = rR(v); if (n !== null) S.c.R = n; },
        receptores:  (v) => { if (v === '2' || v === '3') S.c.n = +v; },
        r1:          (v) => { const n = rR(v); if (n !== null) S.c.Rs[0] = n; },
        r2:          (v) => { const n = rR(v); if (n !== null) S.c.Rs[1] = n; },
        r3:          (v) => { const n = rR(v); if (n !== null) S.c.Rs[2] = n; },
        quitar:      (v) => v.split(',').forEach(k => { const i = parseInt(k, 10) - 1; if (i >= 0 && i < 3) S.c.pres[i] = false; }),
        electrones:  (v) => { S.electrones = si(v); },
        vista:       (v) => { if (v === 'esquema' || v === 'montaje') S.vista = v; },
        retos:       (v) => { if (si(v)) abrirRetos(); },
    });
    if (!S.c.cerrado) S.angC = -36;
    reiniciarOrden();
    recalcular(); actualizarUI();
    if (q.has('modo') || q.has('receptores')) { rehacerComposicion(); setTimeout(ajustarAltoMandos, 0); }
}


// ═════════ SELLO simulaciencia.es ═════════
// En escritorio, en vertical en el margen izquierdo junto a la escena si cabe; si no, abajo.
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = re.left - rp.left, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 16) {
        a.classList.add('sc-vertical');
        const cx = libre - 10 - alto / 2;
        const cy = re.top - rp.top + re.height * 0.4;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
const MANDOS_LADO = ['mandos'];   // en el móvil girado, los mandos de debajo de la escena van a la columna izquierda
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 884, h: 520, mandos: MANDOS_LADO },
    { nombre: 'Explicación', x: 888, y: 0, w: 442, h: 260, mandos: MANDOS_LADO },
    { nombre: 'Modelo', x: 888, y: 258, w: 442, h: 206, mandos: MANDOS_LADO },
    { nombre: 'Gráfica', x: 888, y: 464, w: 442, h: 216, mandos: MANDOS_LADO },
];
