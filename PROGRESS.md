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

## 2026-12-07 — v0.9, recorrido desde el menú

Se corrigió el teléfono «Temporada»: tabla vigente con puntos, PJ, balance y diferencia; historial con tablas finales de cada temporada. Se conserva al guardar y continuar. «Mensajes» declara que es provisional; el calendario indica el rival según el mismo fixture que registra los resultados. El juego vuelve a mostrar el menú al abrir una partida guardada y permite elegir continuar o nueva carrera; crear guarda el estado inicial. El cierre del teléfono actualiza inmediatamente los botones disponibles. Prueba de integración `tests/menu-flow.test.js`: menú sin/con guardado, países y clubes, recorrido físico simulado hasta colegio y casa, vida, entrenamiento, partido, temporada, guardado y nueva instancia. 29/29 pruebas Node aprobadas. HTML de un archivo actualizado. No se verificó WebGL real ni persistencia de `file://` en Chrome/Edge. Se añadieron tres espacios de guardado: crear en uno ocupado se rechaza y «Continuar» recupera el espacio elegido; se conservó la clave legacy de Partida 1. Prueba de ambos perfiles independiente. Próxima tarea: ejecutarlo allí, corregir los fallos observados y reemplazar mensajes fijos por un sistema interactivo persistente con estado validado.

## 2026-12-07 — etapa 01, arquitectura (implementación parcial)

Partiendo de `195d220` local y contenido coincidente en `main`, se extrajeron física, render WebGL, geometría del mundo, representación de humanos provisionales, entradas, política local de rival, interfaz de teléfono, decisiones de vida/contabilidad, guardado versionado y contratos de fútbol/competiciones. `game.js` coordina esos módulos sobre una raíz `createGameState`; `createSceneManager` gobierna menú/mundo/entrenamiento/partido y pausa de teléfono, `createEventBus` distribuye hechos, `createConfig` valida parámetros. Audio opcional usa señales sintéticas provisionales; multijugador solo tiene contrato de comandos, sin afirmar modo online. El mapa de 32 etapas y su vínculo con el GDD se encuentra en `ROADMAP.md`. Se mantienen el guardado v3 y la migración anterior. No se inició ninguna etapa de contenido nueva. Falta verificar el render y los controles en navegador real antes de declarar la etapa completada/verificada.

## 2026-12-07 — etapa 02, menú principal (implementación parcial)

Desde el último código de `main`, se añadió un menú deportivo cinematográfico original y adaptable con doce rutas, navegación de foco por flechas/Enter/Escape y botones estándar de mando (D-pad/Cruz-Círculo o A-B). Mouse y táctil usan botones HTML reales. `src/menu.js` centraliza rutas y navegación. El coordinador pausa al volver al menú, autoguarda carreras, permite reanudar partido/entrenamiento con su reloj intacto y recuperar carrera guardada. Partido rápido y entrenamiento libre son sesiones temporales que reutilizan los motores actuales sin premiar ni sobrescribir la carrera. Opciones online muestran estado pendiente. Configuración de calidad de render, volumen y reducción de movimiento se guarda por separado en `localStorage`. Se regeneró el HTML autónomo. 42/42 pruebas Node, check, build y smoke HTTP aprobados. La comprobación visual real sigue bloqueada: Chromium local sólo tiene lanzador sin `/usr/lib/chromium/chromium`; navegador remoto devuelve `Missing or invalid bearer token` a localhost. No se afirma calidad gráfica, FPS ni mandos físicos verificados.

Corrección antes de publicar: se persiste el último espacio usado en `futbol-real-last-slot`; «Continuar» prioriza ese espacio válido. Perfil muestra la carrera suspendida incluso si está activo un modo temporal. La regresión de dos espacios se incorporó a las pruebas: 42/42 Node.

## 2026-12-07 — etapa 03, configuración integral (implementación parcial)

Se añadió el contrato `src/settings.js` con preferencias validadas y migración v1→v2. Configuración usa cinco perfiles de rendimiento más personalizado; las opciones gráficas modifican framebuffer, distancia de objetos/niebla y frecuencia de dibujo, y automático regula la escala con FPS observados. El volumen general y de efectos silencia señales reales. Cámara, velocidad del rival, consumo de necesidades, duración del próximo partido, velocidad de simulación, movimiento reducido, contraste, HUD, remapeo de acciones, sensibilidad y zona muerta tienen efecto en código. La vibración sólo se solicita si el navegador expone actuador. El idioma sigue sólo español. Las funciones no implementadas aparecen como dependencias de módulos futuros y no tienen entradas engañosas. No se alteraron temporadas ni formato de carrera; la duración de partido añadida se migra desde 180 segundos si falta. Pruebas automatizadas, sintaxis, HTML único y servidor local se registran en TESTING.md. Chromium no tiene binario ejecutable; el navegador remoto rechazó localhost por token en etapa 02. No se afirma aceptación visual ni mandos físicos.

