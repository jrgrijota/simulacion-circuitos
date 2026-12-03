// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA DE CIRCUITOS
//  Cada objeto del boceto aprobado (capturas/escena-circuitos/boceto.html),
//  pasado a p5 con sus mismas coordenadas, contornos, degradados y brillos:
//  el tablero de madera, la fuente de alimentación, la bombilla en su
//  portalámparas, la resistencia con sus bandas, el multímetro amarillo, el
//  interruptor de cuchilla, los cables de funda transparente con el alma de
//  cobre y los electrones, y el modelo del cable por dentro. Una sola
//  perspectiva: todo de frente, sobre el tablero.
//  Usa las primitivas de js/dibujo-comun.js (forma, R, E, T…) sobre cx2(),
//  así que vale también para los lienzos auxiliares que se guardan en caché.
// ═══════════════════════════════════════════════════════════════════

const INK = '#071a2b';

// Magnitudes: tensión ámbar, intensidad azul cielo, resistencia lila, potencia verde
const M = { V: '#ffc061', I: '#7cc4ff', R: '#c99bff', P: '#5ee89a', E: '#9fe0ff', corr: '#ff9f5a' };
Object.assign(CF, {
    mut: '#b5d3ec', headBg: '#0e2238', headEdge: '#9fb9cc', chip: '#0b2236', rotulo: '#cfe3f3',
    sello: '#a5281b', selloFondo: '#fff6d6',
});
Object.assign(GR, {
    tablero:   ['l', [0, 0, 0.3, 1], [[0, '#ead1aa'], [0.55, '#dcb98a'], [1, '#c9a172']]],
    focoT:     ['r', [0.5, 0.42, 0.62], [[0, 'rgba(255,245,226,.38)'], [1, 'rgba(255,245,226,0)']]],
    caja:      ['l', [0, 0, 0, 1], [[0, '#f1f5f9'], [0.5, '#d5dee7'], [1, '#aebccb']]],
    frente:    ['l', [0, 0, 0, 1], [[0, '#34475a'], [1, '#22313f']]],
    laton:     ['l', [0, 0, 1, 0], [[0, '#8a6420'], [0.3, '#f6d98a'], [0.55, '#d9a945'], [1, '#7d5a1c']]],
    tornillo:  ['r', [0.35, 0.32, 0.8], [[0, '#fff0c0'], [0.45, '#d9a945'], [1, '#6e4f16']]],
    baquelita: ['l', [0, 0, 0, 1], [[0, '#4a5b6b'], [0.5, '#2f3d4a'], [1, '#1e2832']]],
    porcelana: ['l', [0, 0, 1, 0], [[0, '#c9d3dc'], [0.35, '#ffffff'], [1, '#aab7c3']]],
    vidrio:    ['r', [0.38, 0.3, 0.8], [[0, 'rgba(255,255,255,.42)'], [0.6, 'rgba(207,231,247,.16)'], [1, 'rgba(156,195,221,.3)']]],
    encendida: ['r', [0.5, 0.55, 0.6], [[0, '#ffffff'], [0.3, '#fff6c9'], [0.75, 'rgba(255,224,138,.85)'], [1, 'rgba(255,201,74,.55)']]],
    halo:      ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,243,184,.95)'], [0.35, 'rgba(255,217,112,.5)'], [1, 'rgba(255,201,74,0)']]],
    mancha:    ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,241,194,.75)'], [1, 'rgba(255,231,160,0)']]],
    amarilloM: ['l', [0, 0, 1, 1], [[0, '#ffe27a'], [0.6, '#f2bf2e'], [1, '#cf9a12']]],
    mando:     ['r', [0.38, 0.32, 0.8], [[0, '#6d7f90'], [0.6, '#2b3845'], [1, '#151d25']]],
    bornaR:    ['r', [0.35, 0.3, 0.8], [[0, '#ffb0a8'], [0.5, '#e2342c'], [1, '#8e1712']]],
    bornaN:    ['r', [0.35, 0.3, 0.8], [[0, '#8b96a1'], [0.5, '#2a3138'], [1, '#0c1014']]],
    cobreH:    ['l', [0, 0, 0, 1], [[0, '#f7c08c'], [0.5, '#d27f42'], [1, '#8f4a1f']]],
    ion:       ['r', [0.35, 0.3, 0.8], [[0, '#ffd0a6'], [0.55, '#d4864c'], [1, '#8a4a1e']]],
    elec:      ['r', [0.35, 0.3, 0.8], [[0, '#ffffff'], [0.5, '#9fe0ff'], [1, '#3a9be0']]],
    ledV:      ['r', [0.5, 0.5, 0.5], [[0, '#d8ffe4'], [0.5, '#3fe07c'], [1, 'rgba(63,224,124,0)']]],
    ceramica:  ['l', [0, 0, 0, 1], [[0, '#f3e6c8'], [0.45, '#e2cfa4'], [1, '#b89c6a']]],
    templada:  ['l', [0, 0, 0, 1], [[0, '#ffd2a8'], [0.45, '#f0a774'], [1, '#c26a3a']]],
});
// Forma con un degradado de GR ajustado a su caja
const G = (nombre, x, y, w, h) => ({ f: 'g:' + nombre, bb: [x, y, w, h] });

