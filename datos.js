// Esta primera carga cubre solo Ciudad Reloj. Las coordenadas de sus POI
// son aproximaciones sobre el mapa panorámico y se pueden ajustar al arrastrar.
const LUGARES = [
  { id: "ciudad_reloj", nombre: "Ciudad Reloj", x: 50.2, y: 53.0, fuente: "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt" },
  { id: "torre_reloj", nombre: "Torre del Reloj", x: 51.4, y: 49.3, fuente: "mm/overworld/clock_town.yml" },
  { id: "plataforma_torre_reloj", nombre: "Plataforma de la Torre del Reloj", x: 52.1, y: 48.8, fuente: "mm/overworld/clock_town.yml" },
  { id: "reloj_norte", nombre: "Ciudad Reloj · Norte", x: 46.0, y: 46.6, fuente: "mm/overworld/clock_town.yml" },
  { id: "reloj_sur", nombre: "Ciudad Reloj · Sur", x: 50.0, y: 55.8, fuente: "mm/overworld/clock_town.yml" },
  { id: "reloj_oeste", nombre: "Ciudad Reloj · Oeste", x: 46.5, y: 51.7, fuente: "mm/overworld/clock_town.yml" },
  { id: "reloj_este", nombre: "Ciudad Reloj · Este", x: 54.0, y: 51.5, fuente: "mm/overworld/clock_town.yml" },
  { id: "piscina_lavanderia", nombre: "Piscina de lavandería", x: 47.5, y: 57.4, fuente: "mm/overworld/clock_town.yml" },
  { id: "escondite_bomberos", nombre: "Escondite de los Bomberos", x: 49.4, y: 49.2, fuente: "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt" },
  { id: "fuente_gran_hada", nombre: "Fuente de la Gran Hada", x: 48.8, y: 46.6, fuente: "mm/overworld/clock_town.yml" },
  { id: "tienda_bombas", nombre: "Tienda de bombas", x: 46.0, y: 50.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "puesto_comercial", nombre: "Puesto comercial", x: 46.0, y: 52.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "tienda_curiosidades", nombre: "Tienda de curiosidades", x: 46.0, y: 54.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "oficina_postal", nombre: "Oficina postal", x: 47.4, y: 55.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "buzon_norte", nombre: "Buzón · norte", x: 48.7, y: 47.2, fuente: "mm/overworld/clock_town.yml" },
  { id: "buzon_sur", nombre: "Buzón · sur", x: 50.7, y: 55.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "buzon_este", nombre: "Buzón · este", x: 55.0, y: 52.2, fuente: "mm/overworld/clock_town.yml" },
  { id: "escuela_espadachin", nombre: "Escuela de esgrima", x: 45.0, y: 52.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "banco", nombre: "Banco", x: 47.2, y: 53.0, fuente: "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt" },
  { id: "loteria", nombre: "Tienda de lotería", x: 48.5, y: 50.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "residencia_alcalde", nombre: "Residencia del alcalde", x: 54.6, y: 48.6, fuente: "mm/overworld/clock_town.yml" },
  { id: "bar_leche", nombre: "Bar de leche", x: 56.0, y: 51.5, fuente: "mm/overworld/clock_town.yml" },
  { id: "galeria_arqueria", nombre: "Galería de tiro", x: 55.0, y: 50.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "juego_cofres", nombre: "Tienda del juego de cofres", x: 54.5, y: 53.0, fuente: "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt" },
  { id: "juego_honey_darling", nombre: "Juego de Honey y Darling", x: 56.0, y: 53.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "posada_olla", nombre: "Posada Olla", x: 54.0, y: 55.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "habitacion_abuela", nombre: "Habitación de la abuela", x: 55.0, y: 56.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "parque_deku", nombre: "Parque deku", x: 49.0, y: 47.5, fuente: "mm/overworld/clock_town.yml" },
  { id: "puesto_tingle", nombre: "Puesto de Tingle", x: 51.0, y: 46.5, fuente: "mm/overworld/clock_town.yml" },
  { id: "escondite_kafei", nombre: "Escondite de Kafei", x: 48.5, y: 57.0, fuente: "mm/overworld/clock_town.yml" },
  { id: "estatua_buho", nombre: "Estatua del búho", x: 50.5, y: 56.0, fuente: "mm/overworld/clock_town.yml" }
];