Control adicional: 48/48 pruebas Node incluyendo límite de dibujo y adaptación automática de escala. El navegador real sigue pendiente.

## 2026-12-07 — etapa 04, creador del futbolista (implementación parcial)

`src/player-creator.js` valida perfil completo, edad inicial de 12 años, regiones/clubes, origen aleatorio y potencial parcialmente oculto. El menú de carrera agrega formulario y vista WebGL con giro por arrastre o botones; usa `drawHuman` del mundo, ahora con variantes geométricas de proporciones/colores/ropa. Al confirmar genera estado y carrera iniciales, guarda v3 y carga el mundo. `decodeSave` restaura identidad y potencial y conserva partidas antiguas sin imponer edad. Familia, economía, talento, posición, personalidad, altura, peso, pie y dificultad elegida tienen las consecuencias actuales descritas en `TASKS.md`. El mundo urbano sigue siendo ficticio y compartido, y el modelo es provisional. Tests, build y bloqueo visual detallados en `TESTING.md`; no afirmar acabado realista ni experiencia verificada en Chrome/Edge.

Resultado automatizado final: 54/54 pruebas Node, compilación sintáctica, HTML autónomo y respuesta HTTP local correctos. Faltan aceptación visual, representación anatómica y consecuencias de ciudad/género/rol.

## 2026-12-08 — etapa 05 (implementación parcial)

Guardados v4 con tres carreras, metadatos, tiempo jugado, nombre editable, copias y recuperación, comprobación de integridad, exportación/importación y migración no destructiva de v1–v3. Guardado manual, cada 5 segundos durante partido y cada 30 durante exploración; al ocultar/cerrar. Estado de partido, temporada y recompensas idempotentes comprobados en DOM simulado. Configuración empaquetada y recuperable en importación. Colecciones futuras de relaciones, contratos, inventario y agenda sobreviven al ciclo. 60/60 pruebas Node, check y build. Sin navegador gráfico: Chromium apunta a binario ausente. Faltan prueba real de Chrome/Edge y de cuota/privacidad; por eso la etapa no se marca completada. Próxima tarea dentro de 05: ejecutar ciclo de guardado/importación/corrupción en navegador disponible y resolver fallos observados.

## 2026-12-08 — etapa 06 (implementación parcial)

El render WebGL 1 fue evaluado y preservado. Ruta Three.js WebGL 2 nueva integrada a las mismas escenas/snapshot, con PBR metallic-roughness, mapas normales/AO procedurales, PMREM, sol/sombras, ACES, MSAA, instancias y LOD; `GLTFLoader` con meshopt admite archivos locales validados y carga asíncrona. Se integró una referencia de cuatro materiales cerca de la cancha y los perfiles alteran sombras, ambiente y muestreo. No hay modelos humanos de calidad definitiva ni recursos GLTF finales. El HTML autónomo empaqueta Three.js. 63/63 pruebas Node, compilación y humo HTTP pasaron. Chromium headless SwiftShader ejecutó `file://`, WebGL 2 y perfiles bajo/medio/ultra sin errores de consola; capturas revisadas muestran geometría provisional. Rendimiento por software aproximadamente 1–7 FPS, no representa GPU real. Estado parcial: faltan assets finales, AO de pantalla, reflejos locales, KTX2, animación y medición de GPU/dispositivos reales.

## 2026-12-09 — etapa 07 (implementación parcial)

Rig `SkinnedMesh` de 17 huesos y malla original procedural con peso/blend, clips de caminar/correr/frenar/girar/saltar/sentarse/descansar/hablar/rematar, transición con `AnimationMixer`, rasgos faciales simples y tres ropas. Derivación determinista de altura/peso/músculo desde edad y fitness, sin perder guardados v4. El editor WebGL 2, el mundo, dos NPC y todos los actores del partido comparten la fábrica; WebGL 1 usa el maniquí anterior. Pruebas unitarias e integración de UI añadidas. Falta evaluar rendimiento en GPU real y reemplazar geometría/animación provisional por arte de calidad final.

## 2026-12-09 — etapa 08 (implementación parcial)

Se conservó el estado de carrera y controles existentes. `input.js` normaliza pad con zona muerta radial, identifica PS/Xbox/genérico y combina teclado, mouse, Gamepad API y táctil sin replicar simulación. Se amplió el remapeo persistente v2 (incluye movimiento, salto/carrera, cámara y FOV), se añadieron cámara libre, poses compartidas WebGL 1/2 y colisiones con edificios; joystick y controles contextuales móviles. Pruebas unitarias, integración, HTML offline y Chromium verifican teclado, interfaz y emulación táctil/mando por API sin errores. Faltan hardware real, salto físico, conducción y colisión de modelos urbanos completos; no marcar etapa completada.

