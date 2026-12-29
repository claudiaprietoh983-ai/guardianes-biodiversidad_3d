# Guardianes de la Biodiversidad: Expedición Magdalena Medio
## Prototipo 01 · diciembre de 2026

Escena original en Babylon.js (WebGL), creada para probar la conducción y la exploración a pie. El arte de portada corresponde al boceto aprobado; la escena de juego está construida con modelos y materiales 3D originales simplificados. No es una captura ni un escenario fotográfico.

### Publicar en GitHub Pages
1. Descomprime el ZIP.
2. En GitHub, crea un repositorio (por ejemplo guardianes-biodiversidad-3d).
3. Sube **el contenido** de la carpeta extraída a la raíz del repositorio: index.html, game.js, style.css, .nojekyll y assets/ (con todo su contenido). No subas solamente el ZIP. GitHub puede ocultar archivos que empiezan por punto; .nojekyll es opcional para este prototipo.
4. En Settings > Pages, elige Deploy from a branch, rama main y carpeta / (root). Guarda.
5. Espera a que GitHub confirme la publicación y abre la URL que muestra Pages.

No necesitas Node.js, instalar programas, compiladores, API ni cuenta de servicios externos. Babylon.js está incluido localmente; no se descarga de un CDN al jugar. Para probar el juego en un PC sin publicar, abre index.html desde la carpeta extraída en un navegador moderno con WebGL. En móvil se recomienda la versión servida por GitHub Pages.

### Controles
- Teléfono (horizontal): joystick izquierdo; acelerador/freno-reversa, salir/subir al vehículo; mantener Correr para aumentar velocidad; Observar para registrar fauna cercana. Arrastra la escena para mover la cámara. En Configuración puedes elegir calidad Fluida o Alta y centrar cámara.
- PC: WASD o flechas; E para subir/bajar cuando el vehículo está detenido; Shift para correr; F para observar; B para abrir la bitácora. Arrastra con ratón la escena para orientar la cámara.
- Para volver a subir, acércate al vehículo a menos de 3,3 m. No se puede entrar al humedal. Los puntos del minimapa señalan fauna.

### Contenido
Vehículo blanco doble cabina 4x4, Guardiana y Guardián seleccionables, EPP aprobado, terreno tropical con bosque y ciénaga, movilidad libre, fauna animada (chigüiro, garza blanca, iguana, guacamaya y mariposa morfo), bitácora de registros durante la sesión, minimapa, ciclo de animación y ajustes de calidad.
El mapa es ficticio, no representa una locación operativa real. Las representaciones biológicas son simplificadas; deben revisarse antes del uso educativo definitivo. La bitácora es local a la partida, no registra datos personales ni resultados en una base externa.
### Validación
Sintaxis de JavaScript verificada; prueba de inicialización y controles mediante motor sin renderizado (Babylon NullEngine), incluyendo conducción, descenso, ascenso. Falta prueba visual WebGL y rendimiento en el Samsung S25 Ultra. No se garantiza aún una apariencia fotorrealista; se necesitan modelos, texturas y animaciones de mayor fidelidad en una siguiente versión.
### Dependencias
Babylon.js 9.40.0, licencia Apache 2.0, distribuido en assets/babylon.js. El resto del código y modelos procedurales se creó para el prototipo. El boceto aprobado se incluye como portada.
