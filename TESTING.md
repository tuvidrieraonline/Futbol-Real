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

## v0.9 — auditoría de opciones visibles (2026-12-07)

Ejecución: `tests/menu-flow.test.js` dispara los mismos handlers de clic, navegación y simulación del juego en un DOM/WebGL simulado; abre una segunda instancia con el mismo almacenamiento para representar cerrar y continuar. `npm test`: 29/29; `npm run check`: correcto. El render WebGL, la apariencia, los dispositivos y los FPS **no fueron observados en Chrome/Edge**. El bloqueo del navegador local/remoto descrito arriba persiste; esta tabla registra resultados de la automatización, no una prueba visual.

| Opción | Qué debería pasar | Qué pasó en la automatización | Qué se corrigió o falta |
| --- | --- | --- | --- |
| Continuar sin partida | Conservar el menú y explicar que no hay guardado | Quedó en menú; aviso «No hay una partida guardada» | Correcto en simulación; comprobar aviso visible en Chrome/Edge. |
| Espacio de guardado | Seleccionar hasta tres carreras independientes | Las partidas 1 y 2 conservaron nombres y progreso distintos | Implementado y probado en memoria; probar almacenamiento real. |
| Crear jugador | Aceptar nombre e iniciar carrera propia | «Emi», edad 12 y progreso nuevo; se guardó al iniciar | Se guarda el inicio; faltan atributos y apariencia configurables del GDD. |
| Elegir país y club | Ofrecer clubes según origen y guardar selección | Argentina produjo cinco opciones; River Plate persistió. Uruguay/Peñarol iniciales comprobados | Los clubes son nombres sin planteles ni licencias; falta selección de academia realista. |
| Empezar carrera | Quitar menú y habilitar mundo y acciones | Estado `started`, botones y guardado activos | Menú visual no verificado. |
| Continuar con partida | Recuperar jugador, reloj, temporada y progreso al abrir otro proceso | Segunda instancia permaneció en menú hasta hacer clic; recuperó a Emi, un partido y tablas en Partida 1, y otro personaje en Partida 2 | Se retiró el autoinicio; almacenamiento `file://` requiere prueba real. |
| Explorar barrio | Desplazamiento y colisiones del escenario | Movimiento simulado llevó al personaje de la cancha a x < −40 | No se comprobó cámara, geometría ni obstáculos en navegador; barrio ficticio provisional. |
| Colegio | Interacción cercana aumenta estudios una vez por día | Estudios +5 tras caminar y usar la interacción | Falta interior, clases y docentes del GDD. |
| Casa | Interacción cercana modifica relación familiar | Familia +5 tras desplazarse al edificio | Falta interior y NPC familiares; acción de estado provisional. |
| Cámara | Alternar vista | Modo pasó de 0 a 1 | Cambio visual no verificado. |
| Reubicar balón | Llevar balón junto al personaje | Balón quedó a menos de 1,4 m | Correcto en estado; falta prueba visual. |
| Vida diaria: comer y agua | Gastar dinero y modificar necesidades | Saldo 500→470; banco reflejó gasto | Comidas y agua son acciones de menú, sin objetos/animaciones. |
| Vida diaria: gimnasio, dormir y trabajo | Cambiar condición/energía; restringir empleo a menores | Condición 40→43, energía a 100; trabajo a los 12 no generó ingresos | Falta desplazamiento al gimnasio y empleo jugable. |
| Entrenar | Abrir sesión cronometrada, concluir y premiar una vez | Sesión activa y luego una sesión registrada tras 120 s simulados | Mecánica de remate/arquero tiene pruebas aparte; control real pendiente. |
| Iniciar y terminar partido | Activar reloj, jugar y registrar resultado una vez | Partido juvenil activo; acabó 0–0 y registró un partido/empate | Fútbol y arbitraje siguen incompletos respecto al GDD. |
| Avanzar semana | Mover calendario y simular rivales | 52 avances cerraron una temporada una vez y abrieron la segunda | Fixture rival básico; faltan competiciones y mercado. |
| Teléfono: Mi carrera | Mostrar estadísticas del jugador | Mostró partidos y progresión | Consulta funcional; faltan contratos y oportunidades. |
| Teléfono: Temporada | Mostrar tabla actual e historial persistente | Tabla con River Plate y puntos del empate; tabla final y temporada 2 idénticas tras recarga | **Corregido:** `showApp('season')` no existía. Falta navegación histórica interactiva y fixture completo. |
| Teléfono: Vida diaria | Ofrecer acciones con consecuencias y bloquearlas durante sesión | Botones actuaron y cambiaron estado; botones de mundo se reactivaron al cerrar teléfono | Se corrigió el estado desactualizado al cerrar; acciones físicas aún simplificadas. |
| Teléfono: Mensajes | Permitir comunicación | Mostró texto fijo, sin respuesta | Etiqueta y título **«provisional»**; faltan mensajes interactivos y conversaciones del GDD. |
| Teléfono: Calendario | Mostrar semana, rival y disponibilidad | Mostró «Academia Norte» como rival inicial y estado semanal | Se conectó al mismo fixture de resultados; faltan eventos editables/recordatorios. |
| Teléfono: Banco | Consultar saldo e ingresos/gastos | Saldo y gasto de $30 se actualizaron | Consulta básica; falta banca, transacciones, deudas e impuestos. |
| Teléfono: Estado físico | Mostrar necesidades y condición actual | Mostró condición 43% tras gimnasio | Consulta básica; faltan lesiones, higiene y evolución fisiológica. |
| Guardar y cerrar | Serializar progreso sin duplicar cierre | Guardado persistió entre dos instancias; semana extra no duplicó historial | Dependencia de `localStorage` del navegador pendiente de validar en archivo local. |
| Nueva carrera con guardado existente | Preservar partida anterior al empezar otra | Partida 1 bloqueó sobrescritura; Partida 2 inició con cero partidos. Ambas se cargaron por separado | **Corregido:** tres espacios de guardado; verificar almacenamiento `file://` en Chrome/Edge. |

