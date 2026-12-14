/*
 * VISOR DE MAPA REUTILIZABLE
 * Zoom con rueda, botones y pellizco; desplazamiento con arrastre o teclado.
 * Las capas internas trabajan en píxeles de la imagen original, por lo que
 * marcadores y rutas se colocan con las coordenadas del pack sin conversión.
 */
(function () {
  "use strict";

  function Visor(raiz, opciones) {
    this.raiz = raiz;
    this.opciones = Object.assign({ zoomMax: 8, alCambiar: null }, opciones || {});
    this.camara = raiz.querySelector(".camara");
    this.imagen = raiz.querySelector(".camara__imagen");
    this.svg = raiz.querySelector(".capa-ruta");
    this.capaMarcadores = raiz.querySelector(".capa-marcadores");
    this.capaRegiones = raiz.querySelector(".capa-regiones");
    this.w = 1; this.h = 1;
    this.escala = 1; this.minimo = 0.1; this.tx = 0; this.ty = 0;
    this.punteros = new Map();
    this.arrastre = null;
    this.animacion = null;
    // Rendimiento: medidas cacheadas por fotograma, pintado agrupado con
    // requestAnimationFrame y escritura de --inv / data-nivel solo si cambian.
    this._rect = null;
    this._limpiarRect = 0;
    this._pintado = 0;
    this._inv = "";
    this._nivel = "";
    this._finZoom = 0;
    this._enlazar();
  }

  Visor.prototype.cargar = function (src, w, h) {
    const self = this;
    this.invalidarMedidas();
    this.w = w; this.h = h;
    this.camara.style.width = w + "px";
    this.camara.style.height = h + "px";
    this.svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    this.svg.setAttribute("width", w);
    this.svg.setAttribute("height", h);
    return new Promise(function (resolver, rechazar) {
      if (self.imagen.getAttribute("src") === src && self.imagen.complete) { self.encajar(false); resolver(); return; }
      self.imagen.onload = function () { self.encajar(false); resolver(); };
      self.imagen.onerror = rechazar;
      self.imagen.src = src;
    });
  };

  /** Zona útil del visor: descuenta lo que tape un panel inferior (móvil). */
  Visor.prototype.medidas = function () {
    // Se calcula como máximo una vez por fotograma: los eventos de rueda,
    // arrastre y pellizco llegan varias veces por fotograma y cada lectura de
    // getBoundingClientRect tras una escritura forzaría un recálculo de estilos.
    if (this._rect) return this._rect;
    const self = this;
    this._rect = this._medir();
    if (!this._limpiarRect) this._limpiarRect = requestAnimationFrame(function () { self._rect = null; self._limpiarRect = 0; });
    return this._rect;
  };
  Visor.prototype.invalidarMedidas = function () { this._rect = null; };

  Visor.prototype._medir = function () {
    const r = this.raiz.getBoundingClientRect();
    const tapado = this.opciones.tapadoAbajo ? Math.max(0, Math.min(r.height * 0.75, this.opciones.tapadoAbajo())) : 0;
    // En escritorio el panel flota sobre el lado derecho del mapa.
    const derecha = this.opciones.tapadoDerecha ? Math.max(0, Math.min(r.width * 0.6, this.opciones.tapadoDerecha())) : 0;
    return { left: r.left, top: r.top, width: r.width - derecha, height: r.height - tapado };
  };

  Visor.prototype.escalaEncaje = function () {
    const r = this.medidas();
    return Math.min(r.width / this.w, r.height / this.h);
  };

  Visor.prototype.encajar = function (animar) {
    this.invalidarMedidas();
    const r = this.medidas();
    const s = this.escalaEncaje();
    this.minimo = s * 0.9;
    this.ir(s, (r.width - this.w * s) / 2, (r.height - this.h * s) / 2, animar);
  };

  Visor.prototype.limitar = function (s, tx, ty) {
    const r = this.medidas();
    s = Math.max(this.minimo, Math.min(s, this.escalaEncaje() * this.opciones.zoomMax));
    const ancho = this.w * s, alto = this.h * s;
    const margen = 80;
    tx = ancho < r.width ? (r.width - ancho) / 2 : Math.min(margen, Math.max(r.width - ancho - margen, tx));
    ty = alto < r.height ? (r.height - alto) / 2 : Math.min(margen, Math.max(r.height - alto - margen, ty));
    return [s, tx, ty];
  };

  const MOVIMIENTO_REDUCIDO = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  Visor.prototype.ir = function (s, tx, ty, animar) {
    const l = this.limitar(s, tx, ty);
    if (!animar || MOVIMIENTO_REDUCIDO.matches) {
      cancelAnimationFrame(this.animacion);
      this.escala = l[0]; this.tx = l[1]; this.ty = l[2];
      this.programar();
      return;
    }
    const self = this, de = [this.escala, this.tx, this.ty], t0 = performance.now(), dur = 420;
    cancelAnimationFrame(this.animacion);
    (function paso(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      self.escala = de[0] + (l[0] - de[0]) * e;
      self.tx = de[1] + (l[1] - de[1]) * e;
      self.ty = de[2] + (l[2] - de[2]) * e;
      self.aplicar();
      if (k < 1) self.animacion = requestAnimationFrame(paso);
    })(t0);
  };

  /** Agrupa todas las actualizaciones de un fotograma en una sola escritura. */
  Visor.prototype.programar = function () {
    if (this._pintado) return;
    const self = this;
    this._pintado = requestAnimationFrame(function () { self._pintado = 0; self.aplicar(); });
  };

  Visor.prototype.aplicar = function () {
    if (this._pintado) { cancelAnimationFrame(this._pintado); this._pintado = 0; }
    this.camara.style.transform = "translate(" + this.tx + "px," + this.ty + "px) scale(" + this.escala + ")";
    const inv = (1 / this.escala).toFixed(5);
    if (inv !== this._inv) {
      // Durante el zoom los marcadores pasan a capas propias del compositor:
      // su tamaño en pantalla es constante, así que no se vuelven a rasterizar.
      if (this._inv) this._marcarZoom();
      this._inv = inv;
      this.camara.style.setProperty("--inv", inv);
    }
    const nivel = this.escala / this.escalaEncaje();
    const n = nivel < 1.6 ? "1" : nivel < 3.2 ? "2" : nivel < 5 ? "3" : "4";
    if (n !== this._nivel) { this._nivel = n; this.raiz.dataset.nivel = n; }
    if (this.opciones.alCambiar) this.opciones.alCambiar(nivel);
  };

  Visor.prototype._marcarZoom = function () {
    const raiz = this.raiz;
    if (!raiz.classList.contains("zoomeando")) raiz.classList.add("zoomeando");
    clearTimeout(this._finZoom);
    this._finZoom = setTimeout(function () { raiz.classList.remove("zoomeando"); }, 220);
  };

  Visor.prototype.zoomEn = function (factor, cx, cy, animar) {
    const r = this.medidas();
    if (cx === undefined) { cx = r.width / 2; cy = r.height / 2; }
    const s = Math.max(this.minimo, Math.min(this.escala * factor, this.escalaEncaje() * this.opciones.zoomMax));
    const k = s / this.escala;
    this.ir(s, cx - (cx - this.tx) * k, cy - (cy - this.ty) * k, animar);
  };

  /** Centra en (x, y) de la imagen con un nivel de zoom relativo al encaje. */
  Visor.prototype.centrarEn = function (x, y, nivel, desplazamientoX) {
    this.invalidarMedidas();
    const r = this.medidas();
    const s = nivel ? this.escalaEncaje() * nivel : this.escala;
    const cx = r.width / 2 + (desplazamientoX || 0);
    this.ir(s, cx - x * s, r.height / 2 - y * s, true);
  };

  /** Encaja un rectángulo de la imagen (para mostrar una ruta completa). */
  Visor.prototype.encajarCaja = function (x0, y0, x1, y1, margen) {
    this.invalidarMedidas();
    const r = this.medidas();
    margen = margen || 60;
    const ancho = Math.max(40, x1 - x0), alto = Math.max(40, y1 - y0);
    const s = Math.min((r.width - margen * 2) / ancho, (r.height - margen * 2) / alto, this.escalaEncaje() * 5);
    this.ir(s, r.width / 2 - ((x0 + x1) / 2) * s, r.height / 2 - ((y0 + y1) / 2) * s, true);
  };

  Visor.prototype.puntoImagen = function (clientX, clientY) {
    const r = this.medidas();
    return { x: (clientX - r.left - this.tx) / this.escala, y: (clientY - r.top - this.ty) / this.escala };
  };

  Visor.prototype._enlazar = function () {
    const self = this, raiz = this.raiz;
    raiz.addEventListener("wheel", function (e) {
      e.preventDefault();
      const r = self.medidas();
      self.zoomEn(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    raiz.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target.closest("[data-arrastrable='1']")) return;
      self.punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      self.invalidarMedidas();
      if (self.punteros.size === 1) self.arrastre = { x: e.clientX, y: e.clientY, tx: self.tx, ty: self.ty, movido: false };
      else self.arrastre = null;
    });
    raiz.addEventListener("pointermove", function (e) {
      if (!self.punteros.has(e.pointerId)) return;
      const previo = self.punteros.get(e.pointerId);
      self.punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (self.punteros.size === 2) {
        const p = Array.from(self.punteros.values());
        const otro = p[0] === self.punteros.get(e.pointerId) ? p[1] : p[0];
        const dAntes = Math.hypot(previo.x - otro.x, previo.y - otro.y);
        const dAhora = Math.hypot(e.clientX - otro.x, e.clientY - otro.y);
        const r = self.medidas();
        if (dAntes > 0) self.zoomEn(dAhora / dAntes, (e.clientX + otro.x) / 2 - r.left, (e.clientY + otro.y) / 2 - r.top);
        return;
      }
      if (!self.arrastre) return;
      const dx = e.clientX - self.arrastre.x, dy = e.clientY - self.arrastre.y;
      if (!self.arrastre.movido && Math.hypot(dx, dy) < 4) return;
      if (!self.arrastre.movido) { self.arrastre.movido = true; raiz.classList.add("arrastrando"); try { raiz.setPointerCapture(e.pointerId); } catch (x) { /* puntero ya liberado */ } }
      cancelAnimationFrame(self.animacion);
      const l = self.limitar(self.escala, self.arrastre.tx + dx, self.arrastre.ty + dy);
      self.tx = l[1]; self.ty = l[2];
      self.programar();
    });
    function soltar(e) {
      self.punteros.delete(e.pointerId);
      if (self.arrastre && self.arrastre.movido) {
        // Evita que el clic posterior abra un marcador tras arrastrar el mapa.
        const bloquear = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
        raiz.addEventListener("click", bloquear, { capture: true, once: true });
        setTimeout(function () { raiz.removeEventListener("click", bloquear, { capture: true }); }, 0);
      }
      raiz.classList.remove("arrastrando");
      if (self.punteros.size === 0) self.arrastre = null;
    }
    raiz.addEventListener("pointerup", soltar);
    raiz.addEventListener("pointercancel", soltar);

    raiz.addEventListener("keydown", function (e) {
      if (e.target !== raiz) return;
      const paso = 80;
      const mapa = { ArrowLeft: [paso, 0], ArrowRight: [-paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] };
      if (mapa[e.key]) { e.preventDefault(); self.ir(self.escala, self.tx + mapa[e.key][0], self.ty + mapa[e.key][1], true); }
      else if (e.key === "+" || e.key === "=") { e.preventDefault(); self.zoomEn(1.4, undefined, undefined, true); }
      else if (e.key === "-") { e.preventDefault(); self.zoomEn(1 / 1.4, undefined, undefined, true); }
      else if (e.key === "0") { e.preventDefault(); self.encajar(true); }
    });

    let pendiente = null;
    new ResizeObserver(function () {
      clearTimeout(pendiente);
      self.invalidarMedidas();
      pendiente = setTimeout(function () {
        self.invalidarMedidas();
        const l = self.limitar(Math.max(self.escala, self.escalaEncaje() * 0.9), self.tx, self.ty);
        self.minimo = self.escalaEncaje() * 0.9;
        self.escala = l[0]; self.tx = l[1]; self.ty = l[2];
        self.programar();
      }, 60);
    }).observe(raiz);
  };

  window.TERMINA = window.TERMINA || {};
  window.TERMINA.Visor = Visor;
})();
