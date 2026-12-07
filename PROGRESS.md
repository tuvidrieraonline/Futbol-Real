# Estado exacto para continuar

Fecha 2026-12-07. Repositorio GitHub `tuvidrieraonline/Futbol-Real`, rama `main`, público según consulta al conector. Solicitud original mencionaba privado; verificar con el usuario antes de ampliar exposición de contenido. La base al inicio de este turno era v0.5. La integración actual es v0.6. No hay servicio desplegado. Código local en `futbol-real/` y remoto sincronizado por archivos vía conector (historial Git local no coincide con commits remotos por el método de publicación). AGENTS.md contiene la orden permanente y GDD.md el alcance global.

Trabajo paralelo integrado: reglas de reinicio y fuera de juego parcial, compañeros que despejan, acciones diarias adicionales con economía/edad y estilos responsive. `npm test` 16/16 y `npm run check` pasaron. Verificación visual real pendiente porque el navegador remoto no accedió al servidor local; registrar cualquier intento nuevo en TESTING.md. El guardado v0.3 serializa y reanuda sesiones activas, con una prueba de integración. Hay variación básica de iluminación según horario simulado; requiere revisión visual. Siguiente tarea: prueba visual en navegador real, física/reglas de partido completas y pipeline gráfico PBR. Provisional: mundo geométrico no basado en cartografía real, personajes de formas básicas, sin licencias de assets, sin shaders PBR, sin backend ni conversaciones libres. No afirmar que el juego está terminado.

Workflow de QA agregado; verificar su primera ejecución remota tras publicarlo.

Se incorporó avance de calendario por semanas con edad y necesidades; siguiente tarea: sistema de temporadas, envejecimiento/retirada y test visual real.

Bloqueo visual efectivo: Chromium instalado como lanzador sin binario ejecutable; el navegador remoto previo rechazó localhost con `Missing or invalid bearer token`. No hay verificación gráfica en esta sesión. Continuar con instalación/entorno de navegador funcional en una sesión con acceso apropiado y probar WebGL/controles/FPS.

2026-12-07: temporada juvenil de 52 semanas, tabla de cuatro academias (tres rivales ficticios), un partido jugable semanal, simulación independiente de rivales, historial persistente y transición anual idempotente. Se probó con Node el flujo de interfaz y recarga, sin navegador gráfico. Alternativa instalada: Python Playwright está disponible, pero no hay binarios de Chromium, Firefox, WebKit o Chrome en la máquina; no permite prueba de navegador real. Próximo: verificación gráfica con navegador ejecutable y luego ampliar reglas y calendario equilibrado.

Se corrigió la simulación de semanas omitidas e idempotencia de rivales al recargar. `lastSimulatedWeek` se migra desde el calendario de guardados v0.7 anteriores.

## 2026-12-07 — v0.8, reglas integradas

`src/match.js` registra la posición al salir el pase respecto a balón y penúltimo defensor (incluyendo arquero), sanciona cuando el receptor señalado toca o disputa el balón con un defensor y anula la señal tras control rival. Faltas por velocidad de contacto, amarilla, segunda amarilla/roja directa, tiro libre y penal según área defensiva. En `src/game.js` el jugador realiza una entrada con F/botón táctil/X-Cuadrado; el rival puede cometer faltas en una disputa. La pelota se reubica, el rival ejecuta su reinicio y los expulsados de IA dejan de jugar. Tarjetas y señal de fuera de juego sobreviven al guardado; autoguardado cada cinco segundos durante el encuentro y restauración automática al recargar. Reanudaciones y resultados de temporada mantienen las guardas de una sola aplicación.

`dist/Futbol-Real.html` es una edición de un solo archivo generada desde los módulos actuales para abrir con doble clic en Chrome o Edge. No requiere servidor ni dependencias. El HTML se validó estática y sintácticamente, pero **no se ejecutó en un navegador gráfico** en este entorno. El Chromium local carece del binario final y el navegador remoto devuelve `Missing or invalid bearer token` para localhost. Próximo: verificación manual visual y de persistencia file:// en Chrome/Edge, luego mejorar reglas de intervención por disputa/bloqueo, lanzamientos y colisiones corporales, calendario y controles táctiles medidos.
