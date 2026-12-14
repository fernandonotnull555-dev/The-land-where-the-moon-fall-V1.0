/*
 * LUGARES DE TERMINA
 * -------------------------------------------------------------------------
 * Coordenadas en píxeles sobre los mapas del pack PopTracker incluido en el
 * proyecto (Majoras-Mask-AP-PopTracker-Pack-cube/images/maps).
 *   - mapa "termina": termina_nerrel.png (1823 × 1080)
 *   - detalle: plano secundario (Ciudad Reloj, mazmorras, Sala Zora...)
 *
 * Reglas de precisión (fase 2):
 *   - ref:  ruta del punto del pack (mm/pack_locations.json) del que sale la
 *           coordenada del mapa general. Se comprueba automáticamente al cargar
 *           (Motor.auditarCoordenadas) y el resultado se ve en Configuración.
 *   - refDet: igual, para la coordenada del plano de detalle.
 *   - padre: el lugar está dentro de otro (interior, sala, puesto). En el mapa
 *           general no tiene marcador propio: sus elementos se muestran en el
 *           marcador del padre y su posición exacta está en el plano de detalle.
 *   - pend: posición sin punto de referencia en el pack: pendiente de
 *           verificación (se dibuja con borde discontinuo y aviso).
 *   - zona: true en detalle cuando la coordenada señala un área, no un objeto.
 *
 * tipo: ciudad | zona | edificio | tienda | casa | cueva | npc | mazmorra | jefe | punto
 */
