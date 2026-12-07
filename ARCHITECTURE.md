# Arquitectura técnica actual y objetivo

## Actual

`index.html` presenta interfaz, `src/style.css` estilos, `src/game.js` render WebGL 1 y control/estado interactivo, `src/core.js` simulación y serialización, `src/match.js` partido juvenil y `tests/` pruebas Node. Se sirve por HTTP como módulos ES. No hay dependencias externas ni backend. El guardado v0.3 utiliza localStorage para carrera, balón, cámara y sesiones activas, valida campos al cargar y migra v0.1/v0.2. El objetivo de 120 pasos de simulación por segundo limita el paso temporal; no es evidencia de FPS renderizados.

## Evolución objetivo

Separar motor de simulación determinista y reglas verificables, representación del mundo, render/animación/sonido, controles, UI, persistencia/versionado y red. Mantener datos de carrera coherentes en un único sistema transaccional. Para multijugador, servidor autoritativo con validación de comandos. Para NPC con conversación libre, la salida de IA propone acciones y el motor de reglas valida antes de alterar el mundo. Streaming de sectores y nivel de detalle para hardware variable. Evaluar motor gráfico y pipeline de assets con prototipo medido antes de migrar la base actual.
