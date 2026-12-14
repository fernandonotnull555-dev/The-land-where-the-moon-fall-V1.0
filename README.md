# The land where the moon fall — V1.0 Beta

Guía visual interactiva, en español, para *The Legend of Zelda: Majora's Mask*. El proyecto convierte la información de objetos, misiones, lugares y horarios del juego en una guía navegable desde un mapa de Termina.

## Idea principal

*Majora's Mask* se desarrolla en un ciclo de tres días que puede reiniciarse con la Canción del tiempo. Para obtener muchas recompensas hay que completar requisitos en un orden concreto, a veces en un lugar y una hora determinados. Esta aplicación ayuda a planear esos pasos: se elige un objetivo y la guía muestra los requisitos, los lugares y el recorrido recomendado para alcanzarlo.

## Cómo se usa

1. Busca un objeto, una máscara, una canción, una pieza de corazón u otro objetivo, o selecciónalo desde sus categorías.
2. Abre la guía para ver los requisitos previos y los pasos, incluyendo ubicaciones y horarios cuando están disponibles.
3. Sigue la ruta en el mapa. Los marcadores y líneas muestran los lugares del recorrido; puedes abrir sus fichas para consultar más información.
4. Marca el progreso para que el mapa y la guía reflejen lo que ya completaste.
5. Usa la vista **3 días** para consultar qué está disponible según el día y la hora del ciclo.

El panel incluye las vistas **Guía**, **Lugar**, **Progreso** y **3 días**. En escritorio se puede plegar hacia la derecha para dejar más espacio al mapa.

## Qué incluye la versión beta

- Mapa explorable de Termina con desplazamiento, zoom, regiones y marcadores interactivos.
- Buscador con nombres en español e inglés, alias y filtros por categoría.
- Guías con requisitos encadenados, rutas alternativas, pasos y estados de progreso.
- Rutas dibujadas sobre el mapa y fichas de lugares con sus objetivos asociados.
- Vistas de detalle para Ciudad Reloj y mapas de templos y otras mazmorras, con salas, puntos de interés y recorridos internos.
- Panel del ciclo de tres días con disponibilidad basada en los horarios registrados.
- Progreso guardado en el almacenamiento local del navegador (`localStorage`).

El proyecto está en beta: algunos datos o coordenadas pueden estar marcados como pendientes de confirmación dentro de la aplicación.

## Implementación

La aplicación es una web estática hecha con **HTML, CSS y JavaScript**, sin framework ni servidor de aplicación. Los datos se cargan desde archivos locales; no se requiere iniciar sesión ni conectarse a una base de datos.

- `index.html`: estructura de la interfaz y carga de los módulos.
- `estilos.css`: diseño adaptable, mapa, marcadores, paneles y controles.
- `js/app.js`: interfaz, búsqueda, fichas, paneles, mapa y representación de rutas.
- `js/motor.js`: búsqueda, resolución de requisitos, construcción de guías, horarios y guardado del progreso.
- `js/visor.js`: desplazamiento y zoom de los mapas.
- `js/datos/lugares.js`: lugares, regiones, mapas y coordenadas.
- `js/datos/elementos.js`: objetivos, dependencias, pasos, alternativas, personajes y horarios.
- `js/datos/mazmorras.js`: salas, conexiones y puntos de interés de las mazmorras.
- `mm/`: datos y referencias de lógica de Majora's Mask usados para ubicaciones y comprobaciones.
- `Majoras-Mask-AP-PopTracker-Pack-cube/`: mapas, iconos, imágenes y recursos del pack de PopTracker.
- `guia_texto/`: guías de referencia extraídas y organizadas para elaborar los datos del proyecto.

Para trabajar con el proyecto, sirve la carpeta desde un servidor web estático y abre `index.html` en el navegador.

## Alcance y créditos

El progreso se guarda solamente en el navegador actual. No hay cuentas de usuario, sincronización entre dispositivos, backend ni publicación en un dominio configurados en esta versión.

Este es un proyecto de fans, una guía visual no comercial y sin fines de lucro. *The Legend of Zelda: Majora's Mask*, sus personajes y demás propiedad intelectual pertenecen a Nintendo. El proyecto no es oficial ni está afiliado, patrocinado o respaldado por Nintendo.

Las fuentes de recursos, lógica y guías se detallan en [CREDITOS.txt](CREDITOS.txt).


*PD: Sí, se usó inteligencia artificial en la creación de algunas partes del proyecto, pero eso no implica que no haya habido intervención humana ni corazón en su creación.*