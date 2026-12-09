# web-taller

Web de demostración para un taller mecánico de El Campello (Alicante). **Taller Garbí no existe**: el nombre, los teléfonos, los precios y las opiniones son inventados. La página lleva `noindex` para que los buscadores no la indexen.

![Portada en escritorio](capturas/portada-escritorio.png)

## Qué tiene

- **Portada** con un campo de matrícula que imita una matrícula española. Lo que escribes aparece también en el coche del dibujo, y "Pedir cita" te lleva al formulario con la matrícula ya puesta.
- **Aviso de abierto o cerrado** calculado con la hora de Madrid. El día de hoy se resalta en la tabla de horario.
- **Nos encargamos de todo:** ilustración animada de la furgoneta que va de la casa al taller y vuelve, sincronizada con los tres pasos. Tiene un botón para pausarla.
- **Precios orientativos**, incluidos la recogida a domicilio y la gestión de la ITV.
- **Formulario de cita sin servidor:** prepara un mensaje de WhatsApp con todos los datos, incluidas la recogida a domicilio (con dirección) y la ITV.
- **Preguntas frecuentes** con `<details>`, sin JavaScript.
- **Mapa de Google bajo petición:** hasta que el visitante pulsa el botón solo se ve un plano dibujado, así no se cargan cookies de Google sin permiso (RGPD).
- **En móvil:** barra fija abajo con "Llamar" y "WhatsApp".

## Estructura

```
index.html          página completa con las ilustraciones SVG dentro
css/estilos.css     estilos (colores y tipografía al principio)
js/main.js          menú, horario, matrícula, formulario y mapa
fonts/              tipografía Archivo (licencia SIL OFL), alojada en la propia web
img/favicon.svg     icono de la pestaña
capturas/           capturas para el portfolio
```

## Verla en tu ordenador

Descarga el repositorio y abre `index.html` con el navegador. No necesita instalar nada.

## Accesibilidad

- Las animaciones solo se activan si el sistema no pide reducir el movimiento (`prefers-reduced-motion`).
- Todo se puede usar con el teclado, con el foco siempre visible.
- Los errores del formulario explican qué falta y cómo corregirlo.

## Pendiente si fuera un cliente real

- Páginas de aviso legal, privacidad y cookies (LSSI y RGPD).
- Datos reales: teléfono, WhatsApp, dirección, horario y precios en `index.html`, y el número de WhatsApp en `js/main.js`.
- Quitar la línea `noindex` y añadir datos estructurados de negocio local (`AutoRepair`) para Google.

---

Diseño y desarrollo: [Nivorak](https://github.com/Nivorakk)
