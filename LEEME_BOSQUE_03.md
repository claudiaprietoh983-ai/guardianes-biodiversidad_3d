# Guardianes de la Biodiversidad 3D — Prototipo 03: bosque renovado

Actualización de entorno para el repositorio existente. Conserva controles, personajes, camioneta y corrección de avistamientos de la versión 02. No requiere instalación ni cuenta externa.

## Publicación (móvil)
1. Extrae este ZIP. En el repositorio existente, abre la raíz (rama main). NO entres a assets.
2. Con Upload files, carga todos los archivos de este ZIP conservando exactamente sus nombres (se reemplazan game.js e index.html). La carpeta assets, que ya contiene babylon.js y boceto-aprobado.png, permanece intacta. style.css tampoco cambia.
3. Pulsa Commit changes y espera la publicación de GitHub Pages. Abre la URL del juego con ?v=20261228-03.
4. Espera a que se descarguen los modelos antes de iniciar. Se recomienda probar primero calidad Fluida.

## Cambios
Árbol con corteza y arquitectura de ramificación derivada de un modelo 3D de Poly Haven; geometría reducida, hojas reconstruidas a partir de posiciones del modelo y textura fotografiada. Niveles de detalle HIGH/LOW y renderizado por instancias según distancia. Diferentes alturas, anchuras y orientación de los árboles. Helechos de suelo, gramíneas y modelo nuevo de herbácea de hoja ancha con textura foliar real. Suelo y vía con texturas fotográficas y mapas normales. Borde de ciénaga irregular y superficie animada. Ajustes de luz y atmósfera. Las formas vegetales ilustran un bosque tropical genérico y no corresponden a especies locales verificadas. La fauna, el avatar y la camioneta mantienen los modelos simplificados anteriores. El agua utiliza ondas y respuesta a la luz; no simula reflejos completos del entorno.

## Créditos de recursos (CC0, Poly Haven)
- Island Tree 02 — Rico Cilliers y Rob Tuytel: https://polyhaven.com/a/island_tree_02 (modelo adaptado, reducción de polígonos, reconstrucción de follaje, niveles de detalle y textura de hoja usada también en herbácea original).
- Fern 02 — Rico Cilliers y Rob Tuytel: https://polyhaven.com/a/fern_02 (una variante de helecho, adaptada a GLB).
- Grass Medium 01 — Rico Cilliers y Rob Tuytel: https://polyhaven.com/a/grass_medium_01 (dos variantes seleccionadas, adaptadas a GLB).
- Forest Ground 01 — Rob Tuytel: https://polyhaven.com/a/forrest_ground_01 (color y normal).
- Red Dirt Mud 01 — Rob Tuytel: https://polyhaven.com/a/red_dirt_mud_01 (color y normal).
- Licencia de Poly Haven: CC0 1.0, https://polyhaven.com/license
- Babylon.js y loaders, licencia Apache 2.0: https://www.babylonjs.com/ y https://github.com/BabylonJS/Babylon.js. Se incluye el loader distribuido por Babylon.js, conservando la licencia ya presente en assets/BABYLON-LICENSE.md.

## Verificación y límites
Se inspeccionó un render independiente del árbol optimizado; se verificó sintaxis, importación real de los cuatro GLB mediante Babylon NullEngine (sin rasterización), inicialización, descenso del vehículo y registro de la guacamaya con el parche previo. Falta revisar escena completa en WebGL real y FPS en el Samsung S25 Ultra. No se afirma alcanzar calidad cinematográfica; es una prueba de avance gráfico ambiental.