// ── Utilidades ─────────────────────────────────────────────────────
const fx = (n, d = 2) => i18n.num(n, d);
function grupo(o, fn) {
    const c = cx2(); c.save();
    if (o.x || o.y) c.translate(o.x || 0, o.y || 0);
    if (o.rot) c.rotate(o.rot * Math.PI / 180);
    if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1);
    else if (o.s && o.s !== 1) c.scale(o.s, o.s);
    if (o.op != null) c.globalAlpha *= o.op;
    fn(); c.restore();
}
// Dibujo escalado alrededor del punto (x, y)
function escalado(x, y, k, fn) { if (k === 1) { fn(); return; } grupo({ x, y, s: k }, () => grupo({ x: -x, y: -y }, fn)); }
function TL(x, y, s, o) {
    const ctx = cx2(), ls = o.ls || 0;
    if (ls && 'letterSpacing' in ctx) { ctx.letterSpacing = ls + 'px'; T(x, y, s, o); ctx.letterSpacing = '0px'; }
    else T(x, y, s, o);
}
function caber(s, w, o) { let fs = o.fs; while (fs > 9 && anchoT(s, Object.assign({}, o, { fs })) > w) fs -= 0.5; return fs; }
// Parte un texto en líneas sin separar el número de su unidad
const PEGAR = /(\d) (mm\/s|V|A|Ω|W|J|s|%)(?=$|[\s.,;:)])/g;
function partir(txt, w, o) {
    const pal = pegarUnidades(txt).replace(PEGAR, '$1 $2').split(/[ \t\n]+/), out = []; let l = '';
    for (const p of pal) { const pr = l ? l + ' ' + p : p; if (l && anchoT(pr, o) > w) { out.push(l); l = p; } else l = pr; }
    if (l) out.push(l);
    return out;
}
// Desenfoque (como el feGaussianBlur del boceto) con la sombra del lienzo: la forma se
// dibuja fuera y solo queda su sombra difuminada, del color dado.
function difuso(col, sigma, fn) {
    const c = cx2(), k = c.getTransform().a, LEJOS = 5000;
    c.save();
    c.shadowColor = col; c.shadowBlur = 2 * sigma * k; c.shadowOffsetX = LEJOS * k;
    c.translate(-LEJOS, 0);
    fn();
    c.restore();
}

// ═════════ CACHÉ: lo que no cambia se pinta una vez en un lienzo auxiliar ═════════
const CACHE = {};
function enCache(nombre, clave, w, h, pintarFn) {
    const pd = pixelDensity(), c = CACHE[nombre] || (CACHE[nombre] = { clave: null, cv: document.createElement('canvas') });
    const k = clave + '|' + pd + '|' + w + '|' + h;
    if (c.clave !== k) {
        c.cv.width = Math.ceil(w * pd); c.cv.height = Math.ceil(h * pd);
        const ctx = c.cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const antes = CTX_FUERA;   // las cachés pueden anidarse (una capa que usa el sprite de un electrón)
        CTX_FUERA = ctx;
        try { pintarFn(); } finally { CTX_FUERA = antes; }
        c.clave = k;
    }
    return c.cv;
}
function pegar(cv, x, y, w, h) { cx2().drawImage(cv, x, y, w, h); }

// ── Piezas de interfaz dibujadas ───────────────────────────────────
function card(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function chispaB(x, y, r) {
    let p = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, rr = i % 2 ? r * 0.42 : r; p += `${i ? 'L' : 'M'}${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`; }
    forma(p + 'Z', { f: CF.cam, s: INK, sw: 1.8, lj: 'round' });
}
// Rótulo en píldora oscura (dentro de la escena: colores fijos)
function chip(x, y, lab, col, fs = 14.5) {
    const w = anchoT(lab, { fs, w: 600 }) + 18, h = fs + 9;
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), { f: CF.chip, fo: 0.92, s: col, sw: 1.8 });
    T(x, y + fs * 0.36, lab, { fs, w: 600, a: 'middle', c: col });
    return w;
}
// Sello del momento clave (doble borde, girado −5°)
function selloEsc(x, y, t, sub, m, t0) {
    const w = m ? 250 : 316, h = m ? 68 : 82;
    const k = salto(t0);
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5, s: k }, () => {
        grupo({ x: -w / 2, y: -h / 2 }, () => {
            forma(R(3, 4, w, h, 10), { f: INK, op: 0.35 });
            forma(R(0, 0, w, h, 10), { f: CF.selloFondo, s: CF.sello, sw: 3.5 });
            forma(R(5, 5, w - 10, h - 10, 7), { s: CF.sello, sw: 1.2 });
            TL(w / 2, m ? 31 : 38, t, { fs: caber(t, w - 24, { fs: m ? 19 : 23, w: 700 }), w: 700, a: 'middle', c: CF.sello, ls: 1.2 });
            T(w / 2, m ? 53 : 63, sub, { fs: caber(sub, w - 22, { fs: m ? 13 : 15, w: 600 }), w: 600, a: 'middle', c: CF.sello });
        });
    });
}
// Rótulo gris de la escena
function rotuloEsc(x, y, t, fs = 13.5) {
    const w = anchoT(t, { fs, sys: true }) + 22, h = fs + 12;
    forma(R(x, y, w, h, h / 2), { f: '#0b2236', fo: 0.72 });
    T(x + 11, y + fs + 3.5, t, { fs, c: CF.rotulo, sys: true });
    return w;
}