(function () {
  "use strict";

  const MAPAS = {
    termina: { nombre: "Termina", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/termina_nerrel.png", w: 1823, h: 1080 },
    clock_town: { nombre: "Ciudad Reloj", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/clock_town.png", w: 1180, h: 1002, ancla: "ciudad_reloj" },
    woodfall_temple: { nombre: "Templo del Bosque Catarata", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/woodfall_temple.png", w: 1217, h: 1248, ancla: "templo_bosque_catarata", mazmorra: true },
    snowhead_temple: { nombre: "Templo del Pico Nevado", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/snowhead_temple.png", w: 1385, h: 1318, ancla: "templo_pico_nevado", mazmorra: true },
    great_bay_temple: { nombre: "Templo de la Gran Bahía", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/great_bay_temple.png", w: 1251, h: 1289, ancla: "templo_gran_bahia", mazmorra: true },
    stone_tower_temple: { nombre: "Templo de la Torre de Piedra", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/stone_tower_temple.png", w: 1672, h: 1559, ancla: "templo_torre_piedra", mazmorra: true },
    swamp_spider_house: { nombre: "Casa de las Arañas del Pantano", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/swamp_spider_house.png", w: 1359, h: 1232, ancla: "casa_aranas_pantano", mazmorra: true },
    ocean_spider_house: { nombre: "Casa de las Arañas del Océano", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/ocean_spider_house.png", w: 1761, h: 923, ancla: "casa_aranas_oceano", mazmorra: true },
    pirates_fortress: { nombre: "Fortaleza Pirata", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/pirates_fortress.png", w: 1969, h: 1570, ancla: "fortaleza_pirata", mazmorra: true },
    beneath_the_well: { nombre: "Bajo el Pozo", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/beneath_the_well.png", w: 1421, h: 1284, ancla: "pozo_ikana", mazmorra: true },
    ikana_castle: { nombre: "Castillo Antiguo de Ikana", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/ikana_castle.png", w: 2159, h: 685, ancla: "castillo_ikana", mazmorra: true },
    secret_shrine: { nombre: "Santuario Secreto", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/secret_shrine.png", w: 661, h: 460, ancla: "santuario_secreto", mazmorra: true },
    moon: { nombre: "Interior de la Luna", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/moon.png", w: 1736, h: 944, ancla: "luna", mazmorra: true },
    woods_of_mystery: { nombre: "Bosque Misterioso", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/woods_of_mystery.png", w: 573, h: 703, ancla: "bosque_misterioso" },
    zora_hall: { nombre: "Sala Zora", img: "./Majoras-Mask-AP-PopTracker-Pack-cube/images/maps/zora_hall.png", w: 1223, h: 1026, ancla: "sala_zora" }
  };

  // Regiones principales (etiquetas grandes del mapa y agrupación del buscador).
  const REGIONES = {
    ciudad_reloj: { nombre: "Ciudad Reloj", en: "Clock Town", x: 957, y: 548, color: "#e8c46a" },
    campo_termina: { nombre: "Campo de Termina", en: "Termina Field", x: 880, y: 610, color: "#8fd17a" },
    rancho_romani: { nombre: "Rancho Romani", en: "Romani Ranch", x: 720, y: 640, color: "#d9a066" },
    pantano_sur: { nombre: "Pantano del Sur", en: "Southern Swamp", x: 980, y: 800, color: "#76c98e" },
    bosque_catarata: { nombre: "Bosque Catarata", en: "Woodfall", x: 1040, y: 760, color: "#b98ae0" },
    pueblo_montana: { nombre: "Pueblo de la Montaña", en: "Mountain Village", x: 1050, y: 300, color: "#a9c6ff" },
    pico_nevado: { nombre: "Pico Nevado", en: "Snowhead", x: 958, y: 175, color: "#d6e6ff" },
    costa_gran_bahia: { nombre: "Costa de la Gran Bahía", en: "Great Bay Coast", x: 500, y: 560, color: "#6fc6ff" },
    cabo_zora: { nombre: "Cabo Zora", en: "Zora Cape", x: 560, y: 780, color: "#5fb2ff" },
    templo_gran_bahia_r: { nombre: "Templo de la Gran Bahía", en: "Great Bay Temple", x: 162, y: 610, color: "#4fd2e6" },
    canon_ikana: { nombre: "Cañón de Ikana", en: "Ikana Canyon", x: 1400, y: 520, color: "#d8a06a" },
    castillo_ikana_r: { nombre: "Castillo Antiguo de Ikana", en: "Ancient Castle of Ikana", x: 1470, y: 590, color: "#c98f6a" },
    torre_piedra_r: { nombre: "Torre de Piedra", en: "Stone Tower", x: 1660, y: 460, color: "#c39bff" },
    luna_r: { nombre: "La Luna", en: "Moon", x: 210, y: 130, color: "#ff9d6a" }
  };

  // l(id, nombre, en, region, tipo, x, y, extra)
  const LUGARES = {};
  function l(id, nombre, en, region, tipo, x, y, extra) {
    LUGARES[id] = Object.assign({ id: id, nombre: nombre, en: en, region: region, tipo: tipo, x: x, y: y }, extra || {});
  }
  const CT = function (x, y, ref) { return { mapa: "clock_town", x: x, y: y, ref: ref }; };

  // ---- Ciudad Reloj
  // En el mapa general el pack solo tiene un punto por distrito: cada interior usa
  // la coordenada exacta de su distrito y se dibuja dentro del marcador del distrito.
  l("ciudad_reloj", "Ciudad Reloj", "Clock Town", "ciudad_reloj", "ciudad", 957, 545, { sinMarcador: true, detalle: { mapa: "clock_town", x: 590, y: 500, zona: true } });
  l("torre_reloj", "Torre del Reloj (interior)", "Clock Tower", "ciudad_reloj", "edificio", 957, 530, { ref: "Clock Town > Clock Tower", detalle: CT(553, 440, "Clock Town > Clock Tower") });
  l("reloj_sur", "Ciudad Reloj Sur", "South Clock Town", "ciudad_reloj", "zona", 957, 578, { ref: "Clock Town > South Clock Town", detalle: { mapa: "clock_town", x: 553, y: 640, zona: true } });
  l("cima_torre_reloj", "Cima de la Torre del Reloj", "Top of Clock Tower", "ciudad_reloj", "punto", 957, 530, { padre: "torre_reloj", ref: "Clock Town > Clock Tower", detalle: CT(553, 440, "Clock Town > Clock Tower") });
  l("plataforma_torre_reloj", "Plataforma de la Torre del Reloj", "Clock Tower Platform", "ciudad_reloj", "punto", 957, 578, { padre: "reloj_sur", ref: "Clock Town > South Clock Town", detalle: CT(553, 536, "Clock Town > Clock Tower Platform") });
  l("deku_negociante_reloj", "Deku negociante (Ciudad Reloj Sur)", "South Clock Town Business Scrub", "ciudad_reloj", "npc", 957, 578, { padre: "reloj_sur", ref: "Clock Town > South Clock Town", detalle: CT(437, 639, "Clock Town > South Clock Town Business Scrub") });
  l("buzon_reloj", "Buzón de Ciudad Reloj Sur", "Clock Town Postbox", "ciudad_reloj", "punto", 957, 578, { padre: "reloj_sur", ref: "Clock Town > South Clock Town", detalle: CT(480, 785, "Clock Town > Clock Town Postbox") });
  l("estatua_buho_reloj", "Estatua del búho (Ciudad Reloj Sur)", "Clock Town Owl Statue", "ciudad_reloj", "punto", 957, 578, { padre: "reloj_sur", ref: "Clock Town > South Clock Town", buho: true, detalle: { mapa: "clock_town", x: 491, y: 436, refPlano: "Icono del búho dibujado en clock_town.png (Ciudad Reloj Sur, junto a la Torre del Reloj)" } });
  l("reloj_norte", "Ciudad Reloj Norte", "North Clock Town", "ciudad_reloj", "zona", 934, 513, { ref: "Clock Town > North Clock Town", detalle: { mapa: "clock_town", x: 520, y: 260, zona: true } });
  l("fuente_hada_reloj", "Fuente de la Gran Hada (Ciudad Reloj)", "Clock Town Great Fairy", "ciudad_reloj", "cueva", 934, 513, { padre: "reloj_norte", ref: "Clock Town > North Clock Town", detalle: CT(257, 225, "Clock Town > Clock Town Great Fairy") });
  l("parque_deku", "Parque Deku", "Deku Playground", "ciudad_reloj", "punto", 934, 513, { padre: "reloj_norte", ref: "Clock Town > North Clock Town", detalle: CT(372, 311, "Clock Town > Deku Playground") });
  l("arbol_norte", "Árbol de Ciudad Reloj Norte", "North Clock Town Tree", "ciudad_reloj", "punto", 934, 513, { padre: "reloj_norte", ref: "Clock Town > North Clock Town", detalle: CT(593, 151, "Clock Town > North Clock Town - Tree") });
  l("arbustos_keaton", "Círculo de arbustos (Keaton)", "Keaton bushes", "ciudad_reloj", "punto", 934, 513, { padre: "reloj_norte", ref: "Clock Town > North Clock Town", detalle: CT(595, 102, "Clock Town > Keaton") });
  l("puesto_tingle_reloj", "Tingle (Ciudad Reloj Norte)", "Tingle Clock Town", "ciudad_reloj", "npc", 934, 513, { padre: "reloj_norte", personaje: "tingle", ref: "Clock Town > North Clock Town", detalle: CT(537, 141, "Clock Town > Tingle Clock Town") });
  l("bomberos_norte", "Bomberos (Ciudad Reloj Norte)", "Bombers", "ciudad_reloj", "npc", 934, 513, { padre: "reloj_norte", ref: "Clock Town > North Clock Town", detalle: CT(495, 233, "Clock Town > North Clock Town - Bombers") });
  l("anciana_bombas_norte", "Callejón de la anciana (Ciudad Reloj Norte)", "Save Old Lady spot", "ciudad_reloj", "punto", 934, 513, { padre: "reloj_norte", ref: "Clock Town > North Clock Town", detalle: CT(657, 277, "Clock Town > North Clock Town Save Old Lady") });
  l("reloj_este", "Ciudad Reloj Este", "East Clock Town", "ciudad_reloj", "zona", 999, 544, { ref: "Clock Town > East Clock Town", detalle: { mapa: "clock_town", x: 900, y: 560, zona: true } });
  l("escondite_bomberos", "Escondite secreto de los Bomberos", "Bomber's Secret Hideout", "ciudad_reloj", "cueva", 999, 544, { padre: "reloj_este", ref: "Clock Town > East Clock Town", detalle: CT(1124, 256, "Clock Town > Bomber's Secret Hideout") });
  l("residencia_alcalde", "Residencia del alcalde", "Mayor's Residence", "ciudad_reloj", "casa", 999, 544, { padre: "reloj_este", ref: "Clock Town > East Clock Town", detalle: CT(910, 168, "Clock Town > Mayor's Residence (10 AM - 10 PM)") });
  l("posada_olla", "Posada Olla (Stock Pot Inn)", "Stock Pot Inn", "ciudad_reloj", "casa", 999, 544, { padre: "reloj_este", ref: "Clock Town > East Clock Town", detalle: CT(764, 441, "Clock Town > Stock Pot Inn") });
  l("bar_leche", "Bar Lácteo (Milk Bar)", "Milk Bar", "ciudad_reloj", "edificio", 999, 544, { padre: "reloj_este", ref: "Clock Town > East Clock Town", detalle: CT(876, 453, "Clock Town > Milk Bar (10 PM - 6 AM)") });
  l("galeria_tiro_reloj", "Galería de tiro de la ciudad", "Town Shooting Gallery", "ciudad_reloj", "tienda", 999, 544, { padre: "reloj_este", ref: "Clock Town > East Clock Town", detalle: CT(889, 768, "Clock Town > Town Shooting Gallery (6 AM - 10 PM)") });
  l("juego_honey_darling", "Tienda de Honey y Darling", "Honey & Darling's Shop", "ciudad_reloj", "tienda", 999, 544, { padre: "reloj_este", ref: "Clock Town > East Clock Town", detalle: CT(1008, 649, "Clock Town > Honey and Darling (6 AM - 10 PM)") });
  l("juego_cofres", "Juego del cofre (Treasure Chest Shop)", "Treasure Chest Shop", "ciudad_reloj", "tienda", 999, 544, { padre: "reloj_este", ref: "Clock Town > East Clock Town", detalle: CT(730, 710, "Clock Town > Treasure Game (6 AM - 10 PM)") });
  l("reloj_oeste", "Ciudad Reloj Oeste", "West Clock Town", "ciudad_reloj", "zona", 910, 540, { ref: "Clock Town > West Clock Town", detalle: { mapa: "clock_town", x: 250, y: 520, zona: true } });
  l("tienda_bombas", "Tienda de bombas", "Bomb Shop", "ciudad_reloj", "tienda", 910, 540, { padre: "reloj_oeste", ref: "Clock Town > West Clock Town", detalle: CT(122, 600, "Clock Town > Bomb Shop") });
  l("puesto_comercial", "Puesto comercial", "Trading Post", "ciudad_reloj", "tienda", 910, 540, { padre: "reloj_oeste", ref: "Clock Town > West Clock Town", detalle: CT(186, 683, "Clock Town > Trading Post (night shift at 9 PM)") });
  l("tienda_curiosidades", "Tienda de curiosidades", "Curiosity Shop", "ciudad_reloj", "tienda", 910, 540, { padre: "reloj_oeste", ref: "Clock Town > West Clock Town", detalle: CT(255, 725, "Clock Town > Curiosity Shop (10 PM - 6 AM)") });
  l("oficina_postal", "Oficina postal", "Post Office", "ciudad_reloj", "edificio", 910, 540, { padre: "reloj_oeste", ref: "Clock Town > West Clock Town", detalle: CT(234, 334, "Clock Town > Post Office") });
  l("escuela_esgrima", "Escuela de esgrima", "Swordsman's School", "ciudad_reloj", "edificio", 910, 540, { padre: "reloj_oeste", ref: "Clock Town > West Clock Town", detalle: CT(174, 334, "Clock Town > Swordsman School") });
  l("banco", "Banco", "Clock Town Bank", "ciudad_reloj", "edificio", 910, 540, { padre: "reloj_oeste", ref: "Clock Town > West Clock Town", detalle: CT(274, 579, "Clock Town > Clock Town Bank") });
  l("loteria", "Tienda de lotería", "Lottery Shop", "ciudad_reloj", "tienda", 910, 540, { padre: "reloj_oeste", ref: "Clock Town > West Clock Town", detalle: CT(303, 541, "Clock Town > West Clock Town Lottery") });
  l("hermanas_rosa", "Hermanas Rosa (Ciudad Reloj Oeste)", "Rosa Sisters", "ciudad_reloj", "npc", 910, 540, { padre: "reloj_oeste", ref: "Clock Town > West Clock Town", detalle: CT(249, 489, "Clock Town > Rosa Sisters") });
  l("piscina_lavanderia", "Piscina de la lavandería", "Laundry Pool", "ciudad_reloj", "zona", 912, 571, { ref: "Clock Town > Laundry Pool", detalle: CT(263, 894, "Clock Town > Laundry Pool") });
  l("escondite_kafei", "Trastienda de la Tienda de curiosidades (escondite de Kafei)", "Curiosity Shop Backroom", "ciudad_reloj", "casa", 912, 571, { padre: "piscina_lavanderia", ref: "Clock Town > Laundry Pool", detalle: CT(152, 708, "Clock Town > Curiosity Shop Backroom") });

  // ---- Campo de Termina
  l("observatorio", "Observatorio Astral", "Astral Observatory", "campo_termina", "edificio", 1117, 594, { ref: "Termina Field > Astral Observatory" });
  l("campo_termina", "Campo de Termina", "Termina Field", "campo_termina", "zona", 880, 600, { sinMarcador: true });
  l("roca_kamaro", "Roca de Kamaro (Campo norte)", "Kamaro's rock", "campo_termina", "npc", 892, 497, { ref: "Termina Field > Kamaro" });
  l("gruta_dodongo", "Gruta de los Dodongos", "Dodongo Grotto", "campo_termina", "cueva", 879, 509, { ref: "Termina Field > Dodongo Grotto" });
  l("gruta_peahat", "Gruta del Peahat", "Peahat Grotto", "campo_termina", "cueva", 857, 629, { ref: "Termina Field > Peahat Grotto" });
  l("gruta_bio_baba", "Gruta de las Bio Babas", "Bio Baba Grotto", "campo_termina", "cueva", 800, 553, { ref: "Termina Field > Bio Baba Grotto" });
  l("gruta_deku_campo", "Gruta del Deku negociante (campo)", "Business Scrub Grotto", "campo_termina", "cueva", 1080, 590, { ref: "Termina Field > Business Scrub Grotto" });
  l("gruta_vacas_campo", "Gruta de las vacas (tronco hueco)", "Hollowed Log Grotto", "campo_termina", "cueva", 956, 655, { ref: "Termina Field > Hollowed Log Bombable Grotto" });
  l("gruta_chismosas_norte", "Gruta de las Piedras Chismosas (norte)", "Gossip Stones Grotto N", "campo_termina", "cueva", 982, 494, { ref: "Termina Field > Termina Gossip Stones" });
  l("gruta_chismosas_sur", "Gruta de las Piedras Chismosas (sur)", "Gossip Stones Grotto S", "campo_termina", "cueva", 904, 647, { ref: "Termina Field > Termina Gossip Stones" });
  l("gruta_chismosas_este", "Gruta de las Piedras Chismosas (este)", "Gossip Stones Grotto E", "campo_termina", "cueva", 1121, 578, { ref: "Termina Field > Termina Gossip Stones" });
  l("gruta_chismosas_oeste", "Gruta de las Piedras Chismosas (oeste)", "Gossip Stones Grotto W", "campo_termina", "cueva", 866, 529, { ref: "Termina Field > Termina Gossip Stones" });

  // ---- Camino de la Leche / Rancho Romani
  l("camino_leche", "Camino de la Leche (roca)", "Milk Road", "rancho_romani", "zona", 818, 670, { ref: "Romani Ranch > Tingle Milk Road", buho: true });
  l("pista_gorman", "Pista de los hermanos Gorman", "Gorman Track", "rancho_romani", "edificio", 832, 695, { ref: "Romani Ranch > Gorman Track" });
  l("rancho_romani", "Rancho Romani", "Romani Ranch", "rancho_romani", "zona", 753, 649, { ref: "Romani Ranch > Romani Ranch Outside" });
  l("granero_romani", "Granero y establo", "Ranch Barn", "rancho_romani", "edificio", 747, 625, { ref: "Romani Ranch > Romani Ranch Barn" });
  l("gallinero", "Gallinero (Cucco Shack)", "Cucco Shack", "rancho_romani", "edificio", 677, 638, { ref: "Romani Ranch > Cucco Shack" });
  l("carrera_perros", "Hipódromo de perros de Mamamu Yan", "Doggy Racetrack", "rancho_romani", "edificio", 669, 664, { ref: "Romani Ranch > Mamamu Yan's Doggy Racetrack" });

  // ---- Pantano del Sur
  l("camino_pantano", "Camino al Pantano del Sur", "Road to Southern Swamp", "pantano_sur", "zona", 976, 695, { ref: "Southern Swamp > Road to Swamp" });
  l("arbol_camino_pantano", "Árbol del camino al pantano", "Road to Swamp tree", "pantano_sur", "punto", 976, 695, { padre: "camino_pantano", ref: "Southern Swamp > Road to Swamp" });
  l("galeria_tiro_pantano", "Galería de tiro del pantano", "Swamp Shooting Gallery", "pantano_sur", "tienda", 1068, 702, { ref: "Southern Swamp > Swamp Shooting Gallery" });
  l("centro_turistico", "Centro turístico del pantano", "Swamp Tourist Center", "pantano_sur", "edificio", 979, 771, { ref: "Southern Swamp > Swamp Tourist Center", buho: true });
  l("deku_negociante_pantano", "Deku negociante del pantano", "Swamp Business Scrub", "pantano_sur", "npc", 998, 762, { ref: "Southern Swamp > Swamp Business Scrub" });
  l("tienda_pociones", "Tienda de pociones de las brujas", "Magic Hags' Potion Shop", "pantano_sur", "tienda", 1177, 751, { ref: "Southern Swamp > Witch Shop" });
  l("bosque_misterioso", "Bosque Misterioso", "Woods of Mystery", "pantano_sur", "zona", 1172, 717, { ref: "Southern Swamp > Woods of Mystery Day 2 Grotto", detalle: { mapa: "woods_of_mystery", x: 461, y: 461, ref: "Southern Swamp > Woods of Mystery Day 2 Grotto" } });
  l("koume_bosque", "Koume herida (fondo del Bosque Misterioso)", "Koume in the Woods", "pantano_sur", "npc", 1213, 723, { ref: "Southern Swamp > Kotake Item", detalle: { mapa: "woods_of_mystery", x: 374, y: 198, ref: "Southern Swamp > Kotake Item" } });
  l("palacio_deku", "Palacio Deku", "Deku Palace", "pantano_sur", "edificio", 850, 967, { ref: "Southern Swamp > Deku King's Chamber" });
  l("jardin_palacio_deku", "Jardín interior del Palacio Deku", "Deku Palace Gardens", "pantano_sur", "zona", 879, 982, { ref: "Southern Swamp > Left Inner Palace Garden" });
  l("gruta_judias", "Gruta del vendedor de judías", "Bean Seller Grotto", "pantano_sur", "cueva", 831, 943, { ref: "Southern Swamp > Deku Palace Bean Grotto" });
  l("losa_cancion_vuelo", "Losa de Kaepora Gaebora (Canción del vuelo)", "Song of Soaring Tablet", "pantano_sur", "punto", 953, 858, { ref: "Southern Swamp > Southern Swamp Song Tablet" });
  l("santuario_deku", "Santuario Deku", "Deku Shrine", "pantano_sur", "cueva", 885, 1018, { ref: "Southern Swamp > Deku Shrine" });
  l("casa_aranas_pantano", "Casa de las Arañas del Pantano", "Swamp Spider House", "pantano_sur", "mazmorra", 921, 827, { ref: "Dungeons > Swamp Spider House", detalle: { mapa: "swamp_spider_house", x: 287, y: 1010, ref: "Swamp Spider House > Swamp Spider House Reward" } });

  // ---- Bosque Catarata
  l("bosque_catarata", "Bosque Catarata (plataforma del templo)", "Woodfall", "bosque_catarata", "zona", 1022, 784, { ref: "Southern Swamp > Woodfall", buho: true });
  l("fuente_hada_catarata", "Fuente de la Gran Hada (Bosque Catarata)", "Woodfall Great Fairy", "bosque_catarata", "cueva", 1022, 784, { padre: "bosque_catarata", ref: "Southern Swamp > Woodfall" });
  l("templo_bosque_catarata", "Templo del Bosque Catarata", "Woodfall Temple", "bosque_catarata", "mazmorra", 1052, 784, { ref: "Dungeons > Woodfall Temple", detalle: { mapa: "woodfall_temple", x: 826, y: 1100, ref: "Woodfall Temple > Entrance Chest" } });
  l("sala_dinolfos_catarata", "Templo del Bosque Catarata · sala del Dinolfos", "Woodfall Temple Dinolfos room", "bosque_catarata", "punto", 1052, 784, { padre: "templo_bosque_catarata", ref: "Dungeons > Woodfall Temple", detalle: { mapa: "woodfall_temple", x: 966, y: 1018, ref: "Woodfall Temple > Dinolfos Chest" } });
  l("jefe_odolwa", "Templo del Bosque Catarata · sala de Odolwa", "Odolwa's Lair", "bosque_catarata", "jefe", 1052, 784, { padre: "templo_bosque_catarata", ref: "Dungeons > Woodfall Temple", detalle: { mapa: "woodfall_temple", x: 722, y: 104, ref: "Woodfall Temple > Odolwa" } });

  // ---- Montaña
  l("camino_pueblo_montana", "Camino al Pueblo de la Montaña", "Path to Mountain Village", "pueblo_montana", "zona", 955, 420, { pend: true });
  l("pueblo_montana", "Pueblo de la Montaña", "Mountain Village", "pueblo_montana", "zona", 962, 344, { ref: "Snowhead > Mountain Village", buho: true });
  l("herreria", "Herrería de la Montaña", "Mountain Smithy", "pueblo_montana", "tienda", 983, 332, { ref: "Snowhead > Mountain Village Smithy" });
  l("tumba_darmani", "Tumba de Darmani", "Darmani's Grave", "pueblo_montana", "cueva", 991, 256, { ref: "Snowhead > Darmani Graveyard" });
  l("goron_hambriento", "Goron hambriento", "Hungry Goron", "pueblo_montana", "npc", 934, 326, { ref: "Snowhead > Hungry Goron" });
  l("camino_pico_nevado", "Camino al Pico Nevado", "Path to Snowhead", "pico_nevado", "zona", 931, 259, { ref: "Snowhead > Path to Snowhead" });
  l("pico_nevado", "Pico Nevado", "Snowhead", "pico_nevado", "zona", 956, 167, { ref: "Snowhead > Snowhead", buho: true });
  l("fuente_hada_pico", "Fuente de la Gran Hada (Pico Nevado)", "Snowhead Great Fairy", "pico_nevado", "cueva", 956, 167, { padre: "pico_nevado", ref: "Snowhead > Snowhead" });
  l("templo_pico_nevado", "Templo del Pico Nevado", "Snowhead Temple", "pico_nevado", "mazmorra", 959, 136, { ref: "Dungeons > Snowhead Temple", detalle: { mapa: "snowhead_temple", x: 692, y: 660, zona: true } });
  // Fase 3: primer Wizzrobe (Flechas de fuego). El pack exige Flechas de fuego para el
  // Wizzrobe superior (Llave del jefe) y no para el inferior.
  l("sala_wizzrobe_nevado", "Templo del Pico Nevado · sala del Wizzrobe", "Snowhead Temple Wizzrobe room", "pico_nevado", "punto", 959, 136, { padre: "templo_pico_nevado", ref: "Dungeons > Snowhead Temple", detalle: { mapa: "snowhead_temple", x: 845, y: 258, ref: "Snowhead Temple > Lower Wizzrobe Chest" } });
  l("jefe_goht", "Templo del Pico Nevado · sala de Goht", "Goht's Lair", "pico_nevado", "jefe", 959, 136, { padre: "templo_pico_nevado", ref: "Dungeons > Snowhead Temple", detalle: { mapa: "snowhead_temple", x: 1052, y: 1004, ref: "Snowhead Temple > Goht" } });
  l("islas_gemelas", "Islas Gemelas", "Twin Islands", "pueblo_montana", "zona", 1212, 215, { ref: "Snowhead > Twin Islands" });
  l("pista_goron", "Pista de carreras Goron", "Goron Racetrack", "pueblo_montana", "zona", 1157, 215, { ref: "Snowhead > Goron Racetrack" });
  l("aldea_goron", "Aldea Goron", "Goron Village", "pueblo_montana", "zona", 1390, 161, { ref: "Snowhead > Goron Village", buho: true });
  l("deku_negociante_goron", "Deku negociante de la Aldea Goron", "Goron Village Business Scrub", "pueblo_montana", "npc", 1390, 161, { padre: "aldea_goron", ref: "Snowhead > Goron Village" });
  l("santuario_goron", "Santuario Goron", "Goron Shrine", "pueblo_montana", "edificio", 1333, 164, { ref: "Snowhead > Goron Shrine" });
  l("cueva_lente", "Cueva de la Lente de la Verdad", "Lens of Truth Cave", "pueblo_montana", "cueva", 1511, 169, { ref: "Snowhead > Lens Cave" });
  l("goron_polvora", "Goron de los barriles de pólvora", "Powder Keg Goron", "pueblo_montana", "npc", 1342, 121, { ref: "Snowhead > Keg Goron" });

  // ---- Gran Bahía
  l("costa_gran_bahia", "Costa de la Gran Bahía", "Great Bay Coast", "costa_gran_bahia", "zona", 501, 594, { ref: "Great Bay > Great Bay Coast Beach" });
  l("cabana_pescador", "Cabaña del pescador", "Fisherman's Hut", "costa_gran_bahia", "casa", 544, 616, { ref: "Great Bay > Fisherman's Hut" });
  l("laboratorio_marino", "Laboratorio de investigación marina", "Marine Research Lab", "costa_gran_bahia", "edificio", 362, 587, { ref: "Great Bay > Research Lab", buho: true });
  l("isla_pescador", "Isla del pescador", "Fisherman Island", "costa_gran_bahia", "zona", 467, 491, { ref: "Great Bay > Fisherman Island" });
  l("pared_rocosa_bahia", "Pared rocosa de la costa (judía / espantapájaros)", "Great Bay Coast Rock Wall", "costa_gran_bahia", "punto", 559, 491, { ref: "Great Bay > Great Bay Coast Rock Wall" });
  l("fortaleza_pirata", "Fortaleza Pirata", "Pirates' Fortress", "costa_gran_bahia", "mazmorra", 522, 376, { ref: "Dungeons > Pirates' Fortress", detalle: { mapa: "pirates_fortress", x: 984, y: 785, zona: true } });
  // Fase 3: sala del trono / del líder (cofre del Gancho). Lógica del pack: exige arco o
  // burbuja Deku (derribar el panal), igual que el recorrido de la guía.
  l("sala_lider_pirata", "Fortaleza Pirata · sala del líder (cofre del Gancho)", "Pirates' Fortress Leader's Room", "costa_gran_bahia", "punto", 522, 376, { padre: "fortaleza_pirata", ref: "Dungeons > Pirates' Fortress", detalle: { mapa: "pirates_fortress", x: 271, y: 1172, ref: "Pirates' Fortress Moat > Leader's Room Chest" } });
  l("alcantarillas_pirata", "Fortaleza Pirata · alcantarillas (jaula)", "Pirates' Fortress Sewers", "costa_gran_bahia", "punto", 521, 423, { ref: "Dungeons > Pirates' Fortress Sewers", detalle: { mapa: "pirates_fortress", x: 1753, y: 243, ref: "Pirates' Fortress Moat > Cage HP" } });
  l("casa_aranas_oceano", "Casa de las Arañas del Océano", "Oceanside Spider House", "costa_gran_bahia", "mazmorra", 554, 599, { ref: "Dungeons > Ocean Spider House", detalle: { mapa: "ocean_spider_house", x: 469, y: 854, ref: "Ocean Spider House > Ocean Spider House Reward" } });
  l("chimenea_aranas_oceano", "Casa de las Arañas del Océano · chimenea", "Oceanside Spider House fireplace", "costa_gran_bahia", "punto", 554, 599, { padre: "casa_aranas_oceano", ref: "Dungeons > Ocean Spider House", detalle: { mapa: "ocean_spider_house", x: 1644, y: 515, ref: "Ocean Spider House > Coloured Mask Sequence HP" } });
  l("roca_pinaculo", "Roca del Pináculo", "Pinnacle Rock", "costa_gran_bahia", "zona", 204, 487, { ref: "Great Bay > Pinnacle Rock" });
  l("templo_gran_bahia", "Templo de la Gran Bahía", "Great Bay Temple", "templo_gran_bahia_r", "mazmorra", 162, 639, { ref: "Dungeons > Great Bay Temple", detalle: { mapa: "great_bay_temple", x: 373, y: 966, ref: "Great Bay Temple > Entrance Torches Chest SF" } });
  // Fase 3: sala de Wart (Flechas de hielo), tras la única puerta con llave del recorrido inicial.
  l("sala_wart", "Templo de la Gran Bahía · sala de Wart", "Great Bay Temple Wart room", "templo_gran_bahia_r", "punto", 162, 639, { padre: "templo_gran_bahia", ref: "Dungeons > Great Bay Temple", detalle: { mapa: "great_bay_temple", x: 81, y: 115, ref: "Great Bay Temple > Behind Locked Door Chest" } });
  l("jefe_gyorg", "Templo de la Gran Bahía · sala de Gyorg", "Gyorg's Lair", "templo_gran_bahia_r", "jefe", 162, 639, { padre: "templo_gran_bahia", ref: "Dungeons > Great Bay Temple", detalle: { mapa: "great_bay_temple", x: 994, y: 1156, ref: "Great Bay Temple > Boss Room" } });
  // Fase 3: el pack no tiene punto para la zona, pero sí para la gruta de Cabo Zora: se usa como ancla de la zona.
  l("cabo_zora", "Cabo Zora", "Zora Cape", "cabo_zora", "zona", 513, 759, { ref: "Great Bay > Zora Cape Grotto", buho: true });
  l("sala_zora", "Sala Zora", "Zora Hall", "cabo_zora", "edificio", 362, 762, { ref: "Great Bay > Zora Hall", detalle: { mapa: "zora_hall", x: 668, y: 356, ref: "Zora Hall > Hall Stage" } });
  l("cuarto_lulu", "Habitación de Lulu (Sala Zora)", "Lulu's Room", "cabo_zora", "casa", 362, 762, { padre: "sala_zora", ref: "Great Bay > Zora Hall", detalle: { mapa: "zora_hall", x: 429, y: 114, ref: "Zora Hall > Lulu's Room" } });
  l("cuarto_evan", "Habitación de Evan (Sala Zora)", "Evan's Room", "cabo_zora", "casa", 362, 762, { padre: "sala_zora", ref: "Great Bay > Zora Hall", detalle: { mapa: "zora_hall", x: 588, y: 30, ref: "Zora Hall > Evan's Room" } });
  l("cascada_castores", "Cascada de los hermanos castores", "Waterfall Rapids", "cabo_zora", "zona", 732, 768, { ref: "Great Bay > Waterfall Rapids" });
  l("estanque_like_like", "Estanque del Like Like", "Like Like Pool", "cabo_zora", "punto", 715, 740, { ref: "Great Bay > Like Like Pool" });
  l("fuente_hada_cabo", "Fuente de la Gran Hada (Cabo Zora)", "Great Bay Great Fairy", "cabo_zora", "cueva", 480, 833, { ref: "Great Bay > Great Bay Great Fairy Cave" });
  l("juego_vasijas_zora", "Juego de las vasijas (Cabo Zora)", "Zora Pot Game", "cabo_zora", "punto", 549, 697, { ref: "Great Bay > Zora Pot Game" });

  // ---- Ikana
  l("camino_ikana", "Camino a Ikana", "Road to Ikana", "canon_ikana", "zona", 1161, 537, { ref: "Ikana > Road to Ikana Pillar Chest" });
  l("soldado_piedra", "Soldado de piedra (Shiro)", "Stone Soldier", "canon_ikana", "npc", 1220, 556, { ref: "Ikana > Road to Ikana Stone Soldier" });
  l("cementerio_ikana", "Cementerio de Ikana", "Ikana Graveyard", "canon_ikana", "zona", 1239, 479, { ref: "Ikana > Lower Graveyard" });
  l("cementerio_alto", "Cementerio de Ikana (zona alta, Capitán Keeta)", "Upper Graveyard", "canon_ikana", "zona", 1264, 433, { ref: "Ikana > Upper Graveyard" });
  l("canon_ikana", "Cañón de Ikana", "Ikana Canyon", "canon_ikana", "zona", 1429, 495, { ref: "Ikana > Tingle Ikana Canyon", buho: true });
  l("cueva_manantial", "Cueva del manantial (Sharp)", "Spring Water Cave", "canon_ikana", "cueva", 1460, 455, { pend: true });
  l("casa_musica", "Casa de la caja de música", "Music Box House", "canon_ikana", "casa", 1488, 511, { ref: "Ikana > Music Box" });
  l("casa_espiritus", "Casa de los espíritus", "Spirit House", "canon_ikana", "casa", 1504, 484, { ref: "Ikana > Spirit House" });
  l("fuente_hada_ikana", "Fuente de la Gran Hada (Ikana)", "Ikana Great Fairy", "canon_ikana", "cueva", 1515, 531, { ref: "Ikana > Great Fairy House" });
  l("pozo_ikana", "Bajo el Pozo", "Beneath the Well", "canon_ikana", "mazmorra", 1443, 471, { ref: "Dungeons > Beneath the Well", detalle: { mapa: "beneath_the_well", x: 710, y: 640, zona: true } });
  l("pozo_cofre_final", "Bajo el Pozo · sala del cofre final", "Beneath the Well final room", "canon_ikana", "punto", 1443, 471, { padre: "pozo_ikana", ref: "Dungeons > Beneath the Well", detalle: { mapa: "beneath_the_well", x: 830, y: 480, ref: "Beneath the Well > Final Chest" } });
  l("castillo_ikana", "Castillo Antiguo de Ikana", "Ancient Castle of Ikana", "castillo_ikana_r", "mazmorra", 1472, 564, { ref: "Dungeons > Ikana Castle", detalle: { mapa: "ikana_castle", x: 1962, y: 365, ref: "Ikana Castle > King Song" } });
  l("tejado_castillo_ikana", "Castillo Antiguo de Ikana · tejado", "Ikana Castle roof", "castillo_ikana_r", "punto", 1472, 564, { padre: "castillo_ikana", ref: "Dungeons > Ikana Castle", detalle: { mapa: "ikana_castle", x: 792, y: 141, ref: "Ikana Castle > Pillar Freestanding Heart Piece" } });
  l("escondite_sakon", "Escondite de Sakon", "Sakon's Hideout", "canon_ikana", "cueva", 1405, 637, { ref: "Ikana > Near Thief's Hideout Entrance" });
  l("santuario_secreto", "Santuario Secreto", "Secret Shrine", "canon_ikana", "mazmorra", 1387, 473, { ref: "Dungeons > Secret Shrine", detalle: { mapa: "secret_shrine", x: 326, y: 217, ref: "Secret Shrine" } });
  l("torre_piedra", "Torre de Piedra", "Stone Tower", "torre_piedra_r", "zona", 1630, 525, { ref: "Ikana > Inverted Stone Tower", buho: true });
  l("templo_torre_piedra", "Templo de la Torre de Piedra", "Stone Tower Temple", "torre_piedra_r", "mazmorra", 1680, 500, { ref: "Dungeons > Stone Tower Temple", detalle: { mapa: "stone_tower_temple", x: 470, y: 836, ref: "Stone Tower Temple > Eastern Water Room Sun Block Chest" } });
  l("sala_maestro_garo", "Templo de la Torre de Piedra · Maestro Garo", "Stone Tower Temple Garo Master", "torre_piedra_r", "punto", 1680, 500, { padre: "templo_torre_piedra", ref: "Dungeons > Stone Tower Temple", detalle: { mapa: "stone_tower_temple", x: 305, y: 253, ref: "Stone Tower Temple > Garo Master Chest" } });
  l("templo_torre_invertida", "Templo de la Torre de Piedra invertida", "Inverted Stone Tower Temple", "torre_piedra_r", "mazmorra", 1680, 525, { ref: "Dungeons > Inverted Stone Tower Temple", detalle: { mapa: "stone_tower_temple", x: 1103, y: 848, ref: "Inverted Stone Tower Temple > Entrance Room Sun Face Chest" } });
  l("sala_eyegore_invertida", "Torre de Piedra invertida · sala del Eyegore", "Inverted Stone Tower Temple Eyegore room", "torre_piedra_r", "punto", 1680, 525, { padre: "templo_torre_invertida", ref: "Dungeons > Inverted Stone Tower Temple", detalle: { mapa: "stone_tower_temple", x: 1103, y: 692, ref: "Inverted Stone Tower Temple > Eyegore Chest" } });
  l("jefe_twinmold", "Torre de Piedra invertida · sala de Twinmold", "Twinmold's Lair", "torre_piedra_r", "jefe", 1680, 525, { padre: "templo_torre_invertida", ref: "Dungeons > Inverted Stone Tower Temple", detalle: { mapa: "stone_tower_temple", x: 1099, y: 255, ref: "Inverted Stone Tower Temple > Boss Room" } });

  // ---- Luna
  l("luna", "La Luna", "The Moon", "luna_r", "mazmorra", 260, 210, { ref: "Inside the Moon > The Moon", detalle: { mapa: "moon", x: 1032, y: 727, ref: "Inside the Moon > The Moon" } });
  l("luna_prueba_deku", "Luna · Prueba de Odolwa (Deku)", "Moon Deku Trial", "luna_r", "punto", 260, 240, { ref: "Inside the Moon > Deku Trial", detalle: { mapa: "moon", x: 415, y: 139, ref: "Inside the Moon > Deku Trial" } });
  l("luna_prueba_goron", "Luna · Prueba de Goht (Goron)", "Moon Goron Trial", "luna_r", "punto", 260, 180, { ref: "Inside the Moon > Goron Trial", detalle: { mapa: "moon", x: 646, y: 145, ref: "Inside the Moon > Goron Trial" } });
  l("luna_prueba_zora", "Luna · Prueba de Gyorg (Zora)", "Moon Zora Trial", "luna_r", "punto", 230, 210, { ref: "Inside the Moon > Zora Trial", detalle: { mapa: "moon", x: 1221, y: 207, ref: "Inside the Moon > Zora Trial" } });
  l("luna_prueba_link", "Luna · Prueba de Twinmold (Link)", "Moon Link Trial", "luna_r", "punto", 290, 210, { ref: "Inside the Moon > Link Trial", detalle: { mapa: "moon", x: 1560, y: 201, ref: "Inside the Moon > Heart Piece Room" } });

  /*
   * REGISTRO DE CORRECCIONES DE COORDENADAS (fase 2, 2026-12-14)
   * antes → después, mapa, referencia y estado. Se muestra en Configuración.
   */
  const REGISTRO_COORDENADAS = [
    ["deku_negociante_reloj", "952,574", "957,578", "termina", "Clock Town > South Clock Town", "verificado"],
    ["plataforma_torre_reloj", "960,527", "957,578", "termina", "Clock Town > South Clock Town (Freestanding Heart Piece)", "verificado"],
    ["buzon_reloj", "948,570", "957,578", "termina", "Clock Town > South Clock Town", "verificado"],
    ["estatua_buho_reloj", "962,575", "957,578", "termina", "Clock Town > South Clock Town", "verificado"],
    ["estatua_buho_reloj (plano)", "640,690 (pendiente)", "491,436", "clock_town", "Icono del búho dibujado en la imagen del plano clock_town.png (sin punto en el pack)", "plano"],
    ["fuente_hada_reloj", "925,508", "934,513", "termina", "Clock Town > North Clock Town (Great Fairy Reward)", "verificado"],
    ["parque_deku", "928,516", "934,513", "termina", "Clock Town > North Clock Town (Deku Playground)", "verificado"],
    ["arbol_norte", "948,507", "934,513", "termina", "Clock Town > North Clock Town (Tree Heart Piece)", "verificado"],
    ["arbustos_keaton", "951,503", "934,513", "termina", "Clock Town > North Clock Town (Keaton Quiz)", "verificado"],
    ["puesto_tingle_reloj", "944,506", "934,513", "termina", "Clock Town > North Clock Town (Tingle)", "verificado"],
    ["bomberos_norte", "938,510", "934,513", "termina", "Clock Town > North Clock Town (Bombers)", "verificado"],
    ["anciana_bombas_norte", "943,515", "934,513", "termina", "Clock Town > North Clock Town (Save Old Lady)", "verificado"],
    ["escondite_bomberos", "1006,535", "999,544", "termina", "Clock Town > East Clock Town (Bomber's Hideout Chest)", "verificado"],
    ["residencia_alcalde", "991,528", "999,544", "termina", "Clock Town > East Clock Town (Mayor's Wife)", "verificado"],
    ["posada_olla", "985,540", "999,544", "termina", "Clock Town > East Clock Town (Stock Pot Inn)", "verificado"],
    ["bar_leche", "996,545", "999,544", "termina", "Clock Town > East Clock Town (Milk Bar)", "verificado"],
    ["galeria_tiro_reloj", "996,556", "999,544", "termina", "Clock Town > East Clock Town (Shooting Gallery)", "verificado"],
    ["juego_honey_darling", "1004,551", "999,544", "termina", "Clock Town > East Clock Town (Honey and Darling)", "verificado"],
    ["juego_cofres", "989,553", "999,544", "termina", "Clock Town > East Clock Town (Treasure Game)", "verificado"],
    ["tienda_bombas", "904,545", "910,540", "termina", "Clock Town > West Clock Town (Bomb Shop)", "verificado"],
    ["puesto_comercial", "906,549", "910,540", "termina", "Clock Town > West Clock Town (Trading Post)", "verificado"],
    ["tienda_curiosidades", "910,553", "910,540", "termina", "Clock Town > West Clock Town (Curiosity Shop)", "verificado"],
    ["oficina_postal", "914,530", "910,540", "termina", "Clock Town > West Clock Town (Postman)", "verificado"],
    ["escuela_esgrima", "908,531", "910,540", "termina", "Clock Town > West Clock Town (Swordsman School)", "verificado"],
    ["banco", "914,546", "910,540", "termina", "Clock Town > West Clock Town (Bank)", "verificado"],
    ["loteria", "917,543", "910,540", "termina", "Clock Town > West Clock Town (Lottery)", "verificado"],
    ["hermanas_rosa", "912,538", "910,540", "termina", "Clock Town > West Clock Town (Rosa Sisters)", "verificado"],
    ["escondite_kafei", "907,560", "912,571", "termina", "Clock Town > Laundry Pool (Kafei's Request)", "verificado"],
    ["arbol_camino_pantano", "976,690", "976,695", "termina", "Southern Swamp > Road to Swamp (Tree HP)", "verificado"],
    ["bosque_misterioso", "1190,722", "1172,717", "termina", "Southern Swamp > Woods of Mystery Day 2 Grotto", "verificado"],
    ["bosque_misterioso", "374,198", "461,461", "woods_of_mystery", "Southern Swamp > Woods of Mystery Day 2 Grotto", "verificado"],
    ["fuente_hada_catarata", "1030,770", "1022,784", "termina", "Southern Swamp > Woodfall (Great Fairy Reward)", "verificado"],
    ["templo_bosque_catarata", "608,624", "826,1100", "woodfall_temple", "Woodfall Temple > Entrance Chest", "verificado"],
    ["deku_negociante_goron", "1400,175", "1390,161", "termina", "Snowhead > Goron Village (Deed Trade, Scrub Purchase)", "verificado"],
    ["casa_aranas_pantano", "680,620", "287,1010", "swamp_spider_house", "Swamp Spider House > Swamp Spider House Reward", "verificado"],
    ["casa_aranas_oceano", "880,460", "469,854", "ocean_spider_house", "Ocean Spider House > Ocean Spider House Reward", "verificado"],
    ["templo_gran_bahia", "625,644", "373,966", "great_bay_temple", "Great Bay Temple > Entrance Torches Chest SF", "verificado"],
    ["torre_piedra", "1630,500", "1630,525", "termina", "Ikana > Inverted Stone Tower", "verificado"],
    ["templo_torre_invertida", "1680,528", "1680,525", "termina", "Dungeons > Inverted Stone Tower Temple", "verificado"],
    ["templo_torre_piedra", "836,780", "470,836", "stone_tower_temple", "Stone Tower Temple > Eastern Water Room Sun Block Chest", "verificado"],
    ["templo_torre_invertida", "836,780", "1103,848", "stone_tower_temple", "Inverted Stone Tower Temple > Entrance Room Sun Face Chest", "verificado"],
    ["corazon_fortaleza_pirata", "fortaleza_pirata 522,376", "alcantarillas_pirata 521,423 / plano 1753,243", "termina + pirates_fortress", "Pirates' Fortress Sewers > Cage HP", "verificado"],
    ["corazon_castillo_ikana", "plano 1962,365", "tejado_castillo_ikana · plano 792,141", "ikana_castle", "Ikana Castle > Pillar Freestanding Heart Piece", "verificado"],
    ["corazon_casa_aranas_oceano", "plano 880,460", "chimenea_aranas_oceano · plano 1644,515", "ocean_spider_house", "Ocean Spider House > Coloured Mask Sequence HP", "verificado"],
    ["arco", "plano 608,624", "sala_dinolfos_catarata · plano 966,1018", "woodfall_temple", "Woodfall Temple > Dinolfos Chest + guía (Woodfall Temple)", "verificado"],
    ["juramento_orden", "plano 608,624", "jefe_odolwa · plano 722,104", "woodfall_temple", "Woodfall Temple > Odolwa", "verificado"],
    ["flechas_luz", "plano 836,780", "sala_maestro_garo · plano 305,253", "stone_tower_temple", "Stone Tower Temple > Garo Master Chest + guía", "verificado"],
    ["mascara_gigante", "plano 836,780", "sala_eyegore_invertida · plano 1103,692", "stone_tower_temple", "Inverted Stone Tower Temple > Eyegore Chest + guía de máscaras", "verificado"],
    ["ocarina_tiempo / cancion_tiempo", "plataforma 960,527 / plano 553,536", "cima_torre_reloj 957,530 / plano 553,440", "termina + clock_town", "Clock Town > Clock Tower (Top of Clock Tower)", "verificado"],
    ["escudo_espejo", "plano 710,640", "pozo_cofre_final · plano 830,480", "beneath_the_well", "Beneath the Well > Final Chest", "verificado"],
    ["defender_ellos / botella_leche", "granero_romani 747,625", "rancho_romani 753,649", "termina", "Romani Ranch > Romani Ranch Outside (Aliens)", "verificado"],
    ["camino_pueblo_montana", "955,420", "955,420", "termina", "Sin punto en el pack; la ilustración de Termina no tiene escala fiable para fijarlo (revisado en el cierre)", "pendiente"],
    ["cabo_zora", "600,735", "513,759", "termina", "Great Bay > Zora Cape Grotto (punto del pack dentro de la zona)", "pack"],
    ["cueva_manantial", "1460,455", "1460,455", "termina", "Sin punto en el pack; la ilustración de Termina no tiene escala fiable para fijarlo (revisado en el cierre)", "pendiente"],
    // ---- Fase 3
    ["flechas_fuego", "templo_pico_nevado (entrada)", "sala_wizzrobe_nevado · plano 845,258", "snowhead_temple", "Snowhead Temple > Lower Wizzrobe Chest + guía (primer Wizzrobe) + lógica del pack", "pack + guía"],
    ["flechas_hielo", "templo_gran_bahia (entrada)", "sala_wart · plano 81,115", "great_bay_temple", "Great Bay Temple > Behind Locked Door Chest + recorrido de la guía hasta Wart (deducido)", "deducido"],
    ["garfio", "fortaleza_pirata (zona)", "sala_lider_pirata · plano 271,1172", "pirates_fortress", "Pirates' Fortress > Leader's Room Chest + guía (panal y sala del trono) + lógica del pack", "pack + guía"]
  ].map(function (r) {
    // Nivel de verificación: "pack" = coincide con un punto de PopTracker (no prueba que sea
    // exacto en el juego); "pack + guía" = además lo confirma el texto de la guía.
    const estado = r[5] === "verificado" ? (/guía/.test(r[4]) ? "pack + guía" : "pack") : r[5];
    return { lugar: r[0], antes: r[1], despues: r[2], mapa: r[3], referencia: r[4], estado: estado };
  });

  window.TERMINA = window.TERMINA || {};
  window.TERMINA.MAPAS = MAPAS;
  window.TERMINA.REGIONES = REGIONES;
  window.TERMINA.LUGARES = LUGARES;
  window.TERMINA.REGISTRO_COORDENADAS = REGISTRO_COORDENADAS;
})();