Comparación con `GDD.md`: la ruta de crear, vivir, entrenar, jugar y observar consecuencias ya conecta sistemas básicos. Persisten ausentes el mundo abierto urbano real, interiores, humanos realistas, conversaciones libres, economía profunda, ligas/contratos, vida hasta retiro, multijugador y control/render medidos. Ver `TASKS.md` para criterios de aceptación concretos.

## Etapa 01 — arquitectura, 2026-12-07

| Comprobación | Resultado | Alcance |
| --- | --- | --- |
| `npm run check` | Aprobado: sintaxis de todos los módulos `src/*.js` y `src/architecture/*.js` | Compilación sintáctica, no ejecución gráfica. |
| `npm run build` | Aprobado: regeneró el HTML de un archivo con módulos reorganizados | Sintaxis del script integrado comprobada por `tests/offline.test.js`. |
| `npm test` | 37/37 aprobadas | Incluye ocho pruebas nuevas de eventos, escenas, raíz de estado, transacción de actualización, guardado v3/migración, configuración, puertos, render sin mutación y grafo sin ciclos; regresión de entrenamiento, partido, temporada y flujo de menú. DOM y WebGL simulados. |
| `npm run smoke` | HTTP 200 para `/index.html`, `/src/game.js` y `/dist/Futbol-Real.html` | Servidor iniciado y consultado dentro del mismo proceso; no confirma canvas ni interacción visual. |
| Chromium local | Código 127: `/usr/lib/chromium/chromium` ausente detrás del lanzador `/usr/bin/chromium` | No pudo abrirse el juego en Chrome/Edge en este entorno. El navegador remoto de la sesión anterior rechazó localhost por token. No afirmar FPS, consola de app o controles reales. |

Próximo control manual de esta misma etapa: abrir `dist/Futbol-Real.html` y la versión servida en Chrome/Edge; ejecutar la ruta `crear → vida → entrenamiento → partido → temporada → guardar → continuar`, revisar consola, canvas, teclado/táctil/mando y comparar el estado antes/después de recargar. Corregir cualquier regresión observada.

## Etapa 02 — menú principal, 2026-12-07

Prueba automatizada de integración con DOM/WebGL simulado y pruebas de contrato de navegación. No se observó render ni interacción física en Chrome/Edge.

| Opción | Resultado automatizado | Estado real y dependencia |
| --- | --- | --- |
| Continuar carrera | Sin guardado informa ausencia; desde carrera activa reanuda; desde modo temporal restaura la carrera suspendida; con guardado carga espacio. | Funcional en integración; pendiente Chrome/Edge. |
| Nueva carrera | Abre editor de nombre, país, club y espacio; crea carrera nueva y protege espacio ocupado. | Funcional en integración; pendiente visual. |
| Cargar partida | Abre selector de tres espacios y recupera guardado v3; espacio vacío informa ausencia. | Funcional en integración; pendiente `file://`. |
| Partido rápido | Arranca partido juvenil jugable temporal; retorno pausa y reanuda reloj; final no premia ni modifica carrera. | Funcional en integración; partido completo avanzado pertenece a etapas 08–11. |
| Entrenamiento libre | Arranca sesión de definición temporal y permite pausarla/reanudarla sin alterar técnica de carrera. | Funcional en integración; otros ejercicios pendientes etapa 12. |
| Carrera individual | Usa editor y motor de carrera existente. | Funcional en integración; carrera completa pertenece a etapas 13–16 y 21–29. |
| Carrera con amigos | Panel explica «TODAVÍA NO DISPONIBLE». | Requiere etapa 30; no hay sesión de red. |
| Universo online | Panel explica «TODAVÍA NO DISPONIBLE». | Requiere etapa 31; no hay servidor. |
| Configuración | Cambia escala de render, volumen y movimiento; preferencias sobreviven en almacenamiento independiente. | Funcional en integración; calidad/FPS visual pendientes. |
| Controles | Muestra asignación actual de teclado, mando y táctil. | Consulta funcional; remapeo etapa 03 y mandos físicos sin verificar. |
| Perfil | Deriva nombre, edad, país, club, goles y técnica del estado actual o informa falta de carrera. | Funcional en integración; cuenta online pendiente. |
| Créditos | Declara autoría original y recursos geométricos/audio provisionales. | Funcional en integración. |
| Salir al menú principal | Desde mundo/partido/entrenamiento y teléfono pausa, conserva sesión, autoguarda carrera y permite volver. | Funcional en integración; pendiente navegador real. |

`npm test`: 42/42; `npm run check`: aprobado; `npm run build`: HTML autocontenido; `npm run smoke`: HTTP 200 para entrada, módulo y HTML. Chromium local: `/usr/lib/chromium/chromium: not found` (exit 127). Navegador remoto: localhost devuelve `Missing or invalid bearer token`. No se verificaron consola real, visuales, pantalla táctil/mando físico, `file://` ni FPS; no se marca etapa completada/verificada.

Corrección adicional: prueba de dos carreras en espacios 1 y 2, carga posterior del 1 y «Continuar» tras nueva instancia. Recuperó «Primera» desde el último espacio usado; el perfil temporal lee la carrera suspendida. Total final: 42/42 pruebas Node.

## Etapa 03 — matriz de ajustes, 2026-12-07

| Ajuste | Efecto ejecutado en pruebas Node | Estado pendiente |
| --- | --- | --- |
| Bajo, medio, alto, ultra, automático y personalizado | Perfiles establecen escala/distancia/FPS; automático modifica escala según FPS del renderer | Medir FPS y aspecto real en GPU. |
| Resolución interna y distancia | Framebuffer cambió 400×300→800×600 en canvas 800×600; dibujado lejano aumentó al subir distancia | No se cambia resolución del monitor; pruebas visuales pendientes. |
| Límite FPS | `render` dibuja como máximo según umbral sin reducir paso fijo de simulación | Medición de cadencia en navegador pendiente. |
| Texturas, sombras, reflejos, iluminación avanzada, antialiasing configurable | No hay entradas editables: el render actual carece de esos sistemas | Etapas 04, 05 y 28. Luz básica día/noche existente. |
| Audio general y efectos | 0% impide crear contexto/cue; ganancia de ambos controles combinada | Escucha real pendiente. |
| Música, ambiente, comentarios, voces | Texto de dependencia; no hay pistas ni controles simulados | Etapa 27. |
| Cámara, rival, necesidades, duración y velocidad | Cámara activa; rival recorre más metros según dificultad; consumo y reloj responden a velocidad; partido 60/300 segundos y duración 300 restaurada tras guardado | Balance y percepción real pendientes. |
| Idioma y subtítulos | Español es el único idioma seleccionable; se indica dependencia de audio/localización para subtítulos | Localización y voces posteriores. |
| Movimiento, contraste y HUD | Clases CSS cambian presentación; el botón de menú permanece visible con HUD oculto | Revisar contraste y navegación táctil reales. |
| Teclado, mando, sensibilidad, zona muerta, vibración | Tecla remapeada dispara acción; mapas validados sin duplicados; sensibilidad y filtro se aplican; vibración solicitada sólo si existe actuador | Mandos físicos PlayStation/Xbox, vibración y táctil sin verificar. |
| Persistencia y reset | Migración v1, lectura/escritura v2 y restauración probadas en nueva instancia; valores inválidos caen a predeterminados | Persistencia `file://` real sin verificar. |

