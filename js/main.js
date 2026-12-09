/* ==========================================================
   Taller Garbí · interacción
   - Menú en móvil
   - Aviso de "abierto / cerrado" con la hora de Madrid
   - Matrícula de la portada (formato y paso al formulario)
   - Formulario de cita que prepara un mensaje de WhatsApp
   - Mapa de Google que solo se carga si lo pides
   - Botón para pausar la animación de la furgoneta
   ========================================================== */
(() => {
  'use strict';

  const WHATSAPP = '34600000000';   // número ficticio de la demo
  const ZONA = 'Europe/Madrid';

  // Horario en minutos desde medianoche. 0 = domingo, 6 = sábado.
  const HORARIO = {
    0: [],
    1: [[480, 810], [930, 1140]],
    2: [[480, 810], [930, 1140]],
    3: [[480, 810], [930, 1140]],
    4: [[480, 810], [930, 1140]],
    5: [[480, 810], [930, 1140]],
    6: [[540, 780]],
  };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);

  /* ---------- Fecha y hora en Madrid ---------- */

  function ahoraEnMadrid() {
    const partes = new Intl.DateTimeFormat('en-GB', {
      timeZone: ZONA, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date());
    const valor = (tipo) => partes.find((p) => p.type === tipo).value;
    return {
      dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(valor('weekday')),
      minutos: Number(valor('hour')) * 60 + Number(valor('minute')),
    };
  }

  function hoyEnMadridISO() {
    // en-CA da el formato AAAA-MM-DD que necesita <input type="date">
    return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(new Date());
  }

  const hora = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

  /* ---------- Menú en móvil ---------- */

  const menuBoton = $('.menu-boton');
  const menu = $('#menu');
  if (menuBoton && menu) {
    const cerrar = () => {
      menu.classList.remove('abierto');
      menuBoton.setAttribute('aria-expanded', 'false');
    };
    menuBoton.addEventListener('click', () => {
      const abierto = menu.classList.toggle('abierto');
      menuBoton.setAttribute('aria-expanded', String(abierto));
    });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); menuBoton.focus(); }
    });
  }

  /* ---------- Abierto / cerrado ---------- */

  function calcularEstado() {
    const { dia, minutos } = ahoraEnMadrid();
    const tramos = HORARIO[dia];
    const actual = tramos.find(([abre, cierra]) => minutos >= abre && minutos < cierra);
    if (actual) return { abierto: true, texto: `Abierto ahora. Cerramos a las ${hora(actual[1])}.` };

    const luego = tramos.find(([abre]) => minutos < abre);
    if (luego) return { abierto: false, texto: `Cerrado ahora. Abrimos hoy a las ${hora(luego[0])}.` };

    for (let i = 1; i <= 7; i += 1) {
      const d = (dia + i) % 7;
      if (HORARIO[d].length) {
        const cuando = i === 1 ? 'mañana' : `el ${DIAS[d]}`;
        return { abierto: false, texto: `Cerrado ahora. Abrimos ${cuando} a las ${hora(HORARIO[d][0][0])}.` };
      }
    }
    return null;
  }

  const estadoEl = $('#estado-abierto');
  function pintarEstado() {
    const estado = calcularEstado();
    if (!estado || !estadoEl) return;
    estadoEl.textContent = estado.texto;
    estadoEl.dataset.abierto = estado.abierto ? 'si' : 'no';
  }
  pintarEstado();
  setInterval(pintarEstado, 60 * 1000);

  // Resalta el día de hoy en la tabla de horario
  const filaHoy = $(`.horario tr[data-dia="${ahoraEnMadrid().dia}"]`);
  if (filaHoy) {
    filaHoy.classList.add('hoy');
    const etiqueta = document.createElement('span');
    etiqueta.className = 'horario__hoy';
    etiqueta.textContent = 'Hoy';
    filaHoy.querySelector('th').append(etiqueta);
  }

  /* ---------- Matrícula ---------- */

  function formatearMatricula(texto) {
    let v = texto.toUpperCase().replace(/[^A-Z0-9 -]/g, '').replace(/\s+/g, ' ').trimStart();
    const moderna = v.replace(/[\s-]/g, '').match(/^(\d{4})([A-Z]{1,3})$/);
    if (moderna) v = `${moderna[1]} ${moderna[2]}`;
    return v.slice(0, 10);
  }

  const placaInput = $('#placa-input');
  const placaCoche = $('#placa-coche');
  const campoMatricula = $('#f-matricula');

  function aplicarFormato(input) {
    const nuevo = formatearMatricula(input.value);
    if (nuevo !== input.value) input.value = nuevo;
    return nuevo;
  }

  if (placaInput) {
    placaInput.addEventListener('input', () => {
      const valor = aplicarFormato(placaInput);
      if (placaCoche) {
        placaCoche.textContent = valor.trim() || '1234 ABC';
        placaCoche.classList.toggle('es-ejemplo', !valor.trim());
      }
    });
  }
  if (campoMatricula) {
    campoMatricula.addEventListener('input', () => aplicarFormato(campoMatricula));
  }

  // "Pedir cita" desde la portada: lleva la matrícula al formulario
  const placaForm = $('#placa-form');
  const seccionCita = $('#cita');
  const campoNombre = $('#f-nombre');

  function irAlFormulario() {
    seccionCita.scrollIntoView({ block: 'start' });
    campoNombre.focus({ preventScroll: true });
  }

  if (placaForm) {
    placaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const valor = formatearMatricula(placaInput.value).trim();
      if (valor) campoMatricula.value = valor;
      irAlFormulario();
    });
  }

  /* ---------- Formulario de cita ---------- */

  const form = $('#form-cita');
  const casillaRecogida = $('#f-recogida');
  const casillaItv = $('#f-itv');
  const bloqueDireccion = $('#campo-direccion');
  const campoDireccion = $('#f-direccion');
  const campoFecha = $('#f-fecha');
  const avisoOk = $('#form-ok');

  function mostrarDireccion() {
    const visible = casillaRecogida.checked;
    bloqueDireccion.hidden = !visible;
    campoDireccion.required = visible;
    if (!visible) limpiarError(campoDireccion);
  }

  if (casillaRecogida) {
    casillaRecogida.addEventListener('change', () => {
      mostrarDireccion();
      if (casillaRecogida.checked) campoDireccion.focus();
    });
    mostrarDireccion();
  }

  // Botón "Pedir recogida a domicilio": marca la casilla y baja al formulario
  document.querySelectorAll('[data-pedir-recogida]').forEach((enlace) => {
    enlace.addEventListener('click', (e) => {
      e.preventDefault();
      casillaRecogida.checked = true;
      mostrarDireccion();
      irAlFormulario();
    });
  });

  if (campoFecha) campoFecha.min = hoyEnMadridISO();

  function ponerError(campo, mensaje) {
    const error = document.getElementById(`${campo.id}-error`);
    campo.setAttribute('aria-invalid', 'true');
    if (error) { error.textContent = mensaje; error.hidden = false; }
  }

  function limpiarError(campo) {
    const error = document.getElementById(`${campo.id}-error`);
    campo.removeAttribute('aria-invalid');
    if (error) { error.textContent = ''; error.hidden = true; }
  }

  function validar() {
    const errores = [];
    const comprobar = (campo, mensaje) => {
      if (mensaje) { ponerError(campo, mensaje); errores.push(campo); } else { limpiarError(campo); }
    };

    const nombre = form.nombre.value.trim();
    comprobar(form.nombre, nombre ? '' : 'Escribe tu nombre.');

    const telefono = form.telefono.value.replace(/[\s.-]/g, '').replace(/^(\+34|0034)/, '');
    comprobar(form.telefono, /^[6789]\d{8}$/.test(telefono)
      ? '' : 'Escribe un teléfono de 9 cifras, por ejemplo 612 345 678.');

    comprobar(form.matricula, form.matricula.value.trim() ? '' : 'Escribe la matrícula del coche.');
    comprobar(form.servicio, form.servicio.value ? '' : 'Elige qué necesita el coche.');

    let mensajeFecha = '';
    if (!form.fecha.value) {
      mensajeFecha = 'Elige un día.';
    } else if (form.fecha.value < hoyEnMadridISO()) {
      mensajeFecha = 'Elige un día a partir de hoy.';
    } else if (new Date(`${form.fecha.value}T12:00:00`).getDay() === 0) {
      mensajeFecha = 'Los domingos cerramos. Elige otro día.';
    }
    comprobar(form.fecha, mensajeFecha);

    if (casillaRecogida.checked) {
      comprobar(form.direccion, form.direccion.value.trim()
        ? '' : 'Escribe la dirección donde recogemos el coche.');
    }
    return errores;
  }

  function fechaLegible(iso) {
    return new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
      .format(new Date(`${iso}T12:00:00`));
  }

  function construirMensaje() {
    const lineas = [
      'Hola, quiero pedir cita en Taller Garbí.',
      '',
      `Nombre: ${form.nombre.value.trim()}`,
      `Teléfono: ${form.telefono.value.trim()}`,
      `Matrícula: ${formatearMatricula(form.matricula.value).trim()}`,
      `Servicio: ${form.servicio.value}`,
      `Día preferido: ${fechaLegible(form.fecha.value)}`,
      casillaRecogida.checked
        ? `Recogida a domicilio: Sí, en ${form.direccion.value.trim()}`
        : 'Recogida a domicilio: No',
      `Que me paséis la ITV: ${casillaItv.checked ? 'Sí' : 'No'}`,
    ];
    const comentario = form.comentario.value.trim();
    if (comentario) lineas.push(`Comentario: ${comentario}`);
    return lineas.join('\n');
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      avisoOk.hidden = true;
      const errores = validar();
      if (errores.length) {
        errores[0].focus();
        return;
      }
      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(construirMensaje())}`;
      window.open(url, '_blank', 'noopener');
      avisoOk.textContent = 'Hemos abierto WhatsApp con tu mensaje. Envíalo desde allí y te confirmamos la hora.';
      avisoOk.hidden = false;
    });

    // Quita el error de un campo en cuanto lo corriges
    form.addEventListener('input', (e) => {
      if (e.target.getAttribute('aria-invalid') === 'true') limpiarError(e.target);
    });
  }

  /* ---------- Mapa de Google bajo petición ---------- */

  const botonMapa = $('#cargar-mapa');
  if (botonMapa) {
    botonMapa.addEventListener('click', () => {
      const mapa = $('#mapa');
      const iframe = document.createElement('iframe');
      iframe.src = 'https://maps.google.com/maps?q=El%20Campello%2C%20Alicante&z=14&output=embed';
      iframe.title = 'Mapa de Google con la zona del taller en El Campello';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      mapa.querySelector('.mapa__capa').remove();
      mapa.append(iframe);
      iframe.focus();
    });
  }

  /* ---------- Pausar la animación de la furgoneta ---------- */

  const botonPausa = $('.ruta-panel__pausa');
  const seccionRecogida = $('#recogida');
  if (botonPausa && seccionRecogida) {
    botonPausa.addEventListener('click', () => {
      const pausada = seccionRecogida.classList.toggle('pausada');
      botonPausa.textContent = pausada ? 'Reanudar animación' : 'Pausar animación';
    });
  }
})();
