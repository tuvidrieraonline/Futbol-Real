# Estado de pruebas

Antes de este turno: 11 pruebas Node pasan y `npm run check` verifica sintaxis JS. Las pruebas incluyen física básica, arquero, entrenamiento, resultado de partido, vida y migración del guardado. Esto no demuestra experiencia visual, controles físicos ni 60 FPS. En un intento anterior el navegador de prueba devolvió `Missing or invalid bearer token` al acceder al servidor local; no se debe declarar verificación visual. Ejecutar de nuevo tras cambios integrados y registrar resultados y bloqueos concretos.

Iteración actual: `npm test` pasó 16 pruebas y `npm run check` pasó. Prueba visual, controles con mando, FPS y distintas pantallas pendientes de verificación en dispositivo/navegador.

La prueba de integración ahora guarda/reanuda un partido activo; pruebas automatizadas 16/16 y sintaxis aprobada. No se probó ejecución gráfica real ni entradas de mando físico.

Se añadió workflow de GitHub Actions que ejecuta npm test y npm run check en cada push y PR. Estado de ejecución remota aún sin verificar.

Tras avance semanal: 17 pruebas Node pasaron y sintaxis JS pasó. La interfaz aún no tiene prueba visual en navegador real.

Intento de verificación visual local: `chromium --headless` no pudo iniciar. El lanzador `/usr/bin/chromium` apunta a `/usr/lib/chromium/chromium`, binario ausente. La prueba visual sigue pendiente, sin captura ni medición de FPS.

Prueba de alternativa: paquete Python Playwright presente, ejecutables de navegador ausentes del sistema y caché. `npm test` pasó 19/19, incluyendo cierre y recarga de temporada y una sola recompensa por partido; `npm run check` verifica ahora `src/season.js`. Esto es una prueba en simulador de DOM, no una verificación visual con WebGL.

Tras corrección de semanas omitidas: 20 pruebas pasaron, incluida reanudación repetida y dos cierres de temporada sin duplicación.

## v0.8 — 2026-12-07

- `npm run check`: pasó para los cuatro módulos JavaScript.
- `npm test`: 28/28 aprobadas. Cobertura nueva: posición al pase y penúltimo defensor, intervención efectiva por toque o disputa y anulación por control rival, tiro libre, penal, amarilla, segunda amarilla/roja, reinicio idempotente, integración en interfaz simulada de recarga a mitad de partido y tarjeta/penal persistidos, temporada tras recarga y HTML autocontenido sin referencias externas. Son pruebas Node con DOM/WebGL simulados; no miden calidad gráfica ni controles físicos.
- `chromium --headless --disable-gpu --no-sandbox --dump-dom file:///.../dist/Futbol-Real.html`: falló con código 127; `/usr/lib/chromium/chromium` no existe detrás del lanzador.
- Servidor `python3 -m http.server 8000` respondió en localhost de ejecución; navegador cloud al abrir `http://localhost:8000/` mostró `Missing or invalid bearer token`. No hubo acceso al juego ni medición real de FPS, consola de la app o adaptación visual.
- Próxima verificación manual: abrir `dist/Futbol-Real.html` por doble clic en Chrome/Edge; iniciar carrera/partido, pasar a un compañero adelantado y comprobar silbato al tocar, entrada F y sanción según ubicación, recargar, revisar reloj/marcador/tarjetas y cerrar para verificar un único resultado y una única transición de temporada. Registrar dispositivo y FPS antes de afirmar rendimiento.
