// ★ RETOS de la escena de Circuitos eléctricos. Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js (comprobarRetos).
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-circuitos-retos',
    retos: [
        { id: 'medio', txt: 'Exactamente 0,5 A: en Ley de Ohm, consíguelo de dos maneras distintas.', pista: 'I = V / R: ¿qué tensión necesitas con 20 Ω? ¿Y con 10 Ω?' },
        { id: 'rectas', txt: 'Dos rectas: anota cinco medidas con una R y otras cinco con otra. ¿Cuál tiene más pendiente?', pista: 'Cambia solo la tensión entre medida y medida.' },
        { id: 'atras', txt: 'La de atrás brilla más: en Serie, con las tres conectadas, haz que R₃ sea la que más brilla.', pista: 'La de más resistencia.' },
        { id: 'alreves', txt: 'Al revés: en Paralelo, con las tres conectadas, haz que R₃ sea la que más brilla.', pista: 'Ahora, la de menos resistencia.' },
        { id: 'req10', txt: 'R equivalente de 10 Ω en Paralelo con dos receptores.', pista: 'Dos iguales en paralelo dan la mitad.' },
    ],
});
