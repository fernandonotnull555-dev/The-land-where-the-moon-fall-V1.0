(function () {
  "use strict";

  const iconosCategorias = window.ICONOS_CATEGORIAS || {};
  function simboloCategoriaUI(id, respaldo) {
    const icono = iconosCategorias[id];
    return icono && icono.tipo === "simbolo" && typeof icono.simbolo === "string"
      ? icono.simbolo
      : respaldo;
  }
  const CATEGORIAS = [
    { nombre: "Objetos", icono: simboloCategoriaUI("objetos", "✧"), sprite: "categoria__icono--objetos" },
    { nombre: "Máscaras", icono: simboloCategoriaUI("mascaras", "🎭"), sprite: "categoria__icono--mascaras" },
    { nombre: "Piezas de corazón", icono: simboloCategoriaUI("corazones", "♥"), sprite: "categoria__icono--corazones" },
    { nombre: "Canciones", icono: simboloCategoriaUI("canciones", "♫"), sprite: "categoria__icono--canciones" }
  ];
  const CLAVE_PROGRESO = "the-land-where-the-moon-fall.progreso.v1";
  const CLAVE_COORDENADAS = "the-land-where-the-moon-fall.coordenadas.v1";
  const CLAVE_COORDENADAS_PACK = "the-land-where-the-moon-fall.coordenadas-pack.v1";
  const NS_SVG = "http://www.w3.org/2000/svg";
  const PUNTOS_FIJOS = {
    ciudad_reloj: { icono: "◷", nombre: "Ciudad Reloj", clase: "ciudad" },
    templo_bosque_caida: { icono: "⛩", nombre: "Templo del Bosque Catarata", clase: "templo" },
    pico_nieve: { icono: "⛩", nombre: "Templo Snowhead", clase: "templo" },
    templo_gran_bahia: { icono: "⛩", nombre: "Templo de la Gran Bahía", clase: "templo" },
    templo_torre_piedra: { icono: "⛩", nombre: "Templo de la Torre de Piedra", clase: "templo" }
  };
  const elementos = {};
  let pasos = {};
  let lugares = [];
  let referencias = [];
  let objetivoActual = null;
  let rutaActual = [];
  let rutaPendienteActual = false;
  let hechos = new Set();
  let vistaActual = "objetivos";
  let diaSeleccionado = 1;
  let posicionHora = 0;
  let idsActivosHorario = new Set();
  let modoArrastrar = false;
  let lugarArrastrado = null;
  let desfaseArrastreX = 0;
  let desfaseArrastreY = 0;
  let huboArrastre = false;
  let temporizadorAnuncio = null;
  let zoomMapa = 1;
  let desplazamientoMapaX = 0;
  let desplazamientoMapaY = 0;
  const punterosMapa = new Map();
  let estadoPellizco = null;
  let ubicacionesPack = [];
  let mapasPack = {};
  let faltantesPack = [];
  let ajustesPack = {};
  let mapaRegionalActual = null;
  let zoomRegional = 1;
  let desplazamientoRegionalX = 0;
  let desplazamientoRegionalY = 0;
  const punterosRegional = new Map();
  let pellizcoRegional = null;
  let nodoRegionalArrastrado = null;
  let arrastreRegionalGrupo = null;

  const almacenamientoProgreso = {
    cargar: function () {
      const guardado = window.localStorage.getItem(CLAVE_PROGRESO);
      if (!guardado) return [];
      const ids = JSON.parse(guardado);
      if (!Array.isArray(ids)) throw new Error("El formato del progreso guardado no es válido.");
      return ids.filter(function (id) {
        return typeof id === "string" && Object.prototype.hasOwnProperty.call(pasos, id);
      });
    },
    guardar: function (ids) {
      window.localStorage.setItem(CLAVE_PROGRESO, JSON.stringify(ids));
    },
    limpiar: function () {
      window.localStorage.removeItem(CLAVE_PROGRESO);
    }
  };

  const almacenamientoCoordenadas = {
    cargar: function () {
      const guardado = window.localStorage.getItem(CLAVE_COORDENADAS);
      if (!guardado) return null;
      const datos = JSON.parse(guardado);
      if (!datos || !Array.isArray(datos.lugares) || !Array.isArray(datos.referencias)) {
        throw new Error("El formato de las coordenadas guardadas no es válido.");
      }
      return datos;
    },
    guardar: function () {
      let anteriores = {};
      try {
        anteriores = JSON.parse(window.localStorage.getItem(CLAVE_COORDENADAS) || "{}");
      } catch (error) {
        anteriores = {};
      }
      function combinar(anterior, actuales) {
        const porId = new Map();
        (Array.isArray(anterior) ? anterior : []).forEach(function (item) {
          if (item && typeof item.id === "string") porId.set(item.id, item);
        });
        actuales.forEach(function (item) { porId.set(item.id, item); });
        return Array.from(porId.values());
      }
      const datos = {
        ...anteriores,
        lugares: combinar(anteriores.lugares, lugares.map(function (lugar) {
          return { id: lugar.id, x: Number(lugar.x), y: Number(lugar.y) };
        })),
        referencias: combinar(anteriores.referencias, referencias.map(function (lugar) {
          return { id: lugar.id, x: Number(lugar.x), y: Number(lugar.y) };
        }))
      };
      window.localStorage.setItem(CLAVE_COORDENADAS, JSON.stringify(datos));
    }
  };

  function iniciar() {
    Object.assign(elementos, {
      mapa: document.getElementById("mapa"),
      camara: document.getElementById("mapa-camara"),
      imagenMapa: document.getElementById("imagen-mapa"),
      errorMapa: document.getElementById("error-mapa"),
      panel: document.getElementById("panel"),
      busqueda: document.getElementById("busqueda"),
      categorias: document.getElementById("categorias"),
      sinResultados: document.getElementById("sin-resultados"),
      objetivoSeleccionado: document.getElementById("objetivo-seleccionado"),
      avance: document.getElementById("avance"),
      listaPasos: document.getElementById("lista-pasos"),
      rutaVacia: document.getElementById("ruta-vacia"),
      tramos: document.getElementById("tramos-ruta"),
      nodos: document.getElementById("nodos"),
      avisos: document.getElementById("avisos"),
      resumenZona: document.getElementById("resumen-zona"),
      ayudaArrastrar: document.getElementById("ayuda-arrastrar"),
      vistaObjetivos: document.getElementById("vista-objetivos"),
      vistaDias: document.getElementById("vista-dias"),
      horaRango: document.getElementById("hora-rango"),
      horaActual: document.getElementById("hora-actual"),
      franjaHoraria: document.getElementById("franja-horaria"),
      actividadesAhora: document.getElementById("actividades-ahora"),
      actividadesCualquierHora: document.getElementById("actividades-cualquier-hora"),
      actividadesSinHorario: document.getElementById("actividades-sin-horario"),
      detalle: document.getElementById("detalle"),
      detalleLugar: document.getElementById("detalle-lugar-dialog"),
      regiones: document.getElementById("regiones"),
      dependencias: document.getElementById("tramos-dependencia"),
      detalleRegional: document.getElementById("detalle-regional"),
      detalleRegionalTitulo: document.getElementById("detalle-regional-titulo"),
      detalleRegionalMapa: document.getElementById("detalle-regional-mapa"),
      detalleRegionalCamara: document.getElementById("detalle-regional-camara"),
      detalleRegionalImagen: document.getElementById("detalle-regional-imagen"),
      detalleRegionalNodos: document.getElementById("detalle-regional-nodos"),
      detalleRegionalDependencias: document.getElementById("detalle-tramos-dependencia"),
      detalleRegionalProcedencia: document.getElementById("detalle-regional-procedencia"),
      detalleNodoLista: document.getElementById("detalle-nodo-lista"),
      anuncio: document.getElementById("anuncio")
    });

    pasos = typeof PASOS === "object" && PASOS ? PASOS : {};
    lugares = typeof LUGARES === "object" && Array.isArray(LUGARES) ? LUGARES : [];
    referencias = typeof REFERENCIAS === "object" && Array.isArray(REFERENCIAS) ? REFERENCIAS : [];
    if (window.PACK_LOCATIONS) {
      mapasPack = window.PACK_LOCATIONS.maps || {};
      ubicacionesPack = Array.isArray(window.PACK_LOCATIONS.locations) ? window.PACK_LOCATIONS.locations : [];
      faltantesPack = Array.isArray(window.PACK_LOCATIONS.missing) ? window.PACK_LOCATIONS.missing : [];
      ubicacionesPack = ubicacionesPack.map(function (ubicacion, indice) {
        return { ...ubicacion, __indice: indice };
      });
      try {
        const guardadoPack = window.localStorage.getItem(CLAVE_COORDENADAS_PACK);
        ajustesPack = guardadoPack ? JSON.parse(guardadoPack) : {};
        if (!ajustesPack || typeof ajustesPack !== "object" || Array.isArray(ajustesPack)) ajustesPack = {};
        ubicacionesPack = ubicacionesPack.map(function (ubicacion, indice) {
          const ajuste = ajustesPack[String(indice)];
          const conIndice = { ...ubicacion, __indice: indice };
          return ajuste && Number.isFinite(Number(ajuste.x)) && Number.isFinite(Number(ajuste.y))
            ? { ...conIndice, x: Number(ajuste.x), y: Number(ajuste.y) }
            : conIndice;
        });
      } catch (error) {
        ajustesPack = {};
        informar("No se pudieron leer las posiciones regionales locales: " + error.message);
      }
    }
    try {
      aplicarCoordenadasGuardadas(almacenamientoCoordenadas.cargar());
    } catch (error) {
      informar("No se pudieron leer las posiciones locales: " + error.message);
    }
    try {
      hechos = new Set(almacenamientoProgreso.cargar());
    } catch (error) {
      informar("No se pudo leer el progreso local: " + error.message);
    }

    enlazarEventos();
    elementos.imagenMapa.addEventListener("load", actualizarMapa);
    elementos.imagenMapa.addEventListener("error", function () {
      elementos.errorMapa.hidden = false;
    });
    if (elementos.imagenMapa.complete && elementos.imagenMapa.naturalWidth) actualizarMapa();

    mostrarAvisos(validarDatos());
    mostrarResumenZona();
    renderizarRegiones();
    renderizarObjetivos();
    renderizarRuta();
    renderizarMapa([]);
    window.addEventListener("resize", actualizarMapa);
  }

  function aplicarCoordenadasGuardadas(datos) {
    if (!datos) return;
    const grupos = [
      { origen: datos.lugares, destino: lugares },
      { origen: datos.referencias, destino: referencias }
    ];
    grupos.forEach(function (grupo) {
      grupo.origen.forEach(function (coordenada) {
        if (!coordenada || typeof coordenada.id !== "string" ||
            !Number.isFinite(Number(coordenada.x)) || !Number.isFinite(Number(coordenada.y)) ||
            Number(coordenada.x) < 0 || Number(coordenada.x) > 100 ||
            Number(coordenada.y) < 0 || Number(coordenada.y) > 100) {
          throw new Error("Hay una coordenada guardada fuera del rango permitido.");
        }
      });
    });
    grupos.forEach(function (grupo) {
      grupo.origen.forEach(function (coordenada) {
        const lugar = grupo.destino.find(function (item) { return item.id === coordenada.id; });
        if (!lugar) return;
        lugar.x = Number(coordenada.x);
        lugar.y = Number(coordenada.y);
      });
    });
  }

  function enlazarEventos() {
    elementos.busqueda.addEventListener("input", renderizarObjetivos);
    document.getElementById("modo-arrastrar").addEventListener("click", function () {
      activarModoArrastrar(!modoArrastrar);
    });
    document.getElementById("exportar-coordenadas").addEventListener("click", exportarCoordenadas);
    const entradaCoordenadas = document.getElementById("archivo-coordenadas");
    document.getElementById("importar-coordenadas").addEventListener("click", function () {
      entradaCoordenadas.click();
    });
    entradaCoordenadas.addEventListener("change", async function () {
      const archivo = entradaCoordenadas.files && entradaCoordenadas.files[0];
      if (!archivo) return;
      try {
        importarCoordenadas(JSON.parse(await archivo.text()));
      } catch (error) {
        informar("No se pudieron usar esas coordenadas: " + error.message);
      } finally {
        entradaCoordenadas.value = "";
      }
    });
    document.getElementById("acercar-mapa").addEventListener("click", function () {
      hacerZoomRelativo(1.25);
    });
    document.getElementById("alejar-mapa").addEventListener("click", function () {
      hacerZoomRelativo(0.8);
    });
    document.getElementById("ver-mapa-completo").addEventListener("click", verMapaCompleto);
    elementos.mapa.addEventListener("wheel", manejarRuedaMapa, { passive: false });
    elementos.mapa.addEventListener("pointerdown", iniciarGestoMapa);
    elementos.mapa.addEventListener("pointermove", moverGestoMapa);
    elementos.mapa.addEventListener("pointerup", terminarGestoMapa);
    elementos.mapa.addEventListener("pointercancel", terminarGestoMapa);
    document.getElementById("cerrar-detalle-regional").addEventListener("click", cerrarDetalleRegional);
    document.getElementById("acercar-detalle").addEventListener("click", function () { hacerZoomRegional(1.25); });
    document.getElementById("alejar-detalle").addEventListener("click", function () { hacerZoomRegional(0.8); });
    document.getElementById("ver-detalle-completo").addEventListener("click", verMapaRegionalCompleto);
    elementos.detalleRegionalMapa.addEventListener("wheel", manejarRuedaRegional, { passive: false });
    elementos.detalleRegionalMapa.addEventListener("pointerdown", iniciarGestoRegional);
    elementos.detalleRegionalMapa.addEventListener("pointermove", moverGestoRegional);
    elementos.detalleRegionalMapa.addEventListener("pointerup", terminarGestoRegional);
    elementos.detalleRegionalMapa.addEventListener("pointercancel", terminarGestoRegional);
    document.getElementById("reiniciar").addEventListener("click", reiniciarProgreso);
    document.getElementById("plegar-panel").addEventListener("click", plegarPanel);
    document.getElementById("marcar-hecho").addEventListener("click", function () {
      if (elementos.detalle.dataset.pasoId) alternarHecho(elementos.detalle.dataset.pasoId);
    });
    document.getElementById("mostrar-panel").addEventListener("click", restaurarPanel);
    document.getElementById("vista-dias-boton").addEventListener("click", function () {
      cambiarVista("dias");
    });
    document.getElementById("volver-objetivos").addEventListener("click", function () {
      cambiarVista("objetivos");
    });
    document.querySelectorAll(".selector-dias [data-dia]").forEach(function (boton) {
      boton.addEventListener("click", function () {
        seleccionarDia(Number(boton.dataset.dia));
      });
    });
    elementos.horaRango.addEventListener("input", function () {
      posicionHora = Number(elementos.horaRango.value);
      renderizarVistaDias();
    });
    elementos.tramos.addEventListener("click", function (evento) {
      const tramo = evento.target.closest("[data-paso-id]");
      if (tramo) abrirDetalle(tramo.dataset.pasoId);
    });
    elementos.tramos.addEventListener("keydown", function (evento) {
      if (evento.key !== "Enter" && evento.key !== " ") return;
      const tramo = evento.target.closest("[data-paso-id]");
      if (tramo) {
        evento.preventDefault();
        abrirDetalle(tramo.dataset.pasoId);
      }
    });
    document.addEventListener("keydown", function (evento) {
      if (evento.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) {
        evento.preventDefault();
        elementos.busqueda.focus();
      }
      if (evento.key === "Escape" && modoArrastrar) activarModoArrastrar(false);
    });
  }

  function manejarRuedaMapa(evento) {
    if (evento.target.closest(".controles-zoom")) return;
    evento.preventDefault();
    hacerZoomRelativo(evento.deltaY < 0 ? 1.15 : 1 / 1.15, evento.clientX, evento.clientY);
  }

  function iniciarGestoMapa(evento) {
    if ((evento.pointerType === "mouse" && evento.button !== 0) ||
        evento.target.closest(".controles-zoom, .nodo, .tramo-hit, button, a")) return;
    evento.preventDefault();
    punterosMapa.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
    elementos.mapa.setPointerCapture(evento.pointerId);
    if (punterosMapa.size === 2) {
      estadoPellizco = medirPellizco();
    }
  }

  function moverGestoMapa(evento) {
    const anterior = punterosMapa.get(evento.pointerId);
    if (!anterior) return;
    punterosMapa.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
    if (punterosMapa.size >= 2) {
      const actual = medirPellizco();
      if (estadoPellizco && estadoPellizco.distancia > 0) {
        const rect = elementos.mapa.getBoundingClientRect();
        aplicarZoomEn(
          zoomMapa * actual.distancia / estadoPellizco.distancia,
          rect.left + estadoPellizco.centro.x,
          rect.top + estadoPellizco.centro.y
        );
        desplazamientoMapaX += actual.centro.x - estadoPellizco.centro.x;
        desplazamientoMapaY += actual.centro.y - estadoPellizco.centro.y;
        aplicarTransformacionMapa();
      }
      estadoPellizco = actual;
      return;
    }
    desplazamientoMapaX += evento.clientX - anterior.x;
    desplazamientoMapaY += evento.clientY - anterior.y;
    aplicarTransformacionMapa();
  }

  function medirPellizco() {
    const puntos = Array.from(punterosMapa.values());
    const dx = puntos[1].x - puntos[0].x;
    const dy = puntos[1].y - puntos[0].y;
    return {
      distancia: Math.sqrt(dx * dx + dy * dy),
      centro: { x: (puntos[0].x + puntos[1].x) / 2, y: (puntos[0].y + puntos[1].y) / 2 }
    };
  }

  function terminarGestoMapa(evento) {
    if (!punterosMapa.has(evento.pointerId)) return;
    punterosMapa.delete(evento.pointerId);
    if (elementos.mapa.hasPointerCapture(evento.pointerId)) {
      elementos.mapa.releasePointerCapture(evento.pointerId);
    }
    estadoPellizco = punterosMapa.size === 2 ? medirPellizco() : null;
  }

  function hacerZoomRelativo(factor, clientX, clientY) {
    const rect = elementos.mapa.getBoundingClientRect();
    aplicarZoomEn(
      zoomMapa * factor,
      Number.isFinite(clientX) ? clientX : rect.left + rect.width / 2,
      Number.isFinite(clientY) ? clientY : rect.top + rect.height / 2
    );
  }

  function aplicarZoomEn(nuevoZoom, clientX, clientY) {
    const rect = elementos.mapa.getBoundingClientRect();
    const nuevo = limitar(nuevoZoom, 1, 5);
    const puntoX = clientX - rect.left;
    const puntoY = clientY - rect.top;
    const mundoX = (puntoX - desplazamientoMapaX) / zoomMapa;
    const mundoY = (puntoY - desplazamientoMapaY) / zoomMapa;
    zoomMapa = nuevo;
    desplazamientoMapaX = puntoX - mundoX * zoomMapa;
    desplazamientoMapaY = puntoY - mundoY * zoomMapa;
    aplicarTransformacionMapa();
    if (modoArrastrar) renderizarMapa([]);
  }

  function aplicarTransformacionMapa() {
    elementos.camara.style.transform =
      "translate3d(" + desplazamientoMapaX + "px, " + desplazamientoMapaY + "px, 0) scale(" + zoomMapa + ")";
    aplicarEscalaNodos();
  }

  function aplicarEscalaNodos() {
    elementos.nodos.querySelectorAll(".nodo, .nodo-referencia").forEach(function (nodo) {
      nodo.style.setProperty("--escala-nodo", String(1 / zoomMapa));
      nodo.style.setProperty("--escala-hover", String((nodo.classList.contains("nodo--activo") ? 1.13 : 1.35) / zoomMapa));
    });
    elementos.regiones.querySelectorAll(".region-hotspot").forEach(function (region) {
      region.style.setProperty("--escala-nodo", String(1 / zoomMapa));
    });
  }

  function verMapaCompleto() {
    zoomMapa = 1;
    desplazamientoMapaX = 0;
    desplazamientoMapaY = 0;
    aplicarTransformacionMapa();
    if (modoArrastrar) renderizarMapa([]);
  }

  function mostrarResumenZona() {
    const objetivos = Object.keys(pasos).filter(function (id) { return Boolean(pasos[id].categoria); });
    const pendientes = objetivos.filter(function (id) { return pasos[id].pendiente === true; }).length;
    elementos.resumenZona.textContent =
      "Ciudad Reloj · " + lugares.length + " puntos · " + referencias.length +
      " referencias · " + objetivos.length + " objetivos · " + pendientes +
      " datos aún no confirmados · " + Object.keys(pasos).length + " pasos";
  }

  function renderizarObjetivos() {
    const consulta = elementos.busqueda.value.trim().toLocaleLowerCase("es");
    elementos.categorias.replaceChildren();
    let total = 0;

    CATEGORIAS.forEach(function (categoria, indice) {
      const coincidencias = Object.keys(pasos).filter(function (id) {
        const paso = pasos[id];
        return paso.categoria === categoria.nombre &&
          paso.nombre.toLocaleLowerCase("es").includes(consulta);
      });
      if (!coincidencias.length) return;
      total += coincidencias.length;

      const grupo = document.createElement("details");
      grupo.className = "categoria";
      grupo.open = !consulta || coincidencias.some(function (id) { return id === objetivoActual; });

      const resumen = document.createElement("summary");
      const icono = document.createElement("span");
      icono.className = "categoria__icono " + categoria.sprite;
      icono.setAttribute("aria-hidden", "true");
      icono.textContent = categoria.icono;
      const titulo = document.createElement("span");
      titulo.textContent = categoria.nombre;
      const cantidad = document.createElement("span");
      cantidad.className = "categoria__cantidad";
      cantidad.textContent = String(coincidencias.length);
      resumen.append(icono, titulo, cantidad);

      const lista = document.createElement("div");
      lista.className = "objetivos";
      coincidencias.forEach(function (id) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "objetivo";
        boton.setAttribute("aria-pressed", String(id === objetivoActual));
        boton.dataset.objetivoId = id;
        if (Array.isArray(window.ICONOS_PENDIENTES) && window.ICONOS_PENDIENTES.includes(id)) {
          boton.title = "Icono pendiente de revisión manual; se muestra el símbolo genérico.";
        }
        const iconoObjetivo = document.createElement("span");
        iconoObjetivo.className = "icono-objetivo objetivo__icono";
        iconoObjetivo.setAttribute("aria-hidden", "true");
        aplicarIconoObjetivo(iconoObjetivo, id);
        const nombre = document.createElement("span");
        nombre.className = "objetivo__nombre";
        nombre.textContent = pasos[id].nombre;
        boton.append(iconoObjetivo, nombre);
        boton.addEventListener("click", function () { seleccionarObjetivo(id); });
        lista.append(boton);
      });
      grupo.append(resumen, lista);
      elementos.categorias.append(grupo);
      if (indice === 0 && !consulta) grupo.open = true;
    });
    elementos.sinResultados.hidden = total > 0;
  }

  function seleccionarObjetivo(id) {
    objetivoActual = id;
    const resultado = construirRuta(id);
    rutaActual = resultado.ruta;
    rutaPendienteActual = resultado.pendiente;
    renderizarObjetivos();
    renderizarRuta();
    renderizarMapa(resultado.avisos);
  }

  function construirRuta(objetivoId) {
    const ruta = [];
    const visitados = new Set();
    const enPila = new Set();
    const avisos = new Set();
    let pendiente = false;

    function visitar(id) {
      if (!Object.prototype.hasOwnProperty.call(pasos, id)) {
        avisos.add("Falta un paso previo y la ruta está incompleta.");
        return;
      }
      if (enPila.has(id)) {
        avisos.add('Se detectó un ciclo de requisitos al llegar a "' + pasos[id].nombre + '".');
        return;
      }
      if (visitados.has(id)) return;

      enPila.add(id);
      if (pasos[id].ruta_pendiente === true || pasos[id].ruta === "pendiente") pendiente = true;
      const requisitos = pasos[id].requiere;
      if (!Array.isArray(requisitos)) {
        avisos.add('El paso "' + pasos[id].nombre + '" debe tener "requiere" como lista.');
      } else {
        requisitos.forEach(function (requisito) {
          if (!Object.prototype.hasOwnProperty.call(pasos, requisito)) {
            avisos.add('No existe el requisito «' + requisito + '» de «' + pasos[id].nombre + '».');
            return;
          }
          visitar(requisito);
        });
      }
      if (typeof pasos[id].detalle === "string" &&
          /(?:requisitos|secuencia|ruta|prerrequisitos|instrucciones|método)[^.]*?(?:pendiente|por confirmar|sin confirmar)/i.test(pasos[id].detalle)) {
        pendiente = true;
      }
      enPila.delete(id);
      visitados.add(id);
      ruta.push(id);
    }

    visitar(objetivoId);
    return { ruta: ruta, avisos: Array.from(avisos), pendiente: pendiente || avisos.size > 0 };
  }

  function validarDatos() {
    const avisos = new Set();
    const todosLosLugares = lugares.concat(referencias);
    const idsLugar = new Set(todosLosLugares.map(function (lugar) { return lugar.id; }));
    Object.keys(pasos).forEach(function (id) {
      const paso = pasos[id];
      if (!Array.isArray(paso.requiere)) {
        avisos.add("Un paso no tiene bien indicadas sus condiciones previas.");
      } else {
        paso.requiere.forEach(function (requisito) {
          if (!Object.prototype.hasOwnProperty.call(pasos, requisito)) {
            avisos.add('Falta el paso previo de «' + paso.nombre + '».');
          }
        });
      }
      if (!idsLugar.has(paso.lugar_id)) {
        avisos.add('«' + paso.nombre + '» no tiene un punto válido en el mapa.');
      }
      if (!Array.isArray(paso.disponibilidad) ||
          !["horario", "sin_confirmar", "cualquier_momento"].includes(paso.disponibilidad_tipo)) {
        avisos.add('No se pudo interpretar el horario de «' + paso.nombre + '».');
      } else if (paso.disponibilidad_tipo === "horario" && !paso.disponibilidad.length) {
        avisos.add('El horario de «' + paso.nombre + '» no incluye una franja.');
      }
    });
    todosLosLugares.forEach(function (lugar) {
      if (!Number.isFinite(Number(lugar.x)) || !Number.isFinite(Number(lugar.y)) ||
          Number(lugar.x) < 0 || Number(lugar.x) > 100 || Number(lugar.y) < 0 || Number(lugar.y) > 100) {
        avisos.add('La posición de «' + lugar.nombre + '» está fuera del mapa.');
      }
    });

    const visitados = new Set();
    const enPila = new Set();
    function detectarCiclo(id) {
      if (enPila.has(id)) {
        avisos.add('Hay una secuencia circular de pasos previos en «' + pasos[id].nombre + '».');
        return;
      }
      if (visitados.has(id)) return;
      visitados.add(id);
      enPila.add(id);
      if (Array.isArray(pasos[id].requiere)) {
        pasos[id].requiere.forEach(function (requisito) {
          if (Object.prototype.hasOwnProperty.call(pasos, requisito)) detectarCiclo(requisito);
        });
      }
      enPila.delete(id);
    }
    Object.keys(pasos).forEach(detectarCiclo);
    return Array.from(avisos);
  }

  function obtenerProyeccionMapa() {
    const rect = elementos.mapa.getBoundingClientRect();
    const anchoOriginal = elementos.imagenMapa.naturalWidth || 1080;
    const altoOriginal = elementos.imagenMapa.naturalHeight || 607;
    const escala = Math.min(rect.width / anchoOriginal, rect.height / altoOriginal);
    const ancho = anchoOriginal * escala;
    const alto = altoOriginal * escala;
    return {
      rect: rect,
      ancho: ancho,
      alto: alto,
      izquierda: rect.left + (rect.width - ancho) / 2,
      superior: rect.top + (rect.height - alto) / 2
    };
  }

  function cambiarVista(vista) {
    vistaActual = vista;
    elementos.vistaObjetivos.hidden = vista !== "objetivos";
    elementos.vistaDias.hidden = vista !== "dias";
    if (vista === "dias") {
      renderizarVistaDias();
      return;
    }
    document.body.classList.remove("hora--noche");
    renderizarMapa([]);
  }

  function seleccionarDia(dia) {
    diaSeleccionado = limitar(dia, 1, 3);
    posicionHora = 0;
    elementos.horaRango.value = "0";
    document.querySelectorAll(".selector-dias [data-dia]").forEach(function (boton) {
      const seleccionado = Number(boton.dataset.dia) === diaSeleccionado;
      boton.classList.toggle("dia-seleccionado", seleccionado);
      boton.setAttribute("aria-pressed", String(seleccionado));
    });
    renderizarVistaDias();
  }

  function obtenerInstanteActual() {
    if (posicionHora === 48) {
      return { dia: diaSeleccionado + 1, minutos: 360 };
    }
    return {
      dia: diaSeleccionado,
      minutos: (360 + posicionHora * 30) % 1440
    };
  }

  function horaEnMinutos(hora) {
    const partes = /^(\d{2}):(\d{2})$/.exec(hora || "");
    if (!partes) return null;
    const horas = Number(partes[1]);
    const minutos = Number(partes[2]);
    if (horas > 23 || minutos > 59) return null;
    return horas * 60 + minutos;
  }

  function formatearHora(minutos) {
    const hora24 = Math.floor(minutos / 60) % 24;
    const resto = minutos % 60;
    const sufijo = hora24 < 12 ? "a. m." : "p. m.";
    const hora12 = hora24 % 12 || 12;
    return hora12 + ":" + String(resto).padStart(2, "0") + " " + sufijo;
  }

  function horarioDisponible(paso, instante) {
    if (!Array.isArray(paso.disponibilidad)) return false;
    return paso.disponibilidad.some(function (franja) {
      if (Number(franja.dia) !== instante.dia) return false;
      const desde = horaEnMinutos(franja.desde);
      const hasta = horaEnMinutos(franja.hasta);
      if (desde === null || hasta === null) return false;
      if (franja.modo === "instante") return instante.minutos === desde;
      if (franja.modo === "todo_el_dia") return true;
      if (desde === hasta) return instante.minutos === desde;
      if (desde < hasta) return instante.minutos >= desde && instante.minutos <= hasta;
      return instante.minutos >= desde || instante.minutos <= hasta;
    });
  }

  function renderizarVistaDias() {
    if (vistaActual !== "dias") return;
    const instante = obtenerInstanteActual();
    const deDia = instante.minutos >= 360 && instante.minutos < 1080;
    elementos.horaActual.textContent =
      "Día " + instante.dia + " · " + formatearHora(instante.minutos);
    elementos.franjaHoraria.textContent = deDia ? "☼ Horario diurno" : "☾ Horario nocturno";
    elementos.franjaHoraria.classList.toggle("franja-horaria--noche", !deDia);
    document.body.classList.toggle("hora--noche", !deDia);

    const ids = Object.keys(pasos);
    const enHorario = [];
    const cualquierMomento = [];
    const sinHorario = [];
    ids.forEach(function (id) {
      const paso = pasos[id];
      if (paso.disponibilidad_tipo === "cualquier_momento") {
        cualquierMomento.push(id);
      } else if (paso.disponibilidad_tipo === "horario" && horarioDisponible(paso, instante)) {
        enHorario.push(id);
      } else if (paso.disponibilidad_tipo === "sin_confirmar") {
        sinHorario.push(id);
      }
    });
    idsActivosHorario = new Set(enHorario.concat(cualquierMomento));
    renderizarListaActividades(elementos.actividadesAhora, enHorario, "No hay actividades confirmadas para esta hora.");
    renderizarListaActividades(
      elementos.actividadesCualquierHora,
      cualquierMomento,
      "No hay acciones confirmadas como disponibles en cualquier momento."
    );
    renderizarListaActividades(
      elementos.actividadesSinHorario,
      sinHorario,
      "No quedan objetivos con horarios sin confirmar."
    );
    renderizarMapa([]);
  }

  function renderizarListaActividades(contenedor, ids, mensajeVacio) {
    contenedor.replaceChildren();
    if (!ids.length) {
      const vacio = document.createElement("p");
      vacio.className = "actividad-vacia";
      vacio.textContent = mensajeVacio;
      contenedor.append(vacio);
      return;
    }
    ids.forEach(function (id) {
      const paso = pasos[id];
      const tarjeta = document.createElement("article");
      tarjeta.className = "actividad";
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "actividad__nombre";
      boton.textContent = paso.nombre;
      boton.addEventListener("click", function () { abrirDetalle(id); });
      tarjeta.append(boton);
      const requisitos = [];
      (paso.requiere || []).forEach(function (requisito) {
        if (Object.prototype.hasOwnProperty.call(pasos, requisito)) {
          requisitos.push(pasos[requisito].nombre);
        }
      });
      (paso.requisitos_extra || []).forEach(function (requisito) {
        requisitos.push(requisito);
      });
      if (requisitos.length) {
        const nota = document.createElement("p");
        nota.className = "actividad__requisitos";
        nota.textContent = "Requiere antes: " + requisitos.join("; ");
        tarjeta.append(nota);
      }
      contenedor.append(tarjeta);
    });
  }

  function posicionEnMapa(lugar, proyeccion) {
    return {
      x: ((proyeccion.izquierda + (Number(lugar.x) / 100) * proyeccion.ancho - proyeccion.rect.left) / proyeccion.rect.width) * 100,
      y: ((proyeccion.superior + (Number(lugar.y) / 100) * proyeccion.alto - proyeccion.rect.top) / proyeccion.rect.height) * 100
    };
  }

  function posicionesDeLugares() {
    const proyeccion = obtenerProyeccionMapa();
    const posiciones = new Map();
    lugares.concat(referencias).forEach(function (lugar) {
      posiciones.set(lugar.id, posicionEnMapa(lugar, proyeccion));
    });
    const posicionCiudad = posiciones.get("ciudad_reloj");
    return posiciones;
  }

  function lugarVisibleId(lugarId) {
    return lugarId;
  }

  function actualizarMapa() {
    if (lugares.length) renderizarMapa([]);
  }

  function renderizarRuta() {
    elementos.objetivoSeleccionado.textContent = objetivoActual ? pasos[objetivoActual].nombre : "Elige un objetivo";
    elementos.listaPasos.replaceChildren();
    document.getElementById("ruta-pendiente").hidden = !rutaPendienteActual;
    document.getElementById("ruta-pendiente").textContent = rutaPendienteActual
      ? "Ruta pendiente: los datos disponibles no confirman todos los requisitos."
      : "";
    elementos.rutaVacia.hidden = rutaActual.length > 0;
    elementos.listaPasos.hidden = rutaActual.length === 0;

    rutaActual.forEach(function (id, indice) {
      const item = document.createElement("li");
      item.className = "paso" + (hechos.has(id) ? " paso--hecho" : "");
      const numero = document.createElement("span");
      numero.className = "paso__numero";
      numero.textContent = String(indice + 1);
      const abrir = document.createElement("button");
      abrir.type = "button";
      abrir.className = "paso__abrir";
      abrir.textContent = pasos[id].nombre;
      abrir.addEventListener("click", function () { abrirDetalle(id); });
      const hecho = document.createElement("button");
      hecho.type = "button";
      hecho.className = "paso__hecho";
      hecho.textContent = hechos.has(id) ? "✓" : "○";
      hecho.setAttribute("aria-pressed", String(hechos.has(id)));
      hecho.setAttribute("aria-label", (hechos.has(id) ? "Desmarcar " : "Marcar ") + pasos[id].nombre + " como hecho");
      hecho.addEventListener("click", function () { alternarHecho(id); });
      item.append(numero, abrir, hecho);
      const requisitosExtra = Array.isArray(pasos[id].requisitos_extra) ? pasos[id].requisitos_extra : [];
      if (requisitosExtra.length) {
        const nota = document.createElement("small");
        nota.className = "paso__requisitos-extra";
        nota.textContent = "Condiciones: " + requisitosExtra.join("; ");
        item.append(nota);
      }
      elementos.listaPasos.append(item);
    });
    actualizarAvance();
  }

  function agruparRutaPorLugar() {
    const grupos = new Map();
    rutaActual.forEach(function (id, indice) {
      const lugarId = lugarVisibleId(pasos[id].lugar_id);
      if (!grupos.has(lugarId)) grupos.set(lugarId, []);
      grupos.get(lugarId).push({ id: id, numero: indice + 1 });
    });
    return grupos;
  }

  function traducirPackTexto(texto) {
    if (typeof texto !== "string") return "";
    const exactos = {
      "Chest": "Cofre",
      "Cow": "Vaca",
      "Frog": "Rana",
      "Purchase": "Compra",
      "Reward": "Recompensa",
      "Upgrade": "Mejora",
      "Hidden Chest": "Cofre oculto",
      "Freestanding HP": "Pieza de corazón libre",
      "Freestanding Heart Piece": "Pieza de corazón libre",
      "Heart Piece": "Pieza de corazón",
      "Heart Container": "Contenedor de corazón",
      "Stray Fairy": "Hada perdida",
      "Treasure Game": "Juego del tesoro",
      "Rosa Sisters": "Hermanas Rosa",
      "Bombers Hide-and-Seek": "Escondidas de los Bombers",
      "Clock Town Map Purchase": "Compra del mapa de Ciudad Reloj",
      "Snowhead Map Purchase": "Compra del mapa de Cabeza Nevada",
      "Romani Ranch Map Purchase": "Compra del mapa del Rancho Romani",
      "Great Bay Map Purchase": "Compra del mapa de la Gran Bahía",
      "Stone Tower Map Purchase": "Compra del mapa de la Torre de Piedra",
      "Chateau Romani Purchase": "Compra del Château Romani",
      "Milk Purchase": "Compra de leche",
      "Win Any Day": "Ganarlo cualquier día",
      "Win All Days": "Ganar todos los días",
      "Hide-and-Seek": "Escondidas",
      "Defeat Igos": "Derrotar a Igos",
      "Defeat Wart": "Derrotar a Wart",
      "Defeat Garo Master": "Derrotar al maestro Garo",
      "Save Old Lady": "Salvar a la anciana",
      "Moon's Tear Trade": "Intercambio con la Lágrima Lunar",
      "Moon's Tear": "Lágrima Lunar",
      "Light the torches": "Encender las antorchas",
      "Owl Statue Chest": "Cofre junto a la estatua de búho"
    };
    if (exactos[texto]) return exactos[texto];
    let resultado = texto;
    const sustituciones = [
      [/\bChest\b/g, "Cofre"], [/\bRoom\b/g, "Sala"], [/\bRooms\b/g, "Salas"],
      [/\bUpper\b/g, "Superior"], [/\bLower\b/g, "Inferior"], [/\bLeft\b/g, "Izquierda"],
      [/\bRight\b/g, "Derecha"], [/\bBehind\b/g, "Detrás"], [/\bBefore\b/g, "Antes"],
      [/\bUnder\b/g, "Debajo"], [/\bUnderwater\b/g, "Subacuático"], [/\bHidden\b/g, "Oculto"],
      [/\bFinal\b/g, "Final"], [/\bFinal Night\b/g, "Última noche"], [/\bNight\b/g, "Noche"],
      [/\bDay\b/g, "Día"], [/\bDays\b/g, "Días"], [/\bMorning\b/g, "mañana"],
      [/\bScore\b/g, "Puntuación"], [/\bWin\b/g, "Ganar"], [/\bPurchase\b/g, "Compra"],
      [/\bHeart Piece\b/g, "Pieza de corazón"], [/\bPillar\b/g, "Pilar"],
      [/\bRoom\b/g, "Sala"], [/\bTreasure\b/g, "Tesoro"], [/\bGame\b/g, "Juego"],
      [/\bReward\b/g, "Recompensa"], [/\bShop\b/g, "Tienda"], [/\bItem\b/g, "Objeto"],
      [/\bRupees\b/g, "Rupias"], [/\bRupee\b/g, "Rupia"], [/\bBank Deposit\b/g, "Depósito bancario"],
      [/\bCow\b/g, "Vaca"], [/\bCows\b/g, "Vacas"], [/\bHuman\b/g, "Humano"],
      [/\bDeku\b/g, "Deku"], [/\bGoron\b/g, "Goron"], [/\bZora/g, "Zora"],
      [/\bDefeat\b/g, "Derrotar"], [/\bSave\b/g, "Salvar"], [/\bTrade\b/g, "Intercambio"],
      [/\bFreestanding\b/g, "Libre"], [/\bHP\b/g, "Pieza de corazón"],
      [/\bGood Picture\b/g, "Buena fotografía"], [/\bBad Picture\b/g, "Mala fotografía"],
      [/\bOkay Picture\b/g, "Fotografía aceptable"], [/\bWinning Picture\b/g, "Fotografía vencedora"],
      [/\bHealing\b/g, "Curar"], [/\bInteract\b/g, "Interactuar"],
      [/\bReservation\b/g, "Reserva"], [/\bLocked\b/g, "Bloqueado"],
      [/\bEmployee\b/g, "Empleado"], [/\bMidnight\b/g, "Medianoche"],
      [/\bToilet\b/g, "Baño"], [/\bGranny\b/g, "Abuela"], [/\bStory\b/g, "Historia"],
      [/\bTree\b/g, "Árbol"], [/\bEntrance\b/g, "Entrada"], [/\bBridge\b/g, "Puente"],
      [/\bCenter\b/g, "Centro"], [/\bMiddle\b/g, "Medio"], [/\bFirst\b/g, "Primero"],
      [/\bSecond\b/g, "Segundo"], [/\bThird\b/g, "Tercero"], [/\bTop\b/g, "Superior"],
      [/\bBottom\b/g, "Inferior"], [/\bBack\b/g, "Trasero"], [/\bFront\b/g, "Frontal"],
      [/\bSide\b/g, "Lateral"], [/\bHall\b/g, "Pasillo"], [/\bHouse\b/g, "Casa"],
      [/\bStray Fairy\b/g, "Hada perdida"], [/\bFairy\b/g, "Hada"],
      [/\bMap\b/g, "Mapa"], [/\bTingle\b/g, "Tingle"], [/\bTown\b/g, "Ciudad"]
    ];
    sustituciones.forEach(function (par) { resultado = resultado.replace(par[0], par[1]); });
    resultado = resultado.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    return resultado || "Este dato aún no está confirmado";
  }

  const REGIONES_PACK = [
    { map: "clock_town", nombre: "Ciudad Reloj", x: 50.2, y: 53.0 },
    { map: "woods_of_mystery", nombre: "Bosque Misterioso", x: 38.5, y: 64.0 },
    { map: "swamp_spider_house", nombre: "Pantano del Sur", x: 43.0, y: 72.5 },
    { map: "woodfall_temple", nombre: "Catarata del Bosque", x: 50.5, y: 83.0 },
    { map: "snowhead_temple", nombre: "Pico Nevado", x: 54.0, y: 7.0 },
    { map: "pirates_fortress", nombre: "Costa de la Gran Bahía", x: 22.0, y: 55.0 },
    { map: "ocean_spider_house", nombre: "Casa de las Arañas del Océano", x: 24.5, y: 60.0 },
    { map: "zora_hall", nombre: "Cabo Zora", x: 13.0, y: 65.0 },
    { map: "ikana_castle", nombre: "Cañón de Ikana", x: 83.0, y: 39.0 },
    { map: "stone_tower_temple", nombre: "Torre de Piedra", x: 89.0, y: 56.0 },
    { map: "beneath_the_well", nombre: "Pozo de Ikana", x: 81.0, y: 48.0 },
    { map: "secret_shrine", nombre: "Santuario Secreto", x: 87.5, y: 49.0 },
    { map: "great_bay_temple", nombre: "Templo de la Gran Bahía", x: 5.0, y: 42.0 },
  ];

  function renderizarRegiones() {
    if (!elementos.regiones) return;
    elementos.regiones.replaceChildren();
  }

  function renderizarMapa(avisosRuta) {
    const idsActivos = vistaActual === "dias" ? Array.from(idsActivosHorario) : rutaActual;
    const porLugar = agruparRutaPorLugar();
    const posiciones = posicionesDeLugares();
    elementos.nodos.replaceChildren();
    mostrarAvisos(validarDatos().concat(avisosRuta));

    if (modoArrastrar) {
      renderizarNodosEdicion(posiciones);
    } else {

    lugares.forEach(function (lugar) {
      if (lugar.id !== "ciudad_reloj" && lugarVisibleId(lugar.id) === "ciudad_reloj") return;
      const posicion = posiciones.get(lugar.id);
      if (!posicion || !Number.isFinite(posicion.x) || !Number.isFinite(posicion.y)) return;
      const pasosRuta = porLugar.get(lugar.id) || [];
      const estaEnRuta = pasosRuta.length > 0;
      const fijo = PUNTOS_FIJOS[lugar.id];
      if (!estaEnRuta && !modoArrastrar && !fijo) return;
      const esDestino = vistaActual === "objetivos" &&
        pasosRuta.some(function (paso) { return paso.id === objetivoActual; });
      const todosHechos = estaEnRuta && pasosRuta.every(function (paso) { return hechos.has(paso.id); });
      const nodo = document.createElement("button");
      nodo.type = "button";
      nodo.className = "nodo" + (estaEnRuta ? " nodo--activo" : " nodo--apagado") +
        (todosHechos ? " nodo--hecho" : "") + (fijo ? " nodo--fijo nodo--fijo--" + fijo.clase : "") +
        (modoArrastrar ? " nodo--movible" : "");
      nodo.style.left = posicion.x + "%";
      nodo.style.top = posicion.y + "%";
      nodo.dataset.lugarId = lugar.id;
      nodo.dataset.nombre = lugar.nombre;
      nodo.title = lugar.nombre;
      if (/templo/i.test(lugar.nombre) || /templo/i.test(lugar.id)) nodo.classList.add("nodo--templo");
      nodo.setAttribute("aria-label", etiquetaNodo(lugar, pasosRuta, esDestino));
      if (fijo) {
        actualizarAnclajeFijo(nodo, lugar);
        agregarIdentidadPunto(nodo, fijo, pasosRuta, estaEnRuta && vistaActual === "objetivos");
      }
      else if (estaEnRuta && vistaActual === "objetivos") {
        const numeros = document.createElement("span");
        numeros.className = "nodo__numeros";
        numeros.textContent = pasosRuta.map(function (paso) { return paso.numero; }).join(", ");
        nodo.append(numeros);
      }
      enlazarNodo(nodo, lugar, true);
      elementos.nodos.append(nodo);
    });
    referencias.forEach(function (lugar) {
      const posicion = posiciones.get(lugar.id);
      if (!posicion || !Number.isFinite(posicion.x) || !Number.isFinite(posicion.y)) return;
      const pasosRuta = porLugar.get(lugar.id) || [];
      const estaEnRuta = pasosRuta.length > 0;
      const fijo = PUNTOS_FIJOS[lugar.id];
      if (!estaEnRuta && !modoArrastrar && !fijo) return;
      const esDestino = vistaActual === "objetivos" &&
        pasosRuta.some(function (paso) { return paso.id === objetivoActual; });
      const todosHechos = estaEnRuta && pasosRuta.every(function (paso) { return hechos.has(paso.id); });
      const nodo = document.createElement("button");
      nodo.type = "button";
      nodo.className = "nodo-referencia" +
        (estaEnRuta ? " nodo--activo" : "") +
        (todosHechos ? " nodo--hecho" : "") +
        (fijo ? " nodo--fijo nodo--fijo--" + fijo.clase : "") +
        (modoArrastrar ? " nodo--movible" : "");
      nodo.style.left = posicion.x + "%";
      nodo.style.top = posicion.y + "%";
      nodo.dataset.lugarId = lugar.id;
      nodo.dataset.nombre = lugar.nombre;
      nodo.title = lugar.nombre;
      if (/templo/i.test(lugar.nombre) || /templo/i.test(lugar.id) || /snowhead_temple/i.test(lugar.map || "")) nodo.classList.add("nodo--templo");
      nodo.setAttribute(
        "aria-label",
        estaEnRuta ? etiquetaNodo(lugar, pasosRuta, esDestino) : "Punto de referencia: " + lugar.nombre
      );
      if (fijo) {
        actualizarAnclajeFijo(nodo, lugar);
        agregarIdentidadPunto(nodo, fijo, pasosRuta, estaEnRuta && vistaActual === "objetivos");
      }
      else if (estaEnRuta && vistaActual === "objetivos") {
        const numeros = document.createElement("span");
        numeros.className = "nodo__numeros";
        numeros.textContent = pasosRuta.map(function (paso) { return paso.numero; }).join(", ");
        nodo.append(numeros);
      }
      enlazarNodo(nodo, lugar, estaEnRuta || !objetivoActual);
      elementos.nodos.append(nodo);
    });
    }
    aplicarEscalaNodos();
    renderizarDependencias();
    renderizarTramos(posiciones);
  }

  function agregarIdentidadPunto(nodo, fijo, pasosRuta, mostrarNumeros) {
    const icono = document.createElement("span");
    icono.className = "nodo__fijo-icono";
    icono.setAttribute("aria-hidden", "true");
    icono.textContent = fijo.icono;
    const nombre = document.createElement("span");
    nombre.className = "nodo__fijo-nombre";
    nombre.textContent = fijo.nombre;
    nodo.append(icono, nombre);
    if (mostrarNumeros && pasosRuta.length) {
      const numeros = document.createElement("span");
      numeros.className = "nodo__fijo-numeros";
      numeros.textContent = pasosRuta.map(function (paso) { return paso.numero; }).join(", ");
      nodo.append(numeros);
    }
    nodo.setAttribute("aria-label", fijo.nombre + (mostrarNumeros ? ". Pasos " + pasosRuta.map(function (paso) { return paso.numero; }).join(", ") : ""));
  }

  function actualizarAnclajeFijo(nodo, lugar) {
    nodo.classList.remove("nodo--ancla-izquierda", "nodo--ancla-derecha");
    if (Number(lugar.x) < 18) nodo.classList.add("nodo--ancla-izquierda");
    else if (Number(lugar.x) > 82) nodo.classList.add("nodo--ancla-derecha");
  }

  function renderizarNodosEdicion(posiciones) {
    const puntos = lugares.concat(referencias);
    const proyeccion = obtenerProyeccionMapa();
    puntos.forEach(function (lugar) {
      const nodo = document.createElement("button");
      nodo.type = "button";
      nodo.className = "nodo nodo--activo nodo--movible nodo--editor";
      const posicion = posiciones.get(lugar.id) || posicionEnMapa(lugar, proyeccion);
      nodo.style.left = posicion.x + "%";
      nodo.style.top = posicion.y + "%";
      nodo.dataset.lugarId = lugar.id;
      nodo.dataset.nombre = lugar.nombre;
      nodo.title = lugar.nombre;
      nodo.setAttribute("aria-label", "Mover " + lugar.nombre);
      const fijo = PUNTOS_FIJOS[lugar.id];
      if (fijo) {
        nodo.classList.add("nodo--fijo", "nodo--fijo--" + fijo.clase);
        actualizarAnclajeFijo(nodo, lugar);
        agregarIdentidadPunto(nodo, fijo, [], false);
      }
      else {
        const nombre = document.createElement("span");
        nombre.className = "nodo__nombre-edicion";
        nombre.textContent = lugar.nombre;
        nodo.append(nombre);
      }
      enlazarNodo(nodo, lugar, false);
      elementos.nodos.append(nodo);
    });
  }

  function aplicarIconoObjetivo(elemento, id) {
    const icono = window.ICONOS && window.ICONOS[id];
    if (!icono || icono.tipo !== "archivo" || typeof icono.archivo !== "string") {
      elemento.classList.add("icono-objetivo--generico");
      elemento.textContent = "✧";
      elemento.removeAttribute("title");
      return;
    }
    elemento.style.backgroundImage = 'url("' + icono.archivo + '")';
    elemento.style.backgroundSize = "contain";
    elemento.style.backgroundPosition = "center";
    elemento.removeAttribute("title");
  }

  function agruparIdsPorLugar(ids) {
    const grupos = new Map();
    ids.forEach(function (id) {
      const lugarId = lugarVisibleId(pasos[id].lugar_id);
      if (!grupos.has(lugarId)) grupos.set(lugarId, []);
      grupos.get(lugarId).push({ id: id, numero: null });
    });
    return grupos;
  }

  function etiquetaNodo(lugar, pasosRuta, esDestino) {
    if (!pasosRuta.length) return lugar.nombre + ". Abrir objetivos de este lugar.";
    const numeros = pasosRuta.filter(function (paso) { return paso.numero !== null; })
      .map(function (paso) { return "paso " + paso.numero; }).join(", ");
    const paso = pasosRuta[pasosRuta.length - 1];
    return lugar.nombre + (numeros ? ", " + numeros : "") + (esDestino ? ", destino final" : "") +
      ". Abrir " + pasos[paso.id].nombre + ".";
  }

  function enlazarNodo(nodo, lugar, interactivo) {
    if (interactivo) {
      nodo.addEventListener("click", function (evento) {
        evento.stopPropagation();
        if (modoArrastrar) return;
        if (huboArrastre) {
          huboArrastre = false;
          return;
        }
        const idsActuales = vistaActual === "dias" ? Array.from(idsActivosHorario) : rutaActual;
        const pasosLugar = idsActuales.filter(function (id) { return pasos[id].lugar_id === lugar.id; });
        if (pasosLugar.length) abrirDetalle(pasosLugar[pasosLugar.length - 1]);
        else abrirDetalleLugar(lugar.id);
      });
    }
    nodo.addEventListener("pointerdown", function (evento) {
      if (!modoArrastrar) return;
      evento.preventDefault();
      evento.stopPropagation();
      lugarArrastrado = lugar.id;
      huboArrastre = true;
      const proyeccion = obtenerProyeccionMapa();
      const ancla = posicionEnMapa(lugar, proyeccion);
      const anclaX = proyeccion.rect.left + desplazamientoMapaX + ancla.x / 100 * proyeccion.rect.width * zoomMapa;
      const anclaY = proyeccion.rect.top + desplazamientoMapaY + ancla.y / 100 * proyeccion.rect.height * zoomMapa;
      desfaseArrastreX = evento.clientX - anclaX;
      desfaseArrastreY = evento.clientY - anclaY;
      nodo.setPointerCapture(evento.pointerId);
      actualizarCoordenadaArrastrada(lugar, evento.clientX - desfaseArrastreX, evento.clientY - desfaseArrastreY, nodo);
      const posicion = posicionEnMapa(lugar, proyeccion);
      nodo.style.left = posicion.x + "%";
      nodo.style.top = posicion.y + "%";
      renderizarTramos(posicionesDeLugares());
      renderizarDependencias();
      renderizarDependencias();
    });
    nodo.addEventListener("pointermove", function (evento) {
      if (!modoArrastrar || lugarArrastrado !== lugar.id || !nodo.hasPointerCapture(evento.pointerId)) return;
      huboArrastre = true;
      actualizarCoordenadaArrastrada(lugar, evento.clientX - desfaseArrastreX, evento.clientY - desfaseArrastreY, nodo);
      const proyeccion = obtenerProyeccionMapa();
      const posicion = posicionEnMapa(lugar, proyeccion);
      nodo.style.left = posicion.x + "%";
      nodo.style.top = posicion.y + "%";
      renderizarTramos(posicionesDeLugares());
      renderizarDependencias();
    });
    nodo.addEventListener("pointerup", function (evento) {
      if (lugarArrastrado !== lugar.id) return;
      lugarArrastrado = null;
      desfaseArrastreX = 0;
      desfaseArrastreY = 0;
      if (nodo.hasPointerCapture(evento.pointerId)) nodo.releasePointerCapture(evento.pointerId);
      const errorGuardado = guardarCoordenadasActuales();
      informar(errorGuardado
        ? "No se pudo guardar la posición local de «" + lugar.nombre + "»: " + errorGuardado.message
        : "Posición de «" + lugar.nombre + "» guardada en este dispositivo.");
      window.setTimeout(function () { huboArrastre = false; }, 0);
    });
    nodo.addEventListener("pointercancel", function () {
      if (lugarArrastrado === lugar.id) {
        const errorGuardado = guardarCoordenadasActuales();
        if (errorGuardado) informar("No se pudieron guardar las posiciones locales: " + errorGuardado.message);
      }
      lugarArrastrado = null;
      desfaseArrastreX = 0;
      desfaseArrastreY = 0;
    });
    nodo.addEventListener("keydown", function (evento) {
      if (!modoArrastrar || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(evento.key)) return;
      evento.preventDefault();
      const paso = evento.shiftKey ? 0.5 : 0.1;
      if (evento.key === "ArrowUp") lugar.y = Math.max(0, Number(lugar.y) - paso);
      if (evento.key === "ArrowDown") lugar.y = Math.min(100, Number(lugar.y) + paso);
      if (evento.key === "ArrowLeft") lugar.x = Math.max(0, Number(lugar.x) - paso);
      if (evento.key === "ArrowRight") lugar.x = Math.min(100, Number(lugar.x) + paso);
      const posicion = posicionEnMapa(lugar, obtenerProyeccionMapa());
      nodo.style.left = posicion.x + "%";
      nodo.style.top = posicion.y + "%";
      renderizarTramos(posicionesDeLugares());
      const errorGuardado = guardarCoordenadasActuales();
      if (errorGuardado) informar("No se pudieron guardar las posiciones locales: " + errorGuardado.message);
    });
  }

  function actualizarCoordenadaArrastrada(lugar, clientX, clientY, nodo) {
    const proyeccion = obtenerProyeccionMapa();
    const mundoX = (clientX - proyeccion.rect.left - desplazamientoMapaX) / zoomMapa;
    const mundoY = (clientY - proyeccion.rect.top - desplazamientoMapaY) / zoomMapa;
    const rectNodo = nodo ? nodo.getBoundingClientRect() : { width: 10, height: 10 };
    const anchoPct = rectNodo.width / zoomMapa / proyeccion.ancho * 100;
    const altoPct = rectNodo.height / zoomMapa / proyeccion.alto * 100;
    let minX = anchoPct / 2;
    let maxX = 100 - anchoPct / 2;
    if (nodo && nodo.classList.contains("nodo--ancla-izquierda")) { minX = 0; maxX = 100 - anchoPct; }
    if (nodo && nodo.classList.contains("nodo--ancla-derecha")) { minX = anchoPct; maxX = 100; }
    const nuevoX = limitar(((mundoX + proyeccion.rect.left - proyeccion.izquierda) / proyeccion.ancho) * 100, minX, maxX);
    const nuevoY = limitar(((mundoY + proyeccion.rect.top - proyeccion.superior) / proyeccion.alto) * 100, altoPct / 2, 100 - altoPct / 2);
    const deltaX = nuevoX - Number(lugar.x);
    const deltaY = nuevoY - Number(lugar.y);
    const miembros = Array.isArray(lugar.miembros) ? lugar.miembros : [lugar];
    miembros.forEach(function (miembro) {
      miembro.x = limitar(Number(miembro.x) + deltaX, 0, 100);
      miembro.y = limitar(Number(miembro.y) + deltaY, 0, 100);
    });
    lugar.x = nuevoX;
    lugar.y = nuevoY;
  }

  function guardarCoordenadasActuales() {
    try {
      almacenamientoCoordenadas.guardar();
      return null;
    } catch (error) {
      return error;
    }
  }

  function limitar(numero, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, numero));
  }

  function renderizarTramos(posiciones) {
    elementos.tramos.replaceChildren();
    if (vistaActual !== "objetivos") return;
    for (let indice = 1; indice < rutaActual.length; indice += 1) {
      const idDesde = rutaActual[indice - 1];
      const idHasta = rutaActual[indice];
      const lugarDesde = lugarVisibleId(pasos[idDesde].lugar_id);
      const lugarHasta = lugarVisibleId(pasos[idHasta].lugar_id);
      const desde = posiciones.get(lugarDesde);
      const hasta = posiciones.get(lugarHasta);
      if (!desde || !hasta || (desde.x === hasta.x && desde.y === hasta.y)) continue;

      const borde = document.createElementNS(NS_SVG, "line");
      borde.setAttribute("class", "tramo-borde");
      borde.setAttribute("x1", String(desde.x));
      borde.setAttribute("y1", String(desde.y));
      borde.setAttribute("x2", String(hasta.x));
      borde.setAttribute("y2", String(hasta.y));
      borde.setAttribute("vector-effect", "non-scaling-stroke");

      const tramo = document.createElementNS(NS_SVG, "line");
      tramo.setAttribute("class", "tramo");
      tramo.setAttribute("x1", String(desde.x));
      tramo.setAttribute("y1", String(desde.y));
      tramo.setAttribute("x2", String(hasta.x));
      tramo.setAttribute("y2", String(hasta.y));
      tramo.setAttribute("vector-effect", "non-scaling-stroke");
      elementos.tramos.append(borde, tramo);
    }
  }

  function claseIcono(categoria) {
    const elemento = CATEGORIAS.find(function (item) { return item.nombre === categoria; });
    return elemento ? elemento.sprite : "";
  }

  function simboloCategoria(categoria) {
    const elemento = CATEGORIAS.find(function (item) { return item.nombre === categoria; });
    return elemento ? elemento.icono : "✦";
  }

  function actualizarAvance() {
    const completados = rutaActual.filter(function (id) { return hechos.has(id); }).length;
    elementos.avance.textContent = completados + " de " + rutaActual.length + " pasos";
  }

  function renderizarDependencias() {
    if (!elementos.dependencias) return;
    elementos.dependencias.replaceChildren();
  }

  function abrirDetalleRegional(mapId, nombreRegion) {
    const mapa = mapasPack[mapId];
    if (!mapa) return;
    mapaRegionalActual = mapId;
    zoomRegional = 1;
    desplazamientoRegionalX = 0;
    desplazamientoRegionalY = 0;
    elementos.detalleRegionalTitulo.textContent = nombreRegion;
    elementos.detalleRegionalImagen.src = "./Majoras-Mask-AP-PopTracker-Pack-cube/" + mapa.img;
    elementos.detalleNodoLista.hidden = true;
    elementos.detalleRegionalDependencias.replaceChildren();
    elementos.detalleRegional.showModal();
    const cargar = function () {
      ajustarCamaraRegional();
      renderizarNodosRegional();
      renderizarProcedenciaRegional();
    };
    if (elementos.detalleRegionalImagen.complete) cargar();
    else elementos.detalleRegionalImagen.addEventListener("load", cargar, { once: true });
  }

  function cerrarDetalleRegional() {
    elementos.detalleNodoLista.hidden = true;
    if (elementos.detalleRegional.open) elementos.detalleRegional.close();
  }

  function ajustarCamaraRegional() {
    if (!elementos.detalleRegionalMapa || !elementos.detalleRegionalImagen.naturalWidth) return;
    const contenedor = elementos.detalleRegionalMapa.getBoundingClientRect();
    const proporcion = elementos.detalleRegionalImagen.naturalWidth / elementos.detalleRegionalImagen.naturalHeight;
    let ancho = contenedor.width;
    let alto = ancho / proporcion;
    if (alto > contenedor.height) {
      alto = contenedor.height;
      ancho = alto * proporcion;
    }
    elementos.detalleRegionalCamara.style.left = ((contenedor.width - ancho) / 2) + "px";
    elementos.detalleRegionalCamara.style.top = ((contenedor.height - alto) / 2) + "px";
    elementos.detalleRegionalCamara.style.width = ancho + "px";
    elementos.detalleRegionalCamara.style.height = alto + "px";
    elementos.detalleRegionalCamara.style.transform = "translate3d(" + desplazamientoRegionalX + "px," + desplazamientoRegionalY + "px,0) scale(" + zoomRegional + ")";
    elementos.detalleRegionalNodos.querySelectorAll(".detalle-nodo").forEach(function (nodo) {
      nodo.style.setProperty("--escala-detalle", String(1 / zoomRegional));
    });
  }

  function hacerZoomRegional(factor) {
    zoomRegional = Math.min(6, Math.max(1, zoomRegional * factor));
    if (zoomRegional === 1) {
      desplazamientoRegionalX = 0;
      desplazamientoRegionalY = 0;
    }
    ajustarCamaraRegional();
  }

  function verMapaRegionalCompleto() {
    zoomRegional = 1;
    desplazamientoRegionalX = 0;
    desplazamientoRegionalY = 0;
    ajustarCamaraRegional();
  }

  function manejarRuedaRegional(evento) {
    evento.preventDefault();
    hacerZoomRegional(evento.deltaY < 0 ? 1.12 : 0.89);
  }

  function iniciarGestoRegional(evento) {
    if (evento.target.closest(".detalle-nodo, .detalle-nodo-lista, button")) return;
    elementos.detalleRegionalMapa.setPointerCapture(evento.pointerId);
    punterosRegional.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
  }

  function moverGestoRegional(evento) {
    if (!punterosRegional.has(evento.pointerId)) return;
    const previo = punterosRegional.get(evento.pointerId);
    desplazamientoRegionalX += evento.clientX - previo.x;
    desplazamientoRegionalY += evento.clientY - previo.y;
    punterosRegional.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
    ajustarCamaraRegional();
  }

  function terminarGestoRegional(evento) {
    punterosRegional.delete(evento.pointerId);
    if (elementos.detalleRegionalMapa.hasPointerCapture(evento.pointerId)) {
      elementos.detalleRegionalMapa.releasePointerCapture(evento.pointerId);
    }
  }

  function moverNodosRegionalDesdePuntero(items, clientX, clientY, boton) {
    const mapa = mapasPack[mapaRegionalActual];
    const rect = elementos.detalleRegionalCamara.getBoundingClientRect();
    if (!mapa || rect.width <= 0 || rect.height <= 0) return;
    const porcentajeX = (clientX - rect.left) / rect.width * 100;
    const porcentajeY = (clientY - rect.top) / rect.height * 100;
    const x = Math.max(0, Math.min(mapa.width, porcentajeX * mapa.width / 100));
    const y = Math.max(0, Math.min(mapa.height, porcentajeY * mapa.height / 100));
    items.forEach(function (item) {
      item.x = x;
      item.y = y;
    });
    if (boton) {
      boton.style.left = (x / mapa.width * 100) + "%";
      boton.style.top = (y / mapa.height * 100) + "%";
    }
  }

  function guardarCoordenadasPack() {
    ajustesPack = {};
    ubicacionesPack.forEach(function (ubicacion, indice) {
      ajustesPack[String(ubicacion.__indice !== undefined ? ubicacion.__indice : indice)] = {
        x: Number(ubicacion.x),
        y: Number(ubicacion.y)
      };
    });
    try {
      window.localStorage.setItem(CLAVE_COORDENADAS_PACK, JSON.stringify(ajustesPack));
      informar("Posiciones regionales guardadas en este dispositivo.");
      return null;
    } catch (error) {
      informar("No se pudieron guardar las posiciones regionales: " + error.message);
      return error;
    }
  }

  function renderizarNodosRegional() {
    elementos.detalleRegionalNodos.replaceChildren();
    const mapa = mapasPack[mapaRegionalActual];
    if (!mapa) return;
    const seleccionados = ubicacionesPack.filter(function (ubicacion) { return ubicacion.map === mapaRegionalActual; });
    const grupos = new Map();
    seleccionados.forEach(function (ubicacion) {
      const clave = String(ubicacion.x) + ":" + String(ubicacion.y);
      if (!grupos.has(clave)) grupos.set(clave, []);
      grupos.get(clave).push(ubicacion);
    });
    grupos.forEach(function (items) {
      const primero = items[0];
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "detalle-nodo" + (items.length > 1 ? " detalle-nodo--grupo" : "");
      boton.style.left = (primero.x / mapa.width * 100) + "%";
      boton.style.top = (primero.y / mapa.height * 100) + "%";
      boton.dataset.nombre = items.length === 1 ? traducirPackTexto(primero.name) : items.length + " objetos";
      boton.title = boton.dataset.nombre;
      boton.setAttribute("aria-label", boton.dataset.nombre);
      if (primero.icon && /\.png$/i.test(primero.icon)) {
        const imagen = document.createElement("img");
        imagen.src = "./Majoras-Mask-AP-PopTracker-Pack-cube/" + primero.icon;
        imagen.alt = "";
        imagen.draggable = false;
        boton.append(imagen);
      } else {
        const fallback = document.createElement("span");
        fallback.className = "detalle-nodo__fallback";
        fallback.textContent = items.length > 1 ? String(items.length) : "◆";
        boton.append(fallback);
      }
      boton.addEventListener("click", function (evento) {
        evento.stopPropagation();
        if (modoArrastrar) return;
        mostrarListaNodoRegional(items, boton);
      });
      boton.classList.toggle("detalle-nodo--movible", modoArrastrar);
      boton.addEventListener("pointerdown", function (evento) {
        if (!modoArrastrar) return;
        evento.preventDefault();
        evento.stopPropagation();
        nodoRegionalArrastrado = boton;
        arrastreRegionalGrupo = items;
        boton.setPointerCapture(evento.pointerId);
        moverNodosRegionalDesdePuntero(items, evento.clientX, evento.clientY, boton);
      });
      boton.addEventListener("pointermove", function (evento) {
        if (!modoArrastrar || nodoRegionalArrastrado !== boton || arrastreRegionalGrupo !== items || !boton.hasPointerCapture(evento.pointerId)) return;
        evento.preventDefault();
        moverNodosRegionalDesdePuntero(items, evento.clientX, evento.clientY, boton);
      });
      boton.addEventListener("pointerup", function (evento) {
        if (nodoRegionalArrastrado !== boton) return;
        nodoRegionalArrastrado = null;
        arrastreRegionalGrupo = null;
        if (boton.hasPointerCapture(evento.pointerId)) boton.releasePointerCapture(evento.pointerId);
        guardarCoordenadasPack();
      });
      boton.addEventListener("pointercancel", function () {
        nodoRegionalArrastrado = null;
        arrastreRegionalGrupo = null;
        guardarCoordenadasPack();
      });
      boton.addEventListener("keydown", function (evento) {
        if (!modoArrastrar || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(evento.key)) return;
        evento.preventDefault();
        const paso = evento.shiftKey ? 10 : 2;
        const mapa = mapasPack[mapaRegionalActual];
        if (!mapa) return;
        items.forEach(function (item) {
          if (evento.key === "ArrowUp") item.y = Math.max(0, item.y - paso);
          if (evento.key === "ArrowDown") item.y = Math.min(mapa.height, item.y + paso);
          if (evento.key === "ArrowLeft") item.x = Math.max(0, item.x - paso);
          if (evento.key === "ArrowRight") item.x = Math.min(mapa.width, item.x + paso);
        });
        boton.style.left = (primero.x / mapa.width * 100) + "%";
        boton.style.top = (primero.y / mapa.height * 100) + "%";
        guardarCoordenadasPack();
      });
      elementos.detalleRegionalNodos.append(boton);
    });
  }

  function mostrarListaNodoRegional(items, boton) {
    elementos.detalleNodoLista.replaceChildren();
    const titulo = document.createElement("h3");
    titulo.textContent = items.length === 1 ? traducirPackTexto(items[0].name) : "Objetos agrupados";
    const lista = document.createElement("ul");
    items.forEach(function (item) {
      const fila = document.createElement("li");
      fila.textContent = traducirPackTexto(item.name);
      lista.append(fila);
    });
    elementos.detalleNodoLista.append(titulo, lista);
    const rectMapa = elementos.detalleRegionalMapa.getBoundingClientRect();
    const rectNodo = boton.getBoundingClientRect();
    elementos.detalleNodoLista.style.left = Math.max(8, Math.min(rectMapa.width - 340, rectNodo.left - rectMapa.left + 30)) + "px";
    elementos.detalleNodoLista.style.top = Math.max(8, rectNodo.top - rectMapa.top + 30) + "px";
    elementos.detalleNodoLista.hidden = false;
  }

  function nombreRegionDeLugar(lugarId) {
    const lugar = lugares.concat(referencias).find(function (item) { return item.id === lugarId; });
    if (!lugar) return null;
    let mejor = null;
    let distancia = Infinity;
    REGIONES_PACK.forEach(function (region) {
      const valor = Math.hypot(lugar.x - region.x, lugar.y - region.y);
      if (valor < distancia) {
        distancia = valor;
        mejor = region;
      }
    });
    return mejor;
  }

  function renderizarProcedenciaRegional() {
    elementos.detalleRegionalProcedencia.hidden = true;
    elementos.detalleRegionalProcedencia.replaceChildren();
    if (!objetivoActual || !pasos[objetivoActual]) return;
    const paso = pasos[objetivoActual];
    const requisitos = Array.isArray(paso.requiere) ? paso.requiere : [];
    const procedencias = [];
    requisitos.forEach(function (id) {
      const requisito = pasos[id];
      if (!requisito) return;
      const region = nombreRegionDeLugar(requisito.lugar_id);
      if (region && region.map !== mapaRegionalActual) procedencias.push({ nombre: requisito.nombre, region: region });
    });
    if (!procedencias.length) return;
    const texto = document.createElement("span");
    texto.textContent = "Viene de: ";
    elementos.detalleRegionalProcedencia.append(texto);
    procedencias.forEach(function (item, indice) {
      if (indice) elementos.detalleRegionalProcedencia.append(document.createTextNode(" · "));
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = item.region.nombre;
      boton.addEventListener("click", function () { abrirDetalleRegional(item.region.map, item.region.nombre); });
      elementos.detalleRegionalProcedencia.append(boton);
    });
  }

  function abrirDetalle(id) {
    if (!Object.prototype.hasOwnProperty.call(pasos, id)) return;
    if (objetivoActual !== id) seleccionarObjetivo(id);
    const paso = pasos[id];
    const numero = rutaActual.indexOf(id);
    const lugar = lugares.concat(referencias).find(function (item) { return item.id === paso.lugar_id; });
    elementos.detalle.dataset.pasoId = id;
    document.getElementById("detalle-numero").textContent = numero >= 0 ? "PASO " + (numero + 1) : "OBJETIVO";
    document.getElementById("detalle-nombre").textContent = paso.nombre;
    document.getElementById("detalle-lugar").textContent =
      lugar ? lugar.nombre : "Este dato aún no está confirmado.";
    document.getElementById("detalle-cuando").textContent =
      paso.cuando || "Este dato aún no está confirmado.";
    document.getElementById("detalle-explicacion").textContent =
      paso.detalle || "Este dato aún no está confirmado.";
    const listaRequisitos = document.getElementById("detalle-requisitos");
    listaRequisitos.replaceChildren();
    const requisitos = Array.isArray(paso.requiere) ? paso.requiere : [];
    const requisitosExtra = Array.isArray(paso.requisitos_extra) ? paso.requisitos_extra : [];
    const evitar = Array.isArray(paso.evitar) ? paso.evitar : [];
    if (!requisitos.length && !requisitosExtra.length && !evitar.length) {
      const item = document.createElement("li");
      item.textContent = paso.pendiente
        ? "Este dato aún no está confirmado."
        : "No se indican pasos previos.";
      listaRequisitos.append(item);
    } else {
      requisitos.forEach(function (requisito) {
        const item = document.createElement("li");
        item.textContent = Object.prototype.hasOwnProperty.call(pasos, requisito)
          ? pasos[requisito].nombre
          : "Este dato aún no está confirmado.";
        listaRequisitos.append(item);
      });
    }
    requisitosExtra.forEach(function (requisito) {
      const item = document.createElement("li");
      item.textContent = requisito;
      listaRequisitos.append(item);
    });
    evitar.forEach(function (requisito) {
      const item = document.createElement("li");
      item.textContent = Object.prototype.hasOwnProperty.call(pasos, requisito)
        ? "Evita completar «" + pasos[requisito].nombre + "» antes de este paso."
        : "Evita este paso previo; el detalle aún no está confirmado.";
      listaRequisitos.append(item);
    });
    renderizarObjetivosDelLugar(paso.lugar_id, document.getElementById("detalle-contenido-lugar"), id);
    const botonHecho = document.getElementById("marcar-hecho");
    botonHecho.textContent = hechos.has(id) ? "Marcar como pendiente" : "Marcar como hecho";
    if (!elementos.detalle.open) elementos.detalle.showModal();
  }

  function abrirDetalleLugar(id) {
    const lugar = lugares.concat(referencias).find(function (item) { return item.id === id; });
    if (!lugar) return;
    document.getElementById("lugar-nombre").textContent = lugar.nombre;
    const contenido = document.getElementById("lugar-objetivos");
    contenido.replaceChildren();
    renderizarObjetivosDelLugar(id, contenido, null);
    if (!elementos.detalleLugar.open) elementos.detalleLugar.showModal();
  }

  function renderizarObjetivosDelLugar(lugarId, contenedor, pasoActual) {
    contenedor.replaceChildren();
    const ids = Object.keys(pasos).filter(function (id) {
      return pasos[id].lugar_id === lugarId && Boolean(pasos[id].categoria);
    });
    if (!ids.length) {
      const vacio = document.createElement("p");
      vacio.className = "objetivos-lugar__vacio";
      vacio.textContent = "No hay objetivos registrados aquí todavía.";
      contenedor.append(vacio);
      return;
    }
    const lista = document.createElement("ul");
    lista.className = "objetivos-lugar";
    ids.forEach(function (id) {
      const item = document.createElement("li");
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "objetivos-lugar__boton";
      boton.textContent = pasos[id].nombre + " · " + pasos[id].categoria +
        (pasos[id].pendiente ? " · Este dato aún no está confirmado" : "");
      boton.disabled = id === pasoActual;
      boton.addEventListener("click", function () {
        if (elementos.detalleLugar.open) elementos.detalleLugar.close();
        abrirDetalle(id);
      });
      item.append(boton);
      lista.append(item);
    });
    contenedor.append(lista);
  }

  function alternarHecho(id) {
    if (hechos.has(id)) hechos.delete(id);
    else hechos.add(id);
    try {
      almacenamientoProgreso.guardar(Array.from(hechos));
    } catch (error) {
      informar("No se pudo guardar el progreso local: " + error.message);
    }
    renderizarRuta();
    renderizarMapa([]);
    if (elementos.detalle.open && elementos.detalle.dataset.pasoId === id) {
      document.getElementById("marcar-hecho").textContent =
        hechos.has(id) ? "Marcar como pendiente" : "Marcar como hecho";
    }
  }

  function reiniciarProgreso() {
    if (!window.confirm("¿Reiniciar todos los pasos hechos en este dispositivo?")) return;
    hechos.clear();
    let errorGuardado = null;
    try {
      almacenamientoProgreso.limpiar();
    } catch (error) {
      errorGuardado = error;
    }
    renderizarRuta();
    renderizarMapa([]);
    informar(errorGuardado
      ? "No se pudo borrar el progreso local: " + errorGuardado.message
      : "Progreso reiniciado.");
  }

  function mostrarAvisos(mensajes) {
    const unicos = Array.from(new Set(mensajes));
    elementos.avisos.replaceChildren();
    elementos.avisos.hidden = unicos.length === 0;
    if (!unicos.length) return;
    const titulo = document.createElement("strong");
    titulo.textContent = "Revisa los datos:";
    const lista = document.createElement("ul");
    unicos.forEach(function (mensaje) {
      const item = document.createElement("li");
      item.textContent = mensaje;
      lista.append(item);
    });
    elementos.avisos.append(titulo, lista);
  }

  function activarModoArrastrar(activar) {
    modoArrastrar = activar;
    const boton = document.getElementById("modo-arrastrar");
    boton.setAttribute("aria-pressed", String(activar));
    boton.textContent = activar ? "× Terminar de mover" : "↔ Mover puntos";
    boton.title = activar ? "Modo edición activo; pulsa para terminar" : "Activar modo edición del mapa";
    elementos.ayudaArrastrar.hidden = !activar;
    elementos.mapa.classList.toggle("mapa--arrastrar", activar);
    elementos.panel.classList.toggle("panel--edicion-puntos", activar);
    renderizarMapa([]);
    if (elementos.detalleRegional && elementos.detalleRegional.open) renderizarNodosRegional();
    if (activar) informar("Arrastra los nodos o enfoca uno y usa las flechas del teclado.");
  }

  function exportarCoordenadas() {
    const datos = {
      zona: "Termina",
      lugares: lugares.map(function (lugar) {
        return { id: lugar.id, nombre: lugar.nombre, x: Number(Number(lugar.x).toFixed(2)), y: Number(Number(lugar.y).toFixed(2)) };
      }),
      referencias: referencias.map(function (lugar) {
        return { id: lugar.id, nombre: lugar.nombre, x: Number(Number(lugar.x).toFixed(2)), y: Number(Number(lugar.y).toFixed(2)) };
      }),
      regionales: ubicacionesPack.map(function (ubicacion) {
        return {
          indice: ubicacion.__indice,
          mapa: ubicacion.map,
          nombre: traducirPackTexto(ubicacion.name),
          x: Number(Number(ubicacion.x).toFixed(2)),
          y: Number(Number(ubicacion.y).toFixed(2))
        };
      }),
      pendientes_sin_posicion: faltantesPack.map(function (item) {
        return {
          nombre: traducirPackTexto(item.name),
          motivo: "Sin coordenadas en el pack"
        };
      })
    };
    const archivo = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "coordenadas-ajustadas-guia.json";
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 0);
    informar("Posiciones exportadas.");
  }

  function importarCoordenadas(datos) {
    if (!datos || !Array.isArray(datos.lugares) || !Array.isArray(datos.referencias)) {
      throw new Error("El JSON debe contener las listas lugares y referencias.");
    }
    datos.lugares.concat(datos.referencias).forEach(function (item) {
      if (!item || typeof item.id !== "string" || !Number.isFinite(Number(item.x)) ||
          !Number.isFinite(Number(item.y)) || Number(item.x) < 0 || Number(item.x) > 100 ||
          Number(item.y) < 0 || Number(item.y) > 100) {
        throw new Error("Hay una posición global inválida; no se aplicó el archivo.");
      }
    });
    if (datos.regionales !== undefined && !Array.isArray(datos.regionales)) {
      throw new Error("La lista regionales no tiene un formato válido.");
    }
    (datos.regionales || []).forEach(function (item) {
      const lugar = ubicacionesPack.find(function (ubicacion) {
        return ubicacion.__indice === Number(item.indice) && ubicacion.map === item.mapa;
      });
      const mapa = mapasPack[item.mapa];
      if (!lugar || !mapa || !Number.isFinite(Number(item.x)) || !Number.isFinite(Number(item.y)) ||
          Number(item.x) < 0 || Number(item.x) > mapa.width ||
          Number(item.y) < 0 || Number(item.y) > mapa.height) {
        throw new Error("Hay una posición regional inválida; no se aplicó el archivo.");
      }
    });

    aplicarCoordenadasGuardadas({ lugares: datos.lugares, referencias: datos.referencias });
    (datos.regionales || []).forEach(function (item) {
      const indice = Number(item.indice);
      const ubicacion = ubicacionesPack.find(function (actual) {
        return actual.__indice === indice && actual.map === item.mapa;
      });
      ubicacion.x = Number(item.x);
      ubicacion.y = Number(item.y);
      ajustesPack[String(indice)] = { x: ubicacion.x, y: ubicacion.y };
    });
    const errorGlobal = guardarCoordenadasActuales();
    if (errorGlobal) throw errorGlobal;
    if (datos.regionales && datos.regionales.length) {
      const errorRegional = guardarCoordenadasPack();
      if (errorRegional) throw errorRegional;
    }
    renderizarMapa([]);
    informar("JSON aplicado y guardado como posiciones predeterminadas en este navegador.");
  }

  function plegarPanel() {
    const boton = document.getElementById("plegar-panel");
    elementos.panel.classList.add("panel--escondido");
    document.body.classList.add("panel--oculto");
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-label", "Mostrar panel");
    document.getElementById("mostrar-panel").hidden = false;
  }

  function restaurarPanel() {
    elementos.panel.classList.remove("panel--escondido");
    document.body.classList.remove("panel--oculto");
    document.getElementById("mostrar-panel").hidden = true;
    const boton = document.getElementById("plegar-panel");
    boton.setAttribute("aria-expanded", "true");
    boton.setAttribute("aria-label", "Ocultar panel");
  }

  function informar(mensaje) {
    elementos.anuncio.textContent = mensaje;
    elementos.anuncio.classList.add("anuncio--visible");
    window.clearTimeout(temporizadorAnuncio);
    temporizadorAnuncio = window.setTimeout(function () {
      elementos.anuncio.classList.remove("anuncio--visible");
    }, 3500);
  }

  document.addEventListener("DOMContentLoaded", iniciar);
})();