// ═════════ TRAZADOS ═════════
// Polilínea con las esquinas redondeadas (radio r)
function redondo(p, r = 16) {
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i < p.length - 1; i++) {
        const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
        const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), rr = Math.min(r, l1 / 2, l2 / 2);
        const p1 = [b[0] + (a[0] - b[0]) * rr / l1, b[1] + (a[1] - b[1]) * rr / l1], p2 = [b[0] + (c[0] - b[0]) * rr / l2, b[1] + (c[1] - b[1]) * rr / l2];
        d += `L${p1[0]} ${p1[1]}Q${b[0]} ${b[1]} ${p2[0]} ${p2[1]}`;
    }
    const z = p[p.length - 1];
    return d + `L${z[0]} ${z[1]}`;
}
// Cable de funda transparente: contorno de tinta, funda teñida, alma de cobre con brillo
function cable(d, tinte = '#e8f3fa', op = 0.5) {
    const o = { lc: 'round', lj: 'round' };
    forma(d, Object.assign({ s: INK, sw: 12 }, o));
    forma(d, Object.assign({ s: tinte, so: op, sw: 8.5 }, o));
    forma(d, Object.assign({ s: '#a85a26', sw: 3.6 }, o));
    forma(d, Object.assign({ s: '#f4b47c', sw: 1.3, op: 0.9 }, o));
}
const ROJO = ['#ff6b5e', 0.62], NEGRO = ['#3a4450', 0.7];

// Electrón: esfera azul pálida con el signo −, en caché
function electronSprite() {
    return enCache('elec', 'e', 14, 14, () => {
        forma(E(7, 7, 4.3, 4.3), Object.assign(G('elec', 2.7, 2.7, 8.6, 8.6), { s: INK, sw: 1.3 }));
        forma('M5 7h4', { s: INK, sw: 1.3 });
    });
}
function electron(x, y, k = 1) { const s = 14 * k; pegar(electronSprite(), x - s / 2, y - s / 2, s, s); }
// Sentido de la corriente: punta naranja sobre el cable
function sentido(x, y, dir, k = 1) {
    const r = { r: 0, d: 90, l: 180, u: -90 }[dir];
    grupo({ x, y, rot: r, s: k }, () => forma('M-9 -9L9 0L-9 9Z', { f: M.corr, s: INK, sw: 2.4, lj: 'round' }));
}
function borna(x, y, rojo) {
    forma(E(x + 1.5, y + 2, 11, 11), { f: INK, op: 0.4 });
    forma(E(x, y, 11, 11), Object.assign(G(rojo ? 'bornaR' : 'bornaN', x - 11, y - 11, 22, 22), { s: INK, sw: 2.6 }));
    forma(E(x, y, 4.6, 4.6), Object.assign(G('tornillo', x - 4.6, y - 4.6, 9.2, 9.2), { s: INK, sw: 1.4 }));
    forma(E(x - 3.5, y - 4, 2.2, 2.2), { f: '#fff', op: 0.55 });
}
function tornillo(x, y, r = 6.5) {
    forma(E(x, y, r, r), Object.assign(G('tornillo', x - r, y - r, 2 * r, 2 * r), { s: INK, sw: 2 }));
    forma(`M${x - r * 0.6} ${y + r * 0.25}L${x + r * 0.6} ${y - r * 0.25}`, { s: '#6e4f16', sw: 1.6 });
}
function nudo(x, y) { forma(E(x, y, 7, 7), Object.assign(G('tornillo', x - 7, y - 7, 14, 14), { s: INK, sw: 2 })); }

// ═════════ TABLERO de madera con vetas, nudo, tornillos en las esquinas y foco de luz (en caché) ═════════
function tableroPintar(x, y, w, h) {
    semilla = 5;
    forma(R(x + 5, y + 6, w, h, 18), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 18), Object.assign(G('tablero', x, y, w, h), { s: INK, sw: 4 }));
    recortar(R(x, y, w, h, 18), () => {
        for (let i = 0; i < 26; i++) {
            const yy = y + 8 + i * (h / 26) + rnd() * 6, a = 3 + rnd() * 5, f = 0.004 + rnd() * 0.006, ph = rnd() * 6;
            let d = `M${x - 5} ${yy}`;
            for (let xx = x; xx <= x + w + 10; xx += 20) d += `L${xx} ${(yy + Math.sin(xx * f + ph) * a + Math.sin(xx * f * 3.1 + ph) * a * 0.3).toFixed(1)}`;
            forma(d, { s: i % 3 ? '#b98d5e' : '#a87a4c', sw: i % 4 ? 1 : 1.8, op: 0.18 + rnd() * 0.2 });
        }
        // nudo de la madera
        forma(E(x + w * 0.78, y + h * 0.83, 16, 6), { s: '#a87a4c', sw: 1.5, op: 0.35 });
        forma(E(x + w * 0.78, y + h * 0.83, 7, 2.6), { f: '#a87a4c', op: 0.3 });
        forma(R(x, y, w, h), G('focoT', x, y, w, h));
    });
    forma(R(x + 4, y + 4, w - 8, h - 8, 15), { s: '#f7e6cb', sw: 2, op: 0.7 });
    [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]].forEach(([a, b]) => tornillo(a, b, 6));
}
function tablero(x, y, w, h) {
    const cv = enCache('tablero', '', w + 12, h + 12, () => tableroPintar(2, 2, w, h));
    pegar(cv, x - 2, y - 2, w + 12, h + 12);
}

