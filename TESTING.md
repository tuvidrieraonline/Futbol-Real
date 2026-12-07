# Estado de pruebas

Antes de este turno: 11 pruebas Node pasan y `npm run check` verifica sintaxis JS. Las pruebas incluyen física básica, arquero, entrenamiento, resultado de partido, vida y migración del guardado. Esto no demuestra experiencia visual, controles físicos ni 60 FPS. En un intento anterior el navegador de prueba devolvió `Missing or invalid bearer token` al acceder al servidor local; no se debe declarar verificación visual. Ejecutar de nuevo tras cambios integrados y registrar resultados y bloqueos concretos.

Iteración actual: `npm test` pasó 16 pruebas y `npm run check` pasó. Prueba visual, controles con mando, FPS y distintas pantallas pendientes de verificación en dispositivo/navegador.

La prueba de integración ahora guarda/reanuda un partido activo; pruebas automatizadas 16/16 y sintaxis aprobada. No se probó ejecución gráfica real ni entradas de mando físico.

Se añadió workflow de GitHub Actions que ejecuta npm test y npm run check en cada push y PR. Estado de ejecución remota aún sin verificar.

Tras avance semanal: 17 pruebas Node pasaron y sintaxis JS pasó. La interfaz aún no tiene prueba visual en navegador real.

Intento de verificación visual local: `chromium --headless` no pudo iniciar. El lanzador `/usr/bin/chromium` apunta a `/usr/lib/chromium/chromium`, binario ausente. La prueba visual sigue pendiente, sin captura ni medición de FPS.

Prueba de alternativa: paquete Python Playwright presente, ejecutables de navegador ausentes del sistema y caché. `npm test` pasó 19/19, incluyendo cierre y recarga de temporada y una sola recompensa por partido; `npm run check` verifica ahora `src/season.js`. Esto es una prueba en simulador de DOM, no una verificación visual con WebGL.

Tras corrección de semanas omitidas: 20 pruebas pasaron, incluida reanudación repetida y dos cierres de temporada sin duplicación.
