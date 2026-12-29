# Guardianes de la Biodiversidad 3D · Prototipo 07 — Bosque inmersivo
Actualización acumulativa sobre el prototipo 06. Extrae el ZIP y carga sus diez archivos en la raíz de la misma rama main. Se reemplazan game.js e index.html. Conserva la carpeta assets, style.css, camioneta05.glb, bosque-helecho.glb, bosque-graminea.glb, suelo-bosque-normal.jpg, suelo-via-color.jpg, suelo-via-normal.jpg y todos los archivos anteriores.
No se requiere instalar aplicaciones nuevas.

## Cambios
- Paisaje original de bosque tropical y guaduales, con 196 grupos de culmos y cientos de grupos de sotobosque en el mapa; modelos instanciados con dos niveles de detalle para reducir carga.
- Atlas de hojas con transparencia para eliminar el fondo negro y reducir bordes recortados; hojas curvadas, vegetación de distintas alturas y menor volumen de herbáceas junto al avatar. Suelo de color más rico, normal de relieve más marcado, luz cálida, niebla verde y cámara ligeramente más próxima.
- Reflejo planar de baja resolución en la ciénaga, normal de ondas pequeñas y actualización adaptada a la distancia y configuración gráfica.
- Guardiana y guardián con hombros, brazos, torso y rasgos inferiores del rostro suavizados. Casco industrial blanco, overol azul oscuro y bandas verdes conservados.
- Carrera: trote independiente de la caminata, zancada más compacta, fase de suspensión, brazos alternados y flexionados; transición de pie a caminata y carrera conservada.
- Camioneta blanca 4x4, registro de especies y controles móviles conservados; la fauna conserva los modelos previos.

## Pruebas y limitaciones
Se comprobó que Babylon.js importa los modelos, construye el guadual, selecciona niveles de detalle, mantiene el camino y la ciénaga, cambia entre reposo, caminata y carrera, y registra la guacamaya. Se inspeccionaron renders independientes de ambos avatares con posturas de trote. No se verificó el render final de WebGL ni el FPS real en celular; es un prototipo de avance, no una equivalencia visual garantizada con las imágenes de referencia. Recomendamos comenzar en calidad Fluida y evaluar Alta si el juego mantiene buena velocidad.

## Créditos
Modelos y materiales anteriores CC0 Poly Haven (Island Tree 02, Forest Ground 01, Fern 02, Grass Medium 01, Red Dirt Mud 01) y Tevy (Hiker, Race Marshal y Pickup Truck). Se mantienen créditos y licencia del motor Babylon.js ya incluidos en archivos previos. Guadual, sotobosque, adaptación de los atlas, texturas y ciclo de trote son desarrollos originales para este prototipo; las formas de vegetación son interpretaciones genéricas y no ilustraciones botánicas verificadas.

Carga: https://github.com/claudiaprietoh983-ai/guardianes-biodiversidad_3d/upload/main
Juego una vez publicado: https://claudiaprietoh983-ai.github.io/guardianes-biodiversidad_3d/?v=20261228-07