// ═════════ FUENTE DE ALIMENTACIÓN (de frente): pantalla, mando de tensión, piloto y dos bornas ═════════
function fuente(x, y, V) {
    const w = 170, h = 150;
    forma(R(x + 14, y + h - 2, 22, 10, 3), { f: '#1b232b' });
    forma(R(x + w - 36, y + h - 2, 22, 10, 3), { f: '#1b232b' });
    forma(R(x + 5, y + 7, w, h, 14), { f: INK, op: 0.45 });
    forma(R(x, y, w, h, 14), Object.assign(G('caja', x, y, w, h), { s: INK, sw: 4 }));
    forma(R(x + 8, y + 5, w - 16, 6, 3), { f: '#fff', op: 0.7 });
    forma(R(x + 11, y + 17, w - 22, h - 29, 9), Object.assign(G('frente', x + 11, y + 17, w - 22, h - 29), { s: INK, sw: 2.5 }));
    TL(x + 22, y + 33, i18n.t('FUENTE · 0–12 V'), { fs: 9.5, w: 700, c: '#a9c3d8', sys: true, ls: 0.6 });
    // pantalla
    forma(R(x + 20, y + 40, 88, 40, 7), { f: CF.headBg, s: CF.headEdge, sw: 2 });
    forma(R(x + 24, y + 43, 36, 4, 2), { f: '#fff', op: 0.12 });
    T(x + 92, y + 69, fx(V, 1), { fs: 24, w: 700, a: 'end', c: '#ffffff' });
    T(x + 97, y + 69, 'V', { fs: 13, w: 700, c: M.V });
    // mando giratorio con escala
    const mx = x + 138, my = y + 60, ang = -225 + 270 * V / 12;
    let esc = '';
    for (let k = 0; k <= 12; k += 2) { const a = (-225 + 270 * k / 12) * Math.PI / 180; esc += `M${mx + Math.cos(a) * 19} ${my + Math.sin(a) * 19}L${mx + Math.cos(a) * 23} ${my + Math.sin(a) * 23}`; }
    forma(esc, { s: '#a9c3d8', sw: 1.6 });
    forma(E(mx + 1, my + 2, 15, 15), { f: INK, op: 0.5 });
    forma(E(mx, my, 15, 15), Object.assign(G('mando', mx - 15, my - 15, 30, 30), { s: INK, sw: 2.5 }));
    let mol = '';
    for (let k = 0; k < 12; k++) { const a = k * 30 * Math.PI / 180; mol += `M${mx + Math.cos(a) * 12.5} ${my + Math.sin(a) * 12.5}L${mx + Math.cos(a) * 14.6} ${my + Math.sin(a) * 14.6}`; }
    forma(mol, { s: '#7f91a2', sw: 1.2 });
    const ar = ang * Math.PI / 180;
    forma(`M${mx + Math.cos(ar) * 4} ${my + Math.sin(ar) * 4}L${mx + Math.cos(ar) * 12} ${my + Math.sin(ar) * 12}`, { s: '#ffffff', sw: 2.6, lc: 'round' });
    // piloto encendido
    forma(E(x + 26, y + 100, 10, 10), G('ledV', x + 16, y + 90, 20, 20));
    forma(E(x + 26, y + 100, 4, 4), { f: '#57f08f', s: INK, sw: 1.4 });
    // bornas
    T(x + 70, y + 97, '+', { fs: 15, w: 700, a: 'middle', c: '#ff9c94' });
    T(x + 128, y + 97, '−', { fs: 15, w: 700, a: 'middle', c: '#cfe3f3' });
    borna(x + 70, y + 113, true); borna(x + 128, y + 113, false);
}