`npm test` y pruebas de integración de menú/temporada; `npm run check`, `npm run build` y `npm run smoke` ejecutados sin fallos en Node/servidor. Chromium local: lanzador `/usr/bin/chromium` termina en 127 porque no existe `/usr/lib/chromium/chromium`. El navegador remoto devolvió `Missing or invalid bearer token` al abrir localhost en la etapa 02. Por ello no se afirman consola limpia, FPS, diseño visual o hardware real.

Prueba adicional del perfil automático y límite FPS: la llamada a WebGL se omite entre cuadros bajo el intervalo configurado; con FPS observados bajos el perfil automático reduce escala. **Total: 48/48 pruebas Node.** La medición de GPU/navegador permanece pendiente.

## Etapa 04 — creador, 2026-12-07

| Ruta o regla | Comprobación ejecutada | Límite |
| --- | --- | --- |
| Perfil y origen | Validación de fecha de 12 años, región/ciudad/club, identidad, físico, apariencia, familia, talento y personalidad; se rechazan valores ajenos. | Sin prueba visual de controles físicos. |
| Generación aleatoria | Perfil creado desde RNG inyectable, normalizado y compatible con las listas de región. | Distribución/balance no calibrados. |
| Vista 3D | Renderer de preview sin mundo dibuja el mismo `drawHuman`; cámara orbita con ángulo, botón de giro cambia orientación. | WebGL simulado; no observado en pantalla real. Geometría provisional. |
| Consecuencias | Origen humilde/adinerado: $95/$2500; ausente restringe acción de familia, apoyo altera relación/estrés; talento/potencial limitan progreso; posición, cuerpo y dificultad se conectan a atributos/movimiento/desgaste. | NPC, ciudades reales y roles de campo pendientes. |
| Menú → crear → guardar → continuar | Integración de país Argentina, Rosario, Racing, fecha inválida bloqueada, creación válida, identidad y potencial restaurados desde guardado. | `file://` y DOM reales pendientes. |
| Migración | Viejo guardado conserva edad anterior sin perfil; nuevo v3 conserva nacimiento y cumpleaños posterior. | Sin regresión visual en Chrome/Edge. |

`npm test`: pruebas unitarias e integración con DOM/WebGL simulados; `npm run check`, `npm run build`, `npm run smoke` ejecutados. Chromium local sigue fallando con `/usr/lib/chromium/chromium: not found` (código 127). El navegador remoto rechazó localhost con `Missing or invalid bearer token` en etapa anterior. No afirmar captura, consola limpia ni FPS reales.

Resultado final de la etapa: **54/54 pruebas Node aprobadas**; build, sintaxis y smoke HTTP aprobados. No equivale a verificación visual de navegador.

## 2026-12-08 — etapa 05

`npm run check`, `npm test` (60/60), `npm run build` y `npm run smoke` aprobados. `tests/save-management.test.js` verifica tres espacios, metadatos, settings, colecciones futuras, migración v1/v3 sin borrado, checksum, copia corrupta, importación ocupada, eliminación y resultado único. `tests/menu-flow.test.js` ejecuta handlers reales del juego sobre DOM/WebGL simulados: crear, modificar economía/posición/necesidades/relación, partido 2–1 con 36 segundos, nueva instancia, terminar, nueva instancia, renombrar, importar y confirmar/cancelar borrado. Esta prueba no es un navegador real.

| Ruta | Esperado | Observado | Estado |
| --- | --- | --- | --- |
| Nueva carrera → guardar → cargar | Datos y nombre/tiempo exactos | Restaurados en VM | automatizado |
| Partido activo → recargar → terminar → recargar | Reloj, marcador y resultado una sola vez | 36 s, 2–1, una recompensa | automatizado |
| Exportar/importar, recuperar backup y eliminar | Integridad, sin sobrescritura, confirmación | Contratos del store y handlers comprobados; descarga nativa sin comprobar | parcial |
| Chrome/Edge, file:// y almacenamiento del dispositivo | Flujo visual completo y archivo descargado | `/usr/bin/chromium` falla: falta `/usr/lib/chromium/chromium`; alternativa de navegador local no disponible | pendiente |

No se midieron FPS, consola WebGL, diálogo nativo de archivos ni persistencia real al cerrar Chrome/Edge.

## 2026-12-08 — etapa 06

`npm run check`, `npm test` (63/63), `npm run build` (HTML autónomo con Three.js) y `npm run smoke` (incluye módulos Three y PBR) aprobados. El test glTF parsea una malla PBR embebida y comprueba parámetros de rugosidad/metal; manifest rechaza rutas externas y duplicados; los perfiles verifican los presupuestos de sombras/ambiente. Las pruebas previas de partida, partido y guardado siguen pasando.

Se instaló temporalmente un Chromium headless gratuito, separado del repositorio, con SwiftShader por CPU. El HTML autónomo `file://` cargó WebGL 2, el menú y la carrera; `window.futbolReal` mostró escena `world`. Se cambiaron perfiles desde la interfaz y se capturaron imágenes 1440×900 sin errores `pageerror` ni `console.error` en esa pasada. La primera comparación mostró aproximadamente 2 FPS en medio, 4 FPS en bajo y 1 FPS en ultra; estas cifras fluctúan y corresponden a render por software. Las capturas mostraron texturas ruidosas, iluminación lavada y personajes geométricos. Se redujeron ruido/exposición y se trasladó la muestra de materiales al campo visible. La segunda comprobación cargó la escena con muestras visibles y cero errores de consola; medio ~2 FPS, bajo ~7 FPS, ultra ~1 FPS (lecturas puntuales por software). Una tercera pasada incorporó captura de perfil alto (~2 FPS), bajo (~8), medio (~1–2) y ultra (~1), cero errores de consola. Capturas comparativas: `docs/graphics-{low,medium,high,ultra}.jpg`. No se hicieron pruebas en GPU real, teléfono ni mando.

| Perfil | Sombras | Entorno / textura | Observación visual | FPS headless software |
| --- | --- | --- | --- | --- |
| Bajo | apagadas | menos intensidad y anisotropía 1 | menor detalle y bordes menos nítidos | ~4 primera / ~7 segunda |
| Medio | PCF 512 | ambiente medio, anisotropía 2 | referencia base, entorno todavía provisional | ~2 ambas |
| Alto | PCF 1024 | ambiente alto, anisotropía 4 | muestra metal/césped más definida; geometría sin cambios | ~2 en tercera pasada |
| Ultra | PCF 2048 | ambiente más fuerte, anisotropía 8 | contornos más nítidos; misma geometría provisional | ~1 ambas |

El HTML final minificado (~792 KB) se abrió nuevamente con Chromium headless `file://`: WebGL 2 disponible, nueva carrera iniciada, escena `world`, cero errores de página/consola. Este es un navegador real con GPU emulada por CPU; no acredita rendimiento de hardware.

## 2026-12-09 — etapa 07

Pruebas Node específicas: esqueleto de 17 huesos y mallas `SkinnedMesh` con pesos normalizados, rotación real de huesos al caminar, clips de correr/acelerar/frenar/girar/saltar/sentarse/descansar/hablar/rematar, vestimenta y evolución física, pie con muestreador de terreno. Integración DOM: acciones de escuela/familia/descanso disparan poses, salto táctil y guardado anterior sin cambios de esquema. El visor y el mundo usan la misma fábrica PBR.

`npm run check`, `npm test` (70/70), `npm run build` y `npm run smoke` pasaron. Primera prueba Chromium headless SwiftShader con HTML offline: el editor informó 17 huesos y el mundo creó un actor skinned; sin errores de consola. Se detectó que el mundo quedaba sin nuevos fotogramas tras confirmar el editor: la condición de dibujo dependía del formulario oculto por el menú y no de la escena actual. Se corrigió para dibujar siempre al salir del menú y se añadió una regresión automatizada.

Segunda pasada en Chromium headless con `file://dist/Futbol-Real.html`: editor WebGL 2 con 17 huesos, mundo con dos actores y personaje de 17 huesos/8 mallas skinned, salto `J` con pose `jump` observada, partido activo con cinco actores cargados de forma progresiva. Cero `pageerror` y cero `console.error`. Evidencia visual: `docs/characters-creator-canvas.jpg`, `docs/characters-world.jpg` y `docs/characters-match.jpg`. Las capturas muestran anatomía estilizada y geometría provisional; **no cumple** fotorrealismo. La lectura puntual del mundo fue ~7 FPS con SwiftShader por CPU; no extrapolar a GPU. No se probó mando físico, GPU real, pendiente del terreno ni presencia simultánea de 22 personajes.

## 2026-12-09 — etapa 08, controles y cámaras

`npm run check`, `npm test` (75/75), `npm run build` y `npm run smoke` pasaron. Nuevas pruebas unitarias: zona muerta radial, identificación Xbox/PlayStation/genérico, cambio de dispositivo activo, remapeo/migración de preferencias, FOV, cámara tercera/primera/seguimiento/libre, colisión con huellas de edificios y cámara libre que no altera el estado del jugador. Integración DOM: teclado y mando remapeados disparan el salto; menú y ajustes guardan FOV y modo; regresión de carrera, partido y guardados completa. Se corrigió la prioridad de clasificación de Xbox Wireless Controller, que antes coincidía con el texto genérico de PlayStation.

Chromium headless `file://dist/Futbol-Real.html`, WebGL 2 con SwiftShader CPU:

| Ruta/dispositivo | Acción y resultado observado | Alcance |
| --- | --- | --- |
| Teclado y mouse de navegador | Crear carrera, alternar tres veces hasta cámara libre; mover con W no movió al futbolista (x=0,z=10); guía del visor cambió. FOV 85°/primera persona guardados y restaurados tras recarga. | Navegador real con GPU de software; `docs/controls-camera-free.jpg`. |
| Pantalla táctil emulada a 390×844 | Joystick visible y arrastre táctil CDP movió x de 0 a ~0,86; HUD pasó a «Pantalla táctil» y botón Saltar activó pose `jump`. | Emulación Chromium, no teléfono ni tablet físicos; `docs/controls-touch.jpg`. |
| Gamepad API con objeto virtual Xbox | Botón L1/LB provocó salto y HUD mostró iconografía Xbox. | API simulada dentro de Chromium; no se conectó un mando físico. |
| Consola | Cero `pageerror` y cero `console.error` en las tres pasadas finales. | Capturas con geometría de mundo/personajes provisionales; velocidad SwiftShader variable, sin medición de GPU real. |

**Sin verificar físicamente:** mandos PlayStation, Xbox y otros joystick, teléfono/tablet reales, vibración, asignaciones no estándar, colisión de cámara con modelos GLTF importados. El salto es animación, sin colisión vertical; no existe conducción. La etapa permanece **implementación parcial**.

## 2026-12-10 — etapa 06.1

`npm test` pasó 76/76 incluyendo contrato GLB. `npm run build` produjo HTML offline de ~7,9 MB. En Chromium headless + SwiftShader desde `file://`, sin errores de consola, el editor y mundo informaron malla MakeHuman HM08, 53 huesos y 22 morphs. Un control de nariz pasó de 0 a 0.95, la vista de 70 años activó el target `Age70`, la carrera se inició y el perfil guardado volvió a cargar con nariz 0.95. Capturas en `docs/creator-12.jpg` y `docs/creator-70.jpg`. Queda sin verificar el desplazamiento visible de cada target, el aspecto en navegador con GPU, las tasas de FPS, el tacto en dispositivo físico, la precisión facial, la calidad final de ropa/pelo/texturas y las acciones de animación importadas.

Segunda pasada en Chromium headless tras incorporar cuero cabelludo: 7 mallas esqueléticas, 53 huesos, 22 deformaciones, `Age70=1`, nariz `0.95`, recarga conservó `0.95` y sin errores en consola. La descarga oficial de 280.737.770 bytes del paquete de piel, peinados y prendas expiró tras 180 segundos con 4.287.946 bytes descargados en este entorno. Queda la adquisición e integración de esos activos.

## 2026-12-10 — etapa 06.1, identidades secundarias

`node --test tests/npc-appearance.test.js`: 3/3. Comprobó reproducibilidad, separación del protagonista aun en compañeros y arquero local, y mezcla acotada de morphs con dos progenitores. `node --check` de los módulos modificados: aprobado. La observación de 22 jugadores simultáneos, GPU real y guardado de familiares permanece pendiente.

GitHub Actions ejecución 48569870635: 79 pruebas aprobadas, 0 fallidas; `npm ci`, `npm run check`, `npm run build`, `npm run smoke` y publicación del HTML terminaron correctamente. El commit del archivo autónomo es `cb86b19a`. Esta ejecución comprueba compilación y rutas HTTP, no aspecto de los NPC ni rendimiento en dispositivo físico.

## 2026-12-10 — primer futbolista 06.1, HTML offline