const PASOS = {
  inicio: {
    nombre: "Amanecer del primer día",
    lugar_id: "ciudad_reloj",
    cuando: "Día 1 · hora POR CONFIRMAR",
    detalle: "La guía consultada identifica Ciudad Reloj como punto de inicio del ciclo; no indica una hora exacta.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  globo_bomberos: {
    nombre: "Reventar el globo de Jim",
    lugar_id: "reloj_norte",
    cuando: "POR CONFIRMAR",
    detalle: "La guía indica usar los poderes deku para reventar el globo y volver a la forma humana.",
    requiere: ["inicio"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  juego_bomberos: {
    nombre: "Completar las escondidas de los Bomberos",
    lugar_id: "reloj_norte",
    cuando: "POR CONFIRMAR",
    detalle: "En forma humana, completar el juego de escondidas con los Bomberos.",
    requiere: ["globo_bomberos"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  cuaderno_bomberos: {
    categoria: "Objetos",
    nombre: "Cuaderno de los Bomberos",
    icono: "objetos",
    lugar_id: "reloj_norte",
    cuando: "POR CONFIRMAR",
    detalle: "La guía dice que completar las escondidas en forma humana entrega el cuaderno. También describe una alternativa con el código del prólogo.",
    requiere: ["juego_bomberos"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  hallar_hada_perdida: {
    nombre: "Encontrar al hada extraviada",
    lugar_id: "ciudad_reloj",
    cuando: "POR CONFIRMAR",
    detalle: "La guía indica volver a encontrar al hada; no precisa en esta página el punto exacto.",
    requiere: ["inicio"],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  restaurar_gran_hada: {
    nombre: "Devolver el hada a la fuente",
    lugar_id: "fuente_gran_hada",
    cuando: "POR CONFIRMAR",
    detalle: "La guía indica regresar a la Fuente de la Gran Hada para restaurarla.",
    requiere: ["hallar_hada_perdida"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  mascara_gran_hada: {
    categoria: "Máscaras",
    nombre: "Máscara de la Gran Hada",
    icono: "mascaras",
    lugar_id: "fuente_gran_hada",
    cuando: "POR CONFIRMAR",
    detalle: "La guía identifica la máscara como recompensa por ayudar de nuevo a la Gran Hada de Ciudad Reloj.",
    requiere: ["restaurar_gran_hada"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  rescatar_anciana_bombas: {
    nombre: "Interrumpir el robo de Sakon",
    lugar_id: "reloj_norte",
    cuando: "Día 1, medianoche",
    detalle: "La guía describe que Sakon roba a la anciana de la tienda de bombas; perseguirlo y golpear el saco libera el objeto robado.",
    requiere: ["inicio"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  mascara_explosiva: {
    categoria: "Máscaras",
    nombre: "Máscara explosiva",
    icono: "mascaras",
    lugar_id: "reloj_norte",
    cuando: "Tras detener el robo · momento del premio POR CONFIRMAR",
    detalle: "La guía dice que la anciana entrega esta máscara al recuperar su saco.",
    requiere: ["rescatar_anciana_bombas"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  bolsa_bombas: {
    categoria: "Objetos",
    nombre: "Bolsa de bombas",
    icono: "objetos",
    lugar_id: "tienda_bombas",
    cuando: "POR CONFIRMAR",
    detalle: "La guía consultada indica que se vende por 50 rupias. No se toma la condición del randomizer.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  bolsa_bombas_grande: {
    categoria: "Objetos",
    nombre: "Bolsa grande de bombas",
    icono: "objetos",
    lugar_id: "tienda_bombas",
    cuando: "POR CONFIRMAR",
    detalle: "La guía dice que está a la venta si se ayudó a la anciana; si no, indica la Tienda de curiosidades como alternativa. Precio: 90 rupias según el texto.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  billetera_adulto: {
    categoria: "Objetos",
    nombre: "Billetera de adulto",
    icono: "objetos",
    lugar_id: "banco",
    cuando: "POR CONFIRMAR",
    detalle: "La guía indica que depositar 200 rupias en el banco entrega la billetera de adulto.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  llave_habitacion: {
    categoria: "Objetos",
    nombre: "Llave de la habitación",
    icono: "objetos",
    lugar_id: "posada_olla",
    cuando: "1:30 p. m. · día POR CONFIRMAR",
    detalle: "La guía dice que hay que hablar con Anju en recepción sin estar en forma deku; ella entrega la llave de la habitación reservada.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  carta_kafei: {
    categoria: "Objetos",
    nombre: "Carta para Kafei",
    icono: "objetos",
    lugar_id: "posada_olla",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML nombra este objeto como ubicación de la Posada Olla; método y horario POR CONFIRMAR. Se omiten las expresiones de lógica del randomizer.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  colgante_recuerdos: {
    categoria: "Objetos",
    nombre: "Colgante de recuerdos",
    icono: "objetos",
    lugar_id: "escondite_kafei",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML registra el colgante como ubicación del escondite de Kafei; método y horario POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  botella_madame_aroma: {
    categoria: "Objetos",
    nombre: "Botella de Madame Aroma",
    icono: "objetos",
    lugar_id: "bar_leche",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML nombra una ubicación de botella en el Bar de leche; contenido, método y horario POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  mapa_tingle: {
    categoria: "Objetos",
    nombre: "Mapa de Ciudad Reloj de Tingle",
    icono: "objetos",
    lugar_id: "puesto_tingle",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML registra el mapa de Ciudad Reloj como ubicación de Tingle; método y precio POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  mascara_kafei: {
    categoria: "Máscaras",
    nombre: "Máscara de Kafei",
    icono: "mascaras",
    lugar_id: "residencia_alcalde",
    cuando: "10 a. m.–6 p. m. · día POR CONFIRMAR",
    detalle: "La guía indica que Madame Aroma entrega la máscara al pedir ayuda para encontrar a Kafei.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  mascara_bremen: {
    categoria: "Máscaras",
    nombre: "Máscara de Bremen",
    icono: "mascaras",
    lugar_id: "piscina_lavanderia",
    cuando: "Noche del día 1 o del día 2",
    detalle: "La guía dice que hay que escuchar los problemas de Guru-Guru en la piscina de lavandería.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  mascara_noche: {
    categoria: "Máscaras",
    nombre: "Máscara de la noche",
    icono: "mascaras",
    lugar_id: "tienda_curiosidades",
    cuando: "10 p. m.–6 a. m. · día POR CONFIRMAR",
    detalle: "La guía indica que se vende en la Tienda de curiosidades por 500 rupias. También menciona que es necesaria para una recompensa de la abuela.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  sombrero_cartero: {
    categoria: "Máscaras",
    nombre: "Sombrero del cartero",
    icono: "mascaras",
    lugar_id: "reloj_este",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML registra el sombrero como ubicación del sector este; método, horario y nombre 3DS POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  mascara_lider_tropa: {
    categoria: "Máscaras",
    nombre: "Máscara del líder de la troupe",
    icono: "mascaras",
    lugar_id: "bar_leche",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML registra esta máscara en el Bar de leche; método y horario POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  mascara_pareja: {
    categoria: "Máscaras",
    nombre: "Máscara de la pareja",
    icono: "mascaras",
    lugar_id: "posada_olla",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML registra esta máscara en la Posada Olla; método y horario POR CONFIRMAR. Se omiten las condiciones del randomizer.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  corazon_plataforma_torre: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · plataforma de la torre",
    icono: "corazones",
    lugar_id: "plataforma_torre_reloj",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML enumera el check de la plataforma de la Torre del Reloj; método y horario POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  corazon_arbol_norte: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · árbol del norte",
    icono: "corazones",
    lugar_id: "reloj_norte",
    cuando: "POR CONFIRMAR",
    detalle: "La guía indica escalar el equipo del parque como humano y saltar al árbol para recoger la pieza.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  corazon_keaton: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · encuentro Keaton",
    icono: "corazones",
    lugar_id: "reloj_norte",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML registra un check de pieza de corazón asociado con Keaton en el norte; método y requisitos de juego POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  corazon_hermanas_rosa: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · hermanas Rosa",
    icono: "corazones",
    lugar_id: "reloj_oeste",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML enumera esta ubicación en Ciudad Reloj Oeste; método y requisitos de juego POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  corazon_cartero: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · juego del cartero",
    icono: "corazones",
    lugar_id: "oficina_postal",
    cuando: "Después de las 3 p. m. · día POR CONFIRMAR",
    detalle: "La guía indica detener el reloj exactamente en 10 segundos para ganar la pieza de corazón.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  corazon_esgrima: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · escuela de esgrima",
    icono: "corazones",
    lugar_id: "escuela_espadachin",
    cuando: "Días 1 y 2 · día 3 cierra a las 11 p. m.",
    detalle: "La guía indica obtener puntuación perfecta en el curso experto; describe usar ataques en salto contra todos los troncos.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  corazon_banco: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · banco",
    icono: "corazones",
    lugar_id: "banco",
    cuando: "POR CONFIRMAR",
    detalle: "La guía indica que el banco entrega una pieza de corazón al depositar 5.000 rupias.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  corazon_alcalde: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · oficina del alcalde",
    icono: "corazones",
    lugar_id: "residencia_alcalde",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML enumera un check de pieza de corazón en la oficina del alcalde; método y horario POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  corazon_juego_cofres: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · juego de cofres",
    icono: "corazones",
    lugar_id: "juego_cofres",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML enumera un check HP en el juego de cofres; premio y método en la versión 3DS POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  corazon_bano_posada: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · baño de la posada",
    icono: "corazones",
    lugar_id: "posada_olla",
    cuando: "Medianoche · día POR CONFIRMAR",
    detalle: "La guía indica entregar papel a la mano que aparece en el baño del primer piso; menciona como ejemplos un título de propiedad o una carta.",
    requiere: [],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  corazon_abuela_1: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · historia de la abuela 1",
    icono: "corazones",
    lugar_id: "habitacion_abuela",
    cuando: "POR CONFIRMAR",
    detalle: "La guía confirma que se obtiene una pieza de corazón de la abuela y que se necesita la Máscara de la noche; la identificación de este check y su método exacto quedan POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  corazon_abuela_2: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · historia de la abuela 2",
    icono: "corazones",
    lugar_id: "habitacion_abuela",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML separa un segundo check HP de la abuela; la historia y el método exactos quedan POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  },
  parque_deku_dia_1: {
    nombre: "Completar el juego del parque deku · día 1",
    lugar_id: "parque_deku",
    cuando: "Día 1 · abierto de 6 a. m. a 11:30 p. m.",
    detalle: "La guía indica completar el juego del parque deku; el primer día las plataformas se mueven verticalmente.",
    requiere: ["inicio"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  parque_deku_dia_2: {
    nombre: "Completar el juego del parque deku · día 2",
    lugar_id: "parque_deku",
    cuando: "Día 2 · abierto de 6 a. m. a 11:30 p. m.",
    detalle: "La guía indica completar el juego del parque deku; el segundo día las plataformas se mueven horizontalmente.",
    requiere: ["parque_deku_dia_1"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  parque_deku_dia_3: {
    nombre: "Completar el juego del parque deku · día 3",
    lugar_id: "parque_deku",
    cuando: "Día 3 · abierto de 6 a. m. a 11:30 p. m.",
    detalle: "La guía indica completar los tres juegos en días consecutivos; el tercer día hay plataformas con ambos movimientos.",
    requiere: ["parque_deku_dia_2"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  corazon_parque_deku: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · parque deku",
    icono: "corazones",
    lugar_id: "parque_deku",
    cuando: "Tras completar los juegos de los días 1, 2 y 3",
    detalle: "La guía indica ganar el juego del parque deku tres días seguidos para recibir la pieza de corazón.",
    requiere: ["parque_deku_dia_3"],
    verificado_3ds: false,
    pendiente: false,
    fuentes: ["mm/overworld/clock_town.yml", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Clock_Town.txt"]
  },
  cancion_curacion: {
    categoria: "Canciones",
    nombre: "Canción de curación",
    icono: "canciones",
    lugar_id: "torre_reloj",
    cuando: "POR CONFIRMAR",
    detalle: "El YAML enumera el check «Initial Song of Healing» al llegar desde la Torre del Reloj; instrucciones y momento POR CONFIRMAR.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["mm/overworld/clock_town.yml"]
  }
};

const REFERENCIAS = [
  { id: "campo_termina", nombre: "Campo de Termina", x: 36.0, y: 49.0 },
  { id: "observatorio", nombre: "Observatorio Astral", x: 61.0, y: 52.5 },
  { id: "camino_leche", nombre: "Camino de la Leche", x: 29.0, y: 49.0 },
  { id: "rancho_romani", nombre: "Rancho Romani", x: 19.0, y: 58.0 },
  { id: "pista_gorman", nombre: "Pista de los Gorman", x: 25.5, y: 53.0 },
  { id: "pantano_sur", nombre: "Pantano del Sur", x: 43.0, y: 72.5 },
  { id: "centro_turistico", nombre: "Centro turístico del pantano", x: 43.5, y: 68.5 },
  { id: "bosque_misterioso", nombre: "Bosque Misterioso", x: 38.5, y: 64.0 },
  { id: "palacio_deku", nombre: "Palacio Deku", x: 53.5, y: 91.0 },
  { id: "santuario_deku", nombre: "Santuario Deku", x: 55.0, y: 94.0 },
  { id: "bosque_caida", nombre: "Bosque Catarata", x: 50.5, y: 83.0 },
  { id: "templo_bosque_caida", nombre: "Templo del Bosque Catarata", x: 48.5, y: 86.0 },
  { id: "pueblo_montana", nombre: "Pueblo de la Montaña", x: 57.0, y: 25.0 },
  { id: "camino_pueblo_montana", nombre: "Camino al Pueblo de la Montaña", x: 58.5, y: 34.0 },
  { id: "pico_nieve", nombre: "Pico Nevado", x: 52.15, y: 10.88 },
  { id: "aldea_goron", nombre: "Aldea Goron", x: 72.0, y: 13.0 },
  { id: "islas_gemelas", nombre: "Islas Gemelas", x: 67.0, y: 21.5 },
  { id: "camino_pico_nieve", nombre: "Camino al Pico Nevado", x: 65.5, y: 25.0 },
  { id: "costa_gran_bahia", nombre: "Costa de la Gran Bahía", x: 22.0, y: 55.0 },
  { id: "cabo_zora", nombre: "Cabo Zora", x: 18.5, y: 68.0 },
  { id: "sala_zora", nombre: "Sala Zora", x: 13.0, y: 65.0 },
  { id: "roca_pinnacle", nombre: "Roca Pinnacle", x: 9.0, y: 56.0 },
  { id: "templo_gran_bahia", nombre: "Templo de la Gran Bahía", x: 7.98, y: 58.63 },
  { id: "camino_ikana", nombre: "Camino a Ikana", x: 72.5, y: 45.0 },
  { id: "cementerio_ikana", nombre: "Cementerio de Ikana", x: 75.0, y: 50.0 },
  { id: "valle_ikana", nombre: "Valle de Ikana", x: 83.0, y: 39.0 },
  { id: "castillo_ikana", nombre: "Castillo Antiguo de Ikana", x: 88.0, y: 43.0 },
  { id: "torre_piedra", nombre: "Torre de Piedra", x: 89.0, y: 56.0 },
  { id: "templo_torre_piedra", nombre: "Templo de la Torre de Piedra", x: 92.76, y: 47.53 },
  { id: "fortaleza_pirata", nombre: "Fortaleza Pirata", x: 10.0, y: 61.0 },
  { id: "casa_arana_oceano", nombre: "Casa de las Arañas del Océano", x: 24.5, y: 60.0 },
  { id: "pozo_bajo", nombre: "Pozo de Ikana", x: 81.0, y: 48.0 },
  { id: "santuario_secreto", nombre: "Santuario Secreto", x: 87.5, y: 49.0 }
];

const PASOS_NUEVOS = {
  titulo_tierra: {
    categoria: "Objetos",
    nombre: "Título de propiedad de Ciudad Reloj",
    icono: "objetos",
    lugar_id: "reloj_sur",
    requiere: [],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Prologue.txt"]
  },
  hablar_anu_carta: {
    nombre: "Hablar con Anju tras la entrega",
    lugar_id: "posada_olla",
    requiere: ["mascara_kafei", "llave_habitacion"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"]
  },
  entregar_carta_kafei: {
    nombre: "Dejar la carta para Kafei en un buzón",
    lugar_id: "buzon_sur",
    requiere: ["carta_kafei"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"]
  },
  entregar_colgante: {
    nombre: "Entregar el colgante a Anju",
    lugar_id: "posada_olla",
    requiere: ["colgante_recuerdos"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"]
  },
  visitar_escondite_dia3: {
    nombre: "Visitar el escondite de Kafei",
    lugar_id: "escondite_kafei",
    requiere: ["entregar_colgante"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"]
  },
  entregar_especial_a_mama: {
    nombre: "Entregar la carta especial a Madame Aroma",
    lugar_id: "bar_leche",
    requiere: ["entrega_especial"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"]
  },
  juego_honey_dia1: {
    nombre: "Ganar el juego de Honey y Darling · día 1",
    lugar_id: "juego_honey_darling",
    requiere: [],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"]
  },
  juego_honey_dia2: {
    nombre: "Ganar el juego de Honey y Darling · día 2",
    lugar_id: "juego_honey_darling",
    requiere: ["juego_honey_dia1"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"]
  },
  juego_honey_dia3: {
    nombre: "Ganar el juego de Honey y Darling · día 3",
    lugar_id: "juego_honey_darling",
    requiere: ["juego_honey_dia2"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"]
  },
  mascara_piedra: {
    categoria: "Máscaras",
    nombre: "Máscara de piedra",
    icono: "mascaras",
    lugar_id: "camino_ikana",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local sitúa al soldado Shiro en el Camino a Ikana. Se deja pendiente confirmar la secuencia exacta de obtención en la versión 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/locations/ikana.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc"]
  },
  mascara_deku: {
    categoria: "Máscaras",
    nombre: "Máscara Deku",
    icono: "mascaras",
    lugar_id: "torre_reloj",
    cuando: "POR CONFIRMAR",
    detalle: "El pack identifica la máscara Deku como una de las transformaciones; se usa la Torre del Reloj como punto de acceso a la secuencia inicial. Confirmar el detalle para 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/clock_town.jsonc"]
  },
  capucha_conejo: {
    categoria: "Máscaras",
    nombre: "Capucha de conejo",
    icono: "mascaras",
    lugar_id: "rancho_romani",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local incluye la Capucha de conejo y ubica la actividad relacionada en el Rancho Romani. Método y horario pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/romani_ranch.jsonc"]
  },
  mascara_don_gero: {
    categoria: "Máscaras",
    nombre: "Máscara de Don Gero",
    icono: "mascaras",
    lugar_id: "pueblo_montana",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local registra la recompensa de Don Gero en el Pueblo de la Montaña. Requisitos y horario pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/snowhead.jsonc"]
  },
  mascara_aromas: {
    categoria: "Máscaras",
    nombre: "Máscara de aromas",
    icono: "mascaras",
    lugar_id: "santuario_deku",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local registra la carrera del mayordomo en el Santuario Deku. Método y horario exactos pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/southern_swamp.jsonc"]
  },
  mascara_goron: {
    categoria: "Máscaras",
    nombre: "Máscara Goron",
    icono: "mascaras",
    lugar_id: "pueblo_montana",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local sitúa la transformación Goron en la zona de la tumba de Darmani, en Snowhead. Secuencia exacta pendiente de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/snowhead.jsonc"]
  },
  mascara_romani: {
    categoria: "Máscaras",
    nombre: "Máscara de Romani",
    icono: "mascaras",
    lugar_id: "rancho_romani",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local incluye la Máscara de Romani y registra las actividades de Romani Ranch. Requisitos y horario pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/romani_ranch.jsonc"]
  },
  mascara_verdad: {
    categoria: "Máscaras",
    nombre: "Máscara de la verdad",
    icono: "mascaras",
    lugar_id: "pantano_sur",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local asocia la Máscara de la verdad con la Casa de las Arañas del Pantano. Método y horario pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/swamp_spider_house.jsonc"]
  },
  mascara_zora: {
    categoria: "Máscaras",
    nombre: "Máscara Zora",
    icono: "mascaras",
    lugar_id: "costa_gran_bahia",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local sitúa el encuentro de sanación Zora en la Costa de la Gran Bahía. Secuencia exacta pendiente de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/great_bay.jsonc"]
  },
  mascara_kamaro: {
    categoria: "Máscaras",
    nombre: "Máscara de Kamaro",
    icono: "mascaras",
    lugar_id: "campo_termina",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local registra el encuentro de Kamaro en el Campo de Termina. Horario y secuencia exacta pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/termina.jsonc"]
  },
  mascara_gibdo: {
    categoria: "Máscaras",
    nombre: "Máscara Gibdo",
    icono: "mascaras",
    lugar_id: "valle_ikana",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local sitúa la recompensa relacionada con Pamela en Ikana. Método y horario pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/ikana.jsonc"]
  },
  mascara_garo: {
    categoria: "Máscaras",
    nombre: "Máscara Garo",
    icono: "mascaras",
    lugar_id: "pista_gorman",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local relaciona las actividades de los Gorman con la pista de carreras. Recompensa y requisitos exactos pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/romani_ranch.jsonc"]
  },
  sombrero_capitan: {
    categoria: "Máscaras",
    nombre: "Sombrero del capitán",
    icono: "mascaras",
    lugar_id: "cementerio_ikana",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local sitúa el cofre de Captain Keeta en el Cementerio de Ikana. Secuencia exacta pendiente de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/ikana.jsonc"]
  },
  mascara_gigante: {
    categoria: "Máscaras",
    nombre: "Máscara del gigante",
    icono: "mascaras",
    lugar_id: "templo_torre_piedra",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local incluye la Máscara del gigante entre las máscaras obtenibles en el Templo de la Torre de Piedra. Punto y requisitos exactos pendientes de confirmar en 3DS.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/dungeons.jsonc"]
  },
  mascara_deidad_fiera: {
    categoria: "Máscaras",
    nombre: "Máscara de la Fiera Deidad",
    icono: "mascaras",
    lugar_id: "torre_reloj",
    cuando: "POR CONFIRMAR",
    detalle: "El pack local sitúa la entrega tras intercambiar las demás máscaras dentro de la Luna. La Torre del Reloj se señala solo como acceso; el mapa local de Termina no representa la Luna.",
    requiere: [],
    verificado_3ds: false,
    pendiente: true,
    fuentes: ["Majoras-Mask-AP-PopTracker-Pack-cube/items/masks.jsonc", "Majoras-Mask-AP-PopTracker-Pack-cube/locations/moon.jsonc"]
  }
};

Object.assign(PASOS, PASOS_NUEVOS, {
  entrega_especial: {
    categoria: "Objetos",
    nombre: "Entrega especial para mamá",
    icono: "objetos",
    lugar_id: "escondite_kafei",
    requiere: ["visitar_escondite_dia3"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"]
  },
  mascara_keaton: {
    categoria: "Máscaras",
    nombre: "Máscara de Keaton",
    icono: "mascaras",
    lugar_id: "escondite_kafei",
    requiere: ["visitar_escondite_dia3"],
    evitar: ["rescatar_anciana_bombas"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt", "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"]
  },
  corazon_arqueria: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · galería de tiro",
    icono: "corazones",
    lugar_id: "galeria_arqueria",
    requiere: [],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"]
  },
  corazon_honey_darling: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · juego de Honey y Darling",
    icono: "corazones",
    lugar_id: "juego_honey_darling",
    requiere: ["juego_honey_dia3"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"]
  },
  corazon_buzon_cartero: {
    categoria: "Piezas de corazón",
    nombre: "Pieza de corazón · buzón",
    icono: "corazones",
    lugar_id: "buzon_sur",
    requiere: ["sombrero_cartero"],
    fuentes: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"]
  }
});

PASOS.botella_madame_aroma.nombre = "Chateau Romani";

const DATOS_JUGADOR = {
  inicio: {
    cuando: "Día 1 · 6:00 a. m.",
    detalle: "Empieza el primer día en Ciudad Reloj al amanecer. Usa este punto como inicio de cada ruta.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "06:00", hasta: "06:00", modo: "instante" }],
    pendiente: false
  },
  globo_bomberos: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "En Ciudad Reloj Norte, usa una burbuja en forma deku para reventar el globo de Jim y luego habla con él.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  juego_bomberos: {
    cuando: "Antes de la mañana del día siguiente; la hora exacta no está confirmada.",
    detalle: "Acepta el juego de Jim y encuentra a los cinco Bomberos. Atrápalos antes de que termine el plazo.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  cuaderno_bomberos: {
    cuando: "Después de completar el juego; la hora exacta no está confirmada.",
    detalle: "Completa las escondidas como humano para recibir el Cuaderno de los Bomberos. También puedes usar el código que aprendiste para entrar al escondite y hablar con Jim.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  hallar_hada_perdida: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Busca al hada extraviada. De día está en Ciudad Reloj Norte; de noche se desplaza hacia el este.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  restaurar_gran_hada: {
    cuando: "Después de encontrar al hada extraviada; la hora no está confirmada.",
    detalle: "Lleva el hada extraviada a la Fuente de la Gran Hada, en Ciudad Reloj Norte.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  mascara_gran_hada: {
    cuando: "Después de restaurar a la Gran Hada; la hora no está confirmada.",
    detalle: "Habla con la Gran Hada en su fuente después de devolverle el hada extraviada para recibir la máscara.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  rescatar_anciana_bombas: {
    cuando: "Día 1 · medianoche",
    detalle: "Espera en Ciudad Reloj Norte hasta la medianoche. Persigue a Sakon y golpea el saco con tu espada para ayudar a la anciana de la tienda de bombas.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "00:00", hasta: "00:00", modo: "instante" }],
    pendiente: false
  },
  mascara_explosiva: {
    cuando: "Día 1 · al detener el robo, a medianoche",
    detalle: "Detén el robo de Sakon y habla con la anciana para recibir la máscara explosiva.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "00:00", hasta: "00:00", modo: "instante" }],
    pendiente: false
  },
  bolsa_bombas: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Compra la bolsa de bombas en la tienda de bombas de Ciudad Reloj Oeste. El precio indicado es de 50 rupias.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  bolsa_bombas_grande: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Compra la bolsa grande de bombas por 90 rupias. Si ayudaste a la anciana, está en la tienda de bombas; si no, búscala en la tienda de curiosidades.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    requiere: ["bolsa_bombas"],
    pendiente: true
  },
  billetera_adulto: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Deposita 200 rupias en el banco de Ciudad Reloj para recibir la billetera de adulto.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  llave_habitacion: {
    cuando: "Día 1 · de 1:45 p. m. a 2:30 p. m.",
    detalle: "Ve a la recepción de la Posada Olla y habla con Anju. Responde que tienes una reserva para recibir la llave. No uses la forma deku.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "13:45", hasta: "14:30" }],
    pendiente: false
  },
  carta_kafei: {
    cuando: "Día 1 · de 11:30 p. m. a 5:00 a. m.",
    detalle: "Después de que el cartero entregue una carta a Anju, ponte la Máscara de Kafei y habla con ella. Regresa a la cocina a las 11:30 p. m. y habla con Anju para recibir su carta para Kafei.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "23:30", hasta: "05:00" }],
    requiere: ["hablar_anu_carta"],
    pendiente: false
  },
  colgante_recuerdos: {
    cuando: "Día 2 · de 1:00 p. m. a 3:00 p. m.",
    detalle: "Deja la carta de Anju en un buzón. Al día siguiente, ve al escondite de Kafei en la Piscina de lavandería y habla con él para recibir el colgante.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 2, desde: "13:00", hasta: "15:00" }],
    requiere: ["entregar_carta_kafei"],
    pendiente: false
  },
  botella_madame_aroma: {
    cuando: "Día 3 · desde las 6:00 p. m.; hora de cierre no confirmada.",
    detalle: "Entrega la carta especial a Madame Aroma en el Bar de leche para recibir Chateau Romani.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    requiere: ["entregar_especial_a_mama"],
    pendiente: true
  },
  mapa_tingle: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Habla con Tingle en Ciudad Reloj Norte y compra el mapa de la ciudad. El precio y el horario no están confirmados.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  mascara_kafei: {
    cuando: "Día 1 · de 10:00 a. m. a 6:00 p. m.",
    detalle: "Ve al ala oeste de la residencia del alcalde y habla con Madame Aroma para recibir la máscara de Kafei.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "10:00", hasta: "18:00" }],
    pendiente: false
  },
  mascara_bremen: {
    cuando: "Días 1 o 2 · después de las 6:00 p. m.",
    detalle: "Ve a la Piscina de lavandería de noche y habla con Guru-Guru para recibir la máscara de Bremen.",
    disponibilidad_tipo: "horario",
    disponibilidad: [
      { dia: 1, desde: "18:00", hasta: "06:00" },
      { dia: 2, desde: "18:00", hasta: "06:00" }
    ],
    pendiente: false
  },
  mascara_noche: {
    cuando: "Día 3 · de 10:00 p. m. a 6:00 a. m.",
    detalle: "Rescata a la anciana el primer día y reúne 500 rupias. Compra la máscara de la noche en la tienda de curiosidades.",
    requisitos_extra: ["Consigue la billetera de 500 rupias en la Casa de las Arañas del Océano, fuera de Ciudad Reloj."],
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 3, desde: "22:00", hasta: "06:00" }],
    requiere: ["rescatar_anciana_bombas"],
    pendiente: false
  },
  sombrero_cartero: {
    cuando: "Día 3 · después de entregar la carta especial; hora exacta no confirmada.",
    detalle: "Entrega la carta especial a Madame Aroma. Cuando el cartero salga de su oficina, habla con él para recibir su sombrero.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    requiere: ["entregar_especial_a_mama"],
    pendiente: true
  },
  mascara_lider_tropa: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Ve al Bar de leche y toca tus instrumentos para Toto y Gorman. Para recibir la máscara necesitas haber completado los tres templos y tener las formas indicadas.",
    requisitos_extra: ["Consigue las formas deku, goron y zora y completa los tres templos."],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  mascara_pareja: {
    cuando: "Día 3 · 4:30 a. m.",
    detalle: "Después de que Kafei recupere la Máscara del Sol, reúnete con Anju en la habitación del personal de la Posada Olla para recibir la máscara de la pareja.",
    requisitos_extra: ["Recupera la Máscara del Sol fuera de Ciudad Reloj antes de la reunión."],
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 3, desde: "04:30", hasta: "04:30", modo: "instante" }],
    requiere: ["entregar_colgante"],
    pendiente: false
  },
  corazon_plataforma_torre: {
    cuando: "Después de obtener el título de propiedad; la hora no está confirmada.",
    detalle: "Entrega la Lágrima de la Luna al comerciante Deku de Ciudad Reloj Sur para conseguir el título de propiedad. Usa la flor Deku para alcanzar la plataforma de la Torre del Reloj y recoger la pieza.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    requiere: ["titulo_tierra"],
    pendiente: false
  },
  corazon_arbol_norte: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "En Ciudad Reloj Norte, sube por los bloques o rueda por la rampa con la forma goron para alcanzar el árbol y recoger la pieza.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  corazon_keaton: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Ponte la Máscara de Keaton y golpea o recoge el arbusto central del grupo de arbustos de Ciudad Reloj Norte. Responde correctamente cinco preguntas.",
    requiere: ["mascara_keaton"],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  corazon_hermanas_rosa: {
    cuando: "Días 1 o 2 · de noche; hora exacta no confirmada.",
    detalle: "Ponte la Máscara de Kamaro y baila frente a las hermanas Rosa, cerca de la tienda de lotería.",
    requisitos_extra: ["Consigue la Máscara de Kamaro fuera de Ciudad Reloj."],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  corazon_cartero: {
    cuando: "Días 1 o 2 · de 3:00 p. m. a medianoche.",
    detalle: "Ve a la oficina postal y juega con el cartero. Detén el reloj exactamente en 10 segundos para ganar la pieza.",
    disponibilidad_tipo: "horario",
    disponibilidad: [
      { dia: 1, desde: "15:00", hasta: "00:00" },
      { dia: 2, desde: "15:00", hasta: "00:00" }
    ],
    pendiente: false
  },
  corazon_esgrima: {
    cuando: "Días 1 y 2 · todo el día; día 3 hasta las 11:00 p. m.",
    detalle: "En la escuela de esgrima, paga 10 rupias y elige el curso experto. Usa ataques en salto contra todos los troncos para lograr la puntuación perfecta.",
    disponibilidad_tipo: "horario",
    disponibilidad: [
      { dia: 1, desde: "06:00", hasta: "06:00", modo: "todo_el_dia" },
      { dia: 2, desde: "06:00", hasta: "06:00", modo: "todo_el_dia" },
      { dia: 3, desde: "06:00", hasta: "23:00" }
    ],
    pendiente: false
  },
  corazon_banco: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Deposita un total de 5.000 rupias en el banco de Ciudad Reloj para recibir la pieza de corazón.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  corazon_alcalde: {
    cuando: "Días 1 o 2 · de 10:00 a. m. a 6:00 p. m.",
    detalle: "En la residencia del alcalde, ponte la Máscara de la pareja y habla con el alcalde para terminar la discusión y recibir la pieza.",
    requiere: ["mascara_pareja"],
    disponibilidad_tipo: "horario",
    disponibilidad: [
      { dia: 1, desde: "10:00", hasta: "18:00" },
      { dia: 2, desde: "10:00", hasta: "18:00" }
    ],
    pendiente: false
  },
  corazon_juego_cofres: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Juega en la tienda de cofres con la forma goron para ganar la pieza de corazón. El horario aún no está confirmado.",
    requisitos_extra: ["Entra al juego con la forma goron."],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  corazon_bano_posada: {
    cuando: "A medianoche, cualquiera de los tres días.",
    detalle: "Entra al baño del primer piso de la Posada Olla y entrega papel a la mano que aparece. Puedes usar el título de propiedad o una carta.",
    requisitos_extra: ["Lleva un objeto de papel, como el título de propiedad o una carta."],
    disponibilidad_tipo: "horario",
    disponibilidad: [
      { dia: 1, desde: "00:00", hasta: "00:00", modo: "instante" },
      { dia: 2, desde: "00:00", hasta: "00:00", modo: "instante" },
      { dia: 3, desde: "00:00", hasta: "00:00", modo: "instante" }
    ],
    pendiente: false
  },
  corazon_abuela_1: {
    cuando: "Días 1 o 2 · durante el día; hora exacta no confirmada.",
    detalle: "Ponte la Máscara de la noche y escucha la historia del carnaval de Anju. Elige la respuesta «En la víspera del carnaval» para recibir una pieza.",
    requiere: ["mascara_noche"],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  corazon_abuela_2: {
    cuando: "Días 1 o 2 · durante el día; hora exacta no confirmada.",
    detalle: "Ponte la Máscara de la noche y escucha la historia de los cuatro gigantes de Anju. Elige la respuesta «No lo sé» para recibir otra pieza.",
    requiere: ["mascara_noche"],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  parque_deku_dia_1: {
    cuando: "Día 1 · de 6:00 a. m. a 11:30 p. m.",
    detalle: "Entra al parque Deku y completa el juego del día 1. Las plataformas se mueven de arriba abajo.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "06:00", hasta: "23:30" }],
    pendiente: false
  },
  parque_deku_dia_2: {
    cuando: "Día 2 · de 6:00 a. m. a 11:30 p. m.",
    detalle: "Vuelve al parque Deku y completa el juego del día 2. Las plataformas se mueven de lado a lado.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 2, desde: "06:00", hasta: "23:30" }],
    pendiente: false
  },
  parque_deku_dia_3: {
    cuando: "Día 3 · de 6:00 a. m. a 11:30 p. m.",
    detalle: "Vuelve por tercera vez al parque Deku y completa el juego del día 3. Hay plataformas con ambos movimientos.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 3, desde: "06:00", hasta: "23:30" }],
    pendiente: false
  },
  corazon_parque_deku: {
    cuando: "Día 3 · después del juego; el parque abre de 6:00 a. m. a 11:30 p. m.",
    detalle: "Completa los tres juegos del parque Deku en días consecutivos para recibir la pieza de corazón.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 3, desde: "06:00", hasta: "23:30" }],
    requiere: ["parque_deku_dia_3"],
    pendiente: false
  },
  cancion_curacion: {
    cuando: "Después de recuperar la ocarina; la hora exacta no está confirmada.",
    detalle: "Dentro de la Torre del Reloj, habla con el vendedor de máscaras felices y toca la melodía que te enseña para aprender la Canción de curación.",
    requisitos_extra: ["Recupera la Ocarina del Tiempo antes de hablar con el vendedor."],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  titulo_tierra: {
    cuando: "Después de obtener la Lágrima de la Luna; la hora no está confirmada.",
    detalle: "Ve a Ciudad Reloj Sur y entrega la Lágrima de la Luna al comerciante Deku para recibir el título de propiedad.",
    requisitos_extra: ["Consigue la Lágrima de la Luna en el Campo de Termina tras mirar al Skull Kid por el telescopio."],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  hablar_anu_carta: {
    cuando: "Día 1 · de 2:00 p. m. a 7:00 p. m.",
    detalle: "Después de que el cartero entregue una carta en la posada, ponte la Máscara de Kafei y habla con Anju. Acuerda reunirte con ella en la cocina a las 11:30 p. m.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "14:00", hasta: "19:00" }],
    pendiente: false
  },
  entregar_carta_kafei: {
    cuando: "Día 1 · de 11:30 p. m. a 5:00 a. m.",
    detalle: "Al salir de la Posada Olla con la carta de Anju, déjala en cualquier buzón de Ciudad Reloj.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 1, desde: "23:30", hasta: "05:00" }],
    pendiente: false
  },
  entregar_colgante: {
    cuando: "Día 2 · de 4:00 p. m. a 8:00 p. m., o día 3 · de 6:00 a. m. a 12:00 p. m.",
    detalle: "Lleva el colgante de recuerdos a Anju en la Posada Olla. También puedes entregárselo el día 3 antes del mediodía.",
    disponibilidad_tipo: "horario",
    disponibilidad: [
      { dia: 2, desde: "16:00", hasta: "20:00" },
      { dia: 3, desde: "06:00", hasta: "12:00" }
    ],
    pendiente: false
  },
  visitar_escondite_dia3: {
    cuando: "Día 3 · de 1:00 p. m. a 6:00 p. m.",
    detalle: "Ve al escondite de Kafei en la Piscina de lavandería. Habla con el dueño de la tienda para recibir la Máscara de Keaton y la carta especial para Madame Aroma.",
    requisitos_extra: ["Necesitas la Máscara de Garo y el gancho para completar esta cadena fuera de Ciudad Reloj."],
    evitar: ["rescatar_anciana_bombas"],
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 3, desde: "13:00", hasta: "18:00" }],
    pendiente: false
  },
  entregar_especial_a_mama: {
    cuando: "Día 3 · a las 6:00 p. m.; el cierre no está confirmado.",
    detalle: "Lleva la carta especial al Bar de leche y entrégasela a Madame Aroma.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 3, desde: "18:00", hasta: "18:00", modo: "instante" }],
    pendiente: false
  },
  juego_honey_dia1: {
    cuando: "Día 1 · horario sin confirmar.",
    detalle: "Gana la primera ronda del juego de Honey y Darling. Para esta ronda necesitas Bombchus.",
    requisitos_extra: ["Ten arco y bolsa de bombas para participar."],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  juego_honey_dia2: {
    cuando: "Día 2 · horario sin confirmar.",
    detalle: "Vuelve al juego de Honey y Darling y gana la ronda del segundo día.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  juego_honey_dia3: {
    cuando: "Día 3 · horario sin confirmar.",
    detalle: "Gana la ronda del tercer día sin perder las victorias de los dos días anteriores.",
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  entrega_especial: {
    cuando: "Día 3 · de 1:00 p. m. a 6:00 p. m.",
    detalle: "Visita el escondite de Kafei en la Piscina de lavandería y habla con el dueño de la tienda para recibir la carta especial.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 3, desde: "13:00", hasta: "18:00" }],
    requiere: ["visitar_escondite_dia3"],
    pendiente: false
  },
  mascara_keaton: {
    cuando: "Día 3 · de 1:00 p. m. a 6:00 p. m.",
    detalle: "En el escondite de Kafei, habla con el dueño de la tienda para recibir la Máscara de Keaton. No rescates a la anciana de la tienda de bombas el día 1: eso cambia el recorrido de Kafei.",
    disponibilidad_tipo: "horario",
    disponibilidad: [{ dia: 3, desde: "13:00", hasta: "18:00" }],
    requiere: ["visitar_escondite_dia3"],
    evitar: ["rescatar_anciana_bombas"],
    pendiente: false
  },
  corazon_arqueria: {
    cuando: "De 6:00 a. m. a 10:00 p. m.; día aún no confirmado.",
    detalle: "En la galería de tiro de Ciudad Reloj Este, acierta a todos los Octorok rojos y consigue la puntuación perfecta de 50 puntos.",
    requisitos_extra: ["Necesitas el arco."],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  corazon_honey_darling: {
    cuando: "Después de ganar tres días seguidos; horario sin confirmar.",
    detalle: "Gana el juego de Honey y Darling durante tres días consecutivos para recibir la pieza de corazón.",
    requiere: ["juego_honey_dia3"],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  },
  corazon_buzon_cartero: {
    cuando: "Este dato aún no está confirmado.",
    detalle: "Ponte el sombrero del cartero y revisa un buzón de Ciudad Reloj para encontrar la pieza de corazón.",
    requiere: ["sombrero_cartero"],
    disponibilidad_tipo: "sin_confirmar",
    disponibilidad: [],
    pendiente: true
  }
};

Object.keys(PASOS).forEach(function (id) {
  const paso = PASOS[id];
  const datos = DATOS_JUGADOR[id];
  if (datos) Object.assign(paso, datos);
  if (!paso.detalle || !paso.cuando) {
    paso.detalle = paso.detalle || "Este dato aún no está confirmado.";
    paso.cuando = paso.cuando || "Este dato aún no está confirmado.";
    paso.pendiente = true;
  }
  if (!Array.isArray(paso.disponibilidad)) paso.disponibilidad = [];
  if (!paso.disponibilidad_tipo) paso.disponibilidad_tipo = "sin_confirmar";
  if (!Array.isArray(paso.requisitos_extra)) paso.requisitos_extra = [];
  if (!Array.isArray(paso.requiere)) paso.requiere = [];
  if (paso.verificado_3ds !== true) paso.verificado_3ds = false;
});

PASOS.hallar_hada_perdida.lugar_id = "reloj_norte";

const FUENTES_SUPLEMENTARIAS = {
  inicio: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Prologue.txt"],
  globo_bomberos: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Prologue.txt"],
  juego_bomberos: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Prologue.txt"],
  cuaderno_bomberos: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_The_Bomber_s_Notebook.txt"],
  hallar_hada_perdida: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Prologue.txt"],
  restaurar_gran_hada: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"],
  mascara_gran_hada: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"],
  rescatar_anciana_bombas: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"],
  mascara_explosiva: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"],
  llave_habitacion: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  carta_kafei: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  colgante_recuerdos: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  botella_madame_aroma: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  mapa_tingle: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Prologue.txt"],
  mascara_kafei: [
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt",
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"
  ],
  mascara_bremen: [
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_The_Sadness_of_Guru_Guru.txt",
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"
  ],
  mascara_noche: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"],
  sombrero_cartero: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  mascara_lider_tropa: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"],
  mascara_pareja: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  corazon_plataforma_torre: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_arbol_norte: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_keaton: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_hermanas_rosa: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_cartero: [
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt",
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"
  ],
  corazon_esgrima: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_banco: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_alcalde: [
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt",
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"
  ],
  corazon_juego_cofres: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_bano_posada: [
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Toilet_Paper_.txt",
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"
  ],
  corazon_abuela_1: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_abuela_2: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_parque_deku: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  cancion_curacion: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Prologue.txt"],
  titulo_tierra: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Prologue.txt"],
  hablar_anu_carta: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  entregar_carta_kafei: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  entregar_colgante: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  visitar_escondite_dia3: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  entregar_especial_a_mama: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  juego_honey_dia1: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  juego_honey_dia2: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  juego_honey_dia3: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  entrega_especial: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt"],
  mascara_keaton: [
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt",
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Masks.txt"
  ],
  corazon_arqueria: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_honey_darling: ["guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"],
  corazon_buzon_cartero: [
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Link_the_Matchmaker.txt",
    "guia_texto/The_Legend_of_Zelda__Majora_s_Mask_Heart_Pieces.txt"
  ]
};

Object.keys(FUENTES_SUPLEMENTARIAS).forEach(function (id) {
  PASOS[id].fuentes = Array.from(new Set((PASOS[id].fuentes || []).concat(FUENTES_SUPLEMENTARIAS[id])));
});