// ═════════ PORTALÁMPARAS (base de baquelita con dos tomas y su resistencia grabada) ═════════
function portalamparas(x, y, placa) {
    forma(R(x - 50 + 4, y - 16 + 5, 100, 34, 9), { f: INK, op: 0.45 });
    forma(R(x - 50, y - 16, 100, 34, 9), Object.assign(G('baquelita', x - 50, y - 16, 100, 34), { s: INK, sw: 3 }));
    forma(R(x - 44, y - 13, 88, 4, 2), { f: '#fff', op: 0.16 });
    T(x, y + 6, placa, { fs: 13, w: 700, a: 'middle', c: '#eef7ff' });
    tornillo(x - 40, y + 1, 5.5); tornillo(x + 40, y + 1, 5.5);
}
// ═════════ BOMBILLA en su portalámparas (de frente). (x, y) = centro del portalámparas, sobre el cable.
// b: brillo 0–1; o.sin: portalámparas vacío; o.nombre: R₁…
function manchaBombilla(x, y, b) {
    if (b <= 0) return;
    const gy = y - 93, rx = 70 + 80 * b, ry = 62 + 70 * b;
    forma(E(x, gy + 6, rx, ry), Object.assign(G('mancha', x - rx, gy + 6 - ry, 2 * rx, 2 * ry), { op: 0.35 + 0.6 * b }));
}
function bombilla(x, y, b, placa, o = {}) {
    const gy = y - 93;     // centro del globo
    portalamparas(x, y, placa);
    if (o.nombre) chip(x + (o.nomDx != null ? o.nomDx : -48), gy + (o.nomDy != null ? o.nomDy : -34), o.nombre, '#eef7ff', 13);
    // casquillo de porcelana
    const casq = `M${x - 22} ${y - 16}L${x - 19} ${y - 30}H${x + 19}L${x + 22} ${y - 16}Z`;
    forma(casq, Object.assign(G('porcelana', x - 22, y - 30, 44, 14), { s: INK, sw: 2.6, lj: 'round' }));
    if (o.sin) {        // vacío: se ve la rosca por dentro
        forma(E(x, y - 30, 15, 5), { f: '#1b232b', s: INK, sw: 2 });
        forma(`M${x - 11} ${y - 30.5}q11 4 22 0`, { s: '#d9a945', sw: 1.6 });
        return;
    }
    // rosca de latón
    forma(`M${x - 14} ${y - 30}V${y - 50}H${x + 14}V${y - 30}Z`, Object.assign(G('laton', x - 14, y - 50, 28, 20), { s: INK, sw: 2.4, lj: 'round' }));
    let ros = '';
    for (let k = 0; k < 4; k++) ros += `M${x - 14} ${y - 34 - k * 4.6}L${x + 14} ${y - 36.4 - k * 4.6}`;
    forma(ros, { s: '#7d5a1c', sw: 1.5 });
    // globo de vidrio
    const Rg = 31, g = `M${x - 12} ${y - 50}C${x - 13} ${y - 60} ${x - Rg} ${gy + 24} ${x - Rg} ${gy}A${Rg} ${Rg} 0 1 1 ${x + Rg} ${gy}C${x + Rg} ${gy + 24} ${x + 13} ${y - 60} ${x + 12} ${y - 50}Z`;
    const bbG = [x - Rg, gy - Rg, 2 * Rg, y - 50 - (gy - Rg)];
    if (b > 0) { const rh = 44 + 44 * b; forma(E(x, gy, rh, rh), Object.assign(G('halo', x - rh, gy - rh, 2 * rh, 2 * rh), { op: 0.25 + 0.75 * b })); }
    forma(g, { f: 'g:vidrio', bb: bbG, s: INK, sw: 3.5 });
    if (b > 0) forma(g, { f: 'g:encendida', bb: bbG, op: 0.15 + 0.85 * b });
    // soportes, varilla y filamento en espiral
    forma(`M${x - 4} ${y - 50}L${x - 3} ${gy + 14}M${x + 4} ${y - 50}L${x + 3} ${gy + 14}`, { s: '#c7d6e2', sw: 2.2, op: 0.8 });
    forma(`M${x - 5} ${gy + 14}h10l-2 8h-6z`, { f: '#dfeef8', op: 0.7 });
    forma(`M${x - 3} ${gy + 14}L${x - 13} ${gy + 2}M${x + 3} ${gy + 14}L${x + 13} ${gy + 2}`, { s: '#9fb2c2', sw: 1.5 });
    let fil = `M${x - 13} ${gy + 2}`;
    for (let k = 0; k <= 9; k++) { const xx = x - 13 + 26 * k / 9; fil += `Q${xx - 1.4} ${gy - 6} ${xx + 1.4} ${gy + 2}`; }
    if (b > 0) difuso('rgba(255,242,176,' + b.toFixed(2) + ')', 2, () => forma(fil, { s: '#fff2b0', sw: 5 }));
    forma(fil, { s: b > 0 ? '#fffdf0' : '#5b4a3a', sw: 1.6 });
    // brillos del vidrio
    forma(`M${x - Rg + 7} ${gy - 6}A${Rg - 7} ${Rg - 7} 0 0 1 ${x - 8} ${gy - Rg + 6}`, { s: '#fff', sw: 3.2, lc: 'round', op: 0.6 });
    forma(E(x + 15, gy - 17, 2.6, 2.6), { f: '#fff', op: 0.55 });
    forma(g, { s: '#d8efff', sw: 1.2, op: 0.75 });
}
// ═════════ RESISTENCIA en su soporte: cuerpo cerámico con las bandas de su valor, que se templa al calentarse.
// (x, y) = centro de la base, sobre el cable. t: temple 0–1 (según la potencia)
function resistencia(x, y, Rv, t, o = {}) {
    portalamparas(x, y, Rv + ' Ω');
    if (o.nombre) chip(x + (o.nomDx != null ? o.nomDx : -48), y - 93 + (o.nomDy != null ? o.nomDy : -34), o.nombre, '#eef7ff', 13);
    if (o.sin) {         // quitada: solo las dos pinzas vacías
        forma(`M${x - 40} ${y - 8}V${y - 40}M${x + 40} ${y - 8}V${y - 40}`, { s: INK, sw: 5.5, lc: 'round' });
        forma(`M${x - 40} ${y - 8}V${y - 40}M${x + 40} ${y - 8}V${y - 40}`, { s: '#c9ced3', sw: 2.6, lc: 'round' });
        return;
    }
    const yc = y - 52;
    // patas de alambre desde los tornillos
    const patas = `M${x - 40} ${y - 2}V${yc}H${x - 30}M${x + 40} ${y - 2}V${yc}H${x + 30}`;
    forma(patas, { s: INK, sw: 5, lj: 'round', lc: 'round' });
    forma(patas, { s: '#c9ced3', sw: 2.4, lj: 'round', lc: 'round' });
    // cuerpo con extremos abombados
    const cuerpo = `M${x - 30} ${yc - 10}Q${x - 36} ${yc - 12} ${x - 36} ${yc}Q${x - 36} ${yc + 12} ${x - 30} ${yc + 10}H${x + 30}Q${x + 36} ${yc + 12} ${x + 36} ${yc}Q${x + 36} ${yc - 12} ${x + 30} ${yc - 10}Z`;
    forma(cuerpo, Object.assign(G('ceramica', x - 36, yc - 12, 72, 24), { s: INK, sw: 2.6, lj: 'round' }));
    if (t > 0) forma(cuerpo, Object.assign(G('templada', x - 36, yc - 12, 72, 24), { op: Math.min(1, t) }));
    recortar(cuerpo, () => {
        bandas(Rv).forEach((c, i) => {
            const bx = x - 22 + i * 11 + (i === 3 ? 10 : 0);
            forma(R(bx, yc - 12, 6, 24), { f: c });
            forma(`M${bx} ${yc - 12}V${yc + 12}M${bx + 6} ${yc - 12}V${yc + 12}`, { s: INK, sw: 0.8, op: 0.45 });
        });
    });
    forma(`M${x - 28} ${yc - 6}H${x + 28}`, { s: '#fff', sw: 2.4, lc: 'round', op: 0.45 });
}

