/*
 * MOTOR DE DEPENDENCIAS, BUSCADOR Y PROGRESO
 * -------------------------------------------------------------------------
 * - Resuelve la cadena completa de requisitos de cualquier nodo (DFS en
 *   post-orden, sin duplicados) respetando el método elegido por el usuario.
 * - Omite los requisitos persistentes ya conseguidos; los temporales
 *   (objetos de intercambio, eventos del ciclo) solo se omiten si sus pasos
 *   están marcados en el ciclo actual.
 * - Genera la lista de pasos ordenada que alimenta la guía y la ruta del mapa.
 */
(function () {
  "use strict";
  const T = window.TERMINA;
  const NODOS = T.NODOS, LUGARES = T.LUGARES, REGIONES = T.REGIONES;

  const CATEGORIAS = {
    mascara: { nombre: "Máscaras", singular: "Máscara", color: "#c084fc", glifo: "◈" },
    corazon: { nombre: "Piezas de corazón", singular: "Pieza de corazón", color: "#f87171", glifo: "♥" },
    cancion: { nombre: "Canciones", singular: "Canción", color: "#60a5fa", glifo: "♪" },
    botella: { nombre: "Botellas", singular: "Botella", color: "#5eead4", glifo: "⚱" },
    mejora: { nombre: "Mejoras", singular: "Mejora", color: "#fbbf24", glifo: "▲" },
    objeto: { nombre: "Objetos", singular: "Objeto", color: "#f0abfc", glifo: "✦" },
    mazmorra: { nombre: "Mazmorras", singular: "Mazmorra", color: "#fb923c", glifo: "⛫" },
    mision: { nombre: "Misiones", singular: "Misión", color: "#a3e635", glifo: "❖" },
    evento: { nombre: "Eventos", singular: "Evento", color: "#94a3b8", glifo: "•" }
  };
  const SEGUIBLES = ["mascara", "corazon", "cancion", "botella", "mejora", "objeto", "mazmorra", "mision"];
  const ESTADOS = ["pendiente", "proceso", "conseguido"];

  function normalizar(texto) {
    return String(texto || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/['’`´]/g, "").replace(/[^a-z0-9#]+/g, " ").trim();
  }

  /* ===================================================================== */
  /* PROGRESO (localStorage)                                                */
  /* ===================================================================== */
  const CLAVE = "termina.v2.progreso";
  const CLAVE_V1 = "the-land-where-the-moon-fall.progreso.v1";
  const oyentes = [];
  let datos = cargar();

  // puntos: cofres/hadas/salas de mazmorra marcados en el ciclo actual ("mapa|ruta" o "sala:mapa|id").
  function vacio() { return { v: 2, estados: {}, pasos: {}, metodos: {}, ajustes: {}, coords: {}, puntos: {} }; }
  function cargar() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch (e) { d = null; }
    if (!d || d.v !== 2) {
      d = vacio();
      // Migración desde la versión 1 (lista de ids completados).
      try {
        const v1 = JSON.parse(localStorage.getItem(CLAVE_V1) || "[]");
        if (Array.isArray(v1)) v1.forEach(function (id) {
          if (NODOS[id] && SEGUIBLES.indexOf(NODOS[id].tipo) !== -1 && !NODOS[id].temporal) d.estados[id] = 2;
        });
      } catch (e) { /* sin datos previos */ }
    }
    ["estados", "pasos", "metodos", "ajustes", "coords", "puntos"].forEach(function (k) { if (!d[k] || typeof d[k] !== "object") d[k] = {}; });
    return d;
  }
  function guardar(motivo) {
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
    oyentes.forEach(function (fn) { fn(motivo || "cambio"); });
  }

  const Progreso = {
    alCambiar: function (fn) { oyentes.push(fn); },
    estado: function (id) { return datos.estados[id] || 0; },
    nombreEstado: function (id) { return ESTADOS[Progreso.estado(id)]; },
    fijarEstado: function (id, valor) {
      let auto = [];
      if (valor) datos.estados[id] = valor; else delete datos.estados[id];
      if (valor === 2) { marcarPasosDe(id, true); auto = autocompletar(id); }
      // Volver a "pendiente" desmarca también sus pasos (si no, seguiría contando como hecho).
      if (!valor) Object.keys(datos.pasos).forEach(function (c) { if (c.split("#")[0] === id) delete datos.pasos[c]; });
      guardar("estado");
      return auto;
    },
    /** Copia del progreso para poder deshacer (autocompletado, cancelar ruta). */
    instantanea: function () { return JSON.parse(JSON.stringify({ estados: datos.estados, pasos: datos.pasos, puntos: datos.puntos })); },
    restaurar: function (c) { datos.estados = c.estados; datos.pasos = c.pasos; datos.puntos = c.puntos || {}; guardar("restaurar"); },
    /** Olvida los pasos marcados de nodos no conseguidos (al dejar de seguir una ruta). */
    limpiarPasosPendientes: function (ids) {
      let n = 0;
      Object.keys(datos.pasos).forEach(function (c) {
        const base = c.indexOf("__ciclo:") === 0 ? c.slice(8).split("#")[0] : c.split("#")[0];
        if (ids.indexOf(base) !== -1 && datos.estados[base] !== 2) { delete datos.pasos[c]; n++; }
      });
      ids.forEach(function (id) { if (datos.estados[id] === 1) delete datos.estados[id]; });
      guardar("cancelar");
      return n;
    },
    punto: function (k) { return Boolean(datos.puntos[k]); },
    alternarPunto: function (k) { if (datos.puntos[k]) delete datos.puntos[k]; else datos.puntos[k] = 1; guardar("punto"); },
    ciclarEstado: function (id) { Progreso.fijarEstado(id, (Progreso.estado(id) + 1) % 3); },
    pasoHecho: function (clave) { return Boolean(datos.pasos[clave]); },
    alternarPaso: function (clave, nodoId, totalPasos) {
      if (datos.pasos[clave]) delete datos.pasos[clave]; else datos.pasos[clave] = 1;
      // Completar todos los pasos de un nodo lo marca como conseguido.
      const nodo = NODOS[nodoId];
      if (nodo) {
        let hechos = 0;
        for (let i = 0; i < totalPasos; i++) if (datos.pasos[nodoId + "#" + i]) hechos++;
        if (hechos === totalPasos) { if (!datos.estados[nodoId] || datos.estados[nodoId] < 2) { datos.estados[nodoId] = 2; autocompletar(nodoId); } }
        else if (hechos > 0) { if (datos.estados[nodoId] === 2 && (nodo.temporal || nodo.tipo === "evento")) datos.estados[nodoId] = 1; else if (!datos.estados[nodoId]) datos.estados[nodoId] = 1; }
        else if (datos.estados[nodoId] === 1) delete datos.estados[nodoId];
      }
      guardar("paso");
    },
    metodo: function (id) { return datos.metodos[id] || 0; },
    metodoExplicito: function (id) { return id in datos.metodos; },
    fijarMetodo: function (id, i) { datos.metodos[id] = i; guardar("metodo"); },
    ajuste: function (k, def) { return k in datos.ajustes ? datos.ajustes[k] : def; },
    fijarAjuste: function (k, v) { datos.ajustes[k] = v; guardar("ajuste"); },
    coords: function () { return datos.coords; },
    fijarCoord: function (id, x, y) { datos.coords[id] = { x: Math.round(x), y: Math.round(y) }; guardar("coords"); },
    borrarCoords: function () { datos.coords = {}; guardar("coords"); },
    // Nuevo ciclo: borra pasos y estados de lo que no persiste al tocar la Canción del tiempo.
    nuevoCiclo: function () {
      Object.keys(datos.pasos).forEach(function (clave) {
        const id = clave.split("#")[0];
        const nodo = NODOS[id];
        if (!nodo || esTemporal(nodo) || (nodo.ciclo && Progreso.estado(id) !== 2)) delete datos.pasos[clave];
      });
      // Los cofres y salas de las mazmorras se reinician con el ciclo, como en el juego.
      datos.puntos = {};
      Object.keys(datos.estados).forEach(function (id) {
        const nodo = NODOS[id];
        if (!nodo || esTemporal(nodo)) { delete datos.estados[id]; return; }
        if (datos.estados[id] !== 1) return;
        // "En proceso" solo sobrevive si quedan pasos permanentes marcados.
        const quedan = Object.keys(datos.pasos).some(function (c) { return c.split("#")[0] === id; });
        if (!quedan) delete datos.estados[id];
      });
      guardar("ciclo");
    },
    // Borra estados, pasos y métodos elegidos. Conserva solo las preferencias de
    // visualización y los ajustes manuales de marcadores (se borran aparte).
    reiniciar: function () {
      const a = datos.ajustes, c = datos.coords;
      datos = vacio(); datos.ajustes = a; datos.coords = c;
      try { localStorage.removeItem(CLAVE_V1); } catch (e) { /* nada */ }
      guardar("reinicio");
    },
    exportar: function () {
      return JSON.stringify(Object.assign({ app: "the-land-where-the-moon-fall", exportado: new Date().toISOString() }, datos), null, 2);
    },
    importar: function (texto) {
      let d;
      try { d = JSON.parse(texto); } catch (e) { throw new Error("El archivo no es JSON válido."); }
      if (!d || d.v !== 2 || !d.estados || typeof d.estados !== "object") throw new Error("El archivo no es un progreso válido de esta aplicación.");
      const limpio = vacio();
      Object.keys(d.estados).forEach(function (id) { const v = d.estados[id]; if (NODOS[id] && (v === 1 || v === 2)) limpio.estados[id] = v; });
      Object.keys(d.pasos || {}).forEach(function (c) { const id = c.split("#")[0]; if ((NODOS[id] || id.indexOf("__ciclo:") === 0) && d.pasos[c]) limpio.pasos[c] = 1; });
      Object.keys(d.metodos || {}).forEach(function (id) { if (NODOS[id] && Number.isInteger(d.metodos[id])) limpio.metodos[id] = d.metodos[id]; });
      if (d.ajustes && typeof d.ajustes === "object") limpio.ajustes = d.ajustes;
      Object.keys(d.puntos || {}).forEach(function (k) { if (typeof k === "string" && k.length < 200 && d.puntos[k]) limpio.puntos[k] = 1; });
      Object.keys(d.coords || {}).forEach(function (id) { const c = d.coords[id]; if (LUGARES[id] && c && isFinite(c.x) && isFinite(c.y)) limpio.coords[id] = { x: Math.round(c.x), y: Math.round(c.y) }; });
      const traia = Object.keys(d.estados).length + Object.keys(d.pasos || {}).length;
      if (traia && !Object.keys(limpio.estados).length && !Object.keys(limpio.pasos).length)
        throw new Error("El archivo no contiene ningún dato reconocible: no se ha cambiado tu progreso.");
      datos = limpio; guardar("importar");
      return { estados: Object.keys(limpio.estados).length, pasos: Object.keys(limpio.pasos).length };
    },
    resumenCiclo: function () {
      // Pasos y estados que se perderán al volver al día 1.
      let pasos = 0, objetos = 0;
      Object.keys(datos.pasos).forEach(function (c) { const n = NODOS[c.split("#")[0]]; if (!n || esTemporal(n) || (n.ciclo && Progreso.estado(n.id) !== 2)) pasos++; });
      Object.keys(datos.estados).forEach(function (id) { if (NODOS[id] && esTemporal(NODOS[id])) objetos++; });
      return { pasos: pasos, objetos: objetos, puntos: Object.keys(datos.puntos).length };
    }
  };

  /**
   * Autocompletado del árbol de requisitos: al conseguir `id`, sus requisitos
   * obligatorios (solo los del método elegido, nunca todas las alternativas)
   * quedan cumplidos. Los objetos de intercambio y eventos de un ciclo no se
   * marcan (ya se consumieron), pero se recorre a través de ellos para llegar a
   * lo permanente que exigían. Devuelve los ids marcados.
   */
  function autocompletar(id, vistos, marcados) {
    vistos = vistos || new Set([id]); marcados = marcados || [];
    const nodo = NODOS[id];
    if (!nodo) return marcados;
    metodoDe(nodo, indiceMetodo(id)).req.forEach(function (r) {
      if (vistos.has(r) || !NODOS[r]) return;
      vistos.add(r);
      if (!esTemporal(NODOS[r])) {
        if (datos.estados[r] === 2) return; // ya conseguido: su rama ya estaba resuelta
        datos.estados[r] = 2; marcarPasosDe(r, true); marcados.push(r);
      }
      autocompletar(r, vistos, marcados);
    });
    return marcados;
  }

  function marcarPasosDe(id, valor) {
    const nodo = NODOS[id];
    if (!nodo) return;
    const m = metodoDe(nodo, indiceMetodo(id));
    m.pasos.forEach(function (_, i) { if (valor) datos.pasos[id + "#" + i] = 1; else delete datos.pasos[id + "#" + i]; });
  }

  /* Elección automática del método: el que deja menos requisitos pendientes. */
  let cacheCostes = new Map(), cacheMejor = new Map();
  oyentes.push(function () { cacheCostes = new Map(); cacheMejor = new Map(); });
  function pendientesDe(id, metodoIndice, pila) {
    // Conjunto de nodos sin cumplir necesarios para `id` usando un método concreto.
    const nodo = NODOS[id];
    const resultado = new Set();
    if (!nodo) return resultado;
    const m = metodoDe(nodo, metodoIndice);
    m.req.forEach(function (r) {
      if (pila.has(r) || satisfecho(r)) return;
      resultado.add(r);
      pila.add(r);
      pendientesCache(r, pila).forEach(function (x) { resultado.add(x); });
      pila.delete(r);
    });
    return resultado;
  }
  function pendientesCache(id, pila) {
    if (cacheCostes.has(id)) return cacheCostes.get(id);
    const r = pendientesDe(id, indiceMetodo(id, pila), pila);
    cacheCostes.set(id, r);
    return r;
  }
  function mejorMetodo(id, pila) {
    const nodo = NODOS[id];
    if (!nodo || !nodo.alt || !nodo.alt.length) return 0;
    if (cacheMejor.has(id)) return cacheMejor.get(id);
    pila = pila || new Set([id]);
    let mejor = 0, coste = Infinity;
    for (let i = 0; i <= nodo.alt.length; i++) {
      const c = pendientesDe(id, i, pila).size;
      if (c < coste) { coste = c; mejor = i; }
    }
    cacheMejor.set(id, mejor);
    return mejor;
  }
  function indiceMetodo(id, pila) {
    return Progreso.metodoExplicito(id) ? Progreso.metodo(id) : mejorMetodo(id, pila);
  }

  /** Minuto del ciclo (desde el día 1, 6:00) en que empieza la ventana de un nodo; 0 si no tiene. */
  function horaInicio(id) {
    const c = NODOS[id] && NODOS[id].cuando;
    if (!c || !c.d || !c.d.length) return 0;
    const dia = Math.min.apply(null, c.d);
    if (!c.de) return (dia - 1) * 1440;
    const m = String(c.de).split(":"); let min = Number(m[0]) * 60 + Number(m[1] || 0) - 360;
    if (min < 0) min += 1440;
    return (dia - 1) * 1440 + min;
  }

  function distancia(a, b) {
    const la = LUGARES[a], lb = LUGARES[b];
    if (!la || !lb) return 9999;
    return Math.hypot(la.x - lb.x, la.y - lb.y);
  }

  /** Complejidad de obtención: requisitos encadenados (método recomendado) y restricciones. */
  const cacheDificultad = {};
  function dificultad(id) {
    if (cacheDificultad[id]) return cacheDificultad[id];
    const vistos = new Set();
    let ciclo = false, horario = false;
    (function visitar(x) {
      if (vistos.has(x) || !NODOS[x]) return;
      vistos.add(x);
      const n = NODOS[x];
      if (n.ciclo) ciclo = true;
      if (n.cuando && n.cuando.de) horario = true;
      const alt = n.alt && n.alt.length ? [n.req || []].concat(n.alt.map(function (a) { return a.req || []; })) : [n.req || []];
      // Para medir la complejidad se usa el método con menos requisitos directos.
      alt.sort(function (a, b) { return a.length - b.length; })[0].forEach(visitar);
    })(id);
    const reqs = vistos.size - 1;
    let nivel = reqs <= 4 ? 1 : reqs <= 14 ? 2 : reqs <= 35 ? 3 : 4;
    if (ciclo && nivel < 4) nivel++;
    // ciclo: el propio objetivo exige completar su cadena en un ciclo; cicloCadena: algún requisito lo exige.
    const r = { nivel: nivel, requisitos: reqs, ciclo: Boolean(NODOS[id] && NODOS[id].ciclo), cicloCadena: ciclo, horario: horario,
      texto: ["", "Sencilla", "Media", "Larga", "Muy larga"][nivel] };
    cacheDificultad[id] = r;
    return r;
  }

  /** Compara cada lugar con el punto del pack del que dice salir (ref / detalle.ref). */
  function auditarCoordenadas() {
    const pack = (window.PACK_LOCATIONS && window.PACK_LOCATIONS.locations) || [];
    const indice = {};
    pack.forEach(function (loc) {
      const ruta = loc.path.map(function (t) { return String(t).trim(); }).join(" > ");
      const clave = loc.map + "|" + ruta;
      (indice[clave] = indice[clave] || []).push(loc);
    });
    const resultado = { ok: [], error: [], pendiente: [], plano: [], sinRef: [] };
    Object.keys(LUGARES).forEach(function (id) {
      const lugar = LUGARES[id];
      if (lugar.pend) resultado.pendiente.push({ id: id, mapa: "termina" });
      else if (lugar.ref) {
        const c = indice["overworld|" + lugar.ref];
        if (!c) resultado.error.push({ id: id, mapa: "termina", motivo: "referencia no encontrada: " + lugar.ref });
        else if (!c.some(function (loc) { return loc.x === lugar.x && loc.y === lugar.y; })) resultado.error.push({ id: id, mapa: "termina", motivo: "coordenada " + lugar.x + "," + lugar.y + " ≠ pack " + c[0].x + "," + c[0].y });
        else resultado.ok.push({ id: id, mapa: "termina" });
      } else if (!lugar.sinMarcador) resultado.sinRef.push({ id: id, mapa: "termina" });
      const d = lugar.detalle;
      if (!d) return;
      if (d.pend) resultado.pendiente.push({ id: id, mapa: d.mapa });
      else if (d.ref) {
        const c = indice[d.mapa + "|" + d.ref];
        if (!c) resultado.error.push({ id: id, mapa: d.mapa, motivo: "referencia no encontrada: " + d.ref });
        else if (!c.some(function (loc) { return loc.x === d.x && loc.y === d.y; })) resultado.error.push({ id: id, mapa: d.mapa, motivo: "coordenada " + d.x + "," + d.y + " ≠ pack " + c[0].x + "," + c[0].y });
        else resultado.ok.push({ id: id, mapa: d.mapa });
      } else if (d.refPlano) resultado.plano.push({ id: id, mapa: d.mapa, motivo: d.refPlano });
      else if (!d.zona) resultado.sinRef.push({ id: id, mapa: d.mapa });
    });
    return resultado;
  }

  function esTemporal(nodo) { return Boolean(nodo.temporal) || (nodo.tipo === "evento" && !nodo.persistente); }

  /* ===================================================================== */
  /* RESOLUCIÓN DE DEPENDENCIAS                                             */
  /* ===================================================================== */
  function metodoDe(nodo, indice) {
    const metodos = [{ nombre: "Método principal", req: nodo.req || [], pasos: nodo.pasos || [], nota: null }]
      .concat((nodo.alt || []).map(function (a) { return { nombre: a.nombre, req: a.req || [], pasos: a.pasos || [], nota: a.nota || null }; }));
    return Object.assign({ indice: Math.min(indice || 0, metodos.length - 1), total: metodos.length, lista: metodos }, metodos[Math.min(indice || 0, metodos.length - 1)]);
  }

  function satisfecho(id) {
    const nodo = NODOS[id];
    if (!nodo) return true;
    const m = metodoDe(nodo, indiceMetodo(id));
    const todosPasos = m.pasos.length > 0 && m.pasos.every(function (_, i) { return Progreso.pasoHecho(id + "#" + i); });
    if (esTemporal(nodo)) return todosPasos;
    return Progreso.estado(id) === 2 || todosPasos;
  }

  /**
   * Construye la guía de un objetivo.
   * @returns {{objetivo, orden:Array, pasos:Array, avisos:Array, ciclo:boolean}}
   */
  function construirGuia(objetivoId, opciones) {
    const objetivo = NODOS[objetivoId];
    if (!objetivo) return null;
    const mantener = (opciones && opciones.mantener) || new Set();
    const visitados = new Set();
    const dfs = [];
    const omitidos = [];
    const metodos = {};

    // 1) Recorrido en profundidad: qué nodos hacen falta (sin duplicados).
    (function visitar(id) {
      if (visitados.has(id) || !NODOS[id]) return;
      visitados.add(id);
      // Los nodos ya mostrados en la guía abierta se mantienen aunque se completen,
      // para que la numeración de los pasos no cambie mientras el jugador avanza.
      if (id !== objetivoId && !mantener.has(id) && satisfecho(id)) { omitidos.push(id); return; }
      const m = metodoDe(NODOS[id], indiceMetodo(id));
      metodos[id] = m;
      // Un objetivo ya conseguido no vuelve a pedir sus requisitos de un solo ciclo.
      const conseguido = satisfecho(id) && !esTemporal(NODOS[id]);
      m.req.forEach(function (r) { if (conseguido && !mantener.has(r) && NODOS[r] && esTemporal(NODOS[r])) { omitidos.push(r); return; } visitar(r); });
      dfs.push(id);
    })(objetivoId);

    // 2) Orden topológico con prioridad: primero lo permanente (máscaras, canciones,
    //    objetos que se conservan) y después lo que pertenece a un único ciclo.
    const enCadena = new Set(dfs);
    const posDfs = {};
    dfs.forEach(function (id, i) { posDfs[id] = i; });
    const delCiclo = function (id) { const n = NODOS[id]; return Boolean(n.ciclo || esTemporal(n)); };
    // Temporales que solo sirven para desbloquear algo permanente (p. ej. la Lágrima de
    // la Luna para la Ocarina) se hacen cuando ese permanente los necesita.
    const apoyoPermanente = new Set();
    dfs.forEach(function (id) {
      if (delCiclo(id) || id === objetivoId) return;
      (function subir(x) {
        metodos[x].req.forEach(function (r) {
          if (!enCadena.has(r) || apoyoPermanente.has(r)) return;
          if (delCiclo(r)) apoyoPermanente.add(r);
          subir(r);
        });
      })(id);
    });
    const clase = function (id) {
      if (id === objetivoId) return 3;
      if (!delCiclo(id)) return 0;
      return apoyoPermanente.has(id) ? 1 : 2;
    };
    const pendientes = {};
    dfs.forEach(function (id) { pendientes[id] = metodos[id].req.filter(function (r) { return enCadena.has(r); }).length; });
    const colocados = [];
    const hecho = new Set();
    const lugarPaso = function (id, ultimo) {
      const ps = metodos[id].pasos;
      if (!ps.length) return NODOS[id].lugar;
      return ps[ultimo ? ps.length - 1 : 0].l;
    };
    const inicioDe = function (id) { return lugarPaso(id, false); };
    const finDe = function (id) { return lugarPaso(id, true); };
    let aqui = "torre_reloj";
    while (colocados.length < dfs.length) {
      let elegido = null;
      // Entre los disponibles de la misma prioridad se elige el más cercano a donde
      // terminó el paso anterior: evita idas y vueltas innecesarias por Termina.
      let mejorDist = Infinity;
      dfs.forEach(function (id) {
        if (hecho.has(id) || pendientes[id] > 0) return;
        // En el tramo de un solo ciclo manda el reloj (lo que ocurre antes, primero);
        // fuera de él, la distancia.
        const d = clase(id) >= 2 ? horaInicio(id) * 10 + distancia(aqui, inicioDe(id)) / 1000 : distancia(aqui, inicioDe(id));
        if (!elegido || clase(id) < clase(elegido) ||
            (clase(id) === clase(elegido) && (d < mejorDist - 1 || (Math.abs(d - mejorDist) <= 1 && posDfs[id] < posDfs[elegido])))) { elegido = id; mejorDist = d; }
      });
      if (!elegido) { dfs.forEach(function (id) { if (!hecho.has(id)) { colocados.push(id); hecho.add(id); } }); break; }
      colocados.push(elegido); hecho.add(elegido);
      aqui = finDe(elegido) || aqui;
      dfs.forEach(function (id) { if (metodos[id].req.indexOf(elegido) !== -1) pendientes[id]--; });
    }

    // 3) Tramo final dentro de un mismo ciclo.
    let inicioCiclo = colocados.length;
    for (let k = colocados.length - 1; k >= 0; k--) {
      if (clase(colocados[k]) >= 2) inicioCiclo = k; else break;
    }
    const tramo = colocados.slice(inicioCiclo);
    const conCiclo = tramo.some(function (id) { return NODOS[id].ciclo; }) || objetivo.ciclo === true;
    const orden = colocados.slice(0, inicioCiclo).map(function (id) { return { id: id, nodo: NODOS[id], metodo: metodos[id], esObjetivo: id === objetivoId }; });

    // Los objetos temporales conseguidos antes (en otro ciclo) que el tramo final vuelve
    // a necesitar se repiten: al tocar la Canción del tiempo se pierden.
    let copias = [];
    if (conCiclo && inicioCiclo > 0) {
      const necesarios = new Set();
      (function marcar(ids) {
        ids.forEach(function (id) {
          (metodos[id] ? metodos[id].req : []).forEach(function (r) {
            if (necesarios.has(r) || !NODOS[r] || !esTemporal(NODOS[r]) || colocados.indexOf(r) >= inicioCiclo || colocados.indexOf(r) === -1) return;
            necesarios.add(r); marcar([r]);
          });
        });
      })(tramo);
      copias = colocados.filter(function (id) { return necesarios.has(id); });
    }
    const hayCiclo = conCiclo && inicioCiclo > 0;
    copias.forEach(function (id) { orden.push({ id: id, nodo: NODOS[id], metodo: metodos[id], esObjetivo: false, copia: true, iniciaCiclo: false }); });
    tramo.forEach(function (id) { orden.push({ id: id, nodo: NODOS[id], metodo: metodos[id], esObjetivo: id === objetivoId }); });
    const indiceCiclo = hayCiclo ? inicioCiclo : -1;

    const avisos = [];
    if (conCiclo) avisos.push({ tipo: "ciclo", texto: "La parte final de esta guía debe completarse dentro de un mismo ciclo de 3 días. Si vuelves al amanecer del día 1, se pierden los objetos de intercambio y el avance de las misiones." });
    orden.forEach(function (o) { if (o.nodo.aviso && !o.copia) avisos.push({ tipo: "aviso", texto: o.nodo.aviso, id: o.id }); });

    const pasos = [];
    let numero = 0;
    orden.forEach(function (o, i) {
      if (i === indiceCiclo) {
        pasos.push({ clave: "__ciclo:" + objetivoId, sintetico: true, id: "__ciclo", idx: 0, total: 1, l: "torre_reloj", t: "Toca la Canción del tiempo y empieza un ciclo nuevo: amanecer del día 1. Desde aquí, todo debe hacerse en el mismo ciclo.", c: "Día 1 · 6:00", numero: ++numero });
      }
      o.metodo.pasos.forEach(function (paso, j) {
        pasos.push({ clave: o.id + "#" + j + (o.copia ? "@" + objetivoId : ""), id: o.id, idx: j, total: o.metodo.pasos.length, copia: Boolean(o.copia), l: paso.l, t: paso.t, c: paso.c || null, numero: ++numero, esObjetivo: o.esObjetivo });
      });
    });
    return { objetivo: objetivo, orden: orden, pasos: pasos, omitidos: omitidos, avisos: avisos, ciclo: conCiclo };
  }

  /** Árbol de requisitos (para mostrar), marcando repeticiones. */
  function arbol(id, vistos) {
    vistos = vistos || new Set();
    const nodo = NODOS[id];
    if (!nodo) return null;
    const repetido = vistos.has(id);
    vistos.add(id);
    const m = metodoDe(nodo, indiceMetodo(id));
    return {
      id: id, nodo: nodo, satisfecho: satisfecho(id), repetido: repetido,
      hijos: repetido ? [] : m.req.map(function (r) { return arbol(r, vistos); }).filter(Boolean)
    };
  }

  /** Nodos que tienen a `id` como requisito (en cualquier método). */
  const INVERSO = {};
  Object.keys(NODOS).forEach(function (id) {
    const nodo = NODOS[id];
    const reqs = new Set((nodo.req || []).concat.apply(nodo.req || [], (nodo.alt || []).map(function (a) { return a.req || []; })));
    reqs.forEach(function (r) { (INVERSO[r] = INVERSO[r] || []).push(id); });
  });
  function desbloquea(id) { return (INVERSO[id] || []).slice(); }

  /** Estado agregado para el mapa: 2 todo conseguido, 1 algo en proceso, 0 pendiente. */
  function estadoNodo(id) {
    const nodo = NODOS[id];
    if (!nodo) return 0;
    const e = Progreso.estado(id);
    if (e) return e;
    const m = metodoDe(nodo, indiceMetodo(id));
    return m.pasos.some(function (_, i) { return Progreso.pasoHecho(id + "#" + i); }) ? 1 : 0;
  }

  /* ===================================================================== */
  /* BUSCADOR                                                               */
  /* ===================================================================== */
  const INDICE = Object.keys(NODOS).map(function (id) {
    const nodo = NODOS[id];
    const lugar = LUGARES[nodo.lugar];
    const region = lugar && REGIONES[lugar.region];
    return {
      id: id, tipo: "nodo", nodo: nodo,
      nombre: normalizar(nodo.nombre), en: normalizar(nodo.en),
      alias: (nodo.alias || []).map(normalizar),
      extra: normalizar([CATEGORIAS[nodo.tipo] && CATEGORIAS[nodo.tipo].singular, lugar && lugar.nombre, lugar && lugar.en, region && region.nombre, region && region.en].join(" "))
    };
  }).concat(Object.keys(LUGARES).map(function (id) {
    const lugar = LUGARES[id];
    const region = REGIONES[lugar.region];
    return { id: id, tipo: "lugar", lugar: lugar, nombre: normalizar(lugar.nombre), en: normalizar(lugar.en), alias: [], extra: normalizar(region ? region.nombre + " " + region.en : "") };
  }));

  function puntuar(entrada, consulta, palabras) {
    let mejor = 0;
    function campo(texto, peso) {
      if (!texto) return;
      let s = 0;
      if (texto === consulta) s = 120;
      else if (texto.indexOf(consulta) === 0) s = 95;
      else if ((" " + texto).indexOf(" " + consulta) !== -1) s = 80;
      else if (texto.indexOf(consulta) !== -1) s = 60;
      else if (palabras.length > 1 && palabras.every(function (p) { return texto.indexOf(p) !== -1; })) s = 55;
      mejor = Math.max(mejor, s * peso);
    }
    campo(entrada.nombre, 1); campo(entrada.en, 1);
    entrada.alias.forEach(function (a) { campo(a, 0.9); });
    if (!mejor && entrada.extra && palabras.every(function (p) { return (entrada.nombre + " " + entrada.en + " " + entrada.alias.join(" ") + " " + entrada.extra).indexOf(p) !== -1; })) mejor = 30;
    // Tolerancia a errores: subsecuencia de letras en el nombre.
    if (!mejor && consulta.length >= 4) {
      [entrada.nombre, entrada.en].forEach(function (t) {
        let i = 0;
        for (let k = 0; k < t.length && i < consulta.length; k++) if (t[k] === consulta[i]) i++;
        if (i === consulta.length) mejor = Math.max(mejor, 12);
      });
    }
    return mejor;
  }

  function buscar(texto, opciones) {
    opciones = opciones || {};
    const consulta = normalizar(texto);
    const categorias = opciones.categorias; // Set o null
    const resultados = [];
    INDICE.forEach(function (entrada) {
      if (entrada.tipo === "nodo") {
        if (entrada.nodo.tipo === "evento" && !opciones.eventos) return;
        if (categorias && !categorias.has(entrada.nodo.tipo)) return;
      } else if (opciones.sinLugares || (categorias && !categorias.has("lugar"))) return;
      let s = consulta ? puntuar(entrada, consulta, consulta.split(" ")) : 1;
      if (!s) return;
      if (entrada.tipo === "lugar") s *= 0.7;
      resultados.push({ entrada: entrada, puntos: s });
    });
    resultados.sort(function (a, b) { return b.puntos - a.puntos || (a.entrada.nombre < b.entrada.nombre ? -1 : 1); });
    return resultados.slice(0, opciones.limite || 12).map(function (r) { return r.entrada; });
  }

  /* ===================================================================== */
  /* UTILIDADES DE HORARIO                                                  */
  /* ===================================================================== */
  function minutos(h) { const p = String(h).split(":"); return Number(p[0]) * 60 + Number(p[1] || 0); }
  /** instante = minutos desde las 6:00 del día 1 (0..4320). */
  function disponibleEn(nodo, instante) {
    const c = nodo.cuando;
    if (!c || !c.d) return null;
    if (!c.de) {
      const dia = Math.floor(instante / 1440) + 1;
      return c.d.indexOf(dia) !== -1;
    }
    return c.d.some(function (dia) {
      // Los horarios antes de las 6:00 pertenecen a la madrugada del día siguiente del calendario.
      let inicio = (dia - 1) * 1440 + (minutos(c.de) - 360);
      if (minutos(c.de) < 360) inicio += 1440;
      let fin = inicio + ((minutos(c.a) - minutos(c.de) + 1440) % 1440 || 1440);
      return instante >= inicio && instante < fin;
    });
  }

  T.CATEGORIAS = CATEGORIAS;
  T.SEGUIBLES = SEGUIBLES;
  T.Progreso = Progreso;
  T.Motor = {
    normalizar: normalizar, metodoDe: function (id) { return metodoDe(NODOS[id], indiceMetodo(id)); }, metodoRecomendado: mejorMetodo,
    construirGuia: construirGuia, arbol: arbol, desbloquea: desbloquea, satisfecho: satisfecho,
    estadoNodo: estadoNodo, esTemporal: esTemporal, buscar: buscar, disponibleEn: disponibleEn,
    dificultad: dificultad, auditarCoordenadas: auditarCoordenadas,
    validar: function () {
      const errores = [];
      Object.keys(NODOS).forEach(function (id) {
        const nodo = NODOS[id];
        if (!LUGARES[nodo.lugar]) errores.push(id + ": lugar desconocido " + nodo.lugar);
        else if (LUGARES[nodo.lugar].sinMarcador) errores.push(id + ": su lugar principal no tiene marcador (" + nodo.lugar + ")");
        [nodo].concat(nodo.alt || []).forEach(function (m) {
          (m.req || []).forEach(function (r) { if (!NODOS[r]) errores.push(id + ": requisito desconocido " + r); });
          (m.pasos || []).forEach(function (p) { if (!LUGARES[p.l]) errores.push(id + ": paso con lugar desconocido " + p.l); });
        });
      });
      Object.keys(LUGARES).forEach(function (id) {
        const pa = LUGARES[id].padre;
        if (pa && !LUGARES[pa]) errores.push("lugar " + id + ": padre desconocido " + pa);
      });
      // Ciclos en el grafo de requisitos principales.
      const estado = {};
      function dfs(id, pila) {
        if (estado[id] === 1) { errores.push("Ciclo de dependencias: " + pila.concat(id).join(" → ")); return; }
        if (estado[id] === 2 || !NODOS[id]) return;
        estado[id] = 1;
        (NODOS[id].req || []).forEach(function (r) { dfs(r, pila.concat(id)); });
        estado[id] = 2;
      }
      Object.keys(NODOS).forEach(function (id) { dfs(id, []); });
      return errores;
    }
  };
})();