| Opción / prueba ejecutada | Debería | Pasó | Corregido / falta |
|---|---|---|---|
| Exportar GLB con Blender y comprobar mallas/texturas con Node | Cuerpo, ropa, ojos, UV, pesos y morphs integrados | Sí, en CI | La forma/ajuste visual no se deduce del test. |
| Abrir `dist/Futbol-Real.html` con `file://` en Chromium headless + SwiftShader | Cargar editor WebGL 2 sin errores JS | Sí | Chrome/Edge de escritorio con GPU real no ejecutados. |
| Cambiar nariz a .90, mentón a .70 y torso a .60 | Alterar morphs geométricos de cuerpo/prendas | Sí, influencias y geometría glTF comprobadas | Comparación visual antes/después manual pendiente de aceptación; no se midió desplazamiento por vértice en captura. |
| Girar, caminar, iniciar partido y rematar | Misma identidad en editor, mundo y cancha | Sí, recorrido y sesión grabados | No hay revisión cuadro a cuadro de las cuatro acciones ni de deformaciones articulares. |
| Cerrar página, reabrir HTML y continuar | Conservar los tres rasgos | Sí, valores recuperados | No se probó cierre de todo el navegador ni importación entre dispositivos. |
| Ver capturas de frente y perfil | Rostro y uniforme juvenil convincentes | No | Se detectaron cabello tipo gorra y camiseta demasiado ajustada; se ajustó la ropa y siguen pendientes pelo/anatomía/materiales. |

Archivos de prueba: `docs/youth-visual/frente-antes.png`, `frente-despues.png`, `perfil.png`, `cancha.png`, `editor-y-cancha.webm`. El video procede de la página offline, no de Blender. Es una grabación automatizada de Chromium, no una validación visual completa. No se declara calidad FC 27 ni etapa finalizada.

Revisión manual adicional de `perfil.png` y `cancha.png`: el perfil reveló camiseta rígida con volumen excesivo; se redujo el panel y se regenerará la evidencia. El fotograma del remate muestra poses poco naturales en jugadores y 1 FPS bajo SwiftShader. No es una medición de FPS en GPU real ni una aprobación visual del movimiento.

La captura adicional desde `#playerPreview` usa el mismo tamaño y zoom antes/después (`rostro-antes.png`, `rostro-despues.png`) y `rostro-perfil.png` tras girar. Son fotogramas de Chromium/SwiftShader y permiten inspección visual manual de la geometría; no constituyen medición de semejanza ni validación de calidad objetivo.

## 2026-12-10 — progresión de edad 06.1

| Ejecución | Resultado | Límite |
|---|---|---|
| `npm test` (Node 24 local) | 82/82 pasan; cada año 12–80 produce pesos geométricos diferentes | No evalúa plausibilidad anatómica |
| `npm run check` y `npm run build` | Pasan; HTML autocontenido generado | No comprueba render visual |
| `python3 scripts/record-youth.py` (Playwright local) | Bloqueado: Chromium instalado carece de ejecutable; descarga Playwright 403 | Capturas nuevas, video, inspección de frente/perfil y movimiento no verificados aquí |

La CI instala Chromium y ejecuta el guion desde el mismo HTML, con capturas de 12, 20, 40, 60 y 80 años. Su resultado se debe comprobar tras el commit. No se declara calidad FC 27 ni finalización 06.1. Falta prueba en teléfono/Edge/GPU real y revisión de deformación de hombros, rodillas, pelo y ropa.

La verificación adicional de `decodeSave` conserva edad 80; `advanceWeek` y el HUD ahora limitan a 80.

Revisión visual de CI sobre `fb731745`: capturas 12/20/40/60/80 y video generados, pero ojos flotantes a 40–80; el aspecto de torso, pelo y ropa sigue muy lejos de la referencia. Se corrigió el anclaje ocular y se requiere una segunda revisión tras CI.

Nueva compilación local `blender -b -t 2 --python-exit-code 1 --python scripts/build-human.py`: 53 huesos, 25 morphs y GLB de 10,5 MB; `npm test` 82/82, `check`, `build` y `smoke` pasan. Las proporciones aún no se consideran verificadas hasta ver capturas comparables del HTML en Chromium.

Primera revisión visual del macro GLB en CI: ojos fuera de la cara a 12–80, por lo que esa compilación no es aceptable. Corrección local: ojos e iris tienen targets de edad; prueba `human-asset` confirma los seis flujos geométricos. Repetir grabación de Chromium para validar posición real.