// ═════════ MULTÍMETRO digital amarillo con funda de goma: pantalla, selector y dos bornas abajo ═════════
// (x, y) = esquina superior izquierda. cap: rótulo; capPos: 'izq' (por defecto), 'der' o 'abajo'
function multimetro(x, y, val, modo, cap, capPos) {
    const w = 92, h = 112, colM = modo === 'A' ? M.I : M.V;
    forma(R(x + 4, y + 5, w, h, 15), { f: INK, op: 0.45 });
    forma(R(x, y, w, h, 15), { f: '#2a3139', s: INK, sw: 3 });
    forma(R(x + 6, y + 6, w - 12, h - 12, 10), Object.assign(G('amarilloM', x + 6, y + 6, w - 12, h - 12), { s: INK, sw: 1.6 }));
    forma(R(x + 10, y + 8, w - 20, 3, 1.5), { f: '#fff', op: 0.55 });
    forma(R(x + 11, y + 14, w - 22, 31, 5), { f: CF.headBg, s: CF.headEdge, sw: 1.6 });
    T(x + w - 27, y + 36, val, { fs: caber(val, w - 44, { fs: 16, w: 700 }), w: 700, a: 'end', c: '#fff' });
    T(x + w - 24, y + 36, modo, { fs: 12, w: 700, c: colM });
    // selector
    const cx = x + w / 2, cy = y + 76;
    forma(E(cx, cy, 13, 13), Object.assign(G('mando', cx - 13, cy - 13, 26, 26), { s: INK, sw: 2 }));
    const a = { V: -130, A: -50 }[modo] * Math.PI / 180;
    forma(`M${cx} ${cy}L${cx + Math.cos(a) * 11} ${cy + Math.sin(a) * 11}`, { s: '#fff', sw: 2.6, lc: 'round' });
    T(cx - 19, cy - 8, 'V', { fs: 8.5, w: 800, a: 'middle', c: modo === 'V' ? '#000' : '#6b5a20', sys: true });
    T(cx + 19, cy - 8, 'A', { fs: 8.5, w: 800, a: 'middle', c: modo === 'A' ? '#000' : '#6b5a20', sys: true });
    // bornas
    forma(E(x + 24, y + 99, 6, 6), { f: '#111', s: '#cfd6dc', sw: 2 });
    forma(E(x + w - 24, y + 99, 6, 6), { f: '#111', s: '#ff5a4e', sw: 2 });
    if (cap) {
        const cw = anchoT(cap, { fs: 12.5, w: 600 }) + 18;
        if (capPos === 'abajo') chip(x + w / 2, y + h + 16, cap, colM, 12.5);
        else if (capPos === 'der') chip(x + w + cw / 2 + 8, y + 30, cap, colM, 12.5);
        else if (capPos === 'arriba') chip(x + w / 2, y - 16, cap, colM, 12.5);
        else chip(x - cw / 2 - 8, y + 30, cap, colM, 12.5);
    }
}