## 2026-12-10 — etapa 06.1 parcial

Pipeline Blender HM08 CC0 y GLB de 5,3 MB con UV, 53 huesos, 20 deformaciones MakeHuman más dos deformaciones de edad originales. Editor, mundo, partido y HTML offline comparten la malla. Se corrigió el doble giro de ejes del OBJ. Chromium headless SwiftShader cargó 53 huesos/22 deformaciones, aplicó `nose-volume-incr=0.95` y recuperó el parámetro después de guardar y recargar. El aspecto sigue provisional según `docs/HUMAN-ASSETS.md`.

La siguiente iteración sumó una malla de cuero cabelludo esqueletizada procedente de la misma topología corporal y color de pelo persistente. Sigue provisional.

## 2026-12-10 — etapa 06.1, perfiles secundarios

Se corrigió la asignación visual de compañeros y arquero local, que antes reutilizaban `state.identity`. El render WebGL 2 deriva rasgos estables del ID para cada actor no protagonista mediante `src/npc-appearance.js`, con malla MakeHuman compartida. Hay contrato de dos progenitores para mezclar rasgos sin segundo estado de carrera. Tres pruebas dirigidas pasaron en Node y los módulos pasaron comprobación sintáctica. Faltan observación simultánea de 22 actores en GPU real, más recursos y familiares persistentes. Estado parcial.

Validación remota de esta iteración: GitHub Actions [48569870635](https://github.com/tuvidrieraonline/Futbol-Real/actions/runs/48569870635) aprobó 79/79 pruebas, `npm run check`, `npm run build` y `npm run smoke`. Código y documentación: commit `4ccc7503e0f17fbc69e7f5563e0ec6876c2d132b`; HTML offline regenerado: `cb86b19a30be4065e4768b39d0fe54613f24052c`. No se realizó observación visual ni medición de FPS en GPU real.

## 2026-12-10 — primer juvenil visual, 06.1 parcial

Se extendió el exportador HM08 con microtexturas integradas, mallas independientes skinned para camiseta, short y botines, iris/pupila, y un frente de camiseta más holgado. El editor amplía el área del retrato. `scripts/record-youth.py` abre el HTML autocontenido como `file://`, modifica nariz, mentón y torso, gira el retrato, camina, entra al partido, remata y reabre la carrera; produce PNG y WebM de esa sesión. El primer render se revisó manualmente: reveló camiseta marcada por el torso y pelo con forma de gorra; se ajustó la camiseta y queda por verificar su nueva imagen. La fidelidad FC 27 no está demostrada. Pruebas y pendientes detallados en `TESTING.md`.

## 2026-12-10 — edad anual 12–80 (06.1 parcial)

Se reemplazaron las tres edades aisladas del editor por un control anual y se interpolaron morphs de juventud, madurez y vejez en la misma malla utilizada por editor, mundo y partido. El modelo visual actual aún no satisface el realismo solicitado. Pruebas locales de lógica/build pasaron; captura visual de la nueva versión pendiente de CI/Chrome real.

La primera captura anual reveló protrusión de los ojos a partir de la edad adulta. Se ajustó su anclaje al morph del cráneo; pendiente confirmar visualmente en una nueva compilación.

Se incorporaron tres morphs anatómicos oficiales de MakeHuman (niño, adulto joven y mayor) y se mezclan por edad en el mismo rig. La compilación GLB y 82 pruebas pasan localmente; falta revisión visual de la nueva malla en Chromium.

La revisión visual del primer GLB macro encontró ojos fuera de las cuencas. El exportador ahora deforma cada ojo con sus 72 índices HM08 y acompaña el iris; pendiente nueva captura y aceptación visual.

La segunda revisión de cinco edades confirmó los ojos alineados y reveló rostro juvenil aún adulto y pecho de camiseta poco creíble. Se reforzó el target infantil y se dio más holgura uniforme a la prenda; no está aceptado visualmente.

## 2026-12-11 — corrección de torso juvenil (06.1 parcial)

La causa de la punta era un panel frontal de camiseta a -0,20 m para todos los morphs, frente a un torso infantil cercano a -0,12 m. Se calcula la profundidad del pecho de cada target y se añade 1,4 cm de holgura, con transición continua en bordes. Se suavizaron normales de cuerpo/prendas/pelo; el cuero cabelludo tiene nacimiento curvo y volumen variable. El editor muestra cuerpo entero y retrato continuo. Pruebas locales 82/82 y build/smoke pasan; evaluación visual del nuevo HTML pendiente de CI.
