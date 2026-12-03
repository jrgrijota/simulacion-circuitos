// ═══════════════════════════════════════════════════════════════════
//  FÍSICA: CIRCUITOS DE CORRIENTE CONTINUA
//  Ley de Ohm con un receptor y asociaciones en serie y en paralelo.
//  No dibuja nada: js/escena.js lee el resultado de resolver() y lo representa.
//
//  Modelo de clase: fuente ideal (hace de pila: sin resistencia interna),
//  cables e interruptor sin resistencia y receptores óhmicos (R constante,
//  también las bombillas: «bombilla ideal»). Un receptor quitado o un
//  interruptor abierto es un hueco por el que no pasa corriente.
// ═══════════════════════════════════════════════════════════════════

const R_MIN = 5, R_MAX = 100;     // Ω, deslizadores de las resistencias
const V_MAX = 12;                 // V, mando de la fuente (0–12 V)
const E_CARGA = 1.602e-19;        // carga del electrón (C)
const N_COBRE = 8.5e28;           // electrones libres por m³ en el cobre
const SECCION = 1e-6;             // sección del cable: 1 mm²

// Estado del circuito (los tres modos comparten la tensión y las resistencias, como antes)
function circuitoNuevo() {
    return {
        modo: 'ohm',                    // 'ohm' | 'serie' | 'paralelo'
        V: 6,                           // tensión de la fuente (V)
        R: 20,                          // receptor del modo Ley de Ohm (Ω)
        Rs: [10, 20, 30],               // R₁, R₂, R₃ de serie y paralelo (Ω)
        n: 3,                           // receptores conectados (2 o 3)
        pres: [true, true, true],       // false: receptor quitado
        cerrado: true,                  // interruptor
    };
}

// Resuelve el circuito. Para cada receptor: R, si está, tensión, intensidad y potencia;
// y los totales.  hueco: tensión entre los extremos de un hueco (receptor quitado o
// interruptor abierto). Con un solo hueco en serie es la de la fuente; con varios no
// está definida en un circuito ideal (null).
function resolver(c) {
    const V = c.V;
    if (c.modo === 'ohm') {
        const I = c.cerrado ? V / c.R : 0;
        const e = { R: c.R, pres: true, V: I * c.R, I, P: I * I * c.R };
        return { modo: 'ohm', V, I, Req: c.R, P: V * I, el: [e], abierto: !c.cerrado, huecoInt: c.cerrado ? 0 : V };
    }
    const idx = [0, 1, 2].slice(0, c.n);
    if (c.modo === 'serie') {
        const huecos = idx.filter(i => !c.pres[i]).length + (c.cerrado ? 0 : 1);
        const abierto = huecos > 0;
        const Rtot = idx.reduce((s, i) => s + c.Rs[i], 0);
        const I = abierto ? 0 : V / Rtot;
        const hueco = huecos === 1 ? V : null;
        const el = idx.map(i => {
            if (!c.pres[i]) return { R: c.Rs[i], pres: false, V: hueco, I: 0, P: 0 };
            const Vi = I * c.Rs[i];
            return { R: c.Rs[i], pres: true, V: Vi, I, P: Vi * I };
        });
        return { modo: 'serie', V, I, Req: Rtot, P: V * I, el, abierto, huecos, huecoInt: c.cerrado ? 0 : hueco };
    }
    // Paralelo: cada rama está conectada directamente a la fuente
    const on = c.cerrado;
    const el = idx.map(i => {
        if (!c.pres[i]) return { R: c.Rs[i], pres: false, V: on ? V : 0, I: 0, P: 0 };
        const Ii = on ? V / c.Rs[i] : 0;
        return { R: c.Rs[i], pres: true, V: on ? V : 0, I: Ii, P: (on ? V : 0) * Ii };
    });
    const I = el.reduce((s, e) => s + e.I, 0);
    const inv = el.reduce((s, e) => s + (e.pres ? 1 / e.R : 0), 0);
    return { modo: 'paralelo', V, I, Req: inv > 0 ? 1 / inv : Infinity, P: V * I, el, abierto: !on || inv === 0, huecoInt: on ? 0 : V };
}

// Brillo de una bombilla (0–1) según su potencia: crece deprisa al principio y se
// satura, así se distinguen tanto 0,1 W como 3 W (el mismo de la versión anterior)
const brillo = (P) => P <= 0 ? 0 : P / (P + 0.5);

// Velocidad de arrastre real de los electrones en un cable de cobre de 1 mm² (m/s)
const velocidadReal = (I) => I / (N_COBRE * E_CARGA * SECCION);
// Electrones que pasan cada segundo por una sección del cable
const electronesPorSegundo = (I) => I / E_CARGA;

// Velocidad de los electrones dibujados (px/s): la misma regla para todos los cables
// del circuito. Si la corriente mayor pide más de V_TOPE, se reduce TODO con el mismo
// factor: así la corriente se conserva también en los nudos (antes había un tope por
// cable y en los nudos «se perdían» electrones por encima de 4,6 A).
const K_VIS = 100, V_TOPE = 240;
function factorVisual(Imax) { return Imax * K_VIS > V_TOPE ? V_TOPE / Imax : K_VIS; }

// Escala fija por tramos para las intensidades (0–0,5, 0–1, 0–3, 0–8 A): solo cambia
// cuando hace falta y siempre se rotula (antes se reajustaba sola y 0,1 A llenaba la barra)
const TRAMOS_I = [0.5, 1, 3, 8];
const tramoI = (Imax) => TRAMOS_I.find(t => Imax <= t + 1e-9) || 8;
// Gráfica I‑V: tramos del eje de la intensidad
const TRAMOS_IV = [0.15, 0.3, 0.6, 1.2, 2.5];
const tramoIV = (Imax) => TRAMOS_IV.find(t => Imax <= t + 1e-9) || 2.5;

// Bandas de colores de una resistencia (dos cifras, multiplicador y tolerancia dorada)
const COLORES_BANDA = ['#1b1b1b', '#7a4a21', '#d7302a', '#f07f1a', '#f2d22e', '#2f9e44', '#2f6fd6', '#8a4fd1', '#8d949b', '#f4f4f4'];
function bandas(R) {
    let m = 0, v = R;
    while (v >= 100) { v /= 10; m++; }
    while (v < 10) { v *= 10; m--; }
    v = Math.round(v);
    const mult = m === -1 ? '#c9a23a' : COLORES_BANDA[m];
    return [COLORES_BANDA[Math.floor(v / 10)], COLORES_BANDA[v % 10], mult, '#c9a23a'];
}
