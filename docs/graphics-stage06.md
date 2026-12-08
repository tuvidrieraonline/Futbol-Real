# Etapa 06 — evaluación gráfica y escena de referencia

## Decisión de motor

| Ruta | Capacidad | Integración y decisión |
| --- | --- | --- |
| WebGL 1 propio (`src/render.js`) | Geometría procedural y sombreado difuso elemental; sin PBR ni cargador GLTF. | Se conserva para compatibilidad y visor de personaje. No sirve como acabado final. |
| Three.js 0.187.0 + WebGL 2 | `MeshStandardMaterial`, `GLTFLoader`, instancias, sombras, PMREM, tono y MSAA. | Implementado como nueva ruta en `src/graphics/pbr-scene.js`; adapta el estado actual sin reescribir física ni guardados. |
| Babylon.js | Motor con material PBR, glTF y luces/sombras. | Viable técnicamente, pero reemplazar la escena, los adapters y el paquete actual aumentaría el trabajo duplicado. No integrado. |
| WebGPU | Potencial para cómputo y efectos avanzados; Three.js ofrece WebGPURenderer con alternativa WebGL 2. | Reservado para medición de compatibilidad y rendimiento; no se activa ni se presenta como probado. WebGPU requiere contexto seguro y disponibilidad del navegador/controlador. |

Fuentes oficiales consultadas: [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer), [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html), [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html), [WebGPURenderer](https://threejs.org/manual/pages/webgpurenderer), [Babylon PBR](https://doc.babylonjs.com/features/featuresDeepDive/materials/using/introToPBR), [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API).

## Integración actual

El mismo `snapshot` alimenta los dos renderizadores. La ruta PBR dibuja el barrio y la cancha existentes en lotes instanciados por celdas de 20 m, con una malla distante para vegetación esférica. Una franja de cuatro materiales (piel, césped, cerámica y metal) junto al círculo central sirve de referencia; cambia con los perfiles bajo/medio/alto/ultra, sin alterar el partido. El entorno de estudio PMREM proporciona reflejo ambiental; no hay reflejos locales o de pantalla. La oclusión se aproxima por mapa AO procedural, sin SSAO de pantalla. La textura procedural no es un recurso de alta resolución final.

`GLTFLoader` admite GLTF/GLB local y geometría `KHR_meshopt_compression`. `validateAssetManifest` limita rutas al directorio del proyecto; `loadModel` carga en segundo plano tras el primer fotograma. El manifiesto de producción está vacío: faltan modelos originales o licenciados. No se declara soporte KTX2 hasta integrar el transcoder offline. El HTML de un archivo empaqueta Three.js, simulación y CSS; la fuente modular requiere `npm ci` y servidor local.

## Comparación observada

Las capturas headless de la misma carrera en perfiles bajo, medio, alto y ultra muestran cambios sutiles de sombreado, nitidez y distancia; el barrio y los personajes siguen siendo geometría provisional y se ven muy lejos del objetivo fotorrealista. Bajo desactiva sombras y reduce resolución; medio usa 512 px de sombra; ultra usa 2048 px, más ambiente y anisotropía. En Chromium headless SwiftShader (CPU, 1440×900) se observaron aproximadamente 1–7 FPS en dos pasadas; es una medición de software, no representa una GPU de jugador. Las capturas están guardadas en este repositorio: [bajo](graphics-low.jpg), [medio](graphics-medium.jpg), [alto](graphics-high.jpg) y [ultra](graphics-ultra.jpg). Alto midió ~2 FPS puntuales; bajo ~8 FPS en la tercera pasada y ultra ~1 FPS. La escena conserva la misma geometría; los perfiles cambian sombras y calidad de muestreo, no la calidad de los modelos. Repetir la comparación en GPU real antes de aceptar rendimiento o calidad visual.