Tras corregir los ojos, las cinco capturas de CI los muestran alineados. Persisten apariencia adulta a los 12 y penetración/volumen antinatural en el pecho de la camiseta; nueva mezcla juvenil y frente de prenda necesitan revisión visual en CI.

## 2026-12-11 — ajuste visual del primer juvenil

| Prueba | Resultado local | Pendiente |
|---|---|---|
| Medición Blender, mismo torso y targets HM08 | A los 12, el frente central de camiseta pasó de ~5,8 cm a ~2,8 cm por delante del pecho en el corte de 0,29 m; la fuente era la profundidad fija -0,20 m | Confirmar silueta de perfil en HTML |
| `blender -b -t 2 --python-exit-code 1 --python scripts/build-human.py` | GLB exportado con rig, morphs y prendas separadas | GPU real |
| `npm test`, `npm run check`, `npm run build`, `npm run smoke` | 82/82 y compilación/HTTP pasan | Revisión visual |
| `scripts/record-youth.py` | Preparado para Chromium CI: siete edades, frente/perfil antes/después, morphs de cara/torso/jersey, cancha y reabrir guardado | Aún no ejecutado en esta revisión |

No se declara calidad FC 27. Materiales, pelo y topología de prendas necesitan revisión artística. No se probó en teléfono/Edge físico.

## Revisión visual posterior, 06.1

La CI 48691226134 compiló el GLB y el HTML y ejecutó `scripts/record-youth.py` en Chromium headless con SwiftShader desde `file://`. Produjo capturas de 12, 13, 15, 20, 40, 60 y 80 años, frente/perfil antes y después, cancha y WebM. El guion verificó las influencias geométricas de nariz, mentón, torso y camiseta, recorrió cancha/partido y reabrió el guardado con los tres cambios conservados. Las pruebas de Node pasaron 82/82.

La inspección manual de esas capturas **rechaza la calidad visual**: a los 12 persisten formas pronunciadas en el pecho de la camiseta, línea de pelo de casco y cara poco natural; a los 80 los ojos quedan por encima de la cara; el fotograma del remate muestra la pierna casi vertical también en rivales. La causa de la pierna es que los clips de Euler aplicaban cero absoluto sobre el rig MakeHuman, cuyos muslos tienen rotaciones base cercanas a 180°. Se añadió el ángulo de reposo a las pistas importadas y el morph `Age70` a ojos/iris. Estas dos correcciones requieren nueva inspección del HTML en Chromium antes de considerarlas verificadas. La camiseta y el peinado requieren reconstrucción artística de malla y cabello; el suavizado de normales y la textura actual no los resuelven.

No se probó en Chrome/Edge con GPU real, teléfono físico ni se midió fluidez representativa. La etapa sigue parcial y el personaje no alcanza la referencia FC 27.

CI 49339140870: 82/82 y navegador pasaron. La revisión de las imágenes mostró ojos de 80 años ya alineados y piernas sin inversión, pero desaparecían los brazos del juvenil al sumar el reposo de hombros. Se limitó la suma de la pose base a muslos y pantorrillas. CI 49340145558 volvió a pasar 82/82 y el navegador; brazos y piernas aparecen de nuevo. La expansión del panel frontal de la camiseta ensayada en esa compilación generó penetración de piel a los 80 y no eliminó los dos bultos a los 12; se revierte. El resultado visual del pecho no pasa aceptación. Falta comprobar la compilación posterior a esa reversión y rehacer la topología de la prenda y la región torácica de la base.

CI 49341141083: 82/82, exportación GLB, `check`, build, smoke y `scripts/record-youth.py` desde `file://` aprobaron. La inspección manual de `rostro-antes.png`, `perfil-antes.png`, `edad-80.png` y `cancha.png` del commit `20d18f7d` confirmó que ya no hay ojos flotantes a 80, brazos ocultos ni pierna invertida; tampoco apareció el agujero de piel causado por la expansión de la camiseta. **Sigue rechazado el acabado**: pecho con dos relieves visibles, camiseta rígida y costuras/cortes abruptos, pelo de casco, facciones sin calidad de primer plano y movimiento poco natural. El fotograma de cancha es una pose tras el remate y no demuestra por sí solo la calidad de toda la animación. El indicador de 1 FPS corresponde a SwiftShader y no predice el rendimiento de GPU. No se ejecutaron Edge/Chrome con GPU ni teléfono físico. La etapa 06.1 permanece parcial.
