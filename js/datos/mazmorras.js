/* =====================================================================
 * Salas y conexiones de los cuatro templos (fase 3).
 *
 * Coordenadas en píxeles de las imágenes de planos del pack
 * (images/maps/<mazmorra>.png). Cada sala se trazó sobre su recuadro en
 * la imagen; "caja" = [x1, y1, x2, y2] de la habitación dibujada.
 *
 * conexiones: { a, b, via: [[x,y]…] (puertas/pasillos por donde pasa el
 *   recorrido, para no atravesar paredes), req: texto del requisito de la
 *   puerta o null, tipo: "puerta" | "escalera" (cambio de piso: no se
 *   dibuja línea entre pisos) | "volteo" (Torre invertida) }
 *
 * contenidos: qué hay en algunos puntos del pack. fuente "guía" = el texto
 *   de guia_texto/ lo nombra; "deducido" = se deduce de la guía + la lógica
 *   del pack (el pack no nombra el contenido de sus cofres).
 * ===================================================================== */
(function () {
  "use strict";
  function c(a, b, via, req, tipo) { return { a: a, b: b, via: via || [], req: req || null, tipo: tipo || "puerta" }; }

  const MAZMORRAS = {
    woodfall_temple: {
      entrada: "entrada",
      salas: [
        { id: "entrada", nombre: "Sala de entrada", caja: [588, 885, 862, 1185], piso: "1.º piso", desc: "Cruza volando con las flores Deku del lado este; si caes, te atacan los Black Boes." },
        { id: "principal", nombre: "Sala principal (flor gigante)", caja: [588, 598, 860, 872], piso: "1.º piso", desc: "Agua envenenada con Venus atrapamoscas. Al final, una flecha encendida purifica el agua y hace girar la flor." },
        { id: "este", nombre: "Sala de la flor Deku (este)", caja: [873, 598, 1060, 872], piso: "1.º piso", desc: "Una flor Deku central permite cruzar. Tras conseguir el arco, el ojo-interruptor la hace subir y bajar." },
        { id: "snappers", nombre: "Sala de los Snappers", caja: [1080, 667, 1215, 803], piso: "1.º piso", desc: "Elimina a los Snappers saliendo de una flor Deku: aparece el cofre del mapa." },
        { id: "bloque", nombre: "Sala del bloque y las antorchas", caja: [438, 598, 575, 850], piso: "1.º piso", desc: "Empuja el bloque y enciende las antorchas con un palo Deku para abrir la puerta." },
        { id: "libelulas", nombre: "Sala de las libélulas", caja: [446, 862, 568, 985], piso: "1.º piso", desc: "Derrota a las dos libélulas para que aparezca el cofre de la brújula." },
        { id: "boes", nombre: "Sala de los Black Boes", caja: [236, 632, 372, 850], piso: "1.º piso", desc: "Llena de Black Boes. Enciende las tres antorchas laterales para abrir la siguiente puerta." },
        { id: "torre2", nombre: "Torre hexagonal (2.º piso)", caja: [2, 185, 138, 335], piso: "2.º piso" },
        { id: "plataformas", nombre: "Sala de plataformas (2.º piso)", caja: [148, 92, 422, 368], piso: "2.º piso", desc: "Vuela entre plataformas evitando las libélulas; los agujeros del suelo te devuelven al piso de abajo." },
        { id: "dinolfos", nombre: "Sala del Dinolfos (minijefe)", caja: [873, 885, 1060, 1072], piso: "1.º piso", desc: "Minijefe Dinolfos. No uses la Máscara Deku: escupe fuego." },
        { id: "gekko", nombre: "Sala del Gekko (minijefe)", caja: [872, 395, 1060, 585], piso: "1.º piso", desc: "Minijefe Gekko montado en un Snapper. Al otro lado está la Llave del jefe." },
        { id: "llave_jefe", nombre: "Sala de la Llave del jefe", caja: [918, 343, 1012, 392], piso: "1.º piso" },
        { id: "antesala", nombre: "Antesala del jefe", caja: [612, 287, 835, 540], piso: "1.º piso", desc: "Burbujas con hadas perdidas y una sala de tierra sobre la flor." },
        { id: "jefe", nombre: "Sala de Odolwa (jefe)", caja: [588, 5, 858, 275], piso: "1.º piso", jefe: true }
      ],
      conexiones: [
        c("entrada", "principal", [[722, 878]]),
        c("principal", "este", [[866, 735]]),
        c("este", "snappers", [[1070, 735]]),
        c("principal", "bloque", [[581, 735]], "Llave pequeña"),
        c("bloque", "libelulas", [[507, 856]]),
        c("bloque", "boes", [[405, 725]], "Antorchas encendidas (palo Deku)"),
        c("boes", "torre2", [[305, 560]], null, "escalera"),
        c("torre2", "plataformas", [[143, 255]]),
        c("plataformas", "principal", [[400, 70]], null, "escalera"),
        c("este", "dinolfos", [[965, 878]]),
        c("este", "gekko", [[965, 592]], "Arco (ojo-interruptor)"),
        c("gekko", "llave_jefe", [[965, 392]]),
        c("principal", "antesala", [[722, 592]], "Flor activada con flecha de fuego"),
        c("antesala", "jefe", [[722, 281]], "Llave del jefe")
      ],
      contenidos: {
        "Woodfall Temple > Dinolfos Chest": { txt: "Arco del héroe", tipo: "principal", nodo: "arco", fuente: "guía" },
        "Woodfall Temple > Boss Key Chest": { txt: "Llave del jefe", tipo: "llave_jefe", fuente: "guía" },
        "Woodfall Temple > Dragonfly Chest": { txt: "Brújula", tipo: "brujula", fuente: "guía" },
        "Woodfall Temple > Turtle Chest": { txt: "Mapa de la mazmorra", tipo: "mapa", fuente: "deducido" },
        "Woodfall Temple > Ledge Chest": { txt: "Llave pequeña", tipo: "llave", fuente: "deducido" },
        "Woodfall Temple > Odolwa": { txt: "Contenedor de corazón y restos de Odolwa", tipo: "jefe", nodo: "juramento_orden", fuente: "guía" }
      }
    },

    snowhead_temple: {
      entrada: "entrada",
      salas: [
        { id: "entrada", nombre: "Vestíbulo de entrada", caja: [345, 555, 420, 620], piso: "1.º piso" },
        { id: "hexagono", nombre: "Sala hexagonal", caja: [340, 430, 425, 515], piso: "1.º piso" },
        { id: "puente", nombre: "Sala del puente", caja: [435, 235, 645, 540], piso: "1.º piso", desc: "Freezards en el puente. Con Flechas de fuego, al derrotarlos aparece un cofre." },
        { id: "oeste", nombre: "Sala de los bloques helados", caja: [85, 385, 330, 525], piso: "1.º piso", desc: "Bloques que empujar y bloques de hielo que derretir con Flechas de fuego." },
        { id: "noroeste", nombre: "Sala del bloque apilado", caja: [85, 235, 245, 375], piso: "1.º piso" },
        { id: "antorchas", nombre: "Sala de antorchas y Freezards", caja: [115, 10, 415, 270], piso: "1.º piso", desc: "Enciende las tres antorchas con Flechas de fuego para abrir la puerta central." },
        { id: "central1", nombre: "Columna central (1.º piso)", caja: [250, 150, 515, 415], piso: "1.º piso", desc: "La gran columna atraviesa todos los pisos. Golpéala como Goron para subirla." },
        { id: "sotano", nombre: "Columna central (sótano)", caja: [280, 880, 540, 1145], piso: "Sótano", desc: "Interruptor en un charco de lava; su cofre aparece en otro charco." },
        { id: "sotano_oeste", nombre: "Sótano oeste", caja: [145, 740, 355, 990], piso: "Sótano" },
        { id: "sotano_este", nombre: "Sótano este", caja: [460, 965, 670, 1275], piso: "Sótano" },
        { id: "central2", nombre: "Columna central (2.º piso)", caja: [920, 125, 1180, 390], piso: "2.º piso", desc: "Plataforma con un ojo-interruptor congelado: dispárale una Flecha de fuego para subir." },
        { id: "wizzrobe1", nombre: "Sala del Wizzrobe (minijefe)", caja: [780, 190, 910, 325], piso: "2.º piso", desc: "Primer combate contra el Wizzrobe. Su cofre contiene las Flechas de fuego." },
        { id: "ascensor", nombre: "Sala del ascensor", caja: [1190, 205, 1310, 355], piso: "2.º piso", desc: "Plataformas invisibles: usa la Lente de la verdad." },
        { id: "carambanos", nombre: "Sala de los carámbanos", caja: [755, 345, 940, 490], piso: "2.º piso" },
        { id: "sur2", nombre: "Sala del interruptor temporizado", caja: [910, 390, 1125, 555], piso: "2.º piso" },
        { id: "central3", nombre: "Columna central (3.º piso)", caja: [920, 635, 1180, 900], piso: "3.º piso" },
        { id: "munecos", nombre: "Sala de los muñecos de nieve", caja: [775, 640, 905, 830], piso: "3.º piso", desc: "Eenos (muñecos de nieve). Derrite el hielo para subir." },
        { id: "central4", nombre: "Columna central (4.º piso)", caja: [920, 1000, 1185, 1265], piso: "4.º piso" },
        { id: "dinolfos", nombre: "Sala de los dos Dinolfos", caja: [805, 1005, 910, 1200], piso: "4.º piso" },
        { id: "wizzrobe2", nombre: "Sala del Wizzrobe (segundo combate)", caja: [1195, 1005, 1325, 1265], piso: "4.º piso", desc: "Segundo Wizzrobe: su cofre contiene la Llave del jefe." },
        { id: "jefe", nombre: "Puerta del jefe (Goht)", caja: [1020, 990, 1085, 1030], piso: "4.º piso", jefe: true }
      ],
      conexiones: [
        c("entrada", "hexagono", [[382, 527]]),
        c("hexagono", "central1", [[382, 422]]),
        c("hexagono", "puente", [[432, 470]]),
        c("hexagono", "oeste", [[335, 470]]),
        c("oeste", "noroeste", [[150, 380]]),
        c("central1", "noroeste", [[246, 318]]),
        c("central1", "antorchas", [[382, 150]], "Flechas de fuego (antorchas)"),
        c("central1", "sotano", [[525, 215]], null, "escalera"),
        c("sotano", "sotano_oeste", [[275, 975]]),
        c("sotano", "sotano_este", [[545, 1060]]),
        c("puente", "ascensor", [[580, 210]], null, "escalera"),
        c("oeste", "carambanos", [[80, 455]], null, "escalera"),
        c("central2", "wizzrobe1", [[915, 255]]),
        c("central2", "ascensor", [[1185, 285]]),
        c("central2", "sur2", [[1050, 395]]),
        c("sur2", "carambanos", [[915, 420]]),
        c("central2", "central3", [[1050, 110]], "Flecha de fuego al ojo congelado", "escalera"),
        c("central3", "munecos", [[912, 770]], "Llave pequeña"),
        c("munecos", "dinolfos", [[842, 620]], null, "escalera"),
        c("dinolfos", "central4", [[915, 1135]]),
        c("central3", "central4", [[1047, 915]], "Columna central subida (Goron)", "escalera"),
        c("central4", "wizzrobe2", [[1190, 1135]]),
        c("central4", "jefe", [[1052, 1010]], "Llave del jefe")
      ],
      contenidos: {
        "Snowhead Temple > Lower Wizzrobe Chest": { txt: "Flechas de fuego", tipo: "principal", nodo: "flechas_fuego", fuente: "guía" },
        "Snowhead Temple > Upper Wizzrobe Chest": { txt: "Llave del jefe", tipo: "llave_jefe", fuente: "deducido" },
        "Snowhead Temple > Goht": { txt: "Contenedor de corazón y restos de Goht", tipo: "jefe", fuente: "guía" }
      }
    },

    great_bay_temple: {
      entrada: "entrada",
      salas: [
        { id: "entrada", nombre: "Sala de entrada (tortuga)", caja: [258, 868, 487, 1290], piso: "1.º piso" },
        { id: "noria", nombre: "Sala de la noria", caja: [263, 638, 482, 840], piso: "1.º piso", desc: "Válvulas amarillas y elevadores. Abre la válvula sumergida para crear un surtidor." },
        { id: "central", nombre: "Sala de la turbina central", caja: [258, 370, 475, 580], piso: "1.º piso", desc: "Gran turbina; la corriente cambia de sentido según la válvula (roja o amarilla) activada." },
        { id: "cascada", nombre: "Sala tras la cascada", caja: [272, 130, 470, 340], piso: "1.º piso", desc: "Peces calavera. Usa el Gancho para llegar al cofre." },
        { id: "tuberia", nombre: "Sala de la tubería", caja: [0, 322, 160, 512], piso: "1.º piso", desc: "Camina sobre la tubería hasta la puerta cerrada con llave." },
        { id: "chuchus", nombre: "Sala de los Chuchus", caja: [0, 188, 160, 302], piso: "1.º piso", desc: "Tinajas y Chuchus para recargar antes del minijefe." },
        { id: "wart", nombre: "Sala de Wart (minijefe)", caja: [0, 27, 160, 178], piso: "1.º piso", desc: "Minijefe Wart. Su cofre contiene las Flechas de hielo." },
        { id: "biobaba", nombre: "Pasillo de los Bio Deku Baba", caja: [620, 340, 760, 480], piso: "1.º piso" },
        { id: "jaula", nombre: "Sala del cofre enjaulado", caja: [495, 240, 645, 330], piso: "1.º piso", desc: "Gancho al cofre grande; otro cofre en el fondo del estanque." },
        { id: "gekko", nombre: "Sala del Gekko y la Gelatina (minijefe)", caja: [500, 0, 662, 153], piso: "1.º piso", desc: "Congela al Gekko con Flechas de hielo cuando suba al techo." },
        { id: "noria_ne", nombre: "Sala de la noria congelable", caja: [787, 225, 987, 407], piso: "1.º piso", desc: "Congela el chorro con una Flecha de hielo para detener la noria." },
        { id: "balancin", nombre: "Sala del balancín", caja: [752, 490, 937, 640], piso: "1.º piso" },
        { id: "valvula_roja", nombre: "Sala previa a la válvula roja", caja: [582, 552, 657, 760], piso: "1.º piso" },
        { id: "valvula_sur", nombre: "Sala de la válvula roja", caja: [567, 782, 670, 915], piso: "1.º piso", desc: "Congela al Chuchu junto a la válvula para alcanzarla." },
        { id: "antesala", nombre: "Antesala del jefe (sótano)", caja: [770, 728, 1245, 985], piso: "Sótano" },
        { id: "jefe", nombre: "Sala de Gyorg (jefe)", caja: [1032, 1100, 1250, 1245], piso: "Sótano", jefe: true }
      ],
      conexiones: [
        c("entrada", "noria", [[372, 855]]),
        c("noria", "central", [[372, 605]]),
        c("central", "cascada", [[370, 352]]),
        c("central", "tuberia", [[240, 380], [170, 360]]),
        c("tuberia", "chuchus", [[80, 312]], "Llave pequeña"),
        c("chuchus", "wart", [[80, 183]]),
        c("central", "biobaba", [[480, 395], [600, 382]]),
        c("biobaba", "jaula", [[610, 330]]),
        c("jaula", "gekko", [[578, 200]], "Flechas de hielo y de fuego"),
        c("central", "valvula_roja", [[480, 565], [575, 600]]),
        c("valvula_roja", "valvula_sur", [[618, 772]]),
        c("valvula_roja", "balancin", [[705, 600]]),
        c("biobaba", "balancin", [[740, 495]]),
        c("balancin", "noria_ne", [[810, 450]], "Flechas de hielo"),
        c("central", "antesala", [[366, 475]], "Corriente invertida (válvulas)", "escalera"),
        c("antesala", "jefe", [[1050, 1090]], "Llave del jefe")
      ],
      contenidos: {
        "Great Bay Temple > Behind Locked Door Chest": { txt: "Flechas de hielo", tipo: "principal", nodo: "flechas_hielo", fuente: "deducido" },
        "Great Bay Temple > Caged Chest Room Upper Chest": { txt: "Brújula", tipo: "brujula", fuente: "deducido" },
        "Great Bay Temple > Caged Chest Room Underwater Chest": { txt: "Llave pequeña", tipo: "llave", fuente: "deducido" },
        "Great Bay Temple > Mad Jellied Gekko Chest": { txt: "Llave del jefe", tipo: "llave_jefe", fuente: "deducido" },
        "Great Bay Temple > Boss Room": { txt: "Contenedor de corazón y restos de Gyorg", tipo: "jefe", fuente: "guía" }
      }
    },

    stone_tower_temple: {
      entrada: "entrada",
      salas: [
        { id: "entrada", nombre: "Sala de entrada", caja: [195, 745, 418, 1080], piso: "Normal", desc: "Ojo-interruptor y cofres a los lados." },
        { id: "eyegore", nombre: "Sala del Eyegore", caja: [195, 550, 415, 735], piso: "Normal", desc: "Primer Eyegore: dispara a su ojo con Flechas de luz cuando se vuelva amarillo." },
        { id: "pasillo", nombre: "Pasillo norte", caja: [283, 345, 327, 535], piso: "Normal" },
        { id: "garo", nombre: "Sala del Maestro Garo (minijefe)", caja: [222, 170, 388, 338], piso: "Normal", desc: "Minijefe Maestro Garo. Su cofre contiene las Flechas de luz." },
        { id: "viento", nombre: "Sala de las corrientes de aire", caja: [410, 0, 560, 275], piso: "Normal" },
        { id: "espejos", nombre: "Sala de los espejos", caja: [480, 330, 600, 560], piso: "Normal", desc: "Refleja la luz con el Escudo espejo para derretir los bloques de sol." },
        { id: "agua_este", nombre: "Sala este del agua", caja: [432, 633, 650, 777], piso: "Normal" },
        { id: "oeste", nombre: "Sala oeste (Armos)", caja: [12, 585, 180, 850], piso: "Normal" },
        { id: "sotano_lava", nombre: "Sótano de lava (Armos)", caja: [0, 1355, 125, 1555], piso: "Sótano", desc: "Golpea a las estatuas Armos como Goron para que aparezca un cofre." },
        { id: "sotano_agua", nombre: "Sótano del agua", caja: [435, 1390, 650, 1535], piso: "Sótano" },
        { id: "entrada_inv", nombre: "Entrada (torre invertida)", caja: [990, 740, 1215, 1080], piso: "Invertido" },
        { id: "central_inv", nombre: "Sala central (torre invertida)", caja: [990, 550, 1215, 735], piso: "Invertido", desc: "Segundo Eyegore: su cofre contiene la Máscara de gigante." },
        { id: "pasillo_inv", nombre: "Pasillo hacia el jefe", caja: [1080, 345, 1125, 535], piso: "Invertido" },
        { id: "jefe", nombre: "Sala de Twinmold (jefe)", caja: [1020, 170, 1187, 338], piso: "Invertido", jefe: true },
        { id: "oeste_inv", nombre: "Sala oeste (torre invertida)", caja: [808, 583, 975, 685], piso: "Invertido" },
        { id: "laberinto", nombre: "Laberinto de los Death Armos", caja: [830, 690, 975, 845], piso: "Invertido" },
        { id: "este_inv", nombre: "Sala este de las corrientes (invertida)", caja: [1235, 633, 1443, 777], piso: "Invertido" },
        { id: "gomess", nombre: "Sala de Gomess (minijefe)", caja: [1463, 567, 1628, 733], piso: "Invertido", desc: "Minijefe Gomess: dispersa sus murciélagos con una Flecha de luz." },
        { id: "wizzrobe", nombre: "Sala del Wizzrobe (2.º piso invertido)", caja: [797, 1358, 920, 1495], piso: "2.º piso invertido" },
        { id: "medio2", nombre: "Sala intermedia (2.º piso invertido)", caja: [935, 1355, 1060, 1465], piso: "2.º piso invertido" },
        { id: "pasillo2", nombre: "Pasillo de bloques (2.º piso invertido)", caja: [1072, 1375, 1220, 1440], piso: "2.º piso invertido" },
        { id: "este2", nombre: "Sala este del fuego (2.º piso invertido)", caja: [1235, 1390, 1443, 1535], piso: "2.º piso invertido" }
      ],
      conexiones: [
        c("entrada", "eyegore", [[305, 740]]),
        c("eyegore", "pasillo", [[305, 545]]),
        c("pasillo", "garo", [[305, 343]], "Llave pequeña"),
        c("garo", "viento", [[399, 253]]),
        c("viento", "espejos", [[540, 287]]),
        c("espejos", "agua_este", [[540, 580]]),
        c("entrada", "agua_este", [[425, 808], [540, 800]]),
        c("entrada", "oeste", [[186, 808]]),
        c("oeste", "sotano_lava", [[60, 560]], null, "escalera"),
        c("agua_este", "sotano_agua", [[540, 705]], "Máscara Zora (bucear)", "escalera"),
        c("entrada", "entrada_inv", [[305, 1080]], "Flecha de luz al interruptor rojo exterior", "volteo"),
        c("entrada_inv", "central_inv", [[1103, 740]]),
        c("central_inv", "pasillo_inv", [[1103, 545]]),
        c("pasillo_inv", "jefe", [[1103, 343]], "Llave del jefe"),
        c("central_inv", "oeste_inv", [[982, 640]]),
        c("oeste_inv", "laberinto", [[900, 688]]),
        c("oeste_inv", "wizzrobe", [[760, 632]], null, "escalera"),
        c("wizzrobe", "medio2", [[928, 1410]]),
        c("medio2", "pasillo2", [[1066, 1410]]),
        c("pasillo2", "este2", [[1228, 1408]]),
        c("este2", "este_inv", [[1340, 1390]], null, "escalera"),
        c("central_inv", "este_inv", [[1225, 650]]),
        c("entrada_inv", "este_inv", [[1222, 808], [1340, 790]]),
        c("este_inv", "gomess", [[1453, 650]])
      ],
      contenidos: {
        "Stone Tower Temple > Garo Master Chest": { txt: "Flechas de luz", tipo: "principal", nodo: "flechas_luz", fuente: "guía" },
        "Inverted Stone Tower Temple > Eyegore Chest": { txt: "Máscara de gigante", tipo: "principal", nodo: "mascara_gigante", fuente: "guía" },
        "Inverted Stone Tower Temple > Boss Room": { txt: "Contenedor de corazón y restos de Twinmold", tipo: "jefe", fuente: "guía" }
      }
    }
  };

  // Centro de cada sala (para dibujar recorridos) a partir de su caja.
  Object.keys(MAZMORRAS).forEach(function (k) {
    MAZMORRAS[k].salas.forEach(function (s) { s.x = Math.round((s.caja[0] + s.caja[2]) / 2); s.y = Math.round((s.caja[1] + s.caja[3]) / 2); });
  });

  window.TERMINA = window.TERMINA || {};
  window.TERMINA.MAZMORRAS = MAZMORRAS;
})();
