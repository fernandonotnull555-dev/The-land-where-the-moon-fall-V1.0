/*
 * BASE DE DATOS DE ELEMENTOS Y DEPENDENCIAS
 * -------------------------------------------------------------------------
 * Cada nodo tiene un id único y puede ser:
 *   mascara | cancion | corazon | botella | mejora | objeto | mazmorra | mision | evento
 * Campos:
 *   nombre / en / alias  -> nombres para el buscador (español, inglés y variantes)
 *   icono                -> ruta a un sprite del pack o de mm/
 *   lugar                -> id de LUGARES donde se obtiene
 *   npcs                 -> ids de NPCS implicados
 *   cuando               -> { d:[días], de:"HH:MM", a:"HH:MM", t:"texto" } (a < de = cruza medianoche)
 *   req                  -> requisitos (ids de otros nodos). TODOS son necesarios.
 *   alt                  -> métodos alternativos [{ nombre, req, pasos, nota }]
 *   pasos                -> secuencia de acciones [{ l: lugar, t: texto, c: cuándo }]
 *   temporal             -> se pierde al tocar la Canción del tiempo (objetos de intercambio, eventos)
 *   ciclo                -> toda la cadena debe hacerse en el mismo ciclo de 3 días
 *   verif                -> true (confirmado en la guía local) | "parcial" | false (pendiente)
 *   f                    -> fuentes (archivos de guia_texto/ o del pack)
 * Los textos se resumieron a partir de guia_texto/ (guía de la versión N64).
 * Lo que puede diferir en la versión 3DS se marca en "nota".
 */