// ═════════ INTERRUPTOR DE CUCHILLA (de frente). (x, y) = centro de la base, sobre el cable ═════════
// ang: 0 cerrado, −36 abierto (se anima entre los dos)
function cuchilla(x, y, ang) {
    forma(R(x - 52 + 4, y - 10 + 5, 104, 26, 7), { f: INK, op: 0.45 });
    forma(R(x - 52, y - 10, 104, 26, 7), Object.assign(G('baquelita', x - 52, y - 10, 104, 26), { s: INK, sw: 3 }));
    forma(R(x - 46, y - 7, 92, 3, 1.5), { f: '#fff', op: 0.16 });
    // poste del eje y mordaza
    forma(R(x - 38, y - 30, 12, 22, 2), Object.assign(G('laton', x - 38, y - 30, 12, 22), { s: INK, sw: 2 }));
    const mord = `M${x + 24} ${y - 8}V${y - 32}M${x + 34} ${y - 8}V${y - 32}`;
    forma(mord, { s: INK, sw: 6.5, lc: 'round' });
    forma(mord, { s: '#e5b860', sw: 3.2, lc: 'round' });
    grupo({ x: x - 32, y: y - 22, rot: ang }, () => grupo({ x: -(x - 32), y: -(y - 22) }, () => {
        forma(R(x - 36, y - 26, 86, 8, 3), Object.assign(G('cobreH', x - 36, y - 26, 86, 8), { s: INK, sw: 2.2 }));
        forma(R(x + 44, y - 30, 30, 16, 7), { f: '#b3261e', s: INK, sw: 2.4 });
        forma(R(x + 48, y - 28, 20, 3.5, 1.7), { f: '#fff', op: 0.4 });
    }));
    forma(E(x - 32, y - 22, 4, 4), Object.assign(G('tornillo', x - 36, y - 26, 8, 8), { s: INK, sw: 1.6 }));
    tornillo(x - 44, y + 3, 5.5); tornillo(x + 44, y + 3, 5.5);
}

// Etiqueta de lecturas de un receptor (V, I, P). (x, y) = centro arriba
function lecturas(x, y, n, V, I, P, w = 112) {
    const h = 68;
    forma(R(x - w / 2 + 3, y + 4, w, h, 10), { f: INK, op: 0.35 });
    forma(R(x - w / 2, y, w, h, 10), { f: '#0e2238', fo: 0.94, s: '#2d6996', sw: 1.5 });
    [['V', V + ' V', M.V], ['I', I + ' A', M.I], ['P', P + ' W', M.P]].forEach(([a, b, c], i) => {
        Tsub(x - w / 2 + 10, y + 19 + i * 20, [[a], [n, true]], { fs: 13, w: 700, c });
        T(x + w / 2 - 10, y + 19 + i * 20, b, { fs: caber(b, w - 36, { fs: 13.5, w: 700 }), w: 700, a: 'end', c: '#eef7ff' });
    });
}
// Marca del punto que amplía el modelo
function marcaModelo(x, y) {
    forma(E(x, y, 15, 15), { s: INK, sw: 6 });
    forma(E(x, y, 15, 15), { s: CF.cyan, sw: 2.6, dash: [5, 3] });
    forma(E(x + 18, y - 20, 11, 11), { f: CF.cyan, s: INK, sw: 2.2 });
    T(x + 18, y - 15.5, '1', { fs: 13, w: 700, a: 'middle', c: INK });
}
// Leyenda de la corriente y de los electrones, abajo del tablero
function leyendaT(x, y, conElec, m) {
    const t1 = i18n.t(m ? 'corriente: de + a −' : 'sentido de la corriente (de + a −)'), t2 = i18n.t(m ? 'electrones, muy aumentados' : 'electrones: de − a + · muy aumentados');
    let fs = m ? 12 : 13, w1, w2, w;
    const medir = () => { w1 = anchoT(t1, { fs, sys: true }); w2 = conElec ? anchoT(t2, { fs, sys: true }) + 40 : 0; w = 34 + w1 + 14 + w2; };
    medir();
    if (m) while (w > 322 && fs > 9.5) { fs -= 0.5; medir(); }
    forma(R(x, y, w, 30, 15), { f: '#0b2236', fo: 0.8 });
    grupo({ x: x + 20, y: y + 15 }, () => forma('M-7 -7L7 0L-7 7Z', { f: M.corr, s: INK, sw: 2 }));
    T(x + 34, y + 20, t1, { fs, c: '#e6f1fa', sys: true });
    if (conElec) { const xe = x + 34 + w1 + 22; electron(xe, y + 15, 1.1); T(xe + 12, y + 20, t2, { fs, c: '#e6f1fa', sys: true }); }
    return w;
}

