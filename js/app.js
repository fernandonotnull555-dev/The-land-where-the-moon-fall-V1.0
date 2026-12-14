/*
 * INTERFAZ: mapa, buscador, guía paso a paso, rutas, progreso y ciclo de 3 días.
 */
(function () {
  "use strict";
  const T = window.TERMINA;
  const NODOS = T.NODOS, LUGARES = T.LUGARES, REGIONES = T.REGIONES, MAPAS = T.MAPAS, NPCS = T.NPCS;
  const CATEGORIAS = T.CATEGORIAS, SEGUIBLES = T.SEGUIBLES, Progreso = T.Progreso, Motor = T.Motor;
  const NS = "http://www.w3.org/2000/svg";
  const NOMBRE_ESTADO = ["Pendiente", "En proceso", "Conseguido"];
  const CLASE_ESTADO = ["pendiente", "proceso", "conseguido"];
  const TIPO_LUGAR = { ciudad: "Ciudad", zona: "Zona", edificio: "Edificio", tienda: "Tienda", casa: "Casa", cueva: "Cueva / gruta", npc: "Personaje", mazmorra: "Mazmorra", punto: "Punto de interés" };
  const GLIFO_LUGAR = { ciudad: "◷", zona: "◆", edificio: "⌂", tienda: "¤", casa: "⌂", cueva: "◠", npc: "☺", mazmorra: "⛫", punto: "•" };

  const estado = {
    seleccion: null, guia: null, mantener: new Set(), rutaVisible: true, pasoFoco: 0, historial: [], salaSel: null,
    lugarSel: null, categorias: new Set(SEGUIBLES), filtroEstado: "todo", marcadores: true,
    detalle: null, vista: "guia", instante: 0, catBusqueda: null, indiceSug: -1
  };

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, atributos) {
    const e = document.createElement(tag);
    if (atributos) Object.keys(atributos).forEach(function (k) {
      const v = atributos[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "texto") e.textContent = v;
      else if (k === "html") e.innerHTML = v;
      else if (k === "clase") e.className = v;
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    });
    for (let i = 2; i < arguments.length; i++) {
      const h = arguments[i];
      if (h === null || h === undefined || h === false) continue;
      if (Array.isArray(h)) h.forEach(function (x) { if (x) e.append(x); }); else e.append(h);
    }
    return e;
  }
  function svgEl(tag, atributos) {
    const e = document.createElementNS(NS, tag);
    Object.keys(atributos || {}).forEach(function (k) { e.setAttribute(k, atributos[k]); });
    return e;
  }
  function icono(nodo, clase) {
    if (nodo && nodo.icono) return el("img", { clase: "ico " + (clase || ""), src: nodo.icono, alt: "", loading: "lazy", draggable: "false" });
    const cat = CATEGORIAS[nodo && nodo.tipo] || CATEGORIAS.evento;
    return el("span", { clase: "ico ico--glifo " + (clase || ""), style: "--c:" + cat.color, "aria-hidden": "true", texto: cat.glifo });
  }
  function retratoLugar(lugar, clase) {
    const personaje = lugar && lugar.personaje ? NPCS[lugar.personaje] : null;
    return personaje && personaje.img
      ? el("img", { clase: "ico " + (clase || ""), src: personaje.img, alt: "", loading: "lazy", draggable: "false" })
      : null;
  }
  function posicion(lugarId) {
    const lugar = LUGARES[lugarId];
    const ajuste = Progreso.coords()[lugarId];
    return ajuste ? { x: ajuste.x, y: ajuste.y } : { x: lugar.x, y: lugar.y };
  }
  function avisar(texto, accion) {
    const a = $("#aviso-flotante");
    a.textContent = texto;
    a.classList.toggle("con-accion", Boolean(accion));
    if (accion) a.append(el("button", { type: "button", clase: "aviso-flotante__accion", onclick: function () { a.classList.remove("visible"); accion.fn(); } }, accion.texto));
    a.classList.add("visible");
    clearTimeout(avisar.t);
    avisar.t = setTimeout(function () { a.classList.remove("visible"); }, accion ? 6000 : 2600);
  }

  /** Cambia el estado de un elemento; si se autocompletan requisitos, ofrece deshacer. */
  function fijarEstadoUI(id, valor) {
    const copia = Progreso.instantanea();
    const auto = Progreso.fijarEstado(id, valor) || [];
    const nombre = NODOS[id].nombre;
    if (auto.length) avisar(nombre + ": conseguido · " + auto.length + " requisito" + (auto.length > 1 ? "s previos marcados" : " previo marcado"), { texto: "Deshacer", fn: function () { Progreso.restaurar(copia); } });
    else avisar(nombre + ": " + NOMBRE_ESTADO[valor].toLowerCase());
  }
  function rutaFuente(f) {
    if (f === "PACK") return { texto: "Pack PopTracker (locations/*.jsonc)", href: "./Majoras-Mask-AP-PopTracker-Pack-cube/locations/" };
    return { texto: f.replace(/_/g, " ").trim(), href: "./" + T.FUENTES_PREFIJO + f + ".txt" };
  }

  // Elementos seguibles agrupados por lugar.
  const POR_LUGAR = {};
  Object.keys(NODOS).forEach(function (id) {
    const nodo = NODOS[id];
    if (SEGUIBLES.indexOf(nodo.tipo) === -1) return;
    (POR_LUGAR[nodo.lugar] = POR_LUGAR[nodo.lugar] || []).push(id);
  });
  // Lugares interiores (padre): en el mapa general se agrupan en el marcador del padre.
  const HIJOS = {};
  Object.keys(LUGARES).forEach(function (id) { const pa = LUGARES[id].padre; if (pa) (HIJOS[pa] = HIJOS[pa] || []).push(id); });
  function descendientes(id) { const r = [id]; (HIJOS[id] || []).forEach(function (h) { r.push.apply(r, descendientes(h)); }); return r; }
  function itemsDe(id) { return descendientes(id).reduce(function (a, l) { return a.concat(POR_LUGAR[l] || []); }, []); }
  function marcadorDe(id) { let l = LUGARES[id]; while (l && l.padre) l = LUGARES[l.padre]; return l ? l.id : id; }

  /* ------------------------------------------------------------------ */
  /* Visores                                                             */
  /* ------------------------------------------------------------------ */
  let visor, visorDetalle;
  // Cambia con cada modificación del progreso: permite no reconstruir paneles
  // (Progreso, 3 días) cuando se vuelve a ellos sin que nada haya cambiado.
  let versionDatos = 0;

  function iniciar() {
    const errores = Motor.validar();
    if (errores.length) console.warn("Datos con incidencias:", errores);

    const tapadoPorPanel = function (raiz) {
      return function () {
        const panel = $("#panel");
        if (window.innerWidth > 900 || !panel) return 0;
        const rp = panel.getBoundingClientRect(), rv = raiz.getBoundingClientRect();
        return Math.max(0, rv.bottom - rp.top);
      };
    };
    const tapadoDerecha = function () {
      const panel = $("#panel");
      if (window.innerWidth <= 900 || !panel || panel.classList.contains("plegado")) return 0;
      return Math.max(0, $("#visor-principal").getBoundingClientRect().right - panel.getBoundingClientRect().left);
    };
    visor = new T.Visor($("#visor-principal"), { zoomMax: 9, tapadoAbajo: tapadoPorPanel($("#visor-principal")), tapadoDerecha: tapadoDerecha });
    visorDetalle = new T.Visor($("#visor-detalle"), { zoomMax: 6 });

    construirCategorias();
    enlazarBarra();
    enlazarMapa();
    enlazarPanel();
    enlazarAjustes();
    Progreso.alCambiar(function () { versionDatos++; refrescar(); });

    visor.cargar(MAPAS.termina.img, MAPAS.termina.w, MAPAS.termina.h).then(function () {
      renderRegiones();
      renderMarcadores();
      leerHash(true);
    }).catch(function () { avisar("No se pudo cargar la imagen del mapa de Termina."); });

    renderProgreso();
    renderCiclo();
    actualizarAnillo();
    if (!estado.seleccion) renderGuiaVacia();
    $("#resumen-datos").textContent = resumenDatos();
    window.addEventListener("hashchange", function () { leerHash(false); });
  }

  function resumenDatos() {
    const total = Object.keys(NODOS).length;
    const pendientes = Object.keys(NODOS).filter(function (id) { return NODOS[id].verif !== true; }).length;
    return total + " elementos y misiones, " + Object.keys(LUGARES).length + " lugares. " + pendientes + " con algún dato pendiente de verificación.";
  }

  function refrescar() {
    if (estado.seleccion) {
      estado.guia = Motor.construirGuia(estado.seleccion, { mantener: estado.mantener });
      renderGuia();
    }
    renderMarcadores();
    renderRuta();
    if (estado.detalle) renderDetalle();
    if (estado.vista === "lugar" && estado.lugarSel) renderLugar();
    if (estado.vista === "progreso") renderProgreso();
    if (estado.vista === "ciclo") renderCiclo();
    actualizarAnillo();
    construirCategorias();
  }

  /* ------------------------------------------------------------------ */
  /* Barra superior: categorías, buscador, botones                       */
  /* ------------------------------------------------------------------ */
  function contar(tipo) {
    const ids = Object.keys(NODOS).filter(function (id) { return NODOS[id].tipo === tipo && !NODOS[id].temporal; });
    return { total: ids.length, hechos: ids.filter(function (id) { return Progreso.estado(id) === 2; }).length };
  }

  /* Los chips se crean una vez y después solo se actualizan su estado y su
   * recuento (antes se destruían y recreaban en cada cambio de progreso). */
  let chipsCat = null;
  function construirCategorias() {
    const nav = $("#categorias");
    const todas = estado.categorias.size === SEGUIBLES.length;
    const cuentas = {};
    SEGUIBLES.forEach(function (tipo) { cuentas[tipo] = contar(tipo); });
    const estructura = SEGUIBLES.filter(function (t) { return cuentas[t].total; }).join(",");
    if (!chipsCat || chipsCat.estructura !== estructura) {
      nav.textContent = "";
      chipsCat = { estructura: estructura, chips: {} };
      chipsCat.todas = el("button", {
        type: "button", clase: "chip-cat chip-cat--todas",
        onclick: function () { const t = estado.categorias.size === SEGUIBLES.length; estado.categorias = new Set(t ? [] : SEGUIBLES); construirCategorias(); renderMarcadores(); }
      });
      nav.append(chipsCat.todas);
      SEGUIBLES.forEach(function (tipo) {
        const cat = CATEGORIAS[tipo];
        if (!cuentas[tipo].total) return;
        const cuenta = el("span", { clase: "chip-cat__cuenta" });
        const b = el("button", {
          type: "button", clase: "chip-cat", style: "--c:" + cat.color,
          title: "Mostrar u ocultar " + cat.nombre.toLowerCase() + " en el mapa",
          onclick: function () {
            if (estado.categorias.has(tipo)) estado.categorias.delete(tipo); else estado.categorias.add(tipo);
            construirCategorias(); renderMarcadores();
          }
        }, el("span", { clase: "chip-cat__glifo", "aria-hidden": "true", texto: cat.glifo }), cat.nombre, cuenta);
        chipsCat.chips[tipo] = { boton: b, cuenta: cuenta };
        nav.append(b);
      });
    }
    fijarAtributo(chipsCat.todas, "aria-pressed", String(todas));
    fijarTexto(chipsCat.todas, todas ? "Ocultar todo" : "Mostrar todo");
    Object.keys(chipsCat.chips).forEach(function (tipo) {
      const c = cuentas[tipo], chip = chipsCat.chips[tipo];
      fijarAtributo(chip.boton, "aria-pressed", String(estado.categorias.has(tipo)));
      fijarTexto(chip.cuenta, c.hechos + "/" + c.total);
    });
  }
  function fijarAtributo(e, k, v) { if (e.getAttribute(k) !== v) e.setAttribute(k, v); }
  function fijarTexto(e, t) { if (e.textContent !== t) e.textContent = t; }

  function actualizarAnillo() {
    let total = 0, hechos = 0;
    SEGUIBLES.forEach(function (t) { const c = contar(t); total += c.total; hechos += c.hechos; });
    const p = total ? Math.round((hechos / total) * 100) : 0;
    $("#anillo-progreso").style.setProperty("--p", p);
    $("#porcentaje-progreso").textContent = p + "%";
    $("#abrir-progreso").title = "Progreso: " + hechos + " de " + total + " elementos conseguidos";
  }

  function enlazarBarra() {
    const entrada = $("#busqueda"), lista = $("#sugerencias");
    // Al escribir rápido se pinta una sola vez por fotograma.
    let sugPendiente = 0;
    function sugerenciasAlFotograma() { if (!sugPendiente) sugPendiente = requestAnimationFrame(function () { sugPendiente = 0; renderSugerencias(); }); }
    function sugerenciasYa() { if (sugPendiente) { cancelAnimationFrame(sugPendiente); sugPendiente = 0; renderSugerencias(); } }
    entrada.addEventListener("input", function () { estado.indiceSug = -1; sugerenciasAlFotograma(); });
    entrada.addEventListener("focus", function () { sugerenciasYa(); renderSugerencias(); });
    entrada.addEventListener("keydown", function (e) {
      sugerenciasYa();
      const opciones = lista.querySelectorAll("[role=option]");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!opciones.length) return;
        estado.indiceSug = (estado.indiceSug + (e.key === "ArrowDown" ? 1 : -1) + opciones.length) % opciones.length;
        opciones.forEach(function (o, i) { o.setAttribute("aria-selected", String(i === estado.indiceSug)); });
        opciones[estado.indiceSug].scrollIntoView({ block: "nearest" });
        entrada.setAttribute("aria-activedescendant", opciones[estado.indiceSug].id);
        mostrarFichaSug(estado.indiceSug);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const o = opciones[Math.max(0, estado.indiceSug)];
        if (o) o.click();
      } else if (e.key === "Escape") { cerrarSugerencias(); entrada.blur(); }
    });
    document.addEventListener("pointerdown", function (e) { if (!e.target.closest("#buscador")) cerrarSugerencias(); if (!e.target.closest("#menu-mapas, #abrir-mapas")) cerrarMenuMapas(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); entrada.focus(); entrada.select(); }
      if (e.key === "Escape" && estado.detalle && !document.querySelector("dialog[open]")) cerrarDetalle();
    });

    $("#abrir-progreso").addEventListener("click", function () { mostrarVista("progreso"); });
    $("#abrir-ciclo").addEventListener("click", function () { mostrarVista("ciclo"); });
    $("#abrir-ajustes").addEventListener("click", function () { sincronizarAjustes(); $("#dialogo-ajustes").showModal(); });
    $("#abrir-mapas").addEventListener("click", function () {
      const menu = $("#menu-mapas");
      if (!menu.hidden) { cerrarMenuMapas(); return; }
      menu.textContent = "";
      menu.append(el("p", { clase: "menu-mapas__titulo", texto: "Planos y mazmorras" }));
      Object.keys(MAPAS).filter(function (k) { return k !== "termina"; }).forEach(function (k) {
        menu.append(el("button", { type: "button", role: "menuitem", clase: MAPAS[k].mazmorra ? "es-mazmorra" : "", onclick: function () { cerrarMenuMapas(); abrirDetalle(k); } },
          el("span", { "aria-hidden": "true", texto: MAPAS[k].mazmorra ? "⛫" : "▦" }), MAPAS[k].nombre));
      });
      menu.hidden = false;
      $("#abrir-mapas").setAttribute("aria-expanded", "true");
      menu.querySelector("button").focus();
    });
  }
  /* Ficha de vista previa del resultado activo del buscador. */
  function mostrarFichaSug(i) {
    const ficha = document.getElementById("ficha-sug");
    const r = estado.resultadosSug && estado.resultadosSug[i];
    if (!ficha) return;
    ficha.textContent = "";
    if (!r) { ficha.hidden = true; return; }
    ficha.hidden = false;
    const entrada = $("#busqueda");
    const cerrarY = function (fn) { return function () { cerrarSugerencias(); entrada.blur(); fn(); }; };
    if (r.tipo === "lugar") {
      const lugar = r.lugar, region = REGIONES[lugar.region];
      ficha.append(el("div", { clase: "ficha-sug__cab" },
        el("span", { clase: "ico ico--glifo ficha-sug__ico", style: "--c:#e8c46a", texto: GLIFO_LUGAR[lugar.tipo] || "•" }),
        el("div", null, el("p", { clase: "ficha__cat", texto: (TIPO_LUGAR[lugar.tipo] || "Lugar") + (region ? " · " + region.nombre : "") }), el("h3", { texto: lugar.nombre }), el("p", { clase: "ficha__en", texto: lugar.en }))));
      const its = itemsDe(lugar.id);
      ficha.append(el("p", { clase: "ficha-sug__desc", texto: its.length ? "Se consigue aquí: " + its.slice(0, 6).map(function (n) { return NODOS[n].nombre; }).join(", ") + (its.length > 6 ? "…" : "") : "Sin objetos registrados en este lugar." }));
      ficha.append(el("div", { clase: "acciones-ruta" },
        el("button", { type: "button", clase: "boton boton--primario", onpointerdown: function (e) { e.preventDefault(); }, onclick: cerrarY(function () { seleccionarLugar(lugar.id, true); }) }, "⌖ Ver en el mapa")));
      return;
    }
    const nodo = r.nodo, cat = CATEGORIAS[nodo.tipo], lugar = LUGARES[nodo.lugar], region = lugar && REGIONES[lugar.region];
    const dif = Motor.dificultad(nodo.id), est = Motor.estadoNodo(nodo.id), m = Motor.metodoDe(nodo.id);
    ficha.append(el("div", { clase: "ficha-sug__cab", style: "--c:" + cat.color },
      el("div", { clase: "ficha__icono" }, icono(nodo)),
      el("div", null,
        el("p", { clase: "ficha__cat", texto: cat.singular + (nodo.num ? " · nº " + nodo.num : "") }),
        el("h3", { texto: nodo.nombre }),
        nodo.en ? el("p", { clase: "ficha__en", lang: "en", texto: nodo.en }) : null)));
    const dl = el("dl", { clase: "ficha-sug__datos" });
    function fila(t, c) { if (c) dl.append(el("dt", { texto: t }), el("dd", null, c)); }
    fila("Ubicación", (lugar ? lugar.nombre : "") + (region ? " · " + region.nombre : ""));
    fila("Estado", el("span", { clase: "etiqueta-estado etiqueta-estado--" + CLASE_ESTADO[est], texto: NOMBRE_ESTADO[est] }));
    fila("Complejidad", el("span", { clase: "dificultad dificultad--" + dif.nivel, title: "Calculada a partir de la cadena de requisitos" },
      el("i", { "aria-hidden": "true", texto: "◆".repeat(dif.nivel) + "◇".repeat(4 - dif.nivel) }), " " + dif.texto + " · " + dif.requisitos + " requisitos" + (dif.ciclo ? " · en un solo ciclo" : dif.cicloCadena ? " · incluye tramos de un solo ciclo" : "") + (dif.horario ? " · pasos con horario" : "")));
    if (nodo.cuando) fila("Cuándo", cuandoTexto(nodo));
    ficha.append(dl);
    if (nodo.desc) ficha.append(el("p", { clase: "ficha-sug__desc", texto: nodo.desc }));
    if (m.req.length) ficha.append(el("div", { clase: "ficha-sug__req" }, el("span", { clase: "ficha-sug__rotulo", texto: "Requisitos directos" }),
      el("div", { clase: "chips chips--mini" }, m.req.map(function (q) { const ok = Motor.satisfecho(q); return el("span", { clase: "chip-mini" + (ok ? " chip-mini--ok" : "") }, NODOS[q].nombre + (ok ? " ✓" : "")); }))));
    if (nodo.verif !== true) ficha.append(el("p", { clase: "ficha-sug__verif", texto: nodo.verif === false ? "Pendiente de verificación" : "Verificación parcial" }));
    ficha.append(el("div", { clase: "acciones-ruta" },
      el("button", { type: "button", clase: "boton boton--primario", onpointerdown: function (e) { e.preventDefault(); }, onclick: cerrarY(function () { seleccionar(nodo.id); }) }, "▶ Iniciar guía"),
      el("button", { type: "button", clase: "boton boton--secundario", onpointerdown: function (e) { e.preventDefault(); }, onclick: cerrarY(function () { seleccionarLugar(nodo.lugar, true); }) }, "⌖ Ubicación")));
  }

  function cerrarMenuMapas() { $("#menu-mapas").hidden = true; $("#abrir-mapas").setAttribute("aria-expanded", "false"); }
  function cerrarSugerencias() { $("#sugerencias").hidden = true; $("#busqueda").setAttribute("aria-expanded", "false"); }

  const DESTACADOS = ["capucha_conejo", "mascara_deidad_fiera", "mascara_pareja", "mascara_romani", "mascara_noche", "mascara_piedra", "mascara_garo", "mascara_gigante", "espada_gran_hada", "cancion_tormentas", "botella_madame_aroma", "corazon_titulo_final"];

  function renderSugerencias() {
    const entrada = $("#busqueda"), lista = $("#sugerencias");
    const q = entrada.value.trim();
    lista.textContent = "";
    // Filtros rápidos por categoría dentro del desplegable.
    const filtros = el("div", { clase: "sugerencias__filtros", role: "group", "aria-label": "Filtrar resultados" });
    [["", "Todo"], ["mascara", "Máscaras"], ["corazon", "Corazones"], ["cancion", "Canciones"], ["botella", "Botellas"], ["mejora", "Mejoras"], ["objeto", "Objetos"], ["mazmorra", "Mazmorras"], ["lugar", "Lugares"]].forEach(function (f) {
      filtros.append(el("button", {
        type: "button", "aria-pressed": String((estado.catBusqueda || "") === f[0]),
        onpointerdown: function (e) { e.preventDefault(); },
        onclick: function () { estado.catBusqueda = f[0] || null; renderSugerencias(); entrada.focus(); }
      }, f[1]));
    });
    lista.append(filtros);
    const cuerpo = el("div", { clase: "sugerencias__cuerpo" });
    const columna = el("div", { clase: "sugerencias__lista" });
    const ficha = el("div", { clase: "sugerencias__ficha", id: "ficha-sug", "aria-live": "polite" });
    cuerpo.append(columna, ficha);
    lista.append(cuerpo);
    estado.resultadosSug = [];

    let resultados;
    if (!q && !estado.catBusqueda) {
      columna.append(el("p", { clase: "sugerencias__titulo", texto: "Prueba con…" }));
      resultados = DESTACADOS.map(function (id) { return { id: id, tipo: "nodo", nodo: NODOS[id] }; });
    } else {
      resultados = Motor.buscar(q, { categorias: estado.catBusqueda ? new Set([estado.catBusqueda]) : null, limite: q ? 14 : 60 });
    }
    estado.resultadosSug = resultados;
    if (!resultados.length) columna.append(el("p", { clase: "sugerencias__vacio", texto: "Sin resultados para «" + q + "». Prueba con el nombre en inglés o una parte del nombre." }));
    resultados.forEach(function (r, i) {
      let opcion;
      if (r.tipo === "nodo") {
        const nodo = r.nodo, cat = CATEGORIAS[nodo.tipo], lugar = LUGARES[nodo.lugar];
        const nReq = Motor.metodoDe(nodo.id).req.length;
        const est = Motor.estadoNodo(nodo.id);
        const dif = Motor.dificultad(nodo.id);
        opcion = el("div", { role: "option", id: "sug-" + i, clase: "sugerencia", "aria-selected": String(i === estado.indiceSug), onclick: function () { cerrarSugerencias(); entrada.blur(); seleccionar(nodo.id); }, onmouseenter: function () { mostrarFichaSug(i); } },
          icono(nodo, "sugerencia__ico"),
          el("div", { clase: "sugerencia__texto" },
            el("strong", { texto: nodo.nombre }),
            el("span", null, el("em", { style: "--c:" + cat.color, texto: cat.singular }), " · ", lugar ? lugar.nombre : "", nodo.en ? " · " + nodo.en : "")),
          el("div", { clase: "sugerencia__meta" },
            el("span", { clase: "etiqueta-estado etiqueta-estado--" + CLASE_ESTADO[est], texto: NOMBRE_ESTADO[est] }),
            el("span", { clase: "sugerencia__req", title: dif.requisitos + " requisitos encadenados", texto: (nReq ? nReq + " req." : "sin req.") + " · " + dif.texto })));
      } else {
        const lugar = r.lugar, region = REGIONES[lugar.region];
        opcion = el("div", { role: "option", id: "sug-" + i, clase: "sugerencia", "aria-selected": String(i === estado.indiceSug), onclick: function () { cerrarSugerencias(); entrada.blur(); seleccionarLugar(lugar.id, true); }, onmouseenter: function () { mostrarFichaSug(i); } },
          el("span", { clase: "ico ico--glifo sugerencia__ico", style: "--c:#e8c46a", "aria-hidden": "true", texto: GLIFO_LUGAR[lugar.tipo] || "•" }),
          el("div", { clase: "sugerencia__texto" }, el("strong", { texto: lugar.nombre }), el("span", null, el("em", { style: "--c:#e8c46a", texto: TIPO_LUGAR[lugar.tipo] || "Lugar" }), " · ", region ? region.nombre : "")),
          el("div", { clase: "sugerencia__meta" }, el("span", { clase: "sugerencia__req", texto: itemsDe(lugar.id).length + " elem." })));
      }
      columna.append(opcion);
    });
    mostrarFichaSug(Math.max(0, estado.indiceSug));
    lista.hidden = false;
    entrada.setAttribute("aria-expanded", "true");
  }

  /* ------------------------------------------------------------------ */
  /* Mapa principal: regiones, marcadores, ruta                          */
  /* ------------------------------------------------------------------ */
  function enlazarMapa() {
    $("#zoom-mas").addEventListener("click", function () { visor.zoomEn(1.5, undefined, undefined, true); });
    $("#zoom-menos").addEventListener("click", function () { visor.zoomEn(1 / 1.5, undefined, undefined, true); });
    $("#zoom-encajar").addEventListener("click", function () { visor.encajar(true); });
    $("#detalle-mas").addEventListener("click", function () { visorDetalle.zoomEn(1.5, undefined, undefined, true); });
    $("#detalle-menos").addEventListener("click", function () { visorDetalle.zoomEn(1 / 1.5, undefined, undefined, true); });
    $("#detalle-encajar").addEventListener("click", function () { visorDetalle.encajar(true); });
    $("#detalle-cerrar").addEventListener("click", function () { cerrarDetalle(); });
    $("#detalle-volver").addEventListener("click", function () { cerrarDetalle(); });
    $("#detalle-checks").addEventListener("click", function () {
      const b = $("#detalle-checks"), v = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(v));
      $("#visor-detalle").classList.toggle("sin-checks", !v);
    });
    $("#alternar-marcadores").addEventListener("click", function () {
      estado.marcadores = !estado.marcadores;
      $("#alternar-marcadores").setAttribute("aria-pressed", String(estado.marcadores));
      $("#visor-principal").classList.toggle("sin-marcadores", !estado.marcadores);
    });
    document.querySelectorAll("#filtro-estado [data-estado]").forEach(function (b) {
      b.addEventListener("click", function () {
        estado.filtroEstado = b.dataset.estado;
        document.querySelectorAll("#filtro-estado [data-estado]").forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
        renderMarcadores();
      });
    });
    $("#hud-anterior").addEventListener("click", function () { enfocarPaso(estado.pasoFoco - 1); });
    $("#hud-siguiente").addEventListener("click", function () { enfocarPaso(estado.pasoFoco + 1); });
    $("#hud-cerrar").addEventListener("click", cancelarRuta);
  }

  function renderRegiones() {
    const capa = $("#visor-principal .capa-regiones");
    capa.textContent = "";
    Object.keys(REGIONES).forEach(function (id) {
      const r = REGIONES[id];
      capa.append(el("div", { clase: "region-etiqueta", style: "left:" + r.x + "px;top:" + r.y + "px;--c:" + r.color },
        el("span", { texto: r.nombre }), el("small", { texto: r.en })));
    });
  }

  function itemsVisibles(lugarId, soloPropios) {
    return (soloPropios ? (POR_LUGAR[lugarId] || []) : itemsDe(lugarId)).filter(function (id) {
      if (!estado.categorias.has(NODOS[id].tipo)) return false;
      const e = Motor.estadoNodo(id);
      return estado.filtroEstado === "todo" || CLASE_ESTADO[e] === estado.filtroEstado;
    });
  }

  function nivelMinimo(lugar) {
    if (lugar.tipo === "mazmorra" || lugar.tipo === "ciudad") return 1;
    if (lugar.id === "torre_reloj") return 1;
    if (lugar.region === "ciudad_reloj") return 2;
    if (lugar.tipo === "zona") return 1;
    return 2;
  }

  function lugaresDeRuta() {
    const s = new Set();
    if (estado.guia && estado.rutaVisible) estado.guia.pasos.forEach(function (p) { s.add(marcadorDe(p.l)); });
    return s;
  }

  /* Marcadores del mapa general.
   * Se reconcilian por lugar: un marcador solo se recrea si cambia algo de lo
   * que muestra (clases, posición, icono, recuentos, texto). Antes se borraban y
   * recreaban los 72 en cada cambio de pestaña, filtro o progreso. */
  const marcadoresDOM = new Map();
  let firmaAccesos = "";
  function renderMarcadores() {
    if (!visor) return;
    const capa = $("#visor-principal .capa-marcadores");
    const vivos = new Set();
    let previo = null;
    const enRuta = lugaresDeRuta();
    const edicion = Progreso.ajuste("edicion", false);
    const instante = estado.vista === "ciclo" ? estado.instante : null;
    const actual = indicePasoActual();
    const destino = estado.guia && estado.rutaVisible && actual !== -1 ? marcadorDe(estado.guia.pasos[actual].l) : null;
    Object.keys(LUGARES).forEach(function (id) {
      const lugar = LUGARES[id];
      if (lugar.padre || lugar.sinMarcador) return;
      const todos = itemsDe(id);
      const visibles = itemsVisibles(id);
      const esAncla = lugar.tipo === "mazmorra" || lugar.tipo === "ciudad";
      if (!edicion && !visibles.length && !(esAncla && estado.filtroEstado === "todo" && !todos.length) && !enRuta.has(id)) return;
      const estados = visibles.map(Motor.estadoNodo);
      let est = 0;
      if (estados.length && estados.every(function (e) { return e === 2; })) est = 2;
      else if (estados.some(function (e) { return e > 0; })) est = 1;
      const principal = visibles[0] ? NODOS[visibles[0]] : null;
      const pos = posicion(id);
      const clases = ["marcador", "marcador--" + lugar.tipo, "marcador--" + CLASE_ESTADO[est]];
      if (enRuta.has(id)) clases.push("marcador--ruta");
      if (destino === id) clases.push("marcador--destino");
      if (lugar.pend) clases.push("marcador--pend");
      if (HIJOS[id]) clases.push("marcador--grupo");
      if (estado.lugarSel === id) clases.push("marcador--sel");
      if (instante !== null) {
        const ahora = todos.some(function (n) { return Motor.disponibleEn(NODOS[n], instante) === true; });
        clases.push(ahora ? "marcador--ahora" : "marcador--apagado");
      }
      const nombre = lugar.nombre + (visibles.length ? " · " + visibles.length + " elemento" + (visibles.length > 1 ? "s" : "") : "") + (lugar.pend ? " · posición pendiente de verificación" : "");
      const firma = [clases.join(" "), pos.x, pos.y, principal ? principal.id : "", visibles.length, est, nombre, edicion ? 1 : 0].join("|");
      vivos.add(id);
      const existente = marcadoresDOM.get(id);
      let m;
      if (existente && existente.firma === firma) m = existente.el;
      else {
      m = el("button", {
        type: "button", clase: clases.join(" "), "data-min": nivelMinimo(lugar), "data-lugar": id,
        style: "left:" + pos.x + "px;top:" + pos.y + "px" + (principal ? ";--c:" + CATEGORIAS[principal.tipo].color : ""),
        "aria-label": nombre + ". " + NOMBRE_ESTADO[est], "data-arrastrable": edicion ? "1" : null,
        onclick: function () { if (!m.dataset.movido) seleccionarLugar(id, false); }
      },
        el("span", { clase: "marcador__cuerpo" },
          lugar.tipo === "mazmorra" && principal ? icono(principal) :
            retratoLugar(lugar) || (principal ? icono(principal) : el("span", { clase: "marcador__glifo", "aria-hidden": "true", texto: GLIFO_LUGAR[lugar.tipo] || "•" })),
          visibles.length > 1 ? el("span", { clase: "marcador__cuenta", texto: visibles.length }) : null,
          est === 2 ? el("span", { clase: "marcador__check", "aria-hidden": "true", texto: "✓" }) : null),
        el("span", { clase: "marcador__nombre", texto: lugar.nombre }));
      if (edicion) habilitarArrastre(m, id);
      if (existente) existente.el.replaceWith(m);
      marcadoresDOM.set(id, { el: m, firma: firma });
      }
      // Mantiene el orden original de los marcadores (afecta a cuál queda encima).
      const esperado = previo ? previo.nextSibling : capa.firstChild;
      if (esperado !== m) capa.insertBefore(m, esperado);
      previo = m;
    });
    marcadoresDOM.forEach(function (v, id) { if (!vivos.has(id)) { v.el.remove(); marcadoresDOM.delete(id); } });
    // Accesos rápidos a los planos de mazmorra, bajo el marcador de su ancla.
    const accesos = Object.keys(MAPAS).filter(function (k) {
      const mapa = MAPAS[k], ancla = LUGARES[mapa.ancla];
      return MZ[k] && ancla && !ancla.padre && !ancla.sinMarcador;
    });
    const nuevaFirmaAccesos = accesos.map(function (k) { const p = posicion(MAPAS[k].ancla); return k + ":" + p.x + "," + p.y; }).join(";");
    if (nuevaFirmaAccesos !== firmaAccesos || !capa.querySelector(".acceso-plano")) {
    firmaAccesos = nuevaFirmaAccesos;
    capa.querySelectorAll(".acceso-plano").forEach(function (m) { m.remove(); });
    accesos.forEach(function (k) {
      const mapa = MAPAS[k], ancla = LUGARES[mapa.ancla];
      const pos = posicion(ancla.id);
      capa.append(el("button", { type: "button", clase: "acceso-plano", style: "left:" + pos.x + "px;top:" + pos.y + "px", title: "Abrir plano: " + mapa.nombre, "aria-label": "Abrir plano: " + mapa.nombre, onclick: function () { abrirDetalle(k); } },
        el("img", { src: EQ + "map_" + SUFIJO[k] + "t.png", alt: "", draggable: "false" }), el("span", { clase: "acceso-plano__nombre", texto: "Plano" })));
    });
    }
    $("#visor-principal").classList.toggle("etiquetas-siempre", Progreso.ajuste("etiquetas", false));
    $("#visor-principal").classList.toggle("sin-regiones", !Progreso.ajuste("regiones", true));
  }

  function habilitarArrastre(m, id) {
    m.addEventListener("pointerdown", function (e) {
      e.stopPropagation();
      m.setPointerCapture(e.pointerId);
      const inicio = { x: e.clientX, y: e.clientY };
      delete m.dataset.movido;
      function mover(ev) {
        if (Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) > 3) m.dataset.movido = "1";
        const p = visor.puntoImagen(ev.clientX, ev.clientY);
        m.style.left = p.x + "px"; m.style.top = p.y + "px";
      }
      function soltar(ev) {
        m.removeEventListener("pointermove", mover);
        m.removeEventListener("pointerup", soltar);
        if (m.dataset.movido) {
          const p = visor.puntoImagen(ev.clientX, ev.clientY);
          Progreso.fijarCoord(id, p.x, p.y);
          avisar("Posición de «" + LUGARES[id].nombre + "» guardada.");
          setTimeout(function () { delete m.dataset.movido; }, 50);
        }
      }
      m.addEventListener("pointermove", mover);
      m.addEventListener("pointerup", soltar);
    });
  }

  /** Agrupa pasos consecutivos en el mismo punto (paradas de la ruta). */
  function paradas(pasos, coordenada) {
    const lista = [];
    pasos.forEach(function (p, i) {
      const c = coordenada(p.l);
      if (!c) return;
      const ultima = lista[lista.length - 1];
      if (ultima && Math.abs(ultima.x - c.x) < 4 && Math.abs(ultima.y - c.y) < 4) { ultima.pasos.push(i); return; }
      lista.push({ x: c.x, y: c.y, l: p.l, pasos: [i] });
    });
    return lista;
  }

  function indicePasoActual() {
    if (!estado.guia) return -1;
    return estado.guia.pasos.findIndex(function (p) { return !Progreso.pasoHecho(p.clave); });
  }

  function dibujarRuta(svg, capa, lista, claseExtra) {
    svg.textContent = "";
    capa.querySelectorAll(".parada").forEach(function (x) { x.remove(); });
    if (!lista.length) return;
    const pasos = estado.guia.pasos, actual = indicePasoActual();
    const hecha = function (parada) { return parada.pasos.every(function (i) { return Progreso.pasoHecho(pasos[i].clave); }); };
    const defs = svgEl("defs");
    const grad = svgEl("linearGradient", { id: "grad-ruta" + claseExtra, x1: "0", y1: "0", x2: "1", y2: "0" });
    grad.append(svgEl("stop", { offset: "0", "stop-color": "#ffe08a" }), svgEl("stop", { offset: "1", "stop-color": "#ff9d5c" }));
    defs.append(grad);
    svg.append(defs);
    for (let i = 0; i < lista.length - 1; i++) {
      const a = lista[i], b = lista[i + 1];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const curva = Math.min(60, len * 0.18) * (i % 2 ? 1 : -1);
      const d = b.camino || ("M" + a.x + " " + a.y + " Q" + (mx - dy / len * curva) + " " + (my + dx / len * curva) + " " + b.x + " " + b.y);
      const estadoTramo = hecha(a) && hecha(b) ? "hecho" : (b.pasos.indexOf(actual) !== -1 || (hecha(a) && !hecha(b))) ? "activo" : "pendiente";
      svg.append(svgEl("path", { d: d, class: "tramo-sombra" }));
      svg.append(svgEl("path", { d: d, class: "tramo tramo--" + estadoTramo, stroke: estadoTramo === "pendiente" ? "" : "url(#grad-ruta" + claseExtra + ")" }));
    }
    lista.forEach(function (parada, k) {
      const esInicio = parada.pasos.indexOf(0) !== -1, esFin = parada.pasos.indexOf(pasos.length - 1) !== -1;
      const numeros = parada.pasos.map(function (i) { return pasos[i].numero; });
      const contiene = parada.pasos.indexOf(actual) !== -1;
      const clases = ["parada"];
      if (hecha(parada)) clases.push("parada--hecha");
      if (contiene) clases.push("parada--actual");
      if (esInicio) clases.push("parada--inicio");
      if (esFin) clases.push("parada--fin");
      const etiquetaNum = numeros.length > 2 ? numeros[0] + "–" + numeros[numeros.length - 1] : numeros.join(",");
      capa.append(el("button", {
        type: "button", clase: clases.join(" ") + (parada.pasos.indexOf(estado.pasoFoco) !== -1 ? " parada--foco" : ""), style: "left:" + parada.x + "px;top:" + parada.y + "px", "data-pasos": parada.pasos.join(" "),
        "aria-label": (esInicio ? "Inicio. " : esFin ? "Destino. " : "") + "Pasos " + numeros.join(", ") + " en " + LUGARES[parada.l].nombre,
        onclick: function () { enfocarPaso(parada.pasos[0], true); }
      },
        esInicio || esFin ? el("span", { clase: "parada__bandera", texto: esFin ? "Destino" : "Inicio" }) : null,
        el("span", { clase: "parada__num", texto: etiquetaNum })));
    });
  }

  function renderRuta() {
    const svg = $("#visor-principal .capa-ruta"), capa = $("#visor-principal .capa-marcadores");
    const hud = $("#hud-ruta");
    const activa = estado.guia && estado.rutaVisible && estado.guia.pasos.length;
    $("#visor-principal").classList.toggle("con-ruta", Boolean(activa));
    if (!activa) { svg.textContent = ""; capa.querySelectorAll(".parada").forEach(function (x) { x.remove(); }); hud.hidden = true; return; }
    dibujarRuta(svg, capa, paradas(estado.guia.pasos, function (l) { return posicion(l); }), "p");
    actualizarHud();
  }

  function actualizarHud() {
    const hud = $("#hud-ruta");
    if (!estado.guia || !estado.rutaVisible || !estado.guia.pasos.length) { hud.hidden = true; return; }
    const pasos = estado.guia.pasos;
    estado.pasoFoco = Math.max(0, Math.min(estado.pasoFoco, pasos.length - 1));
    const p = pasos[estado.pasoFoco];
    hud.hidden = false;
    $("#hud-num").textContent = "Paso " + p.numero + "/" + pasos.length + (Progreso.pasoHecho(p.clave) ? " ✓" : "");
    const lp = LUGARES[p.l];
    const plano = lp.detalle && lp.padre ? " (" + MAPAS[lp.detalle.mapa].nombre + ")" : "";
    $("#hud-texto").textContent = lp.nombre + plano + " — " + p.t;
    $("#hud-ruta").title = lp.nombre + " — " + p.t;
    $("#hud-anterior").disabled = estado.pasoFoco === 0;
    $("#hud-siguiente").disabled = estado.pasoFoco === pasos.length - 1;
    document.querySelectorAll(".parada").forEach(function (x) {
      x.classList.toggle("parada--foco", (" " + x.getAttribute("data-pasos") + " ").indexOf(" " + estado.pasoFoco + " ") !== -1);
    });
  }

  function enfocarPaso(i, desdeMapa) {
    if (!estado.guia) return;
    const pasos = estado.guia.pasos;
    if (i < 0 || i >= pasos.length) return;
    estado.pasoFoco = i;
    const p = pasos[i];
    const lugar = LUGARES[p.l];
    // Navegación entre mapas: si el paso ocurre dentro de un plano (interior, sala de
    // mazmorra) se abre ese plano; si ocurre fuera, se vuelve al mapa de Termina.
    const det = lugar.detalle && !lugar.detalle.zona ? lugar.detalle : null;
    if (det && (lugar.padre || estado.detalle)) {
      if (estado.detalle === det.mapa) visorDetalle.centrarEn(det.x, det.y, 2.2);
      else abrirDetalle(det.mapa, p.l, true);
    } else {
      if (estado.detalle && !(lugar.detalle && lugar.detalle.mapa === estado.detalle)) cerrarDetalle(true);
      if (estado.detalle) visorDetalle.centrarEn(lugar.detalle.x, lugar.detalle.y, 1.6);
      const pos = posicion(p.l); visor.centrarEn(pos.x, pos.y, lugar.region === "ciudad_reloj" ? 6 : 3.2, desplazamientoPanel());
    }
    actualizarHud();
    document.querySelectorAll(".paso--foco").forEach(function (x) { x.classList.remove("paso--foco"); });
    const li = document.getElementById("paso-" + i);
    if (li) { li.classList.add("paso--foco"); if (desdeMapa) { mostrarVista("guia"); li.scrollIntoView({ block: "center", behavior: "smooth" }); } }
  }

  function desplazamientoPanel() {
    // En escritorio el panel tapa parte del mapa: compensamos el centro.
    return window.innerWidth > 900 ? 0 : 0;
  }

  function encuadrarRuta() {
    if (!estado.guia || !estado.guia.pasos.length) return;
    const xs = [], ys = [];
    estado.guia.pasos.forEach(function (p) { const c = posicion(p.l); xs.push(c.x); ys.push(c.y); });
    visor.encajarCaja(Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys), 90);
  }

  /* ------------------------------------------------------------------ */
  /* Plano de detalle (Ciudad Reloj, mazmorras...)                       */
  /* ------------------------------------------------------------------ */
  function abrirDetalle(mapaId, enfocarLugar, sinHistorial) {
    const mapa = MAPAS[mapaId];
    if (!mapa) return;
    if (!sinHistorial && estado.detalle !== mapaId) recordar();
    if (estado.detalle !== mapaId) estado.salaSel = null;
    estado.detalle = mapaId;
    $("#detalle-mapa").hidden = false;
    $("#detalle-titulo").textContent = mapa.nombre;
    visorDetalle.cargar(mapa.img, mapa.w, mapa.h).then(function () {
      renderDetalle();
      const l = enfocarLugar && LUGARES[enfocarLugar];
      if (l && l.detalle && l.detalle.mapa === mapaId) visorDetalle.centrarEn(l.detalle.x, l.detalle.y, 2);
    }).catch(function () { avisar("No se pudo cargar el plano de " + mapa.nombre + "."); });
    $("#visor-detalle").focus({ preventScroll: true });
    actualizarAtras();
  }
  function cerrarDetalle(sinHistorial) {
    if (!estado.detalle) return;
    if (sinHistorial !== true) recordar();
    estado.detalle = null; estado.salaSel = null; $("#detalle-mapa").hidden = true; $("#visor-principal").focus({ preventScroll: true });
    if (estado.vista === "lugar") renderLugar();
    actualizarAtras();
  }

  function renderDetalle() {
    const mapaId = estado.detalle;
    const capa = $("#visor-detalle .capa-marcadores"), svg = $("#visor-detalle .capa-ruta");
    capa.textContent = ""; svg.textContent = "";
    const mz = MZ[mapaId];
    $("#visor-detalle").classList.toggle("es-mazmorra", Boolean(mz));
    if (mz) renderSalas(mapaId, mz, capa);
    // Puntos del pack (comprobaciones exactas del mapa).
    const grupos = {};
    ((window.PACK_LOCATIONS && window.PACK_LOCATIONS.locations) || []).forEach(function (loc) {
      const mapaPack = loc.map === "overworld" ? null : loc.map;
      if (mapaPack !== mapaId) return;
      const k = loc.x + "," + loc.y;
      (grupos[k] = grupos[k] || { x: loc.x, y: loc.y, nombres: [], zona: loc.path[loc.path.length - 1] }).nombres.push(loc.name);
    });
    if (!mz) Object.keys(grupos).forEach(function (k) {
      const g = grupos[k];
      capa.append(el("div", { clase: "check-pack", style: "left:" + g.x + "px;top:" + g.y + "px", title: g.zona + ": " + g.nombres.join(" · "), tabindex: "0", role: "img", "aria-label": g.zona + ": " + g.nombres.join(", ") },
        el("span", { clase: "check-pack__tip", texto: g.zona + " — " + g.nombres.slice(0, 6).join(" · ") + (g.nombres.length > 6 ? " …" : "") })));
    });
    // Lugares de la base de datos que tienen posición en este plano.
    Object.keys(LUGARES).forEach(function (id) {
      const lugar = LUGARES[id];
      if (!lugar.detalle || lugar.detalle.mapa !== mapaId) return;
      const items = POR_LUGAR[id] || [];
      const estados = items.map(Motor.estadoNodo);
      const est = estados.length && estados.every(function (e) { return e === 2; }) ? 2 : estados.some(function (e) { return e > 0; }) ? 1 : 0;
      const principal = items[0] ? NODOS[items[0]] : null;
      if (!items.length && lugar.detalle.zona && !(estado.guia && estado.guia.pasos.some(function (p) { return p.l === id; }))) return;
      const actualD = indicePasoActual();
      const esDestino = estado.guia && estado.rutaVisible && actualD !== -1 && estado.guia.pasos[actualD].l === id;
      capa.append(el("button", {
        type: "button", clase: "marcador marcador--" + lugar.tipo + " marcador--" + CLASE_ESTADO[est] + (estado.lugarSel === id ? " marcador--sel" : "") + (lugar.detalle.pend ? " marcador--pend" : "") + (esDestino ? " marcador--destino" : ""),
        style: "left:" + lugar.detalle.x + "px;top:" + lugar.detalle.y + "px" + (principal ? ";--c:" + CATEGORIAS[principal.tipo].color : ""),
        "aria-label": lugar.nombre, onclick: function () { seleccionarLugar(id, false, true); }
      },
        el("span", { clase: "marcador__cuerpo" }, retratoLugar(lugar) || (principal ? icono(principal) : el("span", { clase: "marcador__glifo", texto: GLIFO_LUGAR[lugar.tipo] || "•" })),
          items.length > 1 ? el("span", { clase: "marcador__cuenta", texto: items.length }) : null,
          est === 2 ? el("span", { clase: "marcador__check", texto: "✓" }) : null),
        el("span", { clase: "marcador__nombre", texto: lugar.nombre })));
    });
    // Ruta dentro de este plano.
    if (estado.guia && estado.rutaVisible) {
      const pasosAqui = estado.guia.pasos.map(function (p, i) { return { p: p, i: i }; });
      const lista = paradas(estado.guia.pasos, function (l) {
        const lugar = LUGARES[l];
        if (!lugar.detalle || lugar.detalle.mapa !== mapaId) return null;
        // En una mazmorra, un paso "en la mazmorra" en general empieza en su entrada.
        if (mz && lugar.detalle.zona) { const e = salaPorId(mapaId, mz.entrada); return { x: e.x, y: e.y }; }
        return { x: lugar.detalle.x, y: lugar.detalle.y };
      });
      if (mz) {
        // Dentro de una mazmorra el recorrido sigue las puertas de sala en sala.
        lista.forEach(function (b, i) { if (i) b.camino = trazoSalas(mapaId, lista[i - 1], b); });
        if (lista.length) {
          const ent = salaPorId(mapaId, mz.entrada);
          if (salaDe(mapaId, lista[0].x, lista[0].y) !== ent) {
            const d = trazoSalas(mapaId, { x: ent.x, y: ent.y }, lista[0]);
            setTimeout(function () { svg.append(svgEl("path", { d: d, class: "tramo-sombra" }), svgEl("path", { d: d, class: "tramo tramo--pendiente tramo--entrada" })); }, 0);
          }
        }
      }
      if (pasosAqui.length) dibujarRuta(svg, capa, lista, "d");
    }
    // Exploración libre: recorrido desde la entrada hasta la sala seleccionada.
    if (mz && estado.salaSel && estado.salaSel.mapa === mapaId && !(estado.guia && estado.rutaVisible)) {
      const sala = salaPorId(mapaId, estado.salaSel.id), ent = salaPorId(mapaId, mz.entrada);
      if (sala && ent && sala !== ent) {
        const d = trazoSalas(mapaId, { x: ent.x, y: ent.y }, { x: sala.x, y: sala.y });
        svg.append(svgEl("path", { d: d, class: "tramo-sombra" }), svgEl("path", { d: d, class: "tramo tramo--explorar" }));
      }
    }
  }

  /* ---------------- Mazmorras: salas, puntos y recorridos ---------------- */
  const MZ = T.MAZMORRAS || {};
  const SUFIJO = { woodfall_temple: "wf", snowhead_temple: "sh", great_bay_temple: "gb", stone_tower_temple: "st" };
  const JEFE_ICONO = { woodfall_temple: "odolwa", snowhead_temple: "goht", great_bay_temple: "gyorg", stone_tower_temple: "twinmold" };
  const EQ = "./Majoras-Mask-AP-PopTracker-Pack-cube/images/equipment/", IC = "./Majoras-Mask-AP-PopTracker-Pack-cube/images/icons/";
  const TIPO_PUNTO = {
    principal: "Objeto principal", llave: "Llave pequeña", llave_jefe: "Llave del jefe", mapa: "Mapa", brujula: "Brújula",
    jefe: "Jefe", cofre: "Cofre", hada: "Hada perdida", cofre_hada: "Cofre con hada perdida"
  };
  function salaPorId(mapaId, id) { return MZ[mapaId] && MZ[mapaId].salas.find(function (s) { return s.id === id; }); }
  function salaDe(mapaId, x, y) {
    const m = MZ[mapaId];
    if (!m) return null;
    const dentro = m.salas.filter(function (s) { const c = s.caja; return x >= c[0] - 2 && x <= c[2] + 2 && y >= c[1] - 2 && y <= c[3] + 2; });
    if (dentro.length) return dentro.sort(function (a, b) { return (a.caja[2] - a.caja[0]) * (a.caja[3] - a.caja[1]) - (b.caja[2] - b.caja[0]) * (b.caja[3] - b.caja[1]); })[0];
    return m.salas.slice().sort(function (a, b) { return Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y); })[0];
  }
  /** Camino más corto (en salas) entre dos salas, respetando las conexiones. */
  function caminoSalas(mapaId, desde, hasta) {
    const m = MZ[mapaId];
    const previo = {}; previo[desde] = null;
    const cola = [desde];
    while (cola.length) {
      const x = cola.shift();
      if (x === hasta) break;
      m.conexiones.forEach(function (c) {
        const otro = c.a === x ? c.b : c.b === x ? c.a : null;
        if (otro && !(otro in previo)) { previo[otro] = { sala: x, con: c }; cola.push(otro); }
      });
    }
    if (!(hasta in previo)) return null;
    const pasos = [];
    for (let x = hasta; previo[x]; x = previo[x].sala) pasos.unshift({ desde: previo[x].sala, hasta: x, con: previo[x].con });
    return pasos;
  }
  /** Trazo SVG de un punto a otro pasando por las puertas (sin cruzar paredes ni pisos). */
  function trazoSalas(mapaId, a, b) {
    const sa = salaDe(mapaId, a.x, a.y), sb = salaDe(mapaId, b.x, b.y);
    const camino = sa && sb && sa !== sb ? caminoSalas(mapaId, sa.id, sb.id) : null;
    if (!camino) return "M" + a.x + " " + a.y + " L" + b.x + " " + b.y;
    let d = "M" + a.x + " " + a.y;
    camino.forEach(function (paso, i) {
      const c = paso.con, via = c.a === paso.desde ? c.via : c.via.slice().reverse();
      const destino = salaPorId(mapaId, paso.hasta), ultimo = i === camino.length - 1;
      const fin = ultimo ? b : destino;
      if (c.tipo === "puerta") {
        via.forEach(function (v) { d += " L" + v[0] + " " + v[1]; });
        d += " L" + fin.x + " " + fin.y;
      } else {
        // Escalera / volteo: la línea llega a la escalera y se reanuda en el otro piso.
        const origen = salaPorId(mapaId, paso.desde);
        via.forEach(function (v) { if (dentroDe(origen, v)) d += " L" + v[0] + " " + v[1]; });
        const llegada = via.find(function (v) { return dentroDe(destino, v); });
        d += " M" + (llegada ? llegada[0] + " " + llegada[1] + " L" : "") + fin.x + " " + fin.y;
      }
    });
    return d;
  }
  function dentroDe(sala, v) { const c = sala.caja; return v[0] >= c[0] - 30 && v[0] <= c[2] + 30 && v[1] >= c[1] - 30 && v[1] <= c[3] + 30; }

  /** Puntos del pack de una mazmorra agrupados por ruta, con su tipo y contenido conocido. */
  function puntosMazmorra(mapaId) {
    const m = MZ[mapaId], grupos = {};
    ((window.PACK_LOCATIONS && window.PACK_LOCATIONS.locations) || []).forEach(function (loc) {
      if (loc.map !== mapaId) return;
      const ruta = loc.path.map(function (t) { return String(t).trim(); }).join(" > ");
      const g = grupos[ruta] = grupos[ruta] || { clave: mapaId + "|" + ruta, ruta: ruta, nombre: loc.path[loc.path.length - 1], x: loc.x, y: loc.y, checks: [] };
      g.checks.push(loc.name);
    });
    return Object.keys(grupos).map(function (k) {
      const g = grupos[k], cont = m.contenidos[g.ruta] || null;
      let tipo = cont ? cont.tipo : g.checks.some(function (n) { return /Heart Container|Remains|Oath/.test(n); }) ? "jefe" :
        g.checks.indexOf("Stray Fairy") !== -1 ? "hada" : / SF$/.test(g.ruta) ? "cofre_hada" : "cofre";
      g.tipo = tipo; g.cont = cont; g.sala = salaDe(mapaId, g.x, g.y);
      return g;
    });
  }
  function iconoPunto(mapaId, g) {
    const suf = SUFIJO[mapaId];
    const src = g.cont && g.cont.nodo && NODOS[g.cont.nodo] && g.tipo === "principal" ? NODOS[g.cont.nodo].icono :
      g.tipo === "llave" ? EQ + "small_key_" + suf + ".png" : g.tipo === "llave_jefe" ? EQ + "boss_key_" + suf + ".png" :
      g.tipo === "mapa" ? EQ + "map_" + suf + "t.png" : g.tipo === "brujula" ? EQ + "compass_" + suf + "t.png" :
      g.tipo === "jefe" ? EQ + JEFE_ICONO[mapaId] + ".png" : g.tipo === "hada" ? EQ + "fairy_" + suf + ".png" :
      g.tipo === "cofre_hada" ? IC + "chest_fairy_" + suf + ".png" : IC + "chest.png";
    return el("img", { clase: "ico", src: src, alt: "", loading: "lazy", draggable: "false" });
  }
  function nombrePunto(g) {
    const traduce = g.nombre.replace(/ SF$/, "").replace(/ Chest$/, "");
    return (g.cont ? g.cont.txt : TIPO_PUNTO[g.tipo]) + (g.cont ? "" : " · " + traduce);
  }
  function estadoSala(mapaId, sala, puntos) {
    const suyos = puntos.filter(function (g) { return g.sala === sala; });
    const hechos = suyos.filter(function (g) { return puntoHecho(g); }).length;
    if (suyos.length && hechos === suyos.length) return "completa";
    return hechos || Progreso.punto("sala:" + mapaId + "|" + sala.id) ? "visitada" : "pendiente";
  }
  function puntoHecho(g) { return Progreso.punto(g.clave) || Boolean(g.cont && g.cont.nodo && g.tipo === "principal" && Motor.satisfecho(g.cont.nodo)); }

  function renderSalas(mapaId, mz, capa) {
    const puntos = puntosMazmorra(mapaId);
    const sel = estado.salaSel && estado.salaSel.mapa === mapaId ? estado.salaSel.id : null;
    mz.salas.forEach(function (sala) {
      const c = sala.caja, est = estadoSala(mapaId, sala, puntos);
      capa.append(el("button", {
        type: "button", clase: "sala sala--" + est + (sel === sala.id ? " sala--sel" : "") + (sala.jefe ? " sala--jefe" : ""),
        style: "left:" + c[0] + "px;top:" + c[1] + "px;width:" + (c[2] - c[0]) + "px;height:" + (c[3] - c[1]) + "px",
        "aria-label": sala.nombre + (est !== "pendiente" ? " (" + est + ")" : ""), onclick: function () { seleccionarSala(mapaId, sala.id); }
      }, el("span", { clase: "sala__nombre", texto: sala.nombre })));
    });
    // Puertas con requisito y escaleras.
    mz.conexiones.forEach(function (con) {
      if (!con.req && con.tipo === "puerta") return;
      const v = con.via[0];
      capa.append(el("span", { clase: "puerta puerta--" + con.tipo + (con.req ? " puerta--req" : ""), style: "left:" + v[0] + "px;top:" + v[1] + "px", title: (con.tipo === "escalera" ? "Cambio de piso" : con.tipo === "volteo" ? "Invertir la torre" : "Puerta") + (con.req ? ": " + con.req : ""), role: "img", "aria-label": con.req || "Escalera" },
        con.tipo === "escalera" ? "⇅" : con.tipo === "volteo" ? "↻" : "🔒"));
    });
    // Lugares de la guía que ya tienen marcador propio en el plano: su punto no se repite.
    const ocupados = Object.keys(LUGARES).filter(function (id) {
      const l = LUGARES[id];
      return l.detalle && l.detalle.mapa === mapaId && !((POR_LUGAR[id] || []).length === 0 && l.detalle.zona);
    }).map(function (id) { return LUGARES[id].detalle; });
    puntos.forEach(function (g) {
      if (ocupados.some(function (o) { return Math.abs(o.x - g.x) < 5 && Math.abs(o.y - g.y) < 5; })) return;
      const hecho = puntoHecho(g);
      capa.append(el("button", {
        type: "button", clase: "punto-mz punto-mz--" + g.tipo + (hecho ? " punto-mz--hecho" : ""), style: "left:" + g.x + "px;top:" + g.y + "px",
        title: nombrePunto(g) + (hecho ? " ✓" : ""), "aria-label": nombrePunto(g) + (hecho ? ", conseguido" : ""),
        onclick: function (e) { e.stopPropagation(); seleccionarSala(mapaId, g.sala.id, g.clave); }
      }, iconoPunto(mapaId, g), hecho ? el("b", { "aria-hidden": "true", texto: "✓" }) : null));
    });
  }

  function seleccionarSala(mapaId, salaId, puntoClave) {
    if (!estado.salaSel || estado.salaSel.id !== salaId || estado.vista !== "lugar") recordar();
    estado.salaSel = { mapa: mapaId, id: salaId, punto: puntoClave || null };
    mostrarVista("lugar", true);
    renderDetalle();
  }

  function renderSala(v) {
    const mapaId = estado.salaSel.mapa, mz = MZ[mapaId], sala = salaPorId(mapaId, estado.salaSel.id);
    const puntos = puntosMazmorra(mapaId).filter(function (g) { return g.sala === sala; });
    const est = estadoSala(mapaId, sala, puntosMazmorra(mapaId));
    v.append(el("header", { clase: "ficha ficha--lugar", style: "--c:#c084fc" },
      el("div", { clase: "ficha__icono ficha__icono--glifo", "aria-hidden": "true", texto: sala.jefe ? "☠" : "▦" }),
      el("div", { clase: "ficha__titulos" },
        el("p", { clase: "ficha__cat", texto: MAPAS[mapaId].nombre + (sala.piso ? " · " + sala.piso : "") }),
        el("h2", { texto: sala.nombre }),
        el("p", { clase: "ficha__en", texto: est === "completa" ? "Sala completada en este ciclo" : est === "visitada" ? "Visitada en este ciclo" : "Sin visitar" }))));
    if (sala.desc) v.append(el("p", { clase: "sala-desc", texto: sala.desc }));
    const claveSala = "sala:" + mapaId + "|" + sala.id;
    v.append(el("div", { clase: "acciones-ruta" },
      el("button", { type: "button", clase: "boton boton--secundario", onclick: function () { visorDetalle.centrarEn(sala.x, sala.y, 1.8); } }, "⌖ Centrar"),
      el("button", { type: "button", clase: "boton boton--secundario", "aria-pressed": String(Progreso.punto(claveSala)), onclick: function () { Progreso.alternarPunto(claveSala); } }, Progreso.punto(claveSala) ? "✓ Visitada" : "Marcar como visitada")));

    // Contenido de la sala
    const sec = el("section", { clase: "bloque" }, el("h3", { texto: puntos.length ? "Qué hay aquí (" + puntos.length + ")" : "Sin cofres ni hadas registrados" }));
    const ul = el("ul", { clase: "lista-puntos" });
    puntos.forEach(function (g) {
      const hecho = puntoHecho(g), nodo = g.cont && g.cont.nodo ? NODOS[g.cont.nodo] : null;
      ul.append(el("li", { clase: "punto-fila" + (estado.salaSel.punto === g.clave ? " punto-fila--sel" : "") + (hecho ? " punto-fila--hecho" : "") },
        el("span", { clase: "punto-fila__ico" }, iconoPunto(mapaId, g)),
        el("span", { clase: "punto-fila__texto" },
          el("strong", { texto: g.cont ? g.cont.txt : TIPO_PUNTO[g.tipo] }),
          el("small", { texto: g.nombre.replace(/ SF$/, "") + (g.cont && g.cont.fuente === "deducido" ? " · contenido deducido" : "") }),
          nodo ? el("button", { type: "button", clase: "enlace", onclick: function () { seleccionar(nodo.id); } }, "▶ Ver guía de " + nodo.nombre) : null),
        el("button", { type: "button", clase: "item__estado est-" + (hecho ? "conseguido" : "pendiente"), "aria-label": (hecho ? "Desmarcar " : "Marcar ") + (g.cont ? g.cont.txt : TIPO_PUNTO[g.tipo]), title: hecho ? "Conseguido en este ciclo" : "Marcar como conseguido",
          onclick: function () { if (nodo && g.tipo === "principal" && !Progreso.punto(g.clave)) fijarEstadoUI(nodo.id, 2); Progreso.alternarPunto(g.clave); } }, hecho ? "✓" : "○")));
    });
    sec.append(ul);
    v.append(sec);

    // Conexiones de la sala
    const cons = mz.conexiones.filter(function (c) { return c.a === sala.id || c.b === sala.id; });
    if (cons.length) v.append(el("section", { clase: "bloque" }, el("h3", { texto: "Salidas" }), el("ul", { clase: "lista-salidas" }, cons.map(function (c) {
      const otra = salaPorId(mapaId, c.a === sala.id ? c.b : c.a);
      return el("li", null, el("button", { type: "button", clase: "enlace", onclick: function () { seleccionarSala(mapaId, otra.id); visorDetalle.centrarEn(otra.x, otra.y, 1.6); } }, (c.tipo === "escalera" ? "⇅ " : c.tipo === "volteo" ? "↻ " : "→ ") + otra.nombre),
        c.req ? el("span", { clase: "requisito", texto: "🔒 " + c.req }) : null);
    }))));

    // Cómo llegar desde la entrada
    const camino = sala.id !== mz.entrada ? caminoSalas(mapaId, mz.entrada, sala.id) : null;
    if (camino) {
      const reqs = camino.filter(function (p) { return p.con.req; }).map(function (p) { return p.con.req; });
      v.append(el("section", { clase: "bloque" }, el("h3", { texto: "Cómo llegar desde la entrada" }),
        el("ol", { clase: "lista-camino" }, [el("li", { texto: salaPorId(mapaId, mz.entrada).nombre })].concat(camino.map(function (p) {
          return el("li", null, salaPorId(mapaId, p.hasta).nombre, p.con.req ? el("span", { clase: "requisito", texto: " · " + p.con.req }) : null);
        }))),
        reqs.length ? el("p", { clase: "suave", texto: "Necesitas: " + reqs.filter(function (r, i) { return reqs.indexOf(r) === i; }).join(" · ") }) : null));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Panel lateral                                                        */
  /* ------------------------------------------------------------------ */
  function enlazarPanel() {
    document.querySelectorAll(".pestanas [data-vista]").forEach(function (b) {
      b.addEventListener("click", function () { if (estado.vista !== b.dataset.vista) recordar(); mostrarVista(b.dataset.vista, true); });
    });
    $("#panel-asa").addEventListener("click", function () {
      const p = $("#panel"), plegado = p.classList.toggle("plegado");
      $("#panel-asa").setAttribute("aria-expanded", String(!plegado));
      actualizarAtras();
    });
    $("#panel-atras").addEventListener("click", volver);
  }

  function mostrarVista(vista, yaRecordado) {
    if (!yaRecordado && estado.vista && estado.vista !== vista) recordar();
    estado.vista = vista;
    document.querySelectorAll(".pestanas [data-vista]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.vista === vista)); });
    ["guia", "lugar", "progreso", "ciclo"].forEach(function (v) { $("#vista-" + v).hidden = v !== vista; });
    if (vista === "progreso" && firmaProgreso !== versionDatos + "|" + filtroProgreso) renderProgreso();
    if (vista === "ciclo" && firmaCiclo !== versionDatos + "|" + estado.instante) renderCiclo();
    if (vista === "lugar") renderLugar();
    $("#panel").classList.remove("plegado");
    $("#panel-asa").setAttribute("aria-expanded", "true");
    renderMarcadores();
    actualizarAtras();
  }

  /* ---------------- Historial (botón Atrás) ----------------
   * Guarda qué se estaba viendo (vista, lugar, sala, plano y guía) antes de
   * cada navegación. Volver restaura esa vista sin tocar el progreso; si no
   * queda historial, cierra el plano o pliega el panel para ver el mapa. */
  function fotoVista() { return { vista: estado.vista, lugarSel: estado.lugarSel, salaSel: estado.salaSel, detalle: estado.detalle, seleccion: estado.seleccion }; }
  function recordar() {
    const f = fotoVista(), h = estado.historial, u = h[h.length - 1];
    if (!f.vista) return;
    if (u && JSON.stringify(u) === JSON.stringify(f)) return;
    h.push(f);
    if (h.length > 40) h.shift();
    actualizarAtras();
  }
  /** Última vista guardada distinta de la actual (sin modificar el historial). */
  function destinoAtras() {
    const h = estado.historial, actual = JSON.stringify(fotoVista());
    for (let i = h.length - 1; i >= 0; i--) if (JSON.stringify(h[i]) !== actual) return h[i];
    return null;
  }
  function actualizarAtras() {
    const b = $("#panel-atras");
    if (!b) return;
    const d = destinoAtras();
    const plegado = $("#panel").classList.contains("plegado");
    const nombres = { guia: "Guía", lugar: "Lugar", progreso: "Progreso", ciclo: "3 días" };
    let titulo = null;
    if (d) titulo = d.detalle !== estado.detalle && !d.detalle ? "Volver al mapa de Termina" : d.salaSel && d.detalle && salaPorId(d.salaSel.mapa, d.salaSel.id) ? "Volver a " + salaPorId(d.salaSel.mapa, d.salaSel.id).nombre : d.detalle && d.vista !== "lugar" && d.detalle !== estado.detalle ? "Volver al plano de " + MAPAS[d.detalle].nombre : "Volver a " + (d.vista === "lugar" && d.lugarSel ? LUGARES[d.lugarSel].nombre : d.vista === "guia" && d.seleccion ? NODOS[d.seleccion].nombre : nombres[d.vista]);
    else if (estado.detalle) titulo = "Volver al mapa de Termina";
    else if (!plegado) titulo = "Ver el mapa";
    b.disabled = !titulo;
    b.title = titulo || "Nada a lo que volver";
    b.setAttribute("aria-label", b.title);
  }
  function volver() {
    const d = destinoAtras();
    if (!d) {
      if (estado.detalle) { cerrarDetalle(true); return; }
      $("#panel").classList.add("plegado"); $("#panel-asa").setAttribute("aria-expanded", "false");
      actualizarAtras();
      return;
    }
    estado.historial.length = estado.historial.lastIndexOf(d);
    if (d.seleccion && d.seleccion !== estado.seleccion) seleccionar(d.seleccion, { sinHistorial: true, sinEncuadre: true });
    estado.lugarSel = d.lugarSel;
    if (d.detalle !== estado.detalle) { if (d.detalle) abrirDetalle(d.detalle, null, true); else cerrarDetalle(true); }
    estado.salaSel = d.salaSel;
    mostrarVista(d.vista, true);
    if (estado.detalle) renderDetalle();
  }

  /* ---------------- Dejar de seguir una ruta ----------------
   * Quita la ruta y la guía activas. Lo conseguido, el inventario y el resto
   * del progreso se conservan; solo se olvidan los pasos marcados de
   * requisitos aún no conseguidos de esta ruta (se puede deshacer). */
  function cancelarRuta() {
    if (!estado.guia) return;
    const copia = Progreso.instantanea(), id = estado.seleccion;
    const ids = estado.guia.orden.map(function (o) { return o.id; });
    estado.seleccion = null; estado.guia = null; estado.mantener = new Set(); estado.rutaVisible = true;
    estado.historial = estado.historial.filter(function (f) { return f.seleccion !== id; }).map(function (f) { return Object.assign({}, f, { seleccion: null }); });
    history.replaceState(null, "", location.pathname + location.search);
    Progreso.limpiarPasosPendientes(ids);
    mostrarVista("guia", true);
    renderGuia(); renderRuta();
    if (estado.detalle) renderDetalle();
    avisar("Has dejado de seguir «" + NODOS[id].nombre + "». Lo conseguido se conserva.", { texto: "Deshacer", fn: function () { Progreso.restaurar(copia); seleccionar(id, { sinEncuadre: true }); } });
  }

  /* ---------------- Guía ---------------- */
  function seleccionar(id, opciones) {
    if (!NODOS[id]) return;
    opciones = opciones || {};
    if (!opciones.sinHistorial && (estado.seleccion !== id || estado.vista !== "guia")) recordar();
    if (estado.seleccion !== id) estado.mantener = new Set();
    estado.seleccion = id;
    estado.rutaVisible = true;
    estado.guia = Motor.construirGuia(id, { mantener: estado.mantener });
    estado.guia.orden.forEach(function (o) { estado.mantener.add(o.id); });
    const actual = indicePasoActual();
    estado.pasoFoco = actual === -1 ? 0 : actual;
    if (!opciones.sinHash) history.replaceState(null, "", "#/elemento/" + id);
    estado.lugarSel = NODOS[id].lugar;
    mostrarVista("guia", true);
    renderGuia();
    renderMarcadores();
    renderRuta();
    if (estado.detalle) renderDetalle();
    if (!opciones.sinEncuadre) encuadrarRuta();
    $("#panel-cuerpo").scrollTop = 0;
  }

  function renderGuiaVacia() {
    const v = $("#vista-guia");
    v.textContent = "";
    v.append(el("div", { clase: "bienvenida" },
      el("h2", { texto: "¿Qué quieres conseguir?" }),
      el("p", { texto: "Escribe el nombre de cualquier máscara, canción, pieza de corazón, botella o mejora en el buscador. La guía calculará todos los requisitos previos, en orden, y trazará la ruta sobre el mapa de Termina." }),
      el("div", { clase: "bienvenida__atajos" }, DESTACADOS.slice(0, 8).map(function (id) {
        return el("button", { type: "button", clase: "atajo", onclick: function () { seleccionar(id); } }, icono(NODOS[id]), NODOS[id].nombre);
      })),
      el("p", { clase: "bienvenida__nota", texto: "Consejo: pulsa / para buscar. Haz clic en un marcador del mapa para ver qué hay en ese lugar." })));
  }

  function chipNodo(id, extra) {
    const nodo = NODOS[id];
    if (!nodo) return null;
    const ok = Motor.satisfecho(id);
    return el("button", { type: "button", clase: "chip-nodo" + (ok ? " chip-nodo--ok" : "") + (extra ? " " + extra : ""), onclick: function () { seleccionar(id); }, title: ok ? "Ya cumplido" : "Pendiente" },
      icono(nodo), el("span", { texto: nodo.nombre }), ok ? el("b", { "aria-label": "cumplido", texto: "✓" }) : null);
  }

  function cuandoTexto(nodo) {
    if (!nodo.cuando) return null;
    return nodo.cuando.t || ("Días " + nodo.cuando.d.join(", ") + (nodo.cuando.de ? " · " + nodo.cuando.de + "–" + nodo.cuando.a : ""));
  }

  function renderGuia() {
    const v = $("#vista-guia");
    if (!estado.seleccion || !estado.guia) { renderGuiaVacia(); return; }
    const id = estado.seleccion, nodo = NODOS[id], guia = estado.guia, cat = CATEGORIAS[nodo.tipo];
    const lugar = LUGARES[nodo.lugar], region = REGIONES[lugar.region];
    const metodo = Motor.metodoDe(id);
    const est = Progreso.estado(id);
    const scroll = $("#panel-cuerpo").scrollTop;
    v.textContent = "";

    // Cabecera
    v.append(el("header", { clase: "ficha", style: "--c:" + cat.color },
      el("div", { clase: "ficha__icono" }, icono(nodo)),
      el("div", { clase: "ficha__titulos" },
        el("p", { clase: "ficha__cat", texto: cat.singular + (nodo.num ? " · nº " + nodo.num : "") }),
        el("h2", { texto: nodo.nombre }),
        nodo.en ? el("p", { clase: "ficha__en", lang: "en", texto: nodo.en }) : null)));

    if (SEGUIBLES.indexOf(nodo.tipo) !== -1) {
      const seg = el("div", { clase: "segmento segmento--estado", role: "radiogroup", "aria-label": "Estado de " + nodo.nombre });
      NOMBRE_ESTADO.forEach(function (n, i) {
        seg.append(el("button", { type: "button", role: "radio", "aria-checked": String(est === i), clase: "est-" + CLASE_ESTADO[i], onclick: function () { fijarEstadoUI(id, i); } }, n));
      });
      v.append(seg);
    }

    if (nodo.desc) v.append(el("p", { clase: "ficha__desc", texto: nodo.desc }));

    // Avisos
    guia.avisos.forEach(function (a) { v.append(el("p", { clase: "aviso aviso--" + a.tipo, role: "note" }, el("strong", { texto: a.tipo === "ciclo" ? "Mismo ciclo · " : "Atención · " }), a.texto)); });
    if (nodo.verif !== true) v.append(el("p", { clase: "aviso aviso--verif", role: "note" }, el("strong", { texto: nodo.verif === false ? "Pendiente de verificación · " : "Verificación parcial · " }), nodo.nota || "Algún detalle de esta entrada no está confirmado."));
    else if (nodo.nota) v.append(el("p", { clase: "aviso aviso--nota", role: "note" }, el("strong", { texto: "Nota · " }), nodo.nota));

    // Datos
    const dl = el("dl", { clase: "datos" });
    function fila(t, contenido) { if (contenido) dl.append(el("div", null, el("dt", { texto: t }), el("dd", null, contenido))); }
    fila("Ubicación", el("button", { type: "button", clase: "enlace", onclick: function () { seleccionarLugar(nodo.lugar, true); } }, lugar.nombre));
    fila("Región", region ? region.nombre : null);
    if (nodo.npcs && nodo.npcs.length) fila("Personajes", el("span", { clase: "npcs" }, nodo.npcs.map(function (n) {
      const npc = NPCS[n]; if (!npc) return null;
      return el("span", { clase: "npc" }, npc.img ? el("img", { src: npc.img, alt: "", loading: "lazy" }) : null, npc.nombre);
    })));
    fila("Día y hora", cuandoTexto(nodo) || "Sin horario concreto");
    fila("Recompensa", nodo.recompensa);
    const dif = Motor.dificultad(id);
    fila("Complejidad", el("span", { clase: "dificultad dificultad--" + dif.nivel }, el("i", { "aria-hidden": "true", texto: "◆".repeat(dif.nivel) + "◇".repeat(4 - dif.nivel) }), " " + dif.texto + " · " + dif.requisitos + " requisitos encadenados" + (dif.ciclo ? " · parte final en un solo ciclo" : dif.cicloCadena ? " · incluye tramos de un solo ciclo" : "")));
    fila("Duración", Motor.esTemporal(nodo) ? "Temporal: se pierde al volver al día 1 (hay que repetirlo en cada ciclo)" : nodo.ciclo ? "Permanente, pero toda su cadena final debe completarse en un mismo ciclo" : "Permanente: se conserva al tocar la Canción del tiempo");
    v.append(dl);

    // Métodos alternativos
    if (metodo.total > 1) {
      const sec = el("section", { clase: "bloque" }, el("h3", { texto: "Métodos para conseguirlo" }));
      const seg = el("div", { clase: "metodos", role: "radiogroup", "aria-label": "Método" });
      const recomendado = Motor.metodoRecomendado(id);
      metodo.lista.forEach(function (m, i) {
        seg.append(el("button", { type: "button", role: "radio", "aria-checked": String(i === metodo.indice), onclick: function () { Progreso.fijarMetodo(id, i); estado.mantener = new Set(); seleccionar(id, { sinEncuadre: true }); } },
          m.nombre, i === recomendado ? el("small", { clase: "recomendado", texto: " · más corto" }) : null));
      });
      sec.append(seg);
      if (metodo.nota) sec.append(el("p", { clase: "nota-metodo", texto: metodo.nota }));
      v.append(sec);
    }

    // Requisitos directos y lo que desbloquea
    const req = metodo.req;
    const secReq = el("section", { clase: "bloque" }, el("h3", { texto: "Requisitos directos" }));
    secReq.append(req.length ? el("div", { clase: "chips" }, req.map(function (r) { return chipNodo(r); })) : el("p", { clase: "suave", texto: "Ninguno: disponible desde el principio." }));
    v.append(secReq);

    // Guía paso a paso
    const pasos = guia.pasos;
    const hechos = pasos.filter(function (p) { return Progreso.pasoHecho(p.clave); }).length;
    const actual = indicePasoActual();
    const secPasos = el("section", { clase: "bloque bloque--pasos" });
    secPasos.append(el("div", { clase: "pasos-cabecera" },
      el("h3", { texto: "Guía paso a paso" }),
      el("span", { clase: "pasos-cuenta", texto: hechos + " / " + pasos.length })));
    secPasos.append(el("div", { clase: "barra-avance", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(pasos.length), "aria-valuenow": String(hechos), "aria-label": "Avance de la ruta" }, el("span", { style: "width:" + (pasos.length ? hechos / pasos.length * 100 : 0) + "%" })));
    secPasos.append(el("div", { clase: "acciones-ruta" },
      el("button", { type: "button", clase: "boton boton--primario", onclick: function () { estado.rutaVisible = !estado.rutaVisible; renderRuta(); renderMarcadores(); renderGuia(); if (estado.rutaVisible) encuadrarRuta(); } }, estado.rutaVisible ? "Ocultar ruta" : "Mostrar ruta en el mapa"),
      actual !== -1 ? el("button", { type: "button", clase: "boton boton--secundario", onclick: function () { enfocarPaso(actual); } }, "Ir al paso actual") : null,
      el("button", { type: "button", clase: "boton boton--secundario", onclick: encuadrarRuta }, "Ver ruta completa"),
      el("button", { type: "button", clase: "boton boton--suave", onclick: cancelarRuta, title: "Quita la ruta del mapa; lo que ya conseguiste se conserva" }, "✕ Dejar de seguir")));
    if (guia.omitidos.length) {
      secPasos.append(el("p", { clase: "omitidos" }, "Ya cumplidos y omitidos: ", guia.omitidos.map(function (o, i) {
        return [i ? ", " : "", el("button", { type: "button", clase: "enlace", onclick: function () { seleccionar(o); } }, NODOS[o].nombre)];
      }).flat()));
    }
    if (actual === -1 && pasos.length) secPasos.append(el("p", { clase: "aviso aviso--hecho" }, el("strong", { texto: "¡Ruta completada! " }), "Has marcado todos los pasos."));

    const ol = el("ol", { clase: "pasos" });
    let grupoActual = null;
    pasos.forEach(function (p, i) {
      const claveGrupo = p.id + (p.copia ? "@" : "");
      if (claveGrupo !== grupoActual) {
        grupoActual = claveGrupo;
        if (p.sintetico) ol.append(el("li", { clase: "grupo grupo--ciclo" }, el("span", { clase: "grupo__ico", "aria-hidden": "true", texto: "↺" }), el("strong", { texto: "Nuevo ciclo de 3 días" })));
        else {
          const n = NODOS[p.id], c = CATEGORIAS[n.tipo];
          const cumplido = p.copia ? pasos.filter(function (x) { return x.id === p.id && x.copia; }).every(function (x) { return Progreso.pasoHecho(x.clave); }) : Motor.satisfecho(p.id);
          ol.append(el("li", { clase: "grupo" + (p.esObjetivo ? " grupo--objetivo" : "") + (cumplido ? " grupo--ok" : ""), style: "--c:" + c.color },
            icono(n, "grupo__ico"),
            el("div", null,
              el("span", { clase: "grupo__tipo", texto: p.esObjetivo ? "Objetivo" : p.copia ? "Repetir en este ciclo · " + c.singular : "Requisito · " + c.singular }),
              p.esObjetivo ? el("strong", { texto: n.nombre }) : el("button", { type: "button", clase: "enlace grupo__nombre", onclick: function () { seleccionar(p.id); } }, n.nombre)),
            cuandoTexto(n) ? el("span", { clase: "grupo__cuando", texto: cuandoTexto(n) }) : null));
        }
      }
      const hecho = Progreso.pasoHecho(p.clave);
      const lugarPaso = LUGARES[p.l];
      const li = el("li", { id: "paso-" + i, clase: "paso" + (hecho ? " paso--hecho" : "") + (i === actual ? " paso--actual" : "") + (i === estado.pasoFoco ? " paso--foco" : "") },
        el("label", { clase: "paso__check" },
          el("input", { type: "checkbox", checked: hecho, "aria-label": "Marcar paso " + p.numero + " como hecho", onchange: function () { Progreso.alternarPaso(p.clave, p.copia || p.sintetico ? null : p.id, p.total || 1); const sig = indicePasoActual(); if (sig !== -1) { estado.pasoFoco = sig; actualizarHud(); document.querySelectorAll(".paso--foco").forEach(function (x) { x.classList.remove("paso--foco"); }); const li2 = document.getElementById("paso-" + sig); if (li2) li2.classList.add("paso--foco"); } } }),
          el("span", { clase: "paso__num", texto: p.numero })),
        el("div", { clase: "paso__cuerpo" },
          el("p", { clase: "paso__texto", texto: p.t }),
          el("p", { clase: "paso__meta" },
            el("button", { type: "button", clase: "enlace", onclick: function () { enfocarPaso(i); } }, "⌖ " + lugarPaso.nombre),
            p.c ? el("span", { clase: "paso__cuando", texto: "◷ " + p.c }) : null,
            lugarPaso.detalle && lugarPaso.detalle.mapa !== "termina" ? el("button", { type: "button", clase: "enlace", onclick: function () { abrirDetalle(lugarPaso.detalle.mapa, p.l); } }, "▦ Plano") : null)));
      ol.append(li);
    });
    secPasos.append(ol);
    v.append(secPasos);

    // Árbol de dependencias
    // El árbol está plegado por defecto: se construye al abrirlo por primera vez
    // (ahorra ~250 nodos en cada repintado de la guía, p. ej. al marcar un paso).
    const det = el("details", { clase: "bloque arbol" }, el("summary", null, el("h3", { texto: "Árbol completo de requisitos" })));
    det.addEventListener("toggle", function () { if (det.open && !det.dataset.listo) { det.dataset.listo = "1"; det.append(dibujarArbol(Motor.arbol(id))); } });
    v.append(det);

    // Desbloquea
    const desbloquea = Motor.desbloquea(id).filter(function (d) { return NODOS[d].tipo !== "evento"; });
    if (desbloquea.length) {
      v.append(el("section", { clase: "bloque" }, el("h3", { texto: "Es requisito para" }), el("div", { clase: "chips" }, desbloquea.slice(0, 24).map(function (d) { return chipNodo(d); }))));
    }

    $("#panel-cuerpo").scrollTop = scroll;
  }

  function dibujarArbol(n) {
    if (!n) return null;
    const li = el("li", { clase: (n.satisfecho ? "ok" : "") + (n.repetido ? " rep" : "") },
      el("button", { type: "button", clase: "enlace", onclick: function () { seleccionar(n.id); } }, icono(n.nodo), n.nodo.nombre),
      n.satisfecho ? el("b", { texto: " ✓" }) : null,
      n.repetido ? el("small", { texto: " (ver arriba)" }) : null,
      n.hijos.length ? el("ul", null, n.hijos.map(function (h) { return dibujarArbol(h); })) : null);
    return el("ul", { clase: "arbol__raiz" }, li);
  }

  /* ---------------- Lugar ---------------- */
  function seleccionarLugar(id, centrar, desdeDetalle) {
    const lugar = LUGARES[id];
    if (!lugar) return;
    if (estado.lugarSel !== id || estado.vista !== "lugar" || estado.salaSel) recordar();
    estado.lugarSel = id;
    estado.salaSel = null;
    if (centrar) {
      const pos = posicion(id);
      visor.centrarEn(pos.x, pos.y, lugar.region === "ciudad_reloj" && lugar.tipo !== "ciudad" ? 6.5 : 3.4);
      if (lugar.padre && lugar.detalle && !desdeDetalle) abrirDetalle(lugar.detalle.mapa, id, true);
    }
    mostrarVista("lugar", true);
    if (estado.detalle && !desdeDetalle) renderDetalle();
  }

  function renderLugar() {
    const v = $("#vista-lugar");
    v.textContent = "";
    if (estado.salaSel && estado.detalle === estado.salaSel.mapa && salaPorId(estado.salaSel.mapa, estado.salaSel.id)) { renderSala(v); return; }
    const id = estado.lugarSel;
    if (!id) { v.append(el("p", { clase: "suave", texto: "Selecciona un marcador del mapa para ver qué hay en ese lugar." })); return; }
    const lugar = LUGARES[id], region = REGIONES[lugar.region];
    v.append(el("header", { clase: "ficha ficha--lugar", style: "--c:" + (region ? region.color : "#e8c46a") },
      el("div", { clase: "ficha__icono" }, retratoLugar(lugar) || el("span", { clase: "ficha__icono--glifo", "aria-hidden": "true", texto: GLIFO_LUGAR[lugar.tipo] || "•" })),
      el("div", { clase: "ficha__titulos" },
        el("p", { clase: "ficha__cat", texto: (TIPO_LUGAR[lugar.tipo] || "Lugar") + (region ? " · " + region.nombre : "") }),
        el("h2", { texto: lugar.nombre }), el("p", { clase: "ficha__en", lang: "en", texto: lugar.en }))));
    const acciones = el("div", { clase: "acciones-ruta" },
      el("button", { type: "button", clase: "boton boton--secundario", onclick: function () { const p = posicion(id); visor.centrarEn(p.x, p.y, lugar.region === "ciudad_reloj" && lugar.tipo !== "ciudad" ? 6.5 : 3.4); } }, "⌖ Centrar en el mapa"),
      lugar.detalle ? el("button", { type: "button", clase: "boton boton--primario", onclick: function () { abrirDetalle(lugar.detalle.mapa, id); } }, "▦ Abrir plano: " + MAPAS[lugar.detalle.mapa].nombre) : null);
    v.append(acciones);
    if (lugar.pend || (lugar.detalle && lugar.detalle.pend)) v.append(el("p", { clase: "aviso aviso--verif" }, el("strong", { texto: "Pendiente de verificación · " }), "La posición" + (lugar.pend ? " en el mapa de Termina" : " en el plano") + " es aproximada."));
    if (lugar.padre) v.append(el("p", { clase: "suave" }, "Dentro de ", el("button", { type: "button", clase: "enlace", onclick: function () { seleccionarLugar(lugar.padre, true); } }, LUGARES[lugar.padre].nombre), lugar.detalle ? " · posición exacta en el plano de " + MAPAS[lugar.detalle.mapa].nombre + "." : "."));

    if (lugar.detalle && MZ[lugar.detalle.mapa] && !lugar.detalle.zona) {
      const salaL = salaDe(lugar.detalle.mapa, lugar.detalle.x, lugar.detalle.y);
      v.append(el("p", null, el("button", { type: "button", clase: "boton boton--secundario", onclick: function () { if (estado.detalle !== lugar.detalle.mapa) abrirDetalle(lugar.detalle.mapa, id); seleccionarSala(lugar.detalle.mapa, salaL.id); } }, "▦ Sala: " + salaL.nombre)));
    }
    const items = POR_LUGAR[id] || [];
    const sec = el("section", { clase: "bloque" }, el("h3", { texto: items.length ? "Qué se consigue aquí (" + items.length + ")" : "Sin elementos registrados aquí" }));
    const ul = el("ul", { clase: "lista-items" });
    items.forEach(function (n) { ul.append(filaItem(n)); });
    sec.append(ul);
    if (items.length || !HIJOS[id]) v.append(sec);

    // Lugares interiores agrupados en este marcador
    if (HIJOS[id]) {
      const sh = el("section", { clase: "bloque" }, el("h3", { texto: "Dentro de esta zona (" + HIJOS[id].length + ")" }));
      HIJOS[id].forEach(function (h) {
        const lh = LUGARES[h], its = itemsDe(h);
        const cab = el("div", { clase: "sublugar" },
          retratoLugar(lh, "sublugar__glifo") || el("span", { clase: "sublugar__glifo", "aria-hidden": "true", texto: GLIFO_LUGAR[lh.tipo] || "•" }),
          el("button", { type: "button", clase: "enlace sublugar__nombre", onclick: function () { seleccionarLugar(h, true); } }, lh.nombre),
          lh.detalle ? el("button", { type: "button", clase: "boton boton--mini", onclick: function () { abrirDetalle(lh.detalle.mapa, h); } }, "▦ Plano") : null);
        sh.append(cab);
        if (its.length) { const u = el("ul", { clase: "lista-items lista-items--compacta" }); its.forEach(function (n) { u.append(filaItem(n)); }); sh.append(u); }
      });
      v.append(sh);
    }

    // Pasos de otras guías que ocurren aquí
    const pasosAqui = [];
    Object.keys(NODOS).forEach(function (n) {
      const nodo = NODOS[n];
      (nodo.pasos || []).forEach(function (p) { if (p.l === id && nodo.lugar !== id) pasosAqui.push({ n: n, p: p }); });
    });
    if (pasosAqui.length) {
      const s2 = el("section", { clase: "bloque" }, el("h3", { texto: "También pasa por aquí" }));
      const u2 = el("ul", { clase: "lista-pasos-lugar" });
      pasosAqui.slice(0, 20).forEach(function (x) {
        u2.append(el("li", null, el("button", { type: "button", clase: "enlace", onclick: function () { seleccionar(x.n); } }, NODOS[x.n].nombre), el("span", { texto: " — " + x.p.t })));
      });
      s2.append(u2);
      v.append(s2);
    }
  }

  function filaItem(n) {
    const nodo = NODOS[n], est = Progreso.estado(n), cat = CATEGORIAS[nodo.tipo];
    return el("li", { clase: "item item--" + CLASE_ESTADO[Motor.estadoNodo(n)] },
      el("button", { type: "button", clase: "item__abrir", onclick: function () { seleccionar(n); } },
        icono(nodo),
        el("span", { clase: "item__texto" }, el("strong", { texto: nodo.nombre }), el("small", null, el("em", { style: "--c:" + cat.color, texto: cat.singular }), " · ", LUGARES[nodo.lugar].nombre))),
      el("button", {
        type: "button", clase: "item__estado est-" + CLASE_ESTADO[est], title: "Cambiar estado (" + NOMBRE_ESTADO[est] + ")",
        "aria-label": "Estado de " + nodo.nombre + ": " + NOMBRE_ESTADO[est] + ". Pulsa para cambiar.",
        onclick: function () { fijarEstadoUI(n, (Progreso.estado(n) + 1) % 3); }
      }, est === 2 ? "✓" : est === 1 ? "◐" : "○"));
  }

  /* ---------------- Progreso ---------------- */
  let filtroProgreso = "todo";
  let firmaProgreso = "", firmaCiclo = "";
  function renderProgreso() {
    firmaProgreso = versionDatos + "|" + filtroProgreso;
    const v = $("#vista-progreso");
    const scroll = estado.vista === "progreso" ? $("#panel-cuerpo").scrollTop : 0;
    v.textContent = "";
    v.append(el("h2", { clase: "vista__titulo", texto: "Progreso de la partida" }));
    v.append(inventarioRapido());
    v.append(seccionCiclo());
    v.append(el("h3", { clase: "vista__subtitulo", texto: "Colección permanente" }));
    const resumen = el("div", { clase: "resumen-cats" });
    SEGUIBLES.forEach(function (tipo) {
      const c = contar(tipo); if (!c.total) return;
      const cat = CATEGORIAS[tipo];
      resumen.append(el("div", { clase: "resumen-cat", style: "--c:" + cat.color },
        el("span", { clase: "resumen-cat__nombre" }, el("b", { "aria-hidden": "true", texto: cat.glifo + " " }), cat.nombre),
        el("span", { clase: "resumen-cat__cuenta", texto: c.hechos + "/" + c.total }),
        el("span", { clase: "resumen-cat__barra" }, el("i", { style: "width:" + (c.hechos / c.total * 100) + "%" }))));
    });
    v.append(resumen);
    const seg = el("div", { clase: "segmento", role: "radiogroup", "aria-label": "Filtrar lista" });
    [["todo", "Todo"], ["conseguido", "Conseguido"], ["pendiente", "Pendiente"], ["proceso", "En proceso"]].forEach(function (f) {
      seg.append(el("button", { type: "button", role: "radio", "aria-checked": String(filtroProgreso === f[0]), onclick: function () { filtroProgreso = f[0]; renderProgreso(); } }, f[1]));
    });
    v.append(seg);
    SEGUIBLES.forEach(function (tipo) {
      const ids = Object.keys(NODOS).filter(function (id) {
        if (NODOS[id].tipo !== tipo || NODOS[id].temporal) return false;
        return filtroProgreso === "todo" || CLASE_ESTADO[Motor.estadoNodo(id)] === filtroProgreso;
      });
      if (!ids.length) return;
      if (tipo === "corazon") ids.sort(function (a, b) { return NODOS[a].num - NODOS[b].num; });
      const det = el("details", { clase: "bloque grupo-progreso", open: tipo === "mascara" || filtroProgreso !== "todo" },
        el("summary", null, el("h3", { texto: CATEGORIAS[tipo].nombre + " (" + ids.length + ")" })));
      const ul = el("ul", { clase: "lista-items" });
      ids.forEach(function (id) { ul.append(filaItem(id)); });
      det.append(ul);
      v.append(det);
    });
    v.append(el("p", { clase: "suave", texto: "Los objetos de intercambio (títulos, cartas, etc.) no cuentan aquí porque se pierden al volver al día 1." }));
    if (estado.vista === "progreso") $("#panel-cuerpo").scrollTop = scroll;
  }

  /* Inventario rápido: el jugador marca lo que ya tiene y las guías se recalculan. */
  const INVENTARIO = [
    ["Máscaras de transformación y clave", ["mascara_deku", "mascara_goron", "mascara_zora", "mascara_garo", "mascara_gibdo", "sombrero_capitan", "mascara_piedra", "mascara_bremen", "capucha_conejo", "mascara_explosiva", "mascara_gran_hada", "mascara_romani", "mascara_kafei"]],
    ["Canciones", ["cancion_tiempo", "cancion_curacion", "cancion_epona", "cancion_vuelo", "sonata_despertar", "nana_goron", "bossa_nova", "elegia_vacio", "juramento_orden", "cancion_tormentas", "cancion_espantapajaros"]],
    ["Objetos y mejoras", ["ocarina_tiempo", "arco", "flechas_fuego", "flechas_hielo", "flechas_luz", "garfio", "lente_verdad", "bolsa_bombas", "caja_pictografica", "escudo_espejo", "magia", "billetera_adulto", "espada_navaja", "espada_dorada"]],
    ["Accesos y mazmorras", ["epona", "templo_bosque_catarata", "templo_pico_nevado", "templo_gran_bahia", "templo_torre_piedra", "acceso_ikana", "subida_ikana"]]
  ];
  function inventarioRapido() {
    const det = el("details", { clase: "bloque inventario", open: true },
      el("summary", null, el("h3", { texto: "¿Qué tienes ya?" })),
      el("p", { clase: "suave", texto: "Pulsa lo que ya posees en tu partida: las guías omiten esos requisitos y recalculan la ruta al momento." }));
    INVENTARIO.forEach(function (g) {
      const fila = el("div", { clase: "inventario__grupo", role: "group", "aria-label": g[0] }, el("p", { clase: "inventario__titulo", texto: g[0] }));
      const rej = el("div", { clase: "inventario__rejilla" });
      g[1].forEach(function (id) {
        const n = NODOS[id]; if (!n) return;
        const tiene = Motor.satisfecho(id);
        rej.append(el("button", { type: "button", clase: "inv" + (tiene ? " inv--si" : ""), "aria-pressed": String(tiene), title: n.nombre + (tiene ? " · conseguido" : " · pendiente"), "aria-label": n.nombre,
          onclick: function () {
            // Lo que el jugador declara que ya tiene sale de la ruta: se recalcula desde cero.
            estado.mantener = new Set();
            fijarEstadoUI(id, tiene ? 0 : 2);
            if (estado.guia) estado.guia.orden.forEach(function (o) { estado.mantener.add(o.id); }); } },
          icono(n), tiene ? el("b", { "aria-hidden": "true", texto: "✓" }) : null));
      });
      fila.append(rej);
      det.append(fila);
    });
    return det;
  }

  /* Progreso del ciclo actual (se pierde con la Canción del tiempo). */
  function seccionCiclo() {
    const temporales = Object.keys(NODOS).filter(function (id) { const n = NODOS[id]; return (Motor.esTemporal(n) || n.ciclo) && Motor.estadoNodo(id) > 0 && !(n.ciclo && !Motor.esTemporal(n) && Progreso.estado(id) === 2); });
    const r = Progreso.resumenCiclo();
    const sec = el("section", { clase: "bloque bloque--ciclo" },
      el("h3", { texto: "Este ciclo de 3 días" }),
      el("p", { clase: "suave", texto: temporales.length ? "Se perderá al tocar la Canción del tiempo:" : "No hay objetos de intercambio ni misiones del ciclo en curso." }));
    if (temporales.length) {
      const ul = el("ul", { clase: "lista-items lista-items--compacta" });
      temporales.forEach(function (id) { ul.append(filaItem(id)); });
      sec.append(ul);
    }
    sec.append(el("div", { clase: "acciones-ruta" },
      el("button", { type: "button", clase: "boton boton--secundario", disabled: !r.pasos && !r.objetos, onclick: confirmarNuevoCiclo }, "↺ Nuevo ciclo (" + r.pasos + " pasos se borrarán)")));
    return sec;
  }
  function confirmarNuevoCiclo() {
    const r = Progreso.resumenCiclo();
    if (!confirm("Volver al amanecer del día 1: se borrarán " + r.pasos + " pasos, " + r.objetos + " objetos de intercambio y " + r.puntos + " cofres o salas de mazmorra de este ciclo. Máscaras, canciones y mejoras se conservan. ¿Continuar?")) return;
    Progreso.nuevoCiclo(); estado.mantener = new Set();
    if (estado.seleccion) seleccionar(estado.seleccion, { sinEncuadre: true });
    avisar("Nuevo ciclo: amanecer del primer día.");
  }

  /* ---------------- Ciclo de 3 días ---------------- */
  function formatoInstante(m) {
    const dia = Math.floor(m / 1440) + 1;
    const total = (m + 360) % 1440;
    const h = Math.floor(total / 60), min = total % 60;
    return "Día " + Math.min(dia, 3) + " · " + String(h).padStart(2, "0") + ":" + String(min).padStart(2, "0") + (h >= 18 || h < 6 ? " (noche)" : "");
  }

  function renderCiclo() {
    firmaCiclo = versionDatos + "|" + estado.instante;
    const v = $("#vista-ciclo");
    v.textContent = "";
    v.append(el("h2", { clase: "vista__titulo", texto: "Los 3 días de Termina" }));
    v.append(el("p", { clase: "suave", texto: "Mueve la barra para ver qué se puede hacer a cada hora. Los lugares con actividad a esa hora brillan en el mapa." }));
    const dias = el("div", { clase: "segmento", role: "radiogroup", "aria-label": "Día" });
    [1, 2, 3].forEach(function (d) {
      const diaActual = Math.floor(estado.instante / 1440) + 1;
      dias.append(el("button", { type: "button", role: "radio", "aria-checked": String(diaActual === d), onclick: function () { estado.instante = (d - 1) * 1440 + (estado.instante % 1440); renderCiclo(); renderMarcadores(); } }, "Día " + d));
    });
    v.append(dias);
    const etiqueta = el("p", { clase: "ciclo__hora", texto: formatoInstante(estado.instante) });
    const rango = el("input", {
      type: "range", min: "0", max: "4290", step: "30", value: String(estado.instante), clase: "ciclo__rango", "aria-label": "Hora del ciclo",
      oninput: function (e) {
        estado.instante = Number(e.target.value); etiqueta.textContent = formatoInstante(estado.instante);
        firmaCiclo = versionDatos + "|" + estado.instante;
        // Arrastrar la barra dispara muchos eventos: la lista y el mapa se pintan una vez por fotograma.
        if (!listar.pendiente) listar.pendiente = requestAnimationFrame(function () { listar.pendiente = 0; listar(); renderMarcadores(); });
      }
    });
    v.append(etiqueta, el("div", { clase: "ciclo__pista", "aria-hidden": "true" }, el("span", { texto: "Día 1" }), el("span", { texto: "Día 2" }), el("span", { texto: "Día 3" })), rango);
    const cont = el("div");
    v.append(cont);
    function listar() {
      cont.textContent = "";
      const ahora = [], sinHora = [];
      Object.keys(NODOS).forEach(function (id) {
        const r = Motor.disponibleEn(NODOS[id], estado.instante);
        if (r === true) ahora.push(id); else if (r === null && SEGUIBLES.indexOf(NODOS[id].tipo) !== -1) sinHora.push(id);
      });
      const s1 = el("section", { clase: "bloque" }, el("h3", { texto: "Con horario a esta hora (" + ahora.length + ")" }));
      const u1 = el("ul", { clase: "lista-items" });
      ahora.forEach(function (id) {
        const li = filaItem(id);
        li.querySelector(".item__texto small").append(" · " + cuandoTexto(NODOS[id]));
        u1.append(li);
      });
      if (!ahora.length) s1.append(el("p", { clase: "suave", texto: "Ninguna actividad con horario registrado en este momento." }));
      s1.append(u1);
      cont.append(s1);
      cont.append(el("details", { clase: "bloque" }, el("summary", null, el("h3", { texto: "Sin horario concreto (" + sinHora.length + ")" })),
        el("p", { clase: "suave", texto: "Se pueden hacer en cualquier momento." })));
    }
    listar();
  }

  /* ------------------------------------------------------------------ */
  /* Ajustes                                                              */
  /* ------------------------------------------------------------------ */
  function sincronizarAjustes() {
    $("#ajuste-regiones").checked = Progreso.ajuste("regiones", true);
    $("#ajuste-etiquetas").checked = Progreso.ajuste("etiquetas", false);
    $("#ajuste-edicion").checked = Progreso.ajuste("edicion", false);
    renderAuditoria();
  }
  function renderAuditoria() {
    const a = Motor.auditarCoordenadas();
    if (!$("#resumen-auditoria")) return;
    $("#resumen-auditoria").textContent = "Auditoría de coordenadas: " + a.ok.length + " comprobadas con el pack · " + a.error.length + " con error · " + a.pendiente.length + " pendientes de verificación";
    const d = $("#detalle-auditoria");
    d.textContent = "";
    if (a.error.length) d.append(el("p", { clase: "aviso aviso--verif" }, a.error.map(function (e) { return e.id + " (" + e.mapa + "): " + e.motivo; }).join(" · ")));
    d.append(el("p", { clase: "ajustes-nota", texto: "Pendientes: " + a.pendiente.map(function (e) { return LUGARES[e.id].nombre + (e.mapa !== "termina" ? " [plano]" : ""); }).join(", ") }));
    const tabla = el("table", { clase: "tabla-registro" },
      el("thead", null, el("tr", null, ["Lugar / objeto", "Antes", "Después", "Mapa", "Referencia", "Estado"].map(function (t) { return el("th", { texto: t }); }))),
      el("tbody", null, (T.REGISTRO_COORDENADAS || []).map(function (r) {
        return el("tr", { clase: "reg--" + r.estado }, [r.lugar, r.antes, r.despues, r.mapa, r.referencia, r.estado].map(function (t) { return el("td", { texto: t }); }));
      })));
    d.append(el("p", { clase: "ajustes-nota", texto: "Registro de correcciones (fase 2):" }), el("div", { clase: "tabla-scroll" }, tabla));
  }
  function descargar(nombre, texto) {
    const a = el("a", { href: URL.createObjectURL(new Blob([texto], { type: "application/json" })), download: nombre });
    document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function enlazarAjustes() {
    $("#ajuste-regiones").addEventListener("change", function (e) { Progreso.fijarAjuste("regiones", e.target.checked); });
    $("#ajuste-etiquetas").addEventListener("change", function (e) { Progreso.fijarAjuste("etiquetas", e.target.checked); });
    $("#ajuste-edicion").addEventListener("change", function (e) { Progreso.fijarAjuste("edicion", e.target.checked); avisar(e.target.checked ? "Modo ajuste activo: arrastra los marcadores." : "Modo ajuste desactivado."); });
    $("#exportar-coords").addEventListener("click", function () {
      const salida = {};
      Object.keys(LUGARES).forEach(function (id) { salida[id] = posicion(id); });
      descargar("coordenadas-termina.json", JSON.stringify({ mapa: "termina_nerrel.png", ancho: 1823, alto: 1080, lugares: salida }, null, 2));
    });
    $("#borrar-coords").addEventListener("click", function () { if (confirm("¿Restablecer todas las posiciones de los marcadores a las originales?")) { Progreso.borrarCoords(); avisar("Coordenadas restablecidas."); } });
    $("#exportar-progreso").addEventListener("click", function () { descargar("progreso-termina.json", Progreso.exportar()); });
    $("#importar-progreso").addEventListener("click", function () { $("#archivo-progreso").click(); });
    $("#archivo-progreso").addEventListener("change", function (e) {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(function (t) { const r = Progreso.importar(t); estado.mantener = new Set(); avisar("Progreso importado: " + r.estados + " estados y " + r.pasos + " pasos."); }).catch(function (err) { avisar(err.message || "No se pudo importar el archivo."); });
      e.target.value = "";
    });
    $("#nuevo-ciclo").addEventListener("click", confirmarNuevoCiclo);
    $("#reiniciar-progreso").addEventListener("click", function () { if (confirm("¿Borrar todo el progreso guardado? Esta acción no se puede deshacer.")) { Progreso.reiniciar(); estado.mantener = new Set(); avisar("Progreso borrado."); } });
  }

  /* ------------------------------------------------------------------ */
  /* Enlaces directos (#/elemento/id, #/lugar/id)                        */
  /* ------------------------------------------------------------------ */
  function leerHash(inicial) {
    const m = location.hash.match(/^#\/(elemento|lugar)\/([a-z0-9_]+)/);
    if (!m) return;
    if (m[1] === "elemento" && NODOS[m[2]] && m[2] !== estado.seleccion) seleccionar(m[2], { sinHash: true, sinEncuadre: false });
    else if (m[1] === "lugar" && LUGARES[m[2]]) seleccionarLugar(m[2], true);
    if (inicial) $("#panel-cuerpo").scrollTop = 0;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