(function () {
  "use strict";

  const PK = "./Majoras-Mask-AP-PopTracker-Pack-cube/images/";
  const M = PK + "masks/", I = PK + "items/", E = PK + "equipment/", C = PK + "characters/", IC = PK + "icons/";

  const NPCS = {
    vendedor_mascaras: { nombre: "Vendedor de Máscaras Felices", img: C + "happy_mask_salesman.png" },
    skull_kid: { nombre: "Skull Kid" },
    gran_hada: { nombre: "Gran Hada" },
    jim: { nombre: "Jim (líder de los Bomberos)", img: C + "bombers.png" },
    astronomo: { nombre: "Shikashi (astrónomo)" },
    deku_negociante: { nombre: "Deku negociante", img: C + "scrub_merchant.png" },
    guru_guru: { nombre: "Guru-Guru", img: C + "guru_guru.png" },
    anciana_bombas: { nombre: "Anciana de la tienda de bombas", img: C + "bomb_shop_lady.png" },
    sakon: { nombre: "Sakon (ladrón)" },
    madame_aroma: { nombre: "Madame Aroma", img: C + "madame_aroma.png" },
    anju: { nombre: "Anju", img: C + "anju.png" },
    kafei: { nombre: "Kafei", img: C + "kafei.png" },
    abuela_anju: { nombre: "Abuela de Anju", img: C + "anjus_grandmother.png" },
    cartero: { nombre: "Cartero", img: C + "postman.png" },
    dueno_curiosidades: { nombre: "Dueño de la Tienda de curiosidades", img: C + "curiosity_shop_man.png" },
    alcalde: { nombre: "Alcalde Dotour", img: C + "mayor_dotour.png" },
    hermanas_rosa: { nombre: "Hermanas Rosa", img: C + "rosa_sisters.png" },
    kamaro: { nombre: "Kamaro", img: C + "kamaro.png" },
    keaton: { nombre: "Keaton" },
    honey_darling: { nombre: "Honey y Darling", img: C + "honey_darling.png" },
    romani: { nombre: "Romani", img: C + "romani.png" },
    cremia: { nombre: "Cremia", img: C + "cremia.png" },
    grog: { nombre: "Grog (gallinero)", img: C + "grog.png" },
    gorman: { nombre: "Gorman", img: C + "gorman.png" },
    hermanos_gorman: { nombre: "Hermanos Gorman", img: C + "gorman_brothers.png" },
    kotake: { nombre: "Kotake" },
    koume: { nombre: "Koume" },
    mono: { nombre: "Mono del Palacio Deku" },
    rey_deku: { nombre: "Rey Deku" },
    mayordomo_deku: { nombre: "Mayordomo Deku", img: C + "butler.png" },
    vendedor_judias: { nombre: "Vendedor de judías", img: C + "bean_seller.png" },
    kaepora: { nombre: "Kaepora Gaebora (búho)" },
    darmani: { nombre: "Darmani (espíritu Goron)" },
    anciano_goron: { nombre: "Anciano Goron", img: C + "elder_goron.png" },
    bebe_goron: { nombre: "Hijo del Anciano Goron" },
    goron_hambriento: { nombre: "Goron hambriento" },
    medigoron: { nombre: "Goron de los barriles de pólvora" },
    herrero: { nombre: "Herreros de la Montaña (Zubora y Gabora)" },
    mikau: { nombre: "Mikau", img: C + "zora.png" },
    pescador: { nombre: "Pescador de la costa" },
    lulu: { nombre: "Lulu" },
    evan: { nombre: "Evan", img: C + "zora_piano.png" },
    castores: { nombre: "Hermanos castores" },
    shiro: { nombre: "Shiro (soldado invisible)", img: C + "shiro.png" },
    capitan_keeta: { nombre: "Capitán Keeta" },
    flat: { nombre: "Flat (fantasma compositor)" },
    sharp: { nombre: "Sharp (fantasma compositor)" },
    pamela: { nombre: "Pamela y su padre" },
    dampe: { nombre: "Dampé", img: C + "dampe.png" },
    igos: { nombre: "Igos du Ikana" },
    nino_luna: { nombre: "Niños de la Luna" },
    toto: { nombre: "Toto (Bar Lácteo)", img: C + "toto.png" },
    mano_bano: { nombre: "Mano del baño", img: C + "toilet_hand.png" },
    poe_coleccionista: { nombre: "Coleccionista de Poes", img: C + "soulkeeper.png" },
    espantapajaros: { nombre: "Espantapájaros" },
    tingle: { nombre: "Tingle", img: C + "Tinlge.jpeg" },
    escultula: { nombre: "Familia maldita de las Skulltulas" }
  };

  const D = {};
  function n(id, o) { o.id = id; D[id] = o; }
  function p(l, t, c) { return c ? { l: l, t: t, c: c } : { l: l, t: t }; }
  const HP = E + "heart_piece.png";
  const F = {
    masks: "Masks", hp: "Heart_Pieces", items: "Items_and_Equipment", prologo: "Prologue", reloj: "Clock_Town",
    pantano: "Southern_Swamp", norte: "Northern_Peak", bahia: "Great_Bay_Coast", ikana: "Ikana_Canyon",
    anju: "Link_the_Matchmaker", ellos: "_Them_", bomberos: "Join_the_Bombers_Gang", skull: "Skulltula_houses",
    gorman: "Gorman_and_His_Tale_of_Woe", cucco: "Cucco_", soldado: "Stone_Cold_Soldier", kamaro: "Dancing_Spirit",
    guru: "The_Sadness_of_Guru_Guru", toilet: "Toilet_Paper_", boom: "DA_BOOM", sueno: "Don_t_Fall_Asleep_",
    caballos: "Horse_Racers", luna: "Majora_s_Mask", tbt: "Woodfall_Temple", tpn: "Snowhead_Temple",
    tgb: "Great_Bay_Temple", ttp: "Stone_Tower_Temple", jefes: "Bosses", pack: "PACK"
  };

  /* ===================================================================
   * PRÓLOGO Y BASE
   * =================================================================== */
  n("magia", {
    tipo: "mejora", nombre: "Poder mágico", en: "Magic Power", alias: ["magia", "burbujas deku", "magic meter"],
    icono: E + "magic1.png", lugar: "fuente_hada_reloj", npcs: ["gran_hada"],
    desc: "La Gran Hada de Ciudad Reloj concede el poder mágico. En forma Deku permite disparar burbujas.",
    req: [],
    pasos: [
      p("torre_reloj", "Tras el prólogo apareces en forma Deku dentro de la Torre del Reloj. Sal a Ciudad Reloj Sur.", "Día 1 · 6:00"),
      p("piscina_lavanderia", "Atrapa el hada extraviada: de día está en la Piscina de la lavandería (de noche flota junto a la Tienda del juego del cofre, en Ciudad Reloj Este).", "Día: lavandería · Noche: Ciudad Reloj Este"),
      p("fuente_hada_reloj", "Llévala a la Fuente de la Gran Hada de Ciudad Reloj Norte. Si llegas como Deku recibes el poder mágico.")
    ],
    recompensa: "Poder mágico (burbujas Deku)", verif: true, f: [F.prologo]
  });

  n("codigo_bomberos", {
    tipo: "evento", persistente: true, nombre: "Código secreto de los Bomberos", en: "Bombers' secret code",
    alias: ["contraseña bomberos", "bombers code", "escondite bomberos"],
    icono: C + "bombers.png", lugar: "bomberos_norte", npcs: ["jim"],
    desc: "Ganar el escondite de los Bomberos en forma Deku revela el código (aleatorio en cada partida) que abre el camino al Observatorio Astral.",
    req: ["magia"],
    cuando: { d: [1, 2], t: "Antes del amanecer del día siguiente a aceptar el juego" },
    pasos: [
      p("bomberos_norte", "Revienta con una burbuja el globo con la cara de Skull Kid que intenta derribar Jim y habla con él."),
      p("reloj_norte", "Acepta el juego del escondite: atrapa a los cinco Bomberos (2 en Ciudad Reloj Norte, 1 en el Oeste, 2 en el Este) antes de la mañana siguiente."),
      p("bomberos_norte", "Al ser Deku no puedes unirte, pero te dicen el código secreto. Apúntalo: es distinto en cada partida.")
    ],
    recompensa: "Código del escondite (se recuerda en todos los ciclos)", verif: true, f: [F.prologo, F.bomberos]
  });

  n("lagrima_luna", {
    tipo: "objeto", temporal: true, nombre: "Lágrima de la Luna", en: "Moon's Tear", alias: ["moon tear", "lagrima"],
    icono: I + "moon_tear.png", lugar: "observatorio", npcs: ["astronomo"],
    desc: "Un fragmento que cae de la Luna junto al Observatorio Astral. Objeto de intercambio: se pierde al volver al primer día.",
    req: ["codigo_bomberos"],
    pasos: [
      p("reloj_este", "En Ciudad Reloj Este, dile el código al Bombero de pañuelo amarillo para entrar al pasadizo."),
      p("escondite_bomberos", "Recorre el alcantarillado (cuidado con la Skulltula) y revienta el globo que bloquea la escalera."),
      p("observatorio", "Habla con el astrónomo y mira por el telescopio hacia la cima de la Torre del Reloj."),
      p("observatorio", "Sal por la puerta del observatorio y recoge la Lágrima de la Luna en el cráter.")
    ],
    recompensa: "Lágrima de la Luna", verif: true, f: [F.prologo]
  });

  n("titulo_tierra", {
    tipo: "objeto", temporal: true, nombre: "Título de propiedad de Ciudad Reloj", en: "Land Title Deed",
    alias: ["land title deed", "escritura", "titulo de propiedad"], icono: I + "land_deed.png",
    lugar: "deku_negociante_reloj", npcs: ["deku_negociante"],
    desc: "El Deku negociante de Ciudad Reloj Sur cambia su flor por la Lágrima de la Luna. Es el primer eslabón de la cadena de títulos.",
    req: ["lagrima_luna"],
    pasos: [p("deku_negociante_reloj", "Ve a la flor Deku amarilla de Ciudad Reloj Sur. Cuando aparezca el Deku negociante, muéstrale la Lágrima de la Luna.")],
    recompensa: "Título de propiedad + uso de la flor Deku", verif: true, f: [F.prologo, F.hp]
  });

  n("ocarina_tiempo", {
    tipo: "objeto", nombre: "Ocarina del Tiempo", en: "Ocarina of Time", alias: ["ocarina"], icono: I + "ocarina.png",
    lugar: "cima_torre_reloj", npcs: ["skull_kid"],
    cuando: { d: [3], de: "00:00", a: "06:00", t: "Medianoche del día 3 (noche final)" },
    desc: "Skull Kid robó la Ocarina. Se recupera en lo alto de la Torre del Reloj en la noche final del primer ciclo.",
    req: ["titulo_tierra"],
    pasos: [
      p("plataforma_torre_reloj", "La noche del día 3, a medianoche, usa la flor Deku de Ciudad Reloj Sur para llegar a la entrada de la Torre del Reloj y sube."),
      p("cima_torre_reloj", "Dispara una burbuja a Skull Kid para que suelte la Ocarina del Tiempo.", "Día 3 · 00:00–06:00")
    ],
    recompensa: "Ocarina del Tiempo", verif: true, f: [F.prologo]
  });

  n("cancion_tiempo", {
    tipo: "cancion", nombre: "Canción del tiempo", en: "Song of Time", alias: ["song of time", "tiempo"],
    icono: E + "song_time.png", lugar: "cima_torre_reloj",
    desc: "Devuelve al amanecer del primer día. Al recuperar la Ocarina, Link recuerda a Zelda enseñándole la canción.",
    req: ["ocarina_tiempo"],
    pasos: [
      p("cima_torre_reloj", "Tras recuperar la Ocarina se activa el recuerdo de Zelda y aprendes la Canción del tiempo."),
      p("cima_torre_reloj", "Tócala y acepta volver al amanecer del primer día.")
    ],
    recompensa: "Canción del tiempo", verif: true, f: [F.prologo]
  });

  n("cancion_curacion", {
    tipo: "cancion", nombre: "Canción de curación", en: "Song of Healing", alias: ["song of healing", "curacion", "forma humana"],
    icono: E + "song_healing.png", lugar: "torre_reloj", npcs: ["vendedor_mascaras"],
    desc: "El Vendedor de Máscaras Felices la enseña al devolverle la Ocarina. Cura almas atormentadas y crea máscaras.",
    req: ["cancion_tiempo"],
    pasos: [p("torre_reloj", "Al volver al día 1, habla con el Vendedor de Máscaras Felices dentro de la Torre del Reloj; te enseña la Canción de curación y recuperas la forma humana.", "Día 1 · 6:00")],
    recompensa: "Canción de curación y forma humana", verif: true, f: [F.prologo]
  });

  n("mascara_deku", {
    tipo: "mascara", nombre: "Máscara Deku", en: "Deku Mask", alias: ["deku"], icono: M + "deku_mask.png",
    lugar: "torre_reloj", npcs: ["vendedor_mascaras"],
    desc: "Transforma a Link en Deku: vuela con flores Deku, salta sobre el agua y toca las flautas Deku.",
    req: ["cancion_curacion"],
    pasos: [p("torre_reloj", "Al tocar la Canción de curación, la maldición se convierte en la Máscara Deku.")],
    recompensa: "Máscara Deku", verif: true, f: [F.masks, F.prologo]
  });

  /* ===================================================================
   * OBJETOS DE CIUDAD RELOJ
   * =================================================================== */
  n("cuaderno_bomberos", {
    tipo: "objeto", nombre: "Cuaderno de los Bomberos", en: "Bombers' Notebook", alias: ["bombers notebook", "cuaderno"],
    icono: E + "bombers_notebook.png", lugar: "bomberos_norte", npcs: ["jim"],
    cuando: { d: [1, 2], t: "Hasta la mañana siguiente a aceptar el juego" },
    desc: "Registra los horarios de los habitantes de Termina. Se obtiene al ganar el escondite de los Bomberos en forma humana.",
    req: ["cancion_curacion"],
    pasos: [
      p("bomberos_norte", "Revienta el globo de Jim (flecha o burbuja Deku) y habla con él en forma humana."),
      p("reloj_norte", "Atrapa a los cinco Bomberos por Ciudad Reloj antes del amanecer siguiente."),
      p("bomberos_norte", "Jim te admite en la banda y te entrega el Cuaderno de los Bomberos.")
    ],
    alt: [{ nombre: "Con el código ya conocido", req: ["codigo_bomberos", "cancion_curacion"], pasos: [p("reloj_este", "En forma humana, dile el código al Bombero de Ciudad Reloj Este y entra en el escondite; habla con Jim para recibir el cuaderno.")], nota: "La guía local menciona esta alternativa; confirma el detalle en tu versión." }],
    recompensa: "Cuaderno de los Bomberos", verif: "parcial", f: [F.reloj, F.bomberos]
  });

  n("rescatar_anciana_bombas", {
    tipo: "evento", temporal: true, nombre: "Salvar a la anciana del ladrón", en: "Stop the thief (Sakon)", alias: ["sakon", "ladron", "old lady"],
    icono: C + "bomb_shop_lady.png", lugar: "anciana_bombas_norte", npcs: ["anciana_bombas", "sakon"],
    cuando: { d: [1], de: "00:00", a: "00:30", t: "Noche del día 1 · hacia las 00:00–00:30" },
    desc: "La anciana de la tienda de bombas cruza Ciudad Reloj Norte con un saco; Sakon intenta robárselo.",
    req: ["cancion_curacion"],
    aviso: "Si salvas a la anciana, Sakon cambia su horario y la cadena de Anju y Kafei del día 3 (Máscara de Keaton y Máscara de los Enamorados) no funciona en ese ciclo.",
    pasos: [p("anciana_bombas_norte", "La primera noche, a medianoche, espera en Ciudad Reloj Norte. Golpea a Sakon con la espada para que suelte el saco (no uses flechas ni ataques a distancia).", "Día 1 · 00:00")],
    recompensa: "Máscara explosiva y Bolsa de bombas grande disponible en la tienda", verif: true, f: [F.masks, F.boom]
  });

  n("mascara_explosiva", {
    tipo: "mascara", nombre: "Máscara explosiva", en: "Blast Mask", alias: ["blast mask", "mascara bomba"], icono: M + "blast.png",
    lugar: "anciana_bombas_norte", npcs: ["anciana_bombas"], cuando: { d: [1], de: "00:00", a: "00:30", t: "Noche del día 1, medianoche" },
    desc: "Hace explotar a Link como una bomba (con recarga de unos 15 s).",
    req: ["rescatar_anciana_bombas"],
    pasos: [p("anciana_bombas_norte", "Tras recuperar el saco, habla con la anciana: te regala la Máscara explosiva.")],
    recompensa: "Máscara explosiva", verif: true, f: [F.masks]
  });

  n("bolsa_bombas", {
    tipo: "mejora", nombre: "Bolsa de bombas", en: "Bomb Bag", alias: ["bomb bag", "bombas"], icono: I + "bomb.png",
    lugar: "tienda_bombas", desc: "Permite llevar 20 bombas. Se compra en la tienda de bombas de Ciudad Reloj Oeste.",
    req: ["cancion_curacion"], pasos: [p("tienda_bombas", "Compra la Bolsa de bombas en la tienda de Ciudad Reloj Oeste (forma humana).")],
    recompensa: "Bolsa de bombas (20)", verif: true, nota: "El precio no figura en la guía local.", f: [F.items, F.norte]
  });

  n("bolsa_bombas_grande", {
    tipo: "mejora", nombre: "Bolsa de bombas grande", en: "Big Bomb Bag", alias: ["big bomb bag"], icono: I + "bomb.png",
    lugar: "tienda_bombas", npcs: ["anciana_bombas"],
    desc: "Amplía la capacidad de bombas. Se vende en la tienda de bombas si salvaste a la anciana de Sakon.",
    req: ["bolsa_bombas", "rescatar_anciana_bombas"],
    pasos: [p("tienda_bombas", "Tras salvar a la anciana, vuelve a la tienda de bombas del mismo ciclo y compra la Bolsa de bombas grande.")],
    alt: [{ nombre: "Comprarla al ladrón", req: ["bolsa_bombas"], pasos: [p("tienda_curiosidades", "Si NO salvaste a la anciana, la bolsa robada aparece a la venta en la Tienda de curiosidades la noche del día 3.", "Día 3 · noche")], nota: "Según la lista del pack (Curiosity Shop Night 3 Thief Stolen Item)." }],
    recompensa: "Bolsa de bombas grande", verif: "parcial", f: [F.boom, F.pack]
  });

  n("bolsa_bombas_gigante", {
    tipo: "mejora", nombre: "Bolsa de bombas gigante", en: "Biggest Bomb Bag", alias: ["biggest bomb bag"], icono: I + "bomb.png",
    lugar: "deku_negociante_goron", npcs: ["deku_negociante"],
    desc: "El Deku negociante de la Aldea Goron la cambia, en forma Goron, por la Bolsa grande y 200 rupias.",
    req: ["bolsa_bombas_grande", "mascara_goron"],
    pasos: [p("deku_negociante_goron", "En la Aldea Goron, habla como Goron con el Deku negociante y paga 200 rupias.")],
    recompensa: "Bolsa de bombas gigante", verif: true, f: [F.norte]
  });

  n("billetera_adulto", {
    tipo: "mejora", nombre: "Billetera de adulto", en: "Adult's Wallet", alias: ["adult wallet", "cartera"], icono: E + "wallet1.png",
    lugar: "banco", desc: "Al depositar 200 rupias en el banco de Ciudad Reloj Oeste. Las rupias del banco no se pierden al volver al día 1.",
    req: ["cancion_curacion"], pasos: [p("banco", "Deposita un total de 200 rupias en el banco.")],
    recompensa: "Billetera de adulto (200 rupias)", verif: "parcial", nota: "La guía local menciona el banco pero no el umbral; 200 rupias es el valor habitual. Pendiente de confirmar en 3DS.", f: [F.prologo, F.reloj]
  });

  n("billetera_gigante", {
    tipo: "mejora", nombre: "Billetera gigante", en: "Giant's Wallet", alias: ["giant wallet"], icono: E + "wallet2.png",
    lugar: "casa_aranas_oceano", npcs: ["escultula"],
    desc: "Recompensa por limpiar de Skulltulas doradas la Casa de las Arañas del Océano el día 1.",
    req: ["mascara_zora", "garfio", "bolsa_bombas"], ciclo: true,
    cuando: { d: [1], t: "Recoge las 30 fichas y habla con el hombre el día 1 para la billetera" },
    pasos: [
      p("casa_aranas_oceano", "Vuela la entrada y recorre la casa recogiendo las 30 fichas de Skulltula dorada (gancho imprescindible)."),
      p("casa_aranas_oceano", "Habla con el hombre liberado. Si lo haces el día 1 recibes la Billetera gigante (después solo rupias).", "Día 1")
    ],
    recompensa: "Billetera gigante (500 rupias)", verif: "parcial", nota: "La guía local indica completarla el día 1 para conseguir la billetera.", f: [F.skull, F.masks]
  });

  n("mascara_gran_hada", {
    tipo: "mascara", nombre: "Máscara de la Gran Hada", en: "Great Fairy's Mask", alias: ["great fairy mask", "mascara hada"],
    icono: M + "fairy_mask.png", lugar: "fuente_hada_reloj", npcs: ["gran_hada"],
    desc: "Atrae a las hadas extraviadas y brilla si queda alguna en la sala.",
    req: ["cancion_curacion"],
    pasos: [
      p("piscina_lavanderia", "Vuelve a capturar el hada extraviada de Ciudad Reloj (de día en la lavandería; de noche en Ciudad Reloj Este)."),
      p("fuente_hada_reloj", "Llévala a la Gran Hada en forma humana: te entrega su máscara.")
    ],
    recompensa: "Máscara de la Gran Hada", verif: true, f: [F.masks, F.prologo]
  });

  n("mascara_bremen", {
    tipo: "mascara", nombre: "Máscara de Bremen", en: "Bremen Mask", alias: ["bremen mask"], icono: M + "bremen.png",
    lugar: "piscina_lavanderia", npcs: ["guru_guru"], cuando: { d: [1, 2], de: "18:00", a: "06:00", t: "Noche del día 1 o 2" },
    desc: "Link marcha tocando una melodía y los animales pequeños le siguen.",
    req: ["cancion_curacion"],
    pasos: [p("piscina_lavanderia", "La noche del día 1 o 2, habla en forma humana con Guru-Guru, el músico de la lavandería.", "Noche · días 1–2")],
    recompensa: "Máscara de Bremen", verif: true, f: [F.masks, F.guru]
  });

  n("mascara_kafei", {
    tipo: "mascara", nombre: "Máscara de Kafei", en: "Kafei's Mask", alias: ["kafei mask"], icono: M + "kafei_mask.png",
    lugar: "residencia_alcalde", npcs: ["madame_aroma"], cuando: { d: [1, 2], de: "10:00", a: "20:00", t: "Desde las 10:00" },
    desc: "Madame Aroma te pide buscar a su hijo Kafei. Inicia la cadena de Anju y Kafei.",
    req: ["cancion_curacion"],
    pasos: [p("residencia_alcalde", "Desde las 10:00, entra en el ala oeste (derecha) de la residencia del alcalde y habla con Madame Aroma.", "Día 1 · 10:00")],
    recompensa: "Máscara de Kafei", verif: true, f: [F.masks, F.anju]
  });

  /* ---- Cadena de Anju y Kafei (mismo ciclo, ordenada cronológicamente) */
  n("llave_habitacion", {
    tipo: "objeto", temporal: true, nombre: "Llave de la habitación", en: "Room Key", alias: ["room key", "reserva posada"],
    icono: I + "room_key.png", lugar: "posada_olla", npcs: ["anju"], cuando: { d: [1], de: "13:45", a: "14:30", t: "Día 1 · 13:45–14:30" },
    desc: "Anju entrega la llave de la habitación reservada por un Goron. Permite entrar a la posada fuera de horario.",
    req: ["cancion_curacion"],
    pasos: [p("posada_olla", "Entre las 13:45 y las 14:30 del día 1, dile a Anju que tienes reserva.", "Día 1 · 13:45–14:30")],
    recompensa: "Llave de la habitación", verif: "parcial",
    nota: "Guía local: 13:45–14:30 (en la versión 3DS, como Goron). El pack amplía la ventana a 13:00–16:00; usa la de la guía.", f: [F.anju, F.pack]
  });

  n("anju_cita_cocina", {
    tipo: "evento", temporal: true, ciclo: true, nombre: "Concertar cita con Anju", en: "Anju meeting (Kafei's Mask)",
    icono: C + "anju.png", lugar: "posada_olla", npcs: ["anju", "cartero"], cuando: { d: [1], de: "14:00", a: "19:00", t: "Día 1 · 14:00–19:00" },
    desc: "Tras la visita del cartero, Anju reacciona a la Máscara de Kafei.",
    req: ["mascara_kafei"],
    pasos: [p("posada_olla", "A partir de las 14:00 del día 1, cuando el cartero se haya ido, ponte la Máscara de Kafei y habla con Anju: te cita en la cocina a las 23:30.", "Día 1 · 14:00–19:00")],
    verif: true, f: [F.anju]
  });

  n("carta_kafei", {
    tipo: "objeto", temporal: true, ciclo: true, nombre: "Carta para Kafei", en: "Letter to Kafei", alias: ["letter to kafei", "carta"],
    icono: I + "kafei_letter.png", lugar: "posada_olla", npcs: ["anju"], cuando: { d: [1], de: "23:30", a: "05:30", t: "Noche del día 1 · 23:30–5:30" },
    desc: "Anju escribe a Kafei y te pide echar la carta en un buzón.",
    req: ["anju_cita_cocina", "llave_habitacion"],
    pasos: [p("posada_olla", "Entre las 23:30 y las 5:30, entra (con la llave si está cerrada) y habla con Anju en la cocina.", "Noche día 1 · 23:30")],
    recompensa: "Carta para Kafei", verif: true, f: [F.anju]
  });

  n("entregar_carta_kafei", {
    tipo: "evento", temporal: true, ciclo: true, nombre: "Echar la carta en un buzón", en: "Mail the letter",
    icono: IC + "postbox.png", lugar: "buzon_reloj", req: ["carta_kafei"],
    pasos: [p("buzon_reloj", "Echa la Carta para Kafei en cualquier buzón de Ciudad Reloj antes de que acabe la noche del día 1.", "Noche día 1")],
    verif: true, f: [F.anju]
  });

  n("colgante_recuerdos", {
    tipo: "objeto", temporal: true, ciclo: true, nombre: "Colgante de los recuerdos", en: "Pendant of Memories", alias: ["pendant"],
    icono: I + "pendant.png", lugar: "escondite_kafei", npcs: ["kafei", "cartero"], cuando: { d: [2], de: "13:00", a: "15:00", t: "Día 2 · 13:00–15:00" },
    desc: "Kafei, convertido en niño, entrega su colgante para que Anju sepa que la sigue queriendo.",
    req: ["entregar_carta_kafei"],
    pasos: [
      p("piscina_lavanderia", "El día 2 entre las 13:00 y 15:00, espera en la lavandería a que el cartero entregue la carta en la puerta.", "Día 2 · 13:00"),
      p("escondite_kafei", "Entra por esa puerta, sube las escaleras y habla con Kafei.")
    ],
    recompensa: "Colgante de los recuerdos", verif: true, f: [F.anju]
  });

  n("entregar_colgante", {
    tipo: "evento", temporal: true, ciclo: true, nombre: "Entregar el colgante a Anju", en: "Give the pendant to Anju",
    icono: C + "anju.png", lugar: "posada_olla", npcs: ["anju"], cuando: { d: [2], de: "16:00", a: "20:00", t: "Día 2 · 16:00–20:00 (o día 3 · 6:00–12:00)" },
    req: ["colgante_recuerdos"],
    pasos: [p("posada_olla", "Dale el colgante a Anju el día 2 entre las 16:00 y 20:00 (también vale el día 3 de 6:00 a 12:00). Ella decide esperar a Kafei.", "Día 2 · 16:00–20:00")],
    verif: true, f: [F.anju]
  });

  n("mascara_keaton", {
    tipo: "mascara", temporal: false, nombre: "Máscara de Keaton", en: "Keaton Mask", alias: ["keaton mask", "zorro"], icono: M + "keaton.png",
    lugar: "escondite_kafei", npcs: ["dueno_curiosidades"], cuando: { d: [3], de: "13:00", a: "18:00", t: "Día 3 · 13:00–18:00" },
    desc: "El dueño de la Tienda de curiosidades te la entrega en nombre de Kafei, junto con la Entrega especial para mamá.",
    req: ["entregar_colgante"], ciclo: true,
    aviso: "No salves a la anciana de Sakon en este ciclo: si lo haces, Kafei no verá a Sakon y la cadena se rompe.",
    pasos: [p("escondite_kafei", "El día 3 entre las 13:00 y 18:00 vuelve al escondite de Kafei en la lavandería y habla con el dueño de la Tienda de curiosidades.", "Día 3 · 13:00–18:00")],
    recompensa: "Máscara de Keaton + Entrega especial para mamá", verif: true, f: [F.masks, F.anju]
  });

  n("entrega_especial", {
    tipo: "objeto", temporal: true, ciclo: true, nombre: "Entrega especial para mamá", en: "Special Delivery to Mama", alias: ["express mail", "priority mail", "carta para mama"],
    icono: I + "express.png", lugar: "escondite_kafei", npcs: ["dueno_curiosidades"], cuando: { d: [3], de: "13:00", a: "18:00", t: "Día 3 · 13:00–18:00" },
    req: ["mascara_keaton"],
    pasos: [p("escondite_kafei", "Se recibe junto con la Máscara de Keaton en el escondite de Kafei.")],
    recompensa: "Entrega especial para mamá", verif: true, f: [F.anju]
  });

  n("sombrero_cartero", {
    tipo: "mascara", nombre: "Sombrero del cartero", en: "Postman's Hat", alias: ["postman hat", "gorra cartero"], icono: M + "postman.png",
    lugar: "oficina_postal", npcs: ["cartero"], cuando: { d: [3], de: "18:00", a: "23:59", t: "Día 3 · desde las 18:00" },
    desc: "Permite abrir los buzones. El cartero te lo da tras entregar la carta urgente.",
    req: ["entrega_especial"], ciclo: true,
    pasos: [
      p("oficina_postal", "El día 3 a partir de las 18:00, dale la Entrega especial al cartero en la oficina postal.", "Día 3 · 18:00"),
      p("bar_leche", "Espera a que la entregue a Madame Aroma y habla con él cuando salga del Bar Lácteo: te da su sombrero.")
    ],
    alt: [{ nombre: "Ver también: Chateau Romani", req: ["entrega_especial"], pasos: [p("bar_leche", "Si en vez de dársela al cartero se la entregas tú a Madame Aroma, obtienes la botella de Chateau Romani (no el sombrero).", "Noche del día 3")], nota: "Ambas recompensas usan la misma carta: elige una por ciclo." }],
    recompensa: "Sombrero del cartero", verif: true, f: [F.masks, F.anju]
  });

  n("botella_madame_aroma", {
    tipo: "botella", nombre: "Botella (Chateau Romani de Madame Aroma)", en: "Bottle (Madame Aroma)", alias: ["chateau romani", "bottle madame aroma"],
    icono: I + "chateau_romani.png", lugar: "bar_leche", npcs: ["madame_aroma"], cuando: { d: [3], de: "18:00", a: "06:00", t: "Noche del día 3" },
    desc: "Madame Aroma recompensa la Entrega especial con una botella llena de Chateau Romani (magia infinita durante el ciclo).",
    req: ["entrega_especial", "mascara_romani"], ciclo: true,
    pasos: [p("bar_leche", "La noche del día 3, entra en el Bar Lácteo (necesitas la Máscara de Romani) y entrégale la carta a Madame Aroma.", "Noche día 3")],
    recompensa: "Botella con Chateau Romani", verif: true, nota: "Usa la misma carta que el Sombrero del cartero: no puedes conseguir ambas cosas en el mismo ciclo.", f: [F.anju, F.items]
  });

  n("subida_ikana", {
    tipo: "evento", persistente: true, nombre: "Subida al Cañón de Ikana", en: "Climb to Ikana Canyon", alias: ["camino a ikana", "ikana road", "escondite de sakon"],
    icono: M + "garo_mask.png", lugar: "camino_ikana",
    desc: "Tramo inicial del cañón: vallas con Epona, Máscara de Garo y gancho. Desde arriba ya se llega al escondite de Sakon y al Deku negociante.",
    req: ["epona", "mascara_garo", "garfio"],
    pasos: [
      p("camino_ikana", "Con Epona salta las vallas del Camino a Ikana."),
      p("cementerio_ikana", "Frente al gran acantilado ponte la Máscara de Garo: el espíritu hace aparecer un árbol. Usa el gancho para subir.")
    ],
    verif: true, f: [F.ikana, F.masks]
  });

  n("acceso_ikana", {
    tipo: "evento", persistente: true, nombre: "Acceso al Cañón de Ikana", en: "Reach Ikana Canyon", alias: ["ikana"],
    icono: M + "garo_mask.png", lugar: "canon_ikana",
    desc: "Para recorrer el cañón (río, casa de la música, castillo, Torre de Piedra) hay que cruzar el río congelando los Octoroks.",
    req: ["subida_ikana", "flechas_hielo"],
    pasos: [
      p("canon_ikana", "Congela los Octoroks del río con flechas de hielo para cruzar y sube con el gancho hasta la estatua del búho.")
    ],
    verif: true, f: [F.ikana]
  });

  n("mascara_pareja", {
    tipo: "mascara", nombre: "Máscara de los Enamorados", en: "Couple's Mask", alias: ["couples mask", "couple's mask", "mascara de los novios", "anju y kafei"],
    icono: M + "couples.png", lugar: "posada_olla", npcs: ["anju", "kafei", "sakon"], ciclo: true,
    cuando: { d: [3], de: "04:30", a: "06:00", t: "Final del día 3 · 4:30" },
    desc: "Recompensa de la misión más larga del juego: reunir a Anju y Kafei antes de la caída de la Luna.",
    req: ["entrega_especial", "subida_ikana"],
    aviso: "Toda la cadena debe completarse en un único ciclo y sin salvar a la anciana de Sakon.",
    pasos: [
      p("escondite_sakon", "El día 3 sobre las 18:00 llega antes que Sakon a su escondite en el Cañón de Ikana (junto al Deku negociante). Entra detrás de Kafei.", "Día 3 · 18:00–19:00"),
      p("escondite_sakon", "Alterna entre Kafei (bloques sobre interruptores azules) y Link (enemigos) para recuperar la Máscara del Sol antes de que llegue al final de la cinta."),
      p("posada_olla", "Vuelve a Ciudad Reloj antes de medianoche, entra en la habitación de empleados del segundo piso y espera con Anju.", "Día 3 · antes de las 00:00"),
      p("posada_olla", "A las 4:30 llega Kafei. Al reunirse, te entregan la Máscara de los Enamorados.", "Día 3 · 4:30")
    ],
    recompensa: "Máscara de los Enamorados", verif: true, f: [F.masks, F.anju]
  });

  n("mascara_noche", {
    tipo: "mascara", nombre: "Máscara de la vigilia", en: "All-Night Mask", alias: ["all night mask", "all-night mask", "mascara de toda la noche"],
    icono: M + "all-night.png", lugar: "tienda_curiosidades", npcs: ["dueno_curiosidades"],
    cuando: { d: [3], de: "22:00", a: "06:00", t: "Noche del día 3 · desde las 22:00" },
    desc: "Evita dormirse con las historias de la abuela de Anju.",
    req: ["rescatar_anciana_bombas", "billetera_gigante"], ciclo: true,
    pasos: [p("tienda_curiosidades", "Si salvaste a la anciana el día 1, la noche del día 3 (desde las 22:00) cómprala en la Tienda de curiosidades por 500 rupias.", "Día 3 · 22:00")],
    recompensa: "Máscara de la vigilia (500 rupias)", verif: true, f: [F.masks]
  });

  /* ===================================================================
   * PANTANO DEL SUR Y BOSQUE CATARATA
   * =================================================================== */
  n("botella_kotake", {
    tipo: "botella", nombre: "Botella (Poción roja de Kotake)", en: "Bottle (Kotake's Red Potion)", alias: ["primera botella", "red potion bottle", "pocion roja"],
    icono: I + "red_potion.png", lugar: "tienda_pociones", npcs: ["kotake", "koume"],
    desc: "Kotake te da una botella con Poción roja para curar a su hermana Koume, herida en el Bosque Misterioso.",
    req: ["cancion_curacion"],
    pasos: [
      p("bosque_misterioso", "Entra al Bosque Misterioso y sigue al mono hasta encontrar a Koume herida."),
      p("tienda_pociones", "Vuelve a la tienda de pociones y habla con Kotake: te da una botella con Poción roja.")
    ],
    recompensa: "Botella con Poción roja", verif: "parcial", nota: "La guía local sitúa la entrega en la Tienda de pociones (Kotake en el mostrador); el pack PopTracker coloca la comprobación «Kotake Item» en el Bosque Misterioso. Se usa la guía.", f: [F.pantano, F.items]
  });

  n("curar_koume", {
    tipo: "evento", persistente: false, temporal: true, nombre: "Curar a Koume", en: "Heal Koume",
    icono: I + "red_potion.png", lugar: "koume_bosque", npcs: ["koume"], req: ["botella_kotake"],
    pasos: [p("koume_bosque", "Regresa al Bosque Misterioso y dale la Poción roja a Koume.")],
    verif: true, f: [F.pantano]
  });

  n("caja_pictografica", {
    tipo: "objeto", nombre: "Caja pictográfica", en: "Pictograph Box", alias: ["pictograph box", "camara", "pictobox"],
    icono: I + "pictobox.png", lugar: "centro_turistico", npcs: ["koume"],
    desc: "Cámara que guarda una sola foto. Se recibe en el Centro turístico tras curar a Koume.",
    req: ["curar_koume"],
    pasos: [p("centro_turistico", "Vuelve al Centro turístico: Koume te ofrece el paseo en barca y te entregan la Caja pictográfica.")],
    recompensa: "Caja pictográfica", verif: true, f: [F.pantano, F.items]
  });

  n("judia_magica", {
    tipo: "objeto", nombre: "Judías mágicas", en: "Magic Beans", alias: ["magic bean", "judia", "frijol"], icono: I + "bean.png",
    lugar: "gruta_judias", npcs: ["vendedor_judias"],
    desc: "Se plantan en tierra blanda y crecen con agua o lluvia, creando una plataforma voladora.",
    req: ["mascara_deku", "caja_pictografica"],
    pasos: [
      p("palacio_deku", "Viaja en la barca de Koume hasta el Palacio Deku y entra en forma Deku."),
      p("jardin_palacio_deku", "Cruza el jardín este sin que te vean los guardias y déjate caer por el agujero del final."),
      p("gruta_judias", "Compra Judías mágicas al vendedor y llena la botella con agua de manantial en la esquina de la gruta.")
    ],
    recompensa: "Judías mágicas (+ agua de manantial)", verif: true, f: [F.pantano]
  });

  n("sonata_despertar", {
    tipo: "cancion", nombre: "Sonata del despertar", en: "Sonata of Awakening", alias: ["sonata of awakening", "sonata"],
    icono: E + "song_sonata.png", lugar: "palacio_deku", npcs: ["mono", "rey_deku"],
    desc: "Canción Deku que despierta a quienes duermen y hace emerger el Templo del Bosque Catarata.",
    req: ["judia_magica", "botella_kotake"],
    pasos: [
      p("palacio_deku", "Como Deku, sigue los nenúfares hacia el este hasta la tierra blanda; planta la judía y riégala con el agua de manantial (o espera a la lluvia del día 2)."),
      p("jardin_palacio_deku", "Sube en la planta y cruza las plataformas móviles con las flores Deku hasta la jaula del mono."),
      p("palacio_deku", "Habla con el mono y saca las flautas en forma Deku: te enseña la Sonata del despertar.")
    ],
    recompensa: "Sonata del despertar", verif: true, f: [F.pantano]
  });

  n("cancion_vuelo", {
    tipo: "cancion", nombre: "Canción del vuelo", en: "Song of Soaring", alias: ["song of soaring", "vuelo", "teletransporte"],
    icono: E + "song_soaring.png", lugar: "losa_cancion_vuelo", npcs: ["kaepora"],
    desc: "Transporta a cualquier estatua del búho activada (golpéalas con la espada).",
    req: ["mascara_deku"],
    pasos: [
      p("palacio_deku", "Desde la entrada del Palacio Deku ve al este y usa la flor Deku para subir al pasadizo de la derecha."),
      p("losa_cancion_vuelo", "Vuela de flor en flor hasta Kaepora Gaebora y lee la losa donde estaba posado.")
    ],
    recompensa: "Canción del vuelo", verif: true, f: [F.pantano]
  });

  n("templo_bosque_catarata", {
    tipo: "mazmorra", nombre: "Templo del Bosque Catarata", en: "Woodfall Temple", alias: ["woodfall temple", "odolwa", "primer templo"],
    icono: E + "odolwa.png", lugar: "templo_bosque_catarata", mapa: "woodfall_temple",
    desc: "Primera mazmorra. Contiene el Arco del héroe y al jefe Odolwa. Al vencerlo se purifica el pantano y se rescata a la princesa Deku.",
    req: ["sonata_despertar", "mascara_deku"],
    pasos: [
      p("bosque_catarata", "En la plataforma del Bosque Catarata, sobre el emblema Deku, toca la Sonata del despertar: el templo emerge."),
      p("templo_bosque_catarata", "Recorre el templo, consigue el Arco del héroe (tras el minijefe Dinolfos) y la Llave del jefe."),
      p("templo_bosque_catarata", "Derrota a Odolwa y recoge sus restos. Los gigantes te enseñan el Juramento de orden.")
    ],
    recompensa: "Restos de Odolwa · Contenedor de corazón · Juramento de orden", verif: true, f: [F.tbt, F.jefes, F.masks]
  });

  n("arco", {
    tipo: "objeto", nombre: "Arco del héroe", en: "Hero's Bow", alias: ["bow", "arco", "flechas"], icono: I + "bow.png",
    lugar: "sala_dinolfos_catarata", mapa: "woodfall_temple",
    desc: "Se obtiene en el Templo del Bosque Catarata. Base para flechas de fuego, hielo y luz.",
    req: ["sonata_despertar", "mascara_deku"],
    pasos: [p("sala_dinolfos_catarata", "En el Templo del Bosque Catarata, derrota al minijefe (Dinolfos) y abre el cofre del Arco del héroe.")],
    recompensa: "Arco del héroe + carcaj (30)", verif: true, f: [F.items, F.tbt]
  });

  n("juramento_orden", {
    tipo: "cancion", nombre: "Juramento de orden", en: "Oath to Order", alias: ["oath to order", "juramento"],
    icono: E + "song_oath.png", lugar: "jefe_odolwa",
    desc: "Los Cuatro Gigantes la enseñan tras vencer a Odolwa. Sirve para llamarlos en la noche final.",
    req: ["templo_bosque_catarata"],
    pasos: [p("jefe_odolwa", "Tras derrotar a Odolwa, el gigante del pantano te enseña el Juramento de orden.")],
    recompensa: "Juramento de orden", verif: true, f: [F.pack, F.tbt]
  });

  n("mascara_aromas", {
    tipo: "mascara", nombre: "Máscara de los aromas", en: "Mask of Scents", alias: ["mask of scents", "mascara del olfato", "cerdo"],
    icono: M + "scents.png", lugar: "santuario_deku", npcs: ["mayordomo_deku"],
    desc: "Agudiza el olfato para encontrar setas mágicas.",
    req: ["templo_bosque_catarata"], ciclo: true,
    pasos: [
      p("palacio_deku", "En el mismo ciclo en que venciste a Odolwa, devuelve a la princesa Deku al rey."),
      p("santuario_deku", "Habla con el mayordomo y gánale la carrera por el Santuario Deku.")
    ],
    recompensa: "Máscara de los aromas", verif: true, f: [F.masks]
  });

  /* ===================================================================
   * CANCIÓN DE EPONA, RANCHO ROMANI
   * =================================================================== */
  n("barril_polvora", {
    tipo: "objeto", nombre: "Barril de pólvora (certificado)", en: "Powder Keg", alias: ["powder keg", "barril", "keg"],
    icono: I + "keg.png", lugar: "goron_polvora", npcs: ["medigoron"],
    desc: "Explosivo enorme que solo puede cargar Link en forma Goron. Hace falta para abrir el Camino de la Leche (días 1–2) y el techo del Castillo de Ikana.",
    req: ["mascara_goron"],
    pasos: [
      p("goron_polvora", "En forma Goron, habla con el Goron de los barriles de pólvora de la Aldea Goron y acepta su prueba."),
      p("pista_goron", "Lleva el barril y vuela la roca que bloquea la pista de carreras antes de que explote: obtienes el certificado."),
      p("tienda_bombas", "Ya certificado, también puedes comprar barriles en la tienda de bombas de Ciudad Reloj Oeste (en forma Goron).")
    ],
    recompensa: "Permiso para llevar barriles de pólvora", verif: "parcial",
    nota: "La guía local de objetos lo atribuye a «Medigoron»; los puntos de la prueba proceden del pack (Keg Goron / Bomb Shop Powder Keg Goron). Verifica el orden en tu versión.", f: [F.items, F.bahia, F.pack]
  });

  n("acceso_rancho", {
    tipo: "evento", temporal: true, nombre: "Abrir el Camino de la Leche", en: "Open Milk Road", alias: ["milk road", "roca camino de la leche"],
    icono: I + "keg.png", lugar: "camino_leche",
    desc: "Una roca bloquea el camino al Rancho Romani los días 1 y 2.",
    req: ["barril_polvora"],
    pasos: [p("camino_leche", "Coloca un barril de pólvora junto a la gran roca del Camino de la Leche y vuélala.", "Días 1–2")],
    alt: [{ nombre: "Esperar al día 3", req: ["cancion_curacion"], pasos: [p("camino_leche", "El día 3 el camino ya está despejado: puedes entrar sin barril.", "Día 3")], nota: "Según la guía de máscaras (Capucha de conejo)." }],
    verif: true, f: [F.bahia, F.masks]
  });

  n("epona", {
    tipo: "evento", persistente: true, nombre: "Recuperar a Epona", en: "Get Epona", alias: ["caballo", "epona"],
    icono: E + "song_epona.png", lugar: "rancho_romani", npcs: ["romani"],
    desc: "Al aprender la Canción de Epona recuperas a tu yegua, imprescindible para saltar las vallas de la Gran Bahía e Ikana.",
    req: ["cancion_epona"], pasos: [p("rancho_romani", "Al terminar la práctica de tiro de Romani recuperas a Epona.")],
    verif: true, f: [F.bahia]
  });

  n("cancion_epona", {
    tipo: "cancion", nombre: "Canción de Epona", en: "Epona's Song", alias: ["eponas song", "epona song"],
    icono: E + "song_epona.png", lugar: "rancho_romani", npcs: ["romani"], cuando: { d: [1], de: "06:00", a: "18:00", t: "Día 1 (de día)" },
    desc: "Romani la enseña tras su práctica de tiro con globos. Llama a Epona y hace dar leche a las vacas.",
    req: ["barril_polvora", "arco", "cancion_curacion"],
    pasos: [
      p("camino_leche", "El día 1, vuela con un barril de pólvora la gran roca del Camino de la Leche.", "Día 1"),
      p("rancho_romani", "Habla con Romani en el rancho y supera su práctica de tiro: derriba 10 dianas con flechas montado en Epona. Te enseña la Canción de Epona y recuperas a Epona.", "Día 1")
    ],
    recompensa: "Canción de Epona", verif: "parcial", nota: "La guía local («Them») exige el Arco del héroe y describe la práctica el día 1; la hora exacta de inicio no figura.", f: [F.bahia, F.ellos]
  });

  n("defender_ellos", {
    tipo: "evento", temporal: true, ciclo: true, nombre: "Defender el rancho de \"ellos\"", en: "Them (defend the barn)", alias: ["aliens", "ellos", "them", "ovnis"],
    icono: IC + "cow.png", lugar: "rancho_romani", npcs: ["romani"], cuando: { d: [1], de: "02:30", a: "05:30", t: "Noche del día 1 · 2:30–5:30" },
    desc: "Los alienígenas intentan llevarse las vacas en la madrugada del día 1 al 2.",
    req: ["cancion_epona", "arco"],
    pasos: [p("rancho_romani", "Llega al rancho antes de las 2:30 de la primera noche y dispara con el arco a todos los alienígenas antes de que lleguen al granero hasta que amanezca (5:30).", "Noche día 1 · 2:30–5:30")],
    recompensa: "Botella de leche", verif: true, nota: "La Canción del tiempo invertida ralentiza el tiempo y facilita la defensa.", f: [F.bahia, F.ellos]
  });

  n("botella_leche", {
    tipo: "botella", nombre: "Botella (leche de Romani)", en: "Bottle (Romani Ranch / Them)", alias: ["milk bottle", "botella aliens"],
    icono: I + "milk_bottle.png", lugar: "rancho_romani", npcs: ["romani"],
    req: ["defender_ellos"], desc: "Recompensa por proteger las vacas de los alienígenas.",
    pasos: [p("rancho_romani", "A las 5:30, Romani te da una botella de leche por salvar a las vacas.", "Día 2 · amanecer")],
    recompensa: "Botella con leche", verif: true, f: [F.items, F.ellos]
  });

  n("mascara_romani", {
    tipo: "mascara", nombre: "Máscara de Romani", en: "Romani's Mask", alias: ["romanis mask", "romani mask", "mascara del bar"],
    icono: M + "romani.png", lugar: "rancho_romani", npcs: ["cremia", "romani", "hermanos_gorman"],
    cuando: { d: [2], de: "18:00", a: "20:00", t: "Día 2 · 18:00 (escolta de Cremia)" },
    desc: "Permite entrar al Bar Lácteo por la noche. Recompensa por escoltar a Cremia tras haber defendido el rancho.",
    req: ["defender_ellos", "arco"], ciclo: true,
    pasos: [p("rancho_romani", "El día 2 a las 18:00, habla con Cremia y acompáñala en el carro hasta Ciudad Reloj disparando a los hermanos Gorman.", "Día 2 · 18:00")],
    recompensa: "Máscara de Romani", verif: true, nota: "Necesitas haber salvado a las vacas el día 1 del mismo ciclo. Con un solo bidón intacto basta.", f: [F.masks, F.ellos]
  });

  n("capucha_conejo", {
    tipo: "mascara", nombre: "Capucha de conejo", en: "Bunny Hood", alias: ["bunny hood", "orejas de conejo", "conejo"],
    icono: M + "bunny.png", lugar: "gallinero", npcs: ["grog"],
    desc: "Link corre más rápido y salta más lejos. Grog la regala cuando sus pollitos crecen.",
    req: ["mascara_bremen", "acceso_rancho"],
    pasos: [
      p("gallinero", "Entra en el gallinero del Rancho Romani y habla con Grog."),
      p("gallinero", "Ponte la Máscara de Bremen y marcha (mantén el botón) por la sala hasta reunir a los 10 pollitos."),
      p("gallinero", "Cuando se conviertan en cucos, habla de nuevo con Grog: te da la Capucha de conejo.")
    ],
    recompensa: "Capucha de conejo", verif: true, f: [F.masks, F.cucco]
  });

  n("mascara_lider_tropa", {
    tipo: "mascara", nombre: "Máscara del líder de la troupe", en: "Circus Leader's Mask", alias: ["circus leader mask", "troupe leader", "mascara de gorman"],
    icono: M + "circus_leader.png", lugar: "bar_leche", npcs: ["gorman", "toto"], cuando: { d: [1, 2], de: "22:00", a: "06:00", t: "Noche del día 1 o 2 (Bar Lácteo)" },
    desc: "Gorman te la regala tras el concierto de los Indigo-Go's en el Bar Lácteo.",
    req: ["mascara_romani", "mascara_deku", "mascara_goron", "mascara_zora"],
    pasos: [
      p("bar_leche", "Entra al Bar Lácteo de noche con la Máscara de Romani y habla con Toto."),
      p("bar_leche", "Toca el instrumento de cada forma (Deku, Goron, Zora y humano) sobre el escenario. Gorman, emocionado, te da su máscara.")
    ],
    recompensa: "Máscara del líder de la troupe", verif: "parcial", nota: "El pack indica noches 1–2 para el espectáculo.", f: [F.masks, F.pack]
  });

  n("mascara_garo", {
    tipo: "mascara", nombre: "Máscara de Garo", en: "Garo's Mask", alias: ["garo mask", "garos mask"], icono: M + "garo_mask.png",
    lugar: "pista_gorman", npcs: ["hermanos_gorman"], cuando: { d: [1, 2], de: "06:00", a: "18:00", t: "De día" },
    desc: "Imprescindible para entrar al Cañón de Ikana.",
    req: ["epona"],
    pasos: [p("pista_gorman", "Con Epona, habla con los hermanos Gorman en su pista del Camino de la Leche, paga 10 rupias y gana la carrera.", "De día")],
    recompensa: "Máscara de Garo", verif: true, nota: "La guía local indica que hay que derrotar el segundo templo antes; el requisito real es tener a Epona.", f: [F.masks, F.ikana, F.caballos]
  });

  n("mascara_kamaro", {
    tipo: "mascara", nombre: "Máscara de Kamaro", en: "Kamaro's Mask", alias: ["kamaro mask", "kamaros mask", "baile"], icono: M + "kamaro.png",
    lugar: "roca_kamaro", npcs: ["kamaro"], cuando: { d: [1, 2, 3], de: "00:00", a: "06:00", t: "Medianoche – 6:00" },
    desc: "Hace bailar a Link. Las hermanas Rosa la necesitan.",
    req: ["cancion_curacion"],
    pasos: [p("roca_kamaro", "Después de medianoche, busca al norte de Ciudad Reloj al fantasma que baila sobre una gran roca y tócale la Canción de curación.", "00:00–6:00")],
    recompensa: "Máscara de Kamaro", verif: true, f: [F.masks, F.kamaro, F.pack]
  });

  /* ===================================================================
   * MONTAÑA
   * =================================================================== */
  n("lente_verdad", {
    tipo: "objeto", nombre: "Lente de la Verdad", en: "Lens of Truth", alias: ["lens of truth", "lente"], icono: I + "lens.png",
    lugar: "cueva_lente", npcs: ["kaepora"],
    desc: "Revela lo invisible a cambio de magia.",
    req: ["arco", "bolsa_bombas", "magia"],
    pasos: [
      p("camino_pueblo_montana", "Al norte del campo, derriba con dos flechas el carámbano que bloquea el paso y vuela las bolas de nieve con bombas."),
      p("aldea_goron", "En la Aldea Goron, ve al borde opuesto y sigue las plumas del búho que marcan plataformas invisibles."),
      p("cueva_lente", "Entra en la cueva y abre el cofre de la Lente de la Verdad.")
    ],
    recompensa: "Lente de la Verdad", verif: true, f: [F.norte]
  });

  n("mascara_goron", {
    tipo: "mascara", nombre: "Máscara Goron", en: "Goron Mask", alias: ["goron mask", "darmani", "goron"], icono: M + "goron.png",
    lugar: "tumba_darmani", npcs: ["darmani"],
    desc: "Transforma a Link en Goron: rueda, golpea con fuerza y toca los tambores.",
    req: ["lente_verdad", "cancion_curacion"],
    pasos: [
      p("aldea_goron", "Con la Lente, cruza de nuevo las plataformas invisibles y habla con el espíritu de Darmani."),
      p("pueblo_montana", "Síguelo hasta la gran pared del Pueblo de la Montaña y sube por las escaleras invisibles."),
      p("tumba_darmani", "En la cueva de su tumba, tócale la Canción de curación.")
    ],
    recompensa: "Máscara Goron", verif: true, f: [F.masks, F.norte]
  });

  n("nana_goron", {
    tipo: "cancion", nombre: "Nana Goron", en: "Goron Lullaby", alias: ["goron lullaby", "canción de cuna goron", "nana"],
    icono: E + "song_lullaby.png", lugar: "santuario_goron", npcs: ["anciano_goron", "bebe_goron"],
    desc: "Duerme a los Goron. Necesaria para calmar al Goron que bloquea el paso al Pico Nevado.",
    req: ["mascara_goron", "botella_kotake"],
    pasos: [
      p("tumba_darmani", "Retira la lápida de Darmani y llena una botella con agua termal caliente."),
      p("islas_gemelas", "Busca al Anciano Goron congelado (zona de puentes; el día 3 junto a la estatua del búho). Rompe la bola de nieve como Goron y derrítelo con el agua termal."),
      p("islas_gemelas", "Habla con él: te enseña el comienzo de la nana."),
      p("santuario_goron", "En el Santuario Goron, toca el comienzo de la nana al hijo del anciano. Te enseña la Nana Goron completa.")
    ],
    recompensa: "Nana Goron", verif: true, f: [F.norte]
  });

  n("mascara_don_gero", {
    tipo: "mascara", nombre: "Máscara de Don Gero", en: "Don Gero's Mask", alias: ["don gero mask", "rana", "frog mask"],
    icono: M + "don_gero.png", lugar: "goron_hambriento", npcs: ["goron_hambriento"],
    desc: "Permite hablar con las ranas. Se consigue llevando comida al Goron hambriento antes de derrotar a Goht.",
    req: ["nana_goron"],
    pasos: [
      p("santuario_goron", "Con los Goron dormidos, enciende con un palo Deku todas las antorchas del santuario para que gire el candelabro."),
      p("santuario_goron", "Rueda como Goron por la alfombra y rompe las vasijas del candelabro: cae un Filete de roca."),
      p("goron_hambriento", "Llévalo (como Goron) hasta el Goron hambriento del Pueblo de la Montaña y lánzaselo.")
    ],
    recompensa: "Máscara de Don Gero", verif: true, nota: "Debe hacerse mientras la montaña sigue en invierno.", f: [F.masks, F.norte]
  });

  n("templo_pico_nevado", {
    tipo: "mazmorra", nombre: "Templo del Pico Nevado", en: "Snowhead Temple", alias: ["snowhead temple", "goht", "segundo templo"],
    icono: E + "goht.png", lugar: "templo_pico_nevado", mapa: "snowhead_temple",
    desc: "Segunda mazmorra. Contiene las Flechas de fuego y al jefe Goht. Al vencerlo llega la primavera a la montaña.",
    req: ["nana_goron", "arco", "lente_verdad"],
    pasos: [
      p("camino_pico_nevado", "Rueda como Goron por el Camino al Pico Nevado."),
      p("pico_nevado", "Como Goron, toca la Nana Goron al Goron gigante que sopla el viento. Sube rodando hasta el templo."),
      p("templo_pico_nevado", "Consigue las Flechas de fuego (minijefe Wizzrobe) y la Llave del jefe."),
      p("templo_pico_nevado", "Derrota a Goht con el ataque rodante Goron.")
    ],
    recompensa: "Restos de Goht · Contenedor de corazón", verif: true, f: [F.tpn, F.jefes]
  });

  n("flechas_fuego", {
    tipo: "objeto", nombre: "Flechas de fuego", en: "Fire Arrows", alias: ["fire arrow", "fuego"], icono: I + "fire_arrow.png",
    lugar: "sala_wizzrobe_nevado", mapa: "snowhead_temple",
    req: ["nana_goron", "arco", "lente_verdad"], desc: "Derriten hielo, queman telarañas y encienden antorchas.",
    pasos: [p("templo_pico_nevado", "Entra en el Templo del Pico Nevado y sube al 2.º piso por la columna central."), p("sala_wizzrobe_nevado", "Vence al primer Wizzrobe (dispárale flechas cuando aparezca) y abre el cofre.")],
    recompensa: "Flechas de fuego", verif: true, f: [F.items, F.tpn]
  });

  n("botella_polvo_oro", {
    tipo: "botella", nombre: "Botella (Polvo de oro)", en: "Bottle (Goron Race · Gold Dust)", alias: ["gold dust", "polvo de oro", "carrera goron"],
    icono: I + "gold_dust.png", lugar: "pista_goron",
    desc: "Primer premio de la carrera Goron. La botella viene con Polvo de oro, necesario para la Espada dorada.",
    req: ["templo_pico_nevado", "barril_polvora"], ciclo: true,
    pasos: [
      p("pista_goron", "Tras vencer a Goht en este ciclo, vuela con un barril de pólvora la roca que bloquea la pista de carreras."),
      p("pista_goron", "Gana la carrera Goron rodando con pinchos.")
    ],
    recompensa: "Botella con Polvo de oro", verif: "parcial", nota: "La guía local habla de la Carrera Goron; abrir la pista con el barril es el método habitual.", f: [F.items, F.pack]
  });

  n("espada_navaja", {
    tipo: "mejora", temporal: true, nombre: "Espada navaja", en: "Razor Sword", alias: ["razor sword"], icono: E + "sword2.png",
    lugar: "herreria", npcs: ["herrero"], cuando: { d: [1, 2], t: "Días 1–2 (se recoge al día siguiente)" },
    desc: "Mejora de la espada Kokiri (100 rupias). Se rompe tras 100 golpes y se pierde al volver al día 1.",
    req: ["templo_pico_nevado"],
    pasos: [p("herreria", "Con la herrería descongelada, paga 100 rupias el día 1 y recoge la espada al día siguiente.", "Día 1 → día 2")],
    recompensa: "Espada navaja", verif: "parcial", nota: "La herrería necesita que el agua esté descongelada (agua termal o primavera).", f: [F.items]
  });

  n("espada_dorada", {
    tipo: "mejora", nombre: "Espada dorada", en: "Gilded Sword", alias: ["gilded sword", "espada dorada"], icono: E + "sword3.png",
    lugar: "herreria", npcs: ["herrero"], cuando: { d: [2], t: "Entrega el día 2, recoge el día 3" },
    desc: "Espada irrompible que se conserva entre ciclos.",
    req: ["espada_navaja", "botella_polvo_oro"], ciclo: true,
    pasos: [p("herreria", "El día 2 entrega la Espada navaja y el Polvo de oro; recoge la Espada dorada el día 3.", "Día 2 → día 3")],
    recompensa: "Espada dorada", verif: true, f: [F.items]
  });

  /* ===================================================================
   * GRAN BAHÍA
   * =================================================================== */
  n("mascara_zora", {
    tipo: "mascara", nombre: "Máscara Zora", en: "Zora Mask", alias: ["zora mask", "mikau", "zora"], icono: M + "zora.png",
    lugar: "costa_gran_bahia", npcs: ["mikau"],
    desc: "Transforma a Link en Zora: nada a gran velocidad, respira bajo el agua y toca la guitarra.",
    req: ["epona", "cancion_curacion"],
    pasos: [
      p("campo_termina", "Con Epona, salta la valla del oeste del Campo de Termina."),
      p("costa_gran_bahia", "Nada hasta el Zora rodeado de gaviotas, empújalo a la orilla y tócale la Canción de curación.")
    ],
    recompensa: "Máscara Zora", verif: true, f: [F.masks, F.bahia]
  });

  n("garfio", {
    tipo: "objeto", nombre: "Gancho (Hookshot)", en: "Hookshot", alias: ["hookshot", "gancho", "garfio"], icono: I + "hookshot.png",
    lugar: "sala_lider_pirata", mapa: "pirates_fortress",
    desc: "Se engancha a dianas y madera. Está en la sala del trono de la Fortaleza Pirata.",
    req: ["mascara_zora", "mascara_goron", "arco"],
    pasos: [
      p("costa_gran_bahia", "Como Zora, nada junto a la costa y embiste la segunda tabla submarina para entrar en la Fortaleza Pirata."),
      p("fortaleza_pirata", "Pisa el interruptor como Goron, cruza las cloacas como Zora y sube con los surtidores de agua."),
      p("fortaleza_pirata", "En el patio interior, escucha a las piratas y dispara al panal: huyen de la sala del trono."),
      p("sala_lider_pirata", "Entra en la sala del trono (sala del líder) y abre el cofre del Gancho.")
    ],
    recompensa: "Gancho", verif: true, nota: "La Máscara de piedra permite pasar desapercibido ante las piratas.", f: [F.bahia, F.items]
  });

  n("caballito_mar", {
    tipo: "evento", persistente: false, temporal: true, nombre: "Caballito de mar del pescador", en: "Seahorse", alias: ["seahorse", "foto pirata"],
    icono: I + "pictobox.png", lugar: "cabana_pescador", npcs: ["pescador"],
    req: ["caja_pictografica", "garfio"],
    pasos: [
      p("fortaleza_pirata", "Toma una foto de una pirata gerudo con la Caja pictográfica."),
      p("cabana_pescador", "Enséñasela al pescador de la cabaña: te da el caballito de mar.")
    ],
    verif: true, f: [F.bahia]
  });

  n("huevos_zora", {
    tipo: "mision", temporal: true, nombre: "Los siete huevos Zora", en: "Zora Eggs", alias: ["zora eggs", "huevos"],
    icono: I + "fish.png", lugar: "laboratorio_marino",
    desc: "4 huevos en la Fortaleza Pirata y 3 en la Roca del Pináculo. Se transportan en botellas.",
    req: ["garfio", "caballito_mar", "botella_kotake"], ciclo: true,
    pasos: [
      p("fortaleza_pirata", "Recoge los 4 huevos de la Fortaleza Pirata (uno junto al cofre del Gancho y tres tras combates con piratas). Ve dejándolos en el acuario si no tienes botellas suficientes."),
      p("roca_pinaculo", "Suelta el caballito de mar en la Roca del Pináculo y síguelo; derrota a las serpientes marinas que guardan los otros 3 huevos."),
      p("laboratorio_marino", "Sube al acuario del laboratorio y deja caer los huevos.")
    ],
    recompensa: "Nueva onda bossa nova", verif: true, f: [F.bahia]
  });

  n("bossa_nova", {
    tipo: "cancion", nombre: "Nueva onda bossa nova", en: "New Wave Bossa Nova", alias: ["new wave bossa nova", "bossa nova"],
    icono: E + "song_bossa_nova.png", lugar: "laboratorio_marino", npcs: ["lulu"],
    desc: "Canción Zora que devuelve la voz a Lulu y despierta a la tortuga gigante.",
    req: ["huevos_zora"],
    pasos: [p("laboratorio_marino", "Con los siete huevos en el acuario nacen las crías y aprendes la Nueva onda bossa nova.")],
    recompensa: "Nueva onda bossa nova", verif: true, f: [F.bahia]
  });

  n("templo_gran_bahia", {
    tipo: "mazmorra", nombre: "Templo de la Gran Bahía", en: "Great Bay Temple", alias: ["great bay temple", "gyorg", "tercer templo"],
    icono: E + "gyorg.png", lugar: "templo_gran_bahia", mapa: "great_bay_temple",
    desc: "Tercera mazmorra. Contiene las Flechas de hielo y al jefe Gyorg.",
    req: ["bossa_nova", "garfio", "flechas_fuego"],
    pasos: [
      p("cabo_zora", "En Cabo Zora, junto a Lulu, toca la Nueva onda bossa nova como Zora. Sube a la tortuga con el gancho."),
      p("templo_gran_bahia", "Consigue las Flechas de hielo (minijefe Wart) y la Llave del jefe."),
      p("templo_gran_bahia", "Derrota a Gyorg.")
    ],
    recompensa: "Restos de Gyorg · Contenedor de corazón", verif: true, f: [F.tgb, F.bahia, F.jefes]
  });

  n("flechas_hielo", {
    tipo: "objeto", nombre: "Flechas de hielo", en: "Ice Arrows", alias: ["ice arrow", "hielo"], icono: I + "ice_arrow.png",
    lugar: "sala_wart", mapa: "great_bay_temple", req: ["bossa_nova", "garfio", "flechas_fuego"],
    desc: "Congelan enemigos y agua, creando plataformas.",
    pasos: [p("templo_gran_bahia", "Desde la noria, baja por el pasaje inferior, sigue la tubería y abre la puerta con la Llave pequeña."), p("sala_wart", "Derrota a Wart (minijefe) y abre el cofre.")],
    recompensa: "Flechas de hielo", verif: "parcial", nota: "La sala exacta está deducida: el pack no nombra el cofre de Wart y se usa el único cofre tras la puerta con llave del recorrido que describe la guía.", f: [F.items, F.tgb]
  });

  n("botella_castores", {
    tipo: "botella", nombre: "Botella (hermanos castores)", en: "Bottle (Beaver Race)", alias: ["beaver race", "castores"],
    icono: I + "bottle.png", lugar: "cascada_castores", npcs: ["castores"],
    req: ["garfio", "mascara_zora"],
    pasos: [
      p("cascada_castores", "Sube con el gancho a lo alto de la cascada de Cabo Zora."),
      p("cascada_castores", "Como Zora, gana la carrera de anillos al castor menor y luego al mayor.")
    ],
    recompensa: "Botella", verif: true, f: [F.items, F.hp]
  });

  /* ===================================================================
   * IKANA
   * =================================================================== */
  n("sombrero_capitan", {
    tipo: "mascara", nombre: "Sombrero del capitán", en: "Captain's Hat", alias: ["captains hat", "captain's hat", "keeta"],
    icono: M + "captains.png", lugar: "cementerio_alto", npcs: ["capitan_keeta"],
    desc: "Los Stalchildren te obedecen. Se gana a Capitán Keeta en el Cementerio de Ikana.",
    req: ["sonata_despertar", "epona", "garfio"],
    pasos: [
      p("cementerio_ikana", "Ve al fondo del Cementerio de Ikana, junto a la calavera gigante, y toca la Sonata del despertar."),
      p("cementerio_alto", "Persigue a Capitán Keeta derrotando a los Stalchildren y vence al capitán."),
      p("cementerio_alto", "Usa el gancho para alcanzar el cofre del Sombrero del capitán.")
    ],
    recompensa: "Sombrero del capitán", verif: true, f: [F.masks, F.ikana]
  });

  n("cancion_tormentas", {
    tipo: "cancion", nombre: "Canción de las tormentas", en: "Song of Storms", alias: ["song of storms", "tormentas", "lluvia"],
    icono: E + "song_storms.png", lugar: "cementerio_ikana", npcs: ["flat"], cuando: { d: [1], de: "18:00", a: "06:00", t: "Primera noche" },
    desc: "Flat la enseña bajo el cementerio. Hace llover, riega judías y llena la cueva del manantial.",
    req: ["sombrero_capitan", "flechas_fuego"],
    pasos: [
      p("cementerio_ikana", "La primera noche, ponte el Sombrero del capitán y ordena a los Stalchildren que abran la tumba.", "Noche día 1"),
      p("cementerio_ikana", "Bajo tierra, enciende las tres antorchas con flechas de fuego y derrota al Iron Knuckle."),
      p("cementerio_ikana", "Lee la lápida de Flat para aprender la Canción de las tormentas.")
    ],
    recompensa: "Canción de las tormentas", verif: true, f: [F.ikana]
  });

  n("mascara_piedra", {
    tipo: "mascara", nombre: "Máscara de piedra", en: "Stone Mask", alias: ["stone mask", "invisibilidad", "shiro"], icono: M + "stone.png",
    lugar: "soldado_piedra", npcs: ["shiro"],
    desc: "Los enemigos dejan de prestarte atención.",
    req: ["epona", "lente_verdad", "botella_kotake"],
    pasos: [
      p("tienda_pociones", "Ten una Poción roja en una botella (por ejemplo, la de Kotake o comprada en la tienda de pociones)."),
      p("soldado_piedra", "En el Camino a Ikana, usa la Lente de la Verdad para ver al soldado sentado en un círculo de piedras y dale la Poción roja.")
    ],
    recompensa: "Máscara de piedra", verif: true, f: [F.masks, F.soldado]
  });

  n("mascara_gibdo", {
    tipo: "mascara", nombre: "Máscara Gibdo", en: "Gibdo Mask", alias: ["gibdo mask", "momia"], icono: M + "gibdo.png",
    lugar: "casa_musica", npcs: ["pamela", "sharp"],
    desc: "Permite hablar con los Gibdo.",
    req: ["acceso_ikana", "cancion_tormentas"],
    pasos: [
      p("cueva_manantial", "Sigue el río seco hasta la cueva y toca la Canción de las tormentas ante Sharp: el río vuelve a fluir."),
      p("casa_musica", "Entra en la casa de la caja de música sin que te vea Pamela (o con la Máscara de piedra)."),
      p("casa_musica", "En el sótano, toca la Canción de curación al padre de Pamela.")
    ],
    recompensa: "Máscara Gibdo", verif: true, f: [F.masks, F.ikana]
  });

  n("pozo", {
    tipo: "mazmorra", nombre: "Bajo el Pozo", en: "Beneath the Well", alias: ["beneath the well", "pozo"], icono: E + "shield2.png",
    lugar: "pozo_ikana", mapa: "beneath_the_well",
    desc: "Laberinto de Gibdos que piden objetos a cambio de paso. Al final está el Escudo espejo.",
    req: ["mascara_gibdo", "judia_magica", "bolsa_bombas", "botella_leche", "arco"],
    pasos: [
      p("gruta_vacas_campo", "Prepara: 5 Judías mágicas, 10 nueces Deku, 10 bombas, un pez y leche (la gruta de vacas del campo la da con la Canción de Epona)."),
      p("pozo_ikana", "Con la Máscara Gibdo, entrega a cada Gibdo lo que pide: judías, nueces, bombas, pez, el Gran Poe y la leche."),
      p("pozo_ikana", "Derrota al Gran Poe con flechas y guarda su espíritu en una botella para otro Gibdo."),
      p("pozo_ikana", "En la última sala enciende las antorchas y abre el cofre.")
    ],
    recompensa: "Escudo espejo", verif: true, f: [F.ikana]
  });

  n("escudo_espejo", {
    tipo: "mejora", nombre: "Escudo espejo", en: "Mirror Shield", alias: ["mirror shield", "escudo"], icono: E + "shield2.png",
    lugar: "pozo_cofre_final", mapa: "beneath_the_well", req: ["pozo"],
    desc: "Refleja la luz para resolver puzles y deshacer bloques solares.",
    pasos: [p("pozo_cofre_final", "En la última sala de Bajo el Pozo, enciende las antorchas y abre el cofre final.")],
    recompensa: "Escudo espejo", verif: true, f: [F.items, F.ikana]
  });

  n("elegia_vacio", {
    tipo: "cancion", nombre: "Elegía del vacío", en: "Elegy of Emptiness", alias: ["elegy of emptiness", "elegia"],
    icono: E + "song_elegy.png", lugar: "castillo_ikana", npcs: ["igos"], mapa: "ikana_castle",
    desc: "Crea estatuas de Link en cada forma; imprescindible para subir la Torre de Piedra.",
    req: ["escudo_espejo", "flechas_fuego", "barril_polvora", "lente_verdad", "mascara_deku"],
    pasos: [
      p("castillo_ikana", "Entra por el hueco junto a la gran verja y desvanece el bloque solar con el Escudo espejo."),
      p("castillo_ikana", "Abre las puertas con flechas de fuego, supera las salas (Deku, Lente) y al Wizzrobe."),
      p("castillo_ikana", "Coloca un barril de pólvora en el techo agrietado para abrir paso a la sala del trono."),
      p("castillo_ikana", "Derrota a Igos du Ikana y a sus lacayos reflejando la luz. Te enseña la Elegía del vacío.")
    ],
    recompensa: "Elegía del vacío", verif: true, f: [F.ikana]
  });

  n("templo_torre_piedra", {
    tipo: "mazmorra", nombre: "Templo de la Torre de Piedra", en: "Stone Tower Temple", alias: ["stone tower temple", "twinmold", "cuarto templo", "torre invertida"],
    icono: E + "twinmold.png", lugar: "templo_torre_piedra", mapa: "stone_tower_temple",
    desc: "Cuarta mazmorra: se invierte con las Flechas de luz. Jefe: Twinmold.",
    req: ["elegia_vacio", "garfio", "mascara_goron", "mascara_zora", "flechas_hielo"],
    pasos: [
      p("torre_piedra", "Sube la Torre de Piedra creando estatuas con la Elegía del vacío sobre los interruptores y usando el gancho."),
      p("templo_torre_piedra", "Dentro, consigue las Flechas de luz (minijefe Garo Master) y dispara al emblema rojo para invertir la torre."),
      p("templo_torre_invertida", "En el templo invertido consigue la Máscara de gigante y la Llave del jefe."),
      p("templo_torre_invertida", "Derrota a Twinmold.")
    ],
    recompensa: "Restos de Twinmold · Contenedor de corazón", verif: true, f: [F.ttp, F.jefes]
  });

  n("flechas_luz", {
    tipo: "objeto", nombre: "Flechas de luz", en: "Light Arrows", alias: ["light arrow", "luz"], icono: I + "light_arrow.png",
    lugar: "sala_maestro_garo", mapa: "stone_tower_temple", req: ["elegia_vacio", "garfio", "mascara_goron", "mascara_zora", "flechas_hielo"],
    desc: "Invierten la Torre de Piedra y resuelven puzles de luz.",
    pasos: [p("sala_maestro_garo", "Se obtienen en el Templo de la Torre de Piedra tras derrotar al Garo Master.")],
    recompensa: "Flechas de luz", verif: true, f: [F.items, F.ttp]
  });

  n("mascara_gigante", {
    tipo: "mascara", nombre: "Máscara de gigante", en: "Giant's Mask", alias: ["giants mask", "giant's mask", "gigante"],
    icono: M + "giants_mask.png", lugar: "sala_eyegore_invertida", mapa: "stone_tower_temple",
    desc: "Solo funciona contra Twinmold: Link crece hasta un tamaño colosal.",
    req: ["flechas_luz"],
    pasos: [p("sala_eyegore_invertida", "En el templo invertido, derrota al Eyegore junto a la antesala del jefe: aparece el cofre con la Máscara de gigante.")],
    recompensa: "Máscara de gigante", verif: true, f: [F.masks]
  });

  /* ===================================================================
   * CASAS DE LAS ARAÑAS
   * =================================================================== */
  n("mascara_verdad", {
    tipo: "mascara", nombre: "Máscara de la Verdad", en: "Mask of Truth", alias: ["mask of truth", "verdad", "piedras chismosas"],
    icono: M + "truth.png", lugar: "casa_aranas_pantano", mapa: "swamp_spider_house", npcs: ["escultula"],
    desc: "Lee las Piedras chismosas y la mente de los animales.",
    req: ["templo_bosque_catarata", "arco", "bolsa_bombas", "mascara_goron"],
    pasos: [
      p("casa_aranas_pantano", "Con el pantano purificado, entra en la Casa de las Arañas del Pantano."),
      p("casa_aranas_pantano", "Recoge las 30 fichas de Skulltula dorada (rompe vasijas como Goron, usa bombas y flechas)."),
      p("casa_aranas_pantano", "Habla con el hombre liberado a la entrada.")
    ],
    recompensa: "Máscara de la Verdad", verif: "parcial", nota: "Los objetos exactos necesarios para las 30 fichas pueden variar; consulta el plano de la casa.", f: [F.masks, F.skull]
  });

  /* ===================================================================
   * LUNA
   * =================================================================== */
  n("luna", {
    tipo: "mazmorra", nombre: "La Luna", en: "The Moon", alias: ["moon", "majora", "final"], icono: PK + "items/moon_tear.png",
    lugar: "luna", mapa: "moon",
    desc: "Con los cuatro restos, el Juramento de orden en la Torre del Reloj llama a los gigantes y permite subir a la Luna.",
    req: ["templo_bosque_catarata", "templo_pico_nevado", "templo_gran_bahia", "templo_torre_piedra", "juramento_orden"],
    cuando: { d: [3], de: "00:00", a: "06:00", t: "Noche final, desde la medianoche" },
    pasos: [
      p("plataforma_torre_reloj", "La noche final, sube a la Torre del Reloj y toca el Juramento de orden.", "Día 3 · 00:00"),
      p("luna", "Entra en la Luna y habla con los niños que corren alrededor del árbol.")
    ],
    recompensa: "Acceso a las pruebas y a Majora", verif: true, f: [F.luna, F.masks]
  });

  n("mascara_deidad_fiera", {
    tipo: "mascara", nombre: "Máscara de la Fiera Deidad", en: "Fierce Deity's Mask", alias: ["fierce deity mask", "fierce deity", "oni link", "deidad"],
    icono: M + "fierce_deity.png", lugar: "luna", mapa: "moon", npcs: ["nino_luna"],
    desc: "Transforma a Link en la Fiera Deidad. Solo se puede usar en combates contra jefes.",
    req: ["luna", "mascara_gran_hada", "mascara_explosiva", "mascara_bremen", "capucha_conejo", "mascara_aromas", "mascara_piedra", "mascara_verdad",
      "sombrero_capitan", "mascara_gibdo", "mascara_kamaro", "mascara_don_gero", "mascara_kafei", "mascara_noche", "mascara_keaton",
      "sombrero_cartero", "mascara_garo", "mascara_romani", "mascara_lider_tropa", "mascara_pareja", "mascara_gigante"],
    pasos: [
      p("luna_prueba_deku", "Completa las pruebas de los cuatro niños entregando tus máscaras normales (no transformaciones)."),
      p("luna", "Con las 20 máscaras entregadas, habla con el niño de Majora bajo el árbol: te da la Máscara de la Fiera Deidad.")
    ],
    recompensa: "Máscara de la Fiera Deidad", verif: true, nota: "Requiere las 20 máscaras que no son de transformación.", f: [F.masks]
  });

  /* ===================================================================
   * GRANDES HADAS (15 hadas por templo)
   * =================================================================== */
  function hadas(id, templo, nombreTemplo, lugarFuente, recompensa, icono, ruta) {
    n(id, {
      tipo: "mejora", nombre: recompensa, en: ruta.en, alias: ruta.alias, icono: icono, lugar: lugarFuente, npcs: ["gran_hada"],
      desc: "Rescata las 15 hadas extraviadas del " + nombreTemplo + " en un mismo ciclo y llévalas a la Gran Hada de la región.",
      req: [templo, "mascara_gran_hada"], ciclo: true,
      pasos: [
        p(templo, "Recorre el " + nombreTemplo + " con la Máscara de la Gran Hada y libera las 15 hadas extraviadas (burbujas, cofres, vasijas...)."),
        p(lugarFuente, "Antes de volver al día 1, llévalas a la fuente de la Gran Hada de la región.")
      ],
      recompensa: recompensa, verif: "parcial", nota: "Recompensas según la guía local de objetos y las listas del pack.", f: [F.items, F.pack]
    });
  }
  hadas("ataque_giratorio", "templo_bosque_catarata", "Templo del Bosque Catarata", "fuente_hada_catarata", "Gran ataque giratorio", E + "spin_attack.png", { en: "Great Spin Attack", alias: ["spin attack", "hadas woodfall"] });
  hadas("magia_doble", "templo_pico_nevado", "Templo del Pico Nevado", "pico_nevado", "Magia ampliada", E + "magic2.png", { en: "Extended Magic Meter", alias: ["double magic", "hadas snowhead"] });
  hadas("defensa_doble", "templo_gran_bahia", "Templo de la Gran Bahía", "fuente_hada_cabo", "Defensa doble", E + "double_defense.png", { en: "Double Defense", alias: ["double defense", "hadas great bay"] });
  hadas("espada_gran_hada", "templo_torre_piedra", "Templo de la Torre de Piedra", "fuente_hada_ikana", "Espada de la Gran Hada", I + "fairy_sword.png", { en: "Great Fairy's Sword", alias: ["great fairy sword", "great fairy's sword", "espada hada"] });

  /* ===================================================================
   * MEJORAS DE CARCAJ
   * =================================================================== */
  n("carcaj_grande", {
    tipo: "mejora", nombre: "Carcaj grande", en: "Large Quiver", alias: ["large quiver", "carcaj"], icono: I + "bow.png",
    lugar: "galeria_tiro_reloj", cuando: { d: [1, 2, 3], de: "06:00", a: "22:00", t: "6:00–22:00" },
    req: ["arco"], pasos: [p("galeria_tiro_reloj", "En la galería de tiro de Ciudad Reloj Este consigue entre 40 y 49 puntos.", "6:00–22:00")],
    recompensa: "Carcaj grande (40 flechas)", verif: "parcial", nota: "Umbral según el pack (Score 40-49 Points).", f: [F.pack, F.hp]
  });
  n("carcaj_gigante", {
    tipo: "mejora", nombre: "Carcaj gigante", en: "Largest Quiver", alias: ["largest quiver"], icono: I + "bow.png",
    lugar: "galeria_tiro_pantano", req: ["arco"],
    pasos: [p("galeria_tiro_pantano", "En la galería de tiro del pantano consigue al menos 2120 puntos.")],
    recompensa: "Carcaj gigante (50 flechas)", verif: "parcial", nota: "Umbral según el pack (Score 2120 Points). La guía local asocia 2120 a la pieza de corazón: hay discrepancia.", f: [F.pack, F.hp]
  });

  /* ===================================================================
   * CADENA DE TÍTULOS DE PROPIEDAD
   * =================================================================== */
  n("titulo_pantano", {
    tipo: "objeto", temporal: true, ciclo: true, nombre: "Título de propiedad del pantano", en: "Swamp Title Deed", alias: ["swamp title deed"],
    icono: I + "swamp_deed.png", lugar: "deku_negociante_pantano", npcs: ["deku_negociante"],
    req: ["titulo_tierra", "cancion_curacion"],
    pasos: [p("deku_negociante_pantano", "En forma humana, dale el Título de Ciudad Reloj al Deku negociante del Centro turístico del pantano.")],
    recompensa: "Título del pantano", verif: true, f: [F.hp, F.pack]
  });
  n("titulo_montana", {
    tipo: "objeto", temporal: true, ciclo: true, nombre: "Título de propiedad de la montaña", en: "Mountain Title Deed", alias: ["mountain title deed"],
    icono: I + "mountain_deed.png", lugar: "deku_negociante_goron", npcs: ["deku_negociante"],
    req: ["titulo_pantano", "mascara_deku"],
    pasos: [p("deku_negociante_goron", "En forma Deku, entrega el Título del pantano al Deku negociante de la Aldea Goron.")],
    recompensa: "Título de la montaña", verif: true, f: [F.hp, F.pack]
  });
  n("titulo_oceano", {
    tipo: "objeto", temporal: true, ciclo: true, nombre: "Título de propiedad del océano", en: "Ocean Title Deed", alias: ["ocean title deed"],
    icono: I + "ocean_deed.png", lugar: "cuarto_lulu", npcs: ["deku_negociante"],
    req: ["titulo_montana", "mascara_goron", "mascara_zora"],
    pasos: [
      p("sala_zora", "Entra en la Sala Zora en forma Zora y ve a la habitación de Lulu."),
      p("cuarto_lulu", "Ponte la Máscara Goron y cambia el Título de la montaña al Deku negociante.")
    ],
    recompensa: "Título del océano", verif: true, f: [F.hp, F.pack]
  });

  /* ===================================================================
   * PIEZAS DE CORAZÓN (52) — numeradas como en guia_texto/Heart_Pieces
   * =================================================================== */
  function hp(id, num, nombre, lugar, req, pasos, extra) {
    n(id, Object.assign({
      tipo: "corazon", num: num, nombre: "Pieza de corazón #" + num + " · " + nombre, en: "Heart Piece #" + num,
      alias: ["heart piece", "pieza de corazon", "corazon", "hp " + num], icono: HP, lugar: lugar, req: req, pasos: pasos,
      recompensa: "Pieza de corazón", verif: true, f: [F.hp]
    }, extra || {}));
  }

  // Ciudad Reloj
  hp("corazon_arbol_norte", 1, "Árbol de Ciudad Reloj Norte", "arbol_norte", ["cancion_curacion"],
    [p("arbol_norte", "Sube por los bloques del parque como Link (o rueda por el tobogán como Goron) hasta lo alto del árbol.")]);
  hp("corazon_keaton", 2, "Concurso de Keaton", "arbustos_keaton", ["mascara_keaton"],
    [p("arbustos_keaton", "Con la Máscara de Keaton, golpea el arbusto central del círculo de arbustos de Ciudad Reloj Norte."), p("arbustos_keaton", "Responde bien a las cinco preguntas de Keaton.")],
    { nota: "También hay círculos de Keaton en el Camino de la Leche y en el Pueblo de la Montaña en primavera." });
  hp("corazon_parque_deku", 3, "Parque Deku (3 días)", "parque_deku", ["mascara_deku"],
    [p("parque_deku", "Como Deku, gana el juego del Parque Deku el día 1.", "Día 1"), p("parque_deku", "Gánalo también el día 2.", "Día 2"), p("parque_deku", "Gánalo el día 3 para recibir la pieza.", "Día 3")],
    { ciclo: true, cuando: { d: [1, 2, 3], t: "Los tres días del mismo ciclo" } });
  hp("corazon_plataforma_torre", 4, "Plataforma de la Torre del Reloj", "plataforma_torre_reloj", ["titulo_tierra", "mascara_deku"],
    [p("deku_negociante_reloj", "Con el título conseguido, entra en la flor Deku de Ciudad Reloj Sur."), p("plataforma_torre_reloj", "Vuela a la plataforma de la Torre del Reloj y recoge la pieza.")]);
  hp("corazon_bano_posada", 5, "Mano del baño de la posada", "posada_olla", ["cancion_curacion"],
    [p("posada_olla", "A medianoche, entra en el baño junto a la cocina de la Posada Olla y entrega a la mano un papel.", "00:00–6:00")],
    { cuando: { d: [1, 2, 3], de: "00:00", a: "06:00", t: "Medianoche" }, npcs: ["mano_bano"],
      alt: [
        { nombre: "Con el Título de Ciudad Reloj", req: ["titulo_tierra", "llave_habitacion"], pasos: [p("posada_olla", "A medianoche, dale el Título de propiedad a la mano del baño.", "00:00")] },
        { nombre: "Con la Carta para Kafei", req: ["carta_kafei"], pasos: [p("posada_olla", "Tras recibir la carta de Anju en la cocina (23:30), dásela a la mano del baño en vez de echarla al buzón.", "Noche día 1")], nota: "Romperás la cadena de Anju y Kafei en ese ciclo." },
        { nombre: "Con la Entrega especial para mamá", req: ["entrega_especial"], pasos: [p("posada_olla", "La noche del día 3, entrega la carta urgente a la mano del baño.", "Noche día 3")] }
      ],
      nota: "Si la posada está cerrada por la noche, necesitas la Llave de la habitación." });
  hp("corazon_arqueria", 6, "Galería de tiro de la ciudad (50 puntos)", "galeria_tiro_reloj", ["arco"],
    [p("galeria_tiro_reloj", "Entre las 6:00 y las 22:00, acierta a todos los Octorok rojos y logra 50 puntos perfectos.", "6:00–22:00")],
    { cuando: { d: [1, 2, 3], de: "06:00", a: "22:00", t: "6:00–22:00" } });
  hp("corazon_honey_darling", 7, "Honey y Darling (3 días)", "juego_honey_darling", ["arco", "bolsa_bombas"],
    [p("juego_honey_darling", "Día 1: revienta los blancos con bombchus sin caerte.", "Día 1 · 6:00–22:00"), p("juego_honey_darling", "Día 2: lanza bombas dentro de las cestas.", "Día 2"), p("juego_honey_darling", "Día 3: dispara con el arco a todas las dianas.", "Día 3")],
    { ciclo: true, npcs: ["honey_darling"], cuando: { d: [1, 2, 3], de: "06:00", a: "22:00", t: "Los tres días, 6:00–22:00" } });
  hp("corazon_juego_cofres", 8, "Juego del cofre (Goron)", "juego_cofres", ["mascara_goron"],
    [p("juego_cofres", "Juega en forma Goron y llega al cofre del laberinto a tiempo: el premio depende de la forma.", "6:00–22:00")],
    { cuando: { d: [1, 2, 3], de: "06:00", a: "22:00", t: "6:00–22:00" } });
  hp("corazon_abuela_1", 9, "Historia de la abuela: el carnaval", "posada_olla", ["mascara_noche"],
    [p("posada_olla", "Con la Máscara de la vigilia, habla con la abuela de Anju y escucha la historia del carnaval."), p("posada_olla", "Responde «La víspera del carnaval».")],
    { npcs: ["abuela_anju"], verif: "parcial", nota: "Necesitas la máscara (día 3 por la noche) y la abuela en un ciclo posterior; confirma los días en que atiende." });
  hp("corazon_abuela_2", 10, "Historia de la abuela: los gigantes", "posada_olla", ["mascara_noche"],
    [p("posada_olla", "Con la Máscara de la vigilia, escucha la historia de los Cuatro Gigantes y responde «No lo sé».")],
    { npcs: ["abuela_anju"], verif: "parcial" });
  hp("corazon_alcalde", 11, "Reunión del alcalde", "residencia_alcalde", ["mascara_pareja"],
    [p("residencia_alcalde", "Los días 1 o 2, entra en el ala este de la residencia y ponte la Máscara de los Enamorados ante el alcalde. Habla con él después.", "Días 1–2 · 10:00–20:00")],
    { npcs: ["alcalde"], cuando: { d: [1, 2], de: "10:00", a: "20:00", t: "Días 1–2" } });
  hp("corazon_esgrima", 12, "Escuela de esgrima (curso experto)", "escuela_esgrima", ["cancion_curacion"],
    [p("escuela_esgrima", "Paga 10 rupias por el curso experto y corta todos los troncos con el ataque con salto hasta 30 puntos.")],
    { verif: "parcial", nota: "El horario de apertura de la escuela no está en la guía local." });
  hp("corazon_hermanas_rosa", 13, "Hermanas Rosa", "hermanas_rosa", ["mascara_kamaro"],
    [p("hermanas_rosa", "Por la noche, baila con la Máscara de Kamaro delante de las hermanas Rosa, junto a la lotería.", "Noches 1–2")],
    { npcs: ["hermanas_rosa"], cuando: { d: [1, 2], de: "18:00", a: "06:00", t: "Noches de los días 1 y 2" } });
  hp("corazon_banco", 14, "Banco (5000 rupias)", "banco", ["billetera_adulto"],
    [p("banco", "Deposita un total acumulado de 5000 rupias (a lo largo de varios ciclos).")],
    { verif: "parcial", nota: "El pack de Archipelago usa otros umbrales (200/500/1000)." });
  hp("corazon_cartero", 15, "Juego del cartero (10 segundos)", "oficina_postal", ["cancion_curacion"],
    [p("oficina_postal", "Por la tarde/noche, paga 2 rupias y pulsa el botón exactamente a los 10,00 segundos.", "Días 1–2 · 15:00–00:00")],
    { npcs: ["cartero"], cuando: { d: [1, 2], de: "15:00", a: "00:00", t: "Días 1–2 · 15:00–00:00" },
      alt: [{ nombre: "Con la Capucha de conejo", req: ["capucha_conejo"], pasos: [p("oficina_postal", "Con la Capucha de conejo verás el cronómetro en pantalla: es mucho más fácil.", "Días 1–2 · 15:00–00:00")] }] });
  hp("corazon_buzon_cartero", 16, "Buzón (Sombrero del cartero)", "buzon_reloj", ["sombrero_cartero"],
    [p("buzon_reloj", "Con el Sombrero del cartero, examina cualquier buzón de Ciudad Reloj por primera vez.")]);

  // Campo de Termina
  hp("corazon_chismosas", 17, "Piedras chismosas de las grutas", "gruta_chismosas_norte", ["mascara_deku", "sonata_despertar"],
    [p("gruta_chismosas_norte", "En una gruta, toca ante la piedra grande la canción de tu forma para colorearla."), p("gruta_chismosas_sur", "Toca la misma canción en la segunda gruta."), p("gruta_chismosas_este", "Y en la tercera."), p("gruta_chismosas_oeste", "Al colorear las cuatro con la misma forma, aparece la pieza.")],
    { alt: [
      { nombre: "Como Goron (Nana Goron)", req: ["nana_goron"], pasos: [p("gruta_chismosas_norte", "Toca la Nana Goron como Goron en las cuatro grutas.")] },
      { nombre: "Como Zora (Bossa nova)", req: ["bossa_nova"], pasos: [p("gruta_chismosas_norte", "Toca la Nueva onda bossa nova como Zora en las cuatro grutas.")] }
    ], nota: "La Máscara de la Verdad permite leer las pistas de las piedras." });
  hp("corazon_deku_campo", 18, "Deku negociante del campo", "gruta_deku_campo", ["titulo_tierra"],
    [p("observatorio", "Tras darle la Lágrima al Deku de Ciudad Reloj Sur, mira por el telescopio hacia la puerta norte: verás al Deku salir de la ciudad."), p("gruta_deku_campo", "Síguelo hasta su gruta. Rechaza su primera oferta (150) y compra la pieza por 100 rupias.")]);
  hp("corazon_peahat", 19, "Gruta del Peahat", "gruta_peahat", ["cancion_curacion"],
    [p("gruta_peahat", "De día, entra en la gruta oculta en el círculo de hierba cerca del Camino de la Leche y derrota al Peahat atacando su parte inferior.", "Solo de día")],
    { cuando: { d: [1, 2, 3], de: "06:00", a: "18:00", t: "De día" } });
  hp("corazon_dodongo", 20, "Gruta de los Dodongos", "gruta_dodongo", ["cancion_curacion"],
    [p("gruta_dodongo", "Entra en la gruta bajo una de las grandes rocas con forma de seta del norte del campo y derrota a los dos Dodongos.")]);
  hp("corazon_bio_baba", 21, "Gruta de las Bio Babas", "gruta_bio_baba", ["mascara_zora", "bolsa_bombas"],
    [p("gruta_bio_baba", "Destruye la roca cerca de la entrada a la Gran Bahía y entra en la gruta."), p("gruta_bio_baba", "Rompe un panal del techo: la pieza cae al agua. Bucea como Zora para cogerla.")]);
  hp("corazon_arbol_pantano", 22, "Árbol del camino al pantano", "arbol_camino_pantano", ["arco"],
    [p("arbol_camino_pantano", "Derriba a los murciélagos que rodean el árbol (también el que tapa las enredaderas) y trepa hasta la pieza.")]);
  hp("corazon_galeria_pantano", 23, "Galería de tiro del pantano", "galeria_tiro_pantano", ["arco"],
    [p("galeria_tiro_pantano", "Consigue la puntuación perfecta en la galería de tiro del pantano.")],
    { verif: "parcial", nota: "La guía local dice 2120 puntos; el pack separa 2120 (carcaj) y 2180 (pieza). Pendiente de verificación." });

  // Pantano del Sur
  hp("corazon_concurso_foto", 24, "Concurso de fotografía", "centro_turistico", ["caja_pictografica"],
    [p("palacio_deku", "Fotografía a Tingle o al Rey Deku."), p("centro_turistico", "Presenta la foto en el concurso del Centro turístico antes de purificar el pantano.")], { npcs: ["tingle"] });
  hp("corazon_tiro_barca", 25, "Tiro desde la barca de Koume", "centro_turistico", ["templo_bosque_catarata", "arco"],
    [p("centro_turistico", "En el mismo ciclo en que venciste a Odolwa, habla con Koume y juega al tiro desde la barca: acierta al menos 20 dianas sin darle 10 veces a ella.")],
    { ciclo: true, npcs: ["koume"] });
  hp("corazon_titulo_pantano", 26, "Tejado del Centro turístico (título)", "deku_negociante_pantano", ["titulo_pantano", "mascara_deku"],
    [p("deku_negociante_pantano", "Usa la flor Deku del negociante para subir al tejado del Centro turístico.")], { ciclo: true });
  hp("corazon_palacio_deku", 27, "Jardín del Palacio Deku", "jardin_palacio_deku", ["mascara_deku"],
    [p("jardin_palacio_deku", "Como Deku, entra en el jardín izquierdo del palacio y esquiva a los guardias hasta la pieza.")]);
  hp("corazon_bosque_catarata", 28, "Cofre del Bosque Catarata", "bosque_catarata", ["mascara_deku"],
    [p("bosque_catarata", "Desde la plataforma donde se toca la Sonata, vuela con las flores Deku a las plataformas cercanas hasta el cofre dorado.")]);

  // Montaña
  hp("corazon_cascada_montana", 29, "Fondo del agua del Pueblo de la Montaña", "pueblo_montana", ["templo_pico_nevado", "mascara_zora"],
    [p("pueblo_montana", "En primavera (tras vencer a Goht en el ciclo), bucea como Zora en el agua antes helada y abre el cofre.")], { ciclo: true });
  hp("corazon_coro_ranas", 30, "Coro de ranas", "pueblo_montana", ["mascara_don_gero", "templo_bosque_catarata", "templo_gran_bahia", "templo_pico_nevado"],
    [p("piscina_lavanderia", "Con la Máscara de Don Gero, habla con la rana de la lavandería."), p("templo_bosque_catarata", "Habla con la rana del Templo del Bosque Catarata (tras el minijefe Gekko)."), p("palacio_deku", "Habla con la rana del tronco en el pantano purificado."), p("templo_gran_bahia", "Habla con la rana del Templo de la Gran Bahía (tras el Gekko)."), p("pueblo_montana", "En primavera, en el Pueblo de la Montaña, dirige al coro de ranas.")],
    { ciclo: true, nota: "Las ranas de los templos aparecen al vencer a sus Gekko; el coro necesita la primavera (Goht vencido en el ciclo)." });
  hp("corazon_camino_pico", 31, "Camino al Pico Nevado (espantapájaros)", "camino_pico_nevado", ["lente_verdad", "garfio", "cancion_espantapajaros"],
    [p("camino_pico_nevado", "Cerca del último salto, usa la Lente para ver plataformas ocultas; toca la Canción del espantapájaros y engánchate a él para alcanzar la pieza.")]);
  hp("corazon_titulo_montana", 32, "Cornisa de la Aldea Goron (título)", "deku_negociante_goron", ["titulo_montana", "mascara_deku"],
    [p("deku_negociante_goron", "Usa la flor Deku del negociante para alcanzar la cornisa con la pieza.")], { ciclo: true });

  // Gran Bahía
  hp("corazon_like_like", 33, "Estanque del Like Like", "estanque_like_like", ["mascara_zora"],
    [p("estanque_like_like", "Bucea como Zora en la poza bajo la cascada cerca del dique de los castores y derrota al Like Like.")]);
  hp("corazon_castores", 34, "Carreras de los castores (revancha)", "cascada_castores", ["botella_castores"],
    [p("cascada_castores", "Tras ganar la botella, vuelve a ganar las carreras contra ambos hermanos castores.")]);
  hp("corazon_casa_aranas_oceano", 35, "Chimenea de la Casa de las Arañas del Océano", "chimenea_aranas_oceano", ["sombrero_capitan", "arco"],
    [p("casa_aranas_oceano", "Con el Sombrero del capitán, habla con las Skulltulas niño para saber el orden de colores."), p("chimenea_aranas_oceano", "Dispara a las máscaras de colores de la sala de la chimenea en ese orden y abre la reja.")]);
  hp("corazon_caballito", 36, "Roca del Pináculo (serpientes marinas)", "roca_pinaculo", ["caballito_mar", "mascara_zora"],
    [p("roca_pinaculo", "Derrota a todas las serpientes marinas y rescata al caballito atrapado.")]);
  hp("corazon_laboratorio", 37, "Peces del laboratorio", "laboratorio_marino", ["botella_kotake"],
    [p("costa_gran_bahia", "Atrapa peces pequeños con una botella."), p("laboratorio_marino", "Échaselos a los peces del tanque hasta que uno se coma al otro y escupa la pieza (unos 4 peces).")]);
  hp("corazon_isla_pescador", 38, "Juego de saltos del pescador", "isla_pescador", ["templo_gran_bahia", "garfio"],
    [p("isla_pescador", "Tras purificar la Gran Bahía, ve en barca a la isla, súbete con el gancho y gana el juego del pescador.")], { ciclo: true });
  hp("corazon_judia_costa", 39, "Judía de la pared rocosa", "pared_rocosa_bahia", ["judia_magica", "cancion_espantapajaros", "garfio", "botella_kotake"],
    [p("pared_rocosa_bahia", "Sube por la pared rocosa junto a la Fortaleza Pirata con el gancho hasta la tierra blanda."), p("pared_rocosa_bahia", "Planta y riega una judía, súbete y toca la Canción del espantapájaros para engancharte a la pieza.")]);
  hp("corazon_evan", 40, "Canción de Evan", "cuarto_evan", ["mascara_zora"],
    [p("sala_zora", "Reúne las dos frases de notas de los miembros de la banda (Tijo y Japas)."), p("cuarto_evan", "Toca la melodía completa a Evan.")],
    { npcs: ["evan"], verif: false, nota: "La descripción de la guía local es confusa (formas y orden). Pendiente de verificación." });
  hp("corazon_titulo_oceano", 41, "Estante de la habitación de Lulu (título)", "cuarto_lulu", ["titulo_oceano", "mascara_deku"],
    [p("cuarto_lulu", "Tras el intercambio, transfórmate en Deku y vuela con la flor hasta el estante con la pieza.")], { ciclo: true });
  hp("corazon_fortaleza_pirata", 42, "Jaula de las alcantarillas (Fortaleza Pirata)", "alcantarillas_pirata", ["mascara_zora", "mascara_goron"],
    [p("alcantarillas_pirata", "En las alcantarillas de la fortaleza, en la sala cerrada, rompe los barriles y pisa el interruptor oculto; la puerta se cierra rápido (la Capucha de conejo ayuda).")], { mapa: "pirates_fortress" });

  // Rancho
  hp("corazon_carrera_perros", 43, "Carrera de perros", "carrera_perros", ["acceso_rancho"],
    [p("carrera_perros", "Apuesta por un perro y acumula 150 rupias de ganancias. Con la Máscara de la Verdad ves qué perros están animados.")]);

  // Ikana
  hp("corazon_cementerio_noche2", 44, "Iron Knuckle del cementerio (noche 2)", "cementerio_ikana", ["sombrero_capitan", "lente_verdad", "bolsa_bombas"],
    [p("cementerio_ikana", "La noche del día 2, con el Sombrero del capitán, ordena a los Stalchildren abrir la tumba.", "Noche día 2"), p("cementerio_ikana", "Usa la Lente para ver el camino, vuela la pared falsa y derrota al Iron Knuckle.")],
    { cuando: { d: [2], de: "18:00", a: "06:00", t: "Noche del día 2" } });
  hp("corazon_poes", 45, "Casa de los espíritus (hermanas Poe)", "casa_espiritus", ["acceso_ikana", "arco"],
    [p("casa_espiritus", "Paga 30 rupias al coleccionista y derrota a las cuatro hermanas Poe en menos de 3 minutos.")], { npcs: ["poe_coleccionista"] });
  hp("corazon_santuario_secreto", 46, "Santuario Secreto", "santuario_secreto", ["flechas_luz", "mascara_zora"],
    [p("canon_ikana", "Desde la estatua del búho del Cañón de Ikana, nada río arriba como Zora hasta la cueva."), p("santuario_secreto", "Abre la puerta con una flecha de luz y derrota a los cuatro minijefes (Lizalfos, Wizzrobe, Wart y Garo Master).")]);
  hp("corazon_titulo_final", 47, "Deku negociante de Ikana (título del océano)", "escondite_sakon", ["titulo_oceano", "subida_ikana", "mascara_deku"],
    [p("escondite_sakon", "Como Zora, véndele el Título del océano al Deku negociante (200 rupias)."), p("escondite_sakon", "Usa su flor Deku para volar a la cornisa del cañón con la pieza.")],
    { ciclo: true, aviso: "Toda la cadena de títulos (#4, #26, #32, #41 y #47) debe hacerse en el mismo ciclo." });
  hp("corazon_castillo_ikana", 48, "Tejado del Castillo de Ikana", "tejado_castillo_ikana", ["elegia_vacio"],
    [p("tejado_castillo_ikana", "En el tejado, dispara al interruptor de cristal y, como Deku, vuela por las flores que estaban en llamas hasta la columna con la pieza.")], { mapa: "ikana_castle" });

  // Luna
  hp("corazon_luna_deku", 49, "Luna · Prueba Deku", "luna_prueba_deku", ["luna", "mascara_deku"],
    [p("luna_prueba_deku", "Entrega una máscara normal al niño de Odolwa. En la prueba Deku, aterriza en la flor amarilla de la última plataforma y vuela a la pieza.")]);
  hp("corazon_luna_goron", 50, "Luna · Prueba Goron", "luna_prueba_goron", ["luna", "mascara_goron"],
    [p("luna_prueba_goron", "Entrega dos máscaras normales al niño de Goht y completa la pista Goron hasta el final.")]);
  hp("corazon_luna_zora", 51, "Luna · Prueba Zora", "luna_prueba_zora", ["luna", "mascara_zora"],
    [p("luna_prueba_zora", "Entrega tres máscaras normales al niño de Gyorg. En las tuberías, toma izquierda, izquierda, derecha, izquierda.")]);
  hp("corazon_luna_link", 52, "Luna · Prueba de Link", "luna_prueba_link", ["luna", "garfio"],
    [p("luna_prueba_link", "Entrega cuatro máscaras normales al niño de Twinmold y derrota a Dinolfos, Garo Master e Iron Knuckle hasta la última sala.")]);

  /* ===================================================================
   * OTRAS CANCIONES
   * =================================================================== */
  n("cancion_espantapajaros", {
    tipo: "cancion", nombre: "Canción del espantapájaros", en: "Scarecrow's Song", alias: ["scarecrow song", "espantapajaros"],
    icono: IC + "trading_post.png", lugar: "puesto_comercial", npcs: ["espantapajaros"],
    desc: "Una melodía de 8 notas que compones tú. Tocada donde hay un espantapájaros, aparece para engancharte con el gancho.",
    req: ["ocarina_tiempo"],
    pasos: [p("puesto_comercial", "Habla con el espantapájaros (Puesto comercial u Observatorio Astral) y enséñale una melodía de 8 notas.")],
    recompensa: "Canción del espantapájaros", verif: true, f: [F.prologo, F.hp]
  });

  /* ===================================================================
   * BOTELLA DE DAMPÉ
   * =================================================================== */
  n("botella_dampe", {
    tipo: "botella", nombre: "Botella (Gran Poe de Dampé)", en: "Bottle (Dampé · Big Poe)", alias: ["dampe bottle", "big poe"],
    icono: I + "big_poe.png", lugar: "cementerio_ikana", npcs: ["dampe"], cuando: { d: [3], de: "18:00", a: "06:00", t: "Noche final" },
    req: ["sombrero_capitan", "arco"],
    pasos: [
      p("cementerio_ikana", "La noche final, con el Sombrero del capitán, haz que los Stalchildren abran la tumba.", "Noche día 3"),
      p("cementerio_ikana", "Dentro, guía a Dampé para que excave todas las llamas azules hasta que aparezca el Gran Poe; derrótalo y abre el cofre.")
    ],
    recompensa: "Botella", verif: true, f: [F.items]
  });

  window.TERMINA = window.TERMINA || {};
  window.TERMINA.NPCS = NPCS;
  window.TERMINA.NODOS = D;
  window.TERMINA.FUENTES_PREFIJO = "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_";
})();