// ═════════ MODELO: el cable por dentro (iones de cobre que vibran y electrones libres que avanzan despacio) ═════════
function ionSprite() {
    return enCache('ion', 'i', 26, 26, () => {
        const c = 13, ri = 8.2;
        forma(E(c, c, ri + 2.6, ri + 2.6), { s: '#d4864c', sw: 1, dash: [2, 3], op: 0.45 });
        forma(E(c, c, ri, ri), Object.assign(G('ion', c - ri, c - ri, 2 * ri, 2 * ri), { s: INK, sw: 1.6 }));
        forma(`M${c - 3.4} ${c}h6.8M${c} ${c - 3.4}v6.8`, { s: '#fff6ea', sw: 1.6 });
    });
}
// Posiciones fijas de la red y de los electrones (semillas del boceto)
let RED_MODELO = null;
function redModelo() {
    if (RED_MODELO) return RED_MODELO;
    const d = 26, iones = [], elec = [];
    semilla = 17;
    for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) iones.push([i * d + (j % 2 ? d / 2 : 0) + (rnd() - 0.5) * 2.4, j * d * 0.87 + (rnd() - 0.5) * 2.4, rnd() * 6.28]);
    semilla = 23;
    for (let j = -4; j <= 4; j++) for (let i = -5; i <= 4; i++) { if (rnd() < 0.18) continue; elec.push([i * d + d / 2 + (j % 2 ? d / 2 : 0) + (rnd() - 0.5) * 7, j * d * 0.87 + d * 0.43 + (rnd() - 0.5) * 5, rnd() * 6.28]); }
    RED_MODELO = { iones, elec, d };
    return RED_MODELO;
}
// cx, cy, r: círculo; desp: cuánto han avanzado los electrones (px, en la dirección dir 'l' o 'd'); t: tiempo (s) para la vibración
function modeloCable(cx, cy, r, desp, dir, t, moviendo) {
    const red = redModelo(), per = red.d * 11, perY = red.d * 0.87 * 9;
    forma(E(cx + 3, cy + 4, r + 5, r + 5), { f: INK, op: 0.5 });
    recortar(E(cx, cy, r, r), () => {
        forma(R(cx - r, cy - r, 2 * r, 2 * r), { f: THEME.modelBg || '#111e2a' });
        const vib = MOV_REDUCIDO ? 0 : 1.3, spI = ionSprite();
        const ctx = cx2(), lim = (r + 17) * (r + 17);   // lo que cae fuera del círculo no se dibuja
        red.iones.forEach(([x, y, f]) => { if (x * x + y * y < lim) ctx.drawImage(spI, cx + x + Math.sin(t * 9 + f) * vib - 13, cy + y + Math.cos(t * 7.3 + f * 1.7) * vib - 13, 26, 26); });
        const spE = electronSprite();
        let estelas = '';   // las estelas van en un solo trazado: una sola llamada a stroke
        red.elec.forEach(([x, y, f]) => {
            let ex = x, ey = y;
            if (dir === 'd') ey = ((y + desp + perY / 2) % perY + perY) % perY - perY / 2;
            else ex = ((x - desp + per / 2) % per + per) % per - per / 2;
            // vaivén térmico pequeño (el movimiento desordenado), al que se suma el avance lento
            ex += Math.sin(t * 5.1 + f) * 1.6; ey += Math.cos(t * 4.3 + f) * 1.4;
            if (ex * ex + ey * ey > lim) return;
            if (moviendo) estelas += dir === 'd' ? `M${cx + ex} ${cy + ey - 5}v-12` : `M${cx + ex + 5} ${cy + ey}h12`;
            ctx.drawImage(spE, cx + ex - 7.5, cy + ey - 7.5, 15, 15);
        });
        if (estelas) forma(estelas, { s: '#9fe0ff', sw: 2.4, lc: 'round', op: 0.38 });
    });
    forma(E(cx, cy, r, r), { s: INK, sw: 8 });
    forma(E(cx, cy, r + 1, r + 1), { s: CF.cyan, sw: 2, dash: [6, 5] });
}

// ═════════ ESQUEMA: símbolos normalizados sobre papel azul ═════════
// Todos centrados en (x, y); rot: 0 en un cable horizontal, 90 en uno vertical
function simbolo(tipo, x, y, rot, o = {}) {
    const ink = '#13304a', P_ = THEME.paper || '#d6e6f3';
    grupo({ x, y, rot }, () => {
        if (tipo === 'pila') {            // placa larga (+) y corta (−); el + hacia el lado que indica o.mas (−1 izquierda)
            forma(R(-14, -24, 28, 48), { f: P_ });
            const s = o.mas || 1;
            forma(`M${-7 * s} -20V20`, { s: ink, sw: 3 });
            forma(`M${7 * s} -11V11`, { s: ink, sw: 6 });
            T(-7 * s + (s > 0 ? -2 : 2), -26, '+', { fs: 15, w: 700, a: 'middle', c: '#b42318', sys: true });
            T(7 * s, -18, '−', { fs: 15, w: 700, a: 'middle', c: ink, sys: true });
        } else if (tipo === 'lampara') {
            forma(E(0, 0, 15, 15), { f: o.luz ? '#fff1b8' : P_, s: ink, sw: 2.6 });
            forma('M-10.6 -10.6L10.6 10.6M10.6 -10.6L-10.6 10.6', { s: ink, sw: 2.2 });
        } else if (tipo === 'resistencia') {
            forma(R(-20, -8, 40, 16, 1), { f: o.luz ? '#ffd9b8' : P_, s: ink, sw: 2.6 });
        } else if (tipo === 'hueco') {    // receptor quitado: los dos extremos sueltos
            forma(R(-22, -10, 44, 20), { f: P_ });
            forma('M-22 0H-12M12 0H22', { s: ink, sw: 2.6 });
            forma(E(-12, 0, 3, 3), { f: P_, s: ink, sw: 2 }); forma(E(12, 0, 3, 3), { f: P_, s: ink, sw: 2 });
        } else if (tipo === 'A' || tipo === 'V') {
            forma(E(0, 0, 15, 15), { f: P_, s: ink, sw: 2.6 });
            grupo({ rot: -rot }, () => T(0, 6, tipo, { fs: 17, w: 700, a: 'middle', c: tipo === 'A' ? '#1f6fb8' : '#a86400', sys: true }));
        } else if (tipo === 'int') {
            forma(R(-22, -16, 44, 20), { f: P_ });
            forma(E(-14, 0, 3, 3), { f: ink }); forma(E(14, 0, 3, 3), { f: ink });
            const a = o.abierto ? -0.55 : -0.07;
            forma(`M-14 0L${-14 + 30 * Math.cos(a)} ${30 * Math.sin(a)}`, { s: ink, sw: 2.6, lc: 'round' });
        }
    });
}
