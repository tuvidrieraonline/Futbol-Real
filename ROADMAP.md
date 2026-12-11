# Mapa maestro de desarrollo — 32 etapas

Fuente de alcance: [GDD.md](GDD.md) y [AGENTS.md](AGENTS.md). Este mapa organiza **todo el juego objetivo**; una etapa se trabaja únicamente cuando el usuario la solicita, con sus dependencias estrictas. Los catorce módulos objetivo son `render`, `physics`, `input`, `football`, `world`, `characters`, `life`, `economy`, `ai`, `competitions`, `ui`, `audio`, `persistence` y `multiplayer`. Cada sistema usa contratos entre módulos y el mismo estado persistente; no se crean prototipos aislados para descartarlos. La numeración no implica que haya que rehacer lo implementado ni que una etapa anterior esté terminada.

**Estados permitidos:** `pendiente` (sin sistema integrable), `implementación parcial` (existe un subconjunto real, falta aceptación) y `completada/verificada` (todos los criterios, integración y pruebas reales exigibles cumplidos). La etapa 01 está solicitada y **en implementación parcial**. Un pase de pruebas Node no acredita gráficos, FPS ni mandos físicos. Los recursos geométricos y la ciudad ficticia actuales son provisionales.

| Etapa | Sistema y módulo dueño | Depende de | Estado | Criterio comprobable para completarla |
| --- | --- | --- | --- | --- |
| 01 | Arquitectura, contratos, estado, eventos, escenas y configuración (`src/architecture/` y módulos de dominio) | — | implementación parcial | Render, simulación y controles separados; estado único, migraciones y eventos sin ciclos; versión actual preservada con pruebas de integración, compilación y ejecución local. |
| 02 | Menú y espacios de carrera (`ui`, `characters`, `persistence`) | 01 | implementación parcial | Creación y continuación sin pérdida, configuraciones y apariencia persistentes; flujo completo probado en navegador. |
| 03 | Teclado, mouse, mando y táctil configurables (`input`) | 01 | implementación parcial | Todas las acciones jugables y menús operables, remapeo persistente, detección y pruebas en PC, móvil y tablet. |
| 04 | Creación integral del futbolista y visor 3D (`player-creator`, `characters`, `render`) | 01, 02 | implementación parcial | Editor de origen con elecciones persistentes y consecuencias, rotación 360°, personaje compartido con el mundo, guardado/migración y verificación visual anatómica en navegador real. |
| 05 | Persistencia integral (`save-management`, `persistence`, `core`, `ui`) | 01–04 | implementación parcial | Tres carreras, guardado manual/automático, nombres/tiempos, migración, exportación/importación, copias y recuperación; ciclo completo en navegador real aún pendiente. |
| 06 | Motor gráfico 3D de alta calidad (`graphics/pbr-scene`, `render`) | 01, 04 | implementación parcial | Render PBR, modelos GLTF/GLB, calidad escalable y escena de referencia integrada; sombras, reflejos, AO, LOD, compresión y carga progresiva comprobados visualmente con FPS y recursos finales. |
| 07 | Personajes humanos 3D, esqueleto y animación (`graphics/human-rig`, `physical-development`, `characters`) | 04, 06 | implementación parcial | Rig y skinning compartidos en visor/mundo/partido, locomoción/transiciones, piel/ropa/cara, envejecimiento, contacto de pies, modelos finales y pruebas visuales en hardware. |
| 08 | Controles universales y cámaras (`input`, `camera`, `render`) | 03, 07 | implementación parcial | Teclado, mouse, mando y táctil, remapeo/detección, perfiles de exploración/fútbol/menú y contrato de conducción; vistas primera/tercera/seguimiento/libre, colisión, FOV y dispositivos físicos verificados. |
| 09 | Física futbolística, colisiones, compañeros y rivales tácticos (`football`, `physics`, `ai`) | 08 | implementación parcial | Balón/cuerpo/postes/redes/terreno y contactos reproducibles, pases/centros/remates/regates/defensa; formaciones, roles y decisiones tácticas contextuales verificadas. |
| 10 | Arbitraje y reglas (`football`) | 07, 08, 09 | implementación parcial | Faltas, tarjetas, penales, tiros libres, fuera de juego, saques y VAR donde corresponda, con interferencias, reposiciones y pruebas reglamentarias. |
| 11 | Arqueros y acciones a balón parado (`football`, `characters`) | 07, 10 | implementación parcial | Porteros, barreras, córners y penales jugables con despejes/atascadas y colisiones; casos extremos verificados. |
| 12 | Entrenamientos, fatiga y lesiones deportivas (`football`, `life`) | 08, 11 | implementación parcial | Ejercicios diferenciados, carga/recuperación/lesión y consecuencias persistentes en la carrera. |
| 13 | Cantera y temporada juvenil (`competitions`) | 01, 10 | implementación parcial | Categorías infantiles/juveniles, fixture equilibrado, tabla e historial persistentes, avance autónomo e idempotencia al cargar. |
| 14 | Pirámide profesional Argentina/Uruguay (`competitions`) | 13 | pendiente | Reservas, divisiones, ascensos/descensos y calendarios completos simulados independientemente del jugador. |
| 15 | Fichajes, contratos, agentes y salarios (`competitions`, `economy`) | 14, 23 | pendiente | Mercado, representantes/captadores, acuerdos y pagos validados, persistentes y con resultados no garantizados. |
| 16 | Copas, selecciones, premios y patrocinios (`competitions`) | 14, 15 | pendiente | Clasificación, convocatorias, calendario internacional y reconocimiento con reglas verificadas y derechos respetados. |
| 17 | Primera ciudad real: Uruguay (`world`) | 01, 04 | pendiente | Sectores referenciados legalmente, explorables, cargados por proximidad, navegación y lugares interactivos. El barrio ficticio actual es provisional. |
| 18 | Primera ciudad real: Argentina (`world`) | 17 | pendiente | Sectores explorables argentinos con conexiones, arquitectura/escala verificadas y persistencia de ubicaciones. |
| 19 | Interiores, clubes, escuelas, hospitales y comercios (`world`, `life`) | 17, 18 | pendiente | Entrar/salir, horarios, NPC y servicios funcionales en lugares interiores; pruebas de navegación y consecuencias. |
| 20 | Transporte, viajes y límites de edad (`world`, `economy`) | 19, 23 | pendiente | Caminar, bicicleta, transporte público, auto/taxi/avión, costes, rutas y restricciones de edad coherentes. |
| 21 | Necesidades, cuerpo, salud e higiene (`life`) | 01 | implementación parcial | Alimentación, agua, sueño, crecimiento, músculo, enfermedad/higiene/estrés y recuperación con consecuencias calibradas. |
| 22 | Estudios, familia, amistad y pareja (`life`, `characters`) | 21 | implementación parcial | Relaciones, memoria y actividades con tiempo, ubicación y oportunidades persistentes; NPC reales, sin acciones abstractas solamente. |
| 23 | Economía personal y obligaciones (`economy`) | 01, 21 | implementación parcial | Ingresos/gastos, bienes, inversiones, deudas, impuestos y negocios conciliables; transacciones idempotentes. |
| 24 | Teléfono y aplicaciones operables (`ui`, dominios) | 02, 13, 23 | implementación parcial | Mensajes/calls/redes/noticias/mapas/calendario/contactos/banco/compras/viajes/contratos/estadísticas conectados a operaciones reales; avisos fijos actuales son provisionales. |
| 25 | NPC autónomos con personalidad y memoria (`ai`, `characters`) | 19, 22 | pendiente | Objetivos, agenda, relaciones, estados emocionales y economía individuales que evolucionen sin el usuario. |
| 26 | Conversaciones libres y eventos IA (`ai`, `ui`) | 24, 25 | pendiente | Diálogo libre coherente, memoria resumida/caché y propuestas de eventos; el motor valida cada cambio de estado sin gastos no autorizados. |
| 27 | Sonido ambiental, comentarios y cinemáticas (`audio`, `render`) | 04, 06, 17 | pendiente | Audio espacial, mezcla adaptable y cinemáticas dinámicas integradas a decisiones reales, con activos licenciados. |
| 28 | Pipeline de assets originales/licenciados, luz, clima, materiales PBR y rendimiento visual (`render`, `world`) | 04, 17 | implementación parcial | Inventario de derechos, anatomía, locomoción, animación y expresiones, assets humanos/urbanos, LOD y texturas de alta calidad, ciclo día/noche, clima, sombras/reflejos/PBR, opciones escalables y 60 FPS medidos (hasta 120 si el hardware permite). La luz básica actual no cumple el acabado. |
| 29 | Vida entera, retiro y generaciones (`life`, `competitions`) | 14, 21, 22, 23 | pendiente | Evolución de 12 años a retiro/vejez, profesión posterior y nuevos talentos con continuidad temporal y guardados verificables. |
| 30 | Carrera cooperativa con amigos (`multiplayer`) | 01, 13, 29 | pendiente | Invitaciones, sesión compartida y conflictos de progreso resueltos sin duplicar resultados; pruebas de dos clientes. |
| 31 | Universo persistente online seguro (`multiplayer`, `persistence`) | 25, 30 | pendiente | Servidor autoritativo, cuentas, sincronización y validación de comandos, seguridad, recuperación y pruebas concurrentes. |
| 32 | Calidad integral y publicación (`testing`, todos los módulos) | 01–31 | implementación parcial | Matriz completa automatizada y manual, consola limpia, dispositivos/controles, accesibilidad, licencias, balance, estabilidad y FPS medidos; ningún requisito del GDD queda sin verificar. |

## Correspondencia con el GDD

| Requisito del GDD | Etapas / módulos responsables |
| --- | --- |
| Comienzo a los 12 años, carrera con fracaso posible y continuidad generacional | 04 `player-creator/characters`, 13–16 `competitions`, 21–23 y 29 `life/economy` |
| Partido once contra once, técnica, física, IA, reglas, lesiones, entrenamiento | 07 `physics`, 08–12 `football/ai/characters` |
| Uruguay y Argentina, lugares, transporte y restricciones por edad | 17–20 `world`, 21–23 `life/economy` |
| Necesidades, estudios, relaciones, decisiones y economía | 21–23 `life/economy`, 25 `ai` |
| Universos deportivos independientes, fichajes, selecciones y generaciones | 13–16 y 29 `competitions`, 23 `economy` |
| NPC con memoria, diálogo libre y eventos validados | 25–26 `ai`, 01 `architecture`, 24 `ui` |
| Teléfono y aplicaciones conectadas a la simulación | 24 `ui` y módulos de cada operación, 01 `persistence` |
| Gráficos humanos/urbanos realistas, día/noche, clima, sonido y cinemáticas | 04, 06 y 28 `render/characters`, 17–19 `world`, 27 `audio` |
| Web primero, teclado/mando/táctil, carrera con amigos, online seguro | 01–03 `architecture/input`, 30–31 `multiplayer` |
| 60–120 FPS, pantallas, controles, derechos y calidad de entrega | 28 y 32 `render/testing` |

El progreso real, las pruebas y el siguiente paso de **la etapa solicitada** se registran en `PROGRESS.md`, `TASKS.md` y `TESTING.md`; no avanzar automáticamente a una etapa distinta.

### Ejecución de etapa 02 — 2026-12-07

Se implementaron las doce rutas del menú original en `src/menu.js`, conectadas al coordinador y a los sistemas ya disponibles. La creación/carga/continuación por espacios, las sesiones temporales de partido/entrenamiento, las configuraciones guardadas y el retorno desde mundo, partido, entrenamiento y teléfono pasan pruebas automatizadas. La etapa sigue en **implementación parcial**: falta verificar visuales, dispositivos físicos y rendimiento en un navegador real. La etapa 03 conserva el remapeo configurable de controles y la validación de hardware como trabajo independiente; las etapas 30 y 31 siguen pendientes.

### Ejecución de etapa 03 — configuración integral

Se integró `src/settings.js` al menú, render, simulación, audio e input. Los perfiles se expresan mediante capacidades existentes: escala de píxeles, distancia de dibujado y límite de FPS; «automático» adapta escala con FPS observados. Duración de partidos, rival, necesidades y velocidad cambian reglas actuales; el remapeo de seis acciones de teclado y cuatro botones principales del mando usa validación sin duplicados. El estado sigue **implementación parcial**: navegador, mandos reales, rendimiento y accesibilidad visual no pudieron comprobarse en este entorno; controles de movimiento siguen fijos y no hay recursos de textura/sombra/reflejo/audio que exponer. Las etapas 04, 05, 27 y 28 son dueñas de esas capacidades futuras.

### Ejecución de etapa 04 — creación del futbolista

Se implementó editor extenso y visor WebGL giratorio que comparte `drawHuman` con el mundo, perfil `state.identity` validado, origen económico/familiar y potencial privado con persistencia/migración. La etapa está en **implementación parcial**: falta anatomía/materiales/animación fotorrealista, ciudades iniciales reales, roles de posición, NPC y verificación visual en navegador. El objetivo anterior de render/cámara general permanece distribuido entre las etapas 05, 06 y 28; no se elimina del GDD.

Etapa 05 solicitada el 2026-12-08: el antiguo ítem 05 de assets se incorporó al criterio de 28, sin quitarlo del GDD. El módulo de guardados v4 está integrado; quedan pruebas reales Chrome/Edge y recuperación efectiva frente a cierre abrupto/cupo de almacenamiento.

La solicitud 2026-12-08 reemplazó el ítem 06 de anatomía por motor gráfico; anatomía/animación y sustitución de geometría provisional continúan en etapa 28 y requisitos del GDD, sin declararlas resueltas.

La etapa 07 fue redefinida por la solicitud del 2026-12-09 como sistema humano; física/colisiones de su antigua fila se mantienen en la etapa 08 y en el GDD. El rig procedural actual es provisional y no satisface el acabado fotorrealista.

### Etapa 08 — controles y cámaras (2026-12-09)

Entrada por teclado, mouse, Gamepad API y táctil integrada al mismo partido/mundo, con reasignación de movimiento, acciones y botones, sensibilidad, zona muerta radial y FOV persistentes. Las cuatro vistas comparten cámara entre WebGL 1/2; hay colisión contra huellas de edificios en tercera persona y cámara libre. La conducción está definida como perfil de acciones sin vehículo jugable y sigue pendiente de etapa 20. Estado parcial: Chromium con teclado/táctil emulado y mando virtual en API, pero sin PlayStation/Xbox físicos ni GPU móvil real. La física de balón, postes y redes que ocupaba esta fila continúa explícitamente en etapa 09 y el GDD.

## Subetapa 06.1 — generador humano

Estado: implementación parcial. El pipeline de malla CC0, 20 morph targets originales más dos deformaciones de edad, rig de 53 huesos y carga compartida están conectados. Falta el catálogo grande, ropa y pelo 3D, texturas y acabados faciales, edades anatómicamente validadas, interacción facial directa y prueba de rendimiento en GPU. Criterio de aceptación original permanece abierto.

### Avance 06.1 — 2026-12-10

Perfiles visuales reproducibles distintos para compañeros, rivales, arqueros y habitantes en WebGL 2. Función de herencia visual con dos perfiles, sin sistema familiar persistente. La etapa sigue en implementación parcial; faltan cantidades de recursos, arte final y prueba visual en GPU real.

### Revisión visual 06.1 — 2026-12-10

Se añadió un primer pase de materiales, ojos y prendas 3D al jugador juvenil, con captura reproducible desde el HTML autocontenido. La revisión manual de capturas detectó pelo tipo gorra y tela demasiado adherida, por lo que la calidad visual objetivo sigue abierta. Quedan textura PBR detallada, pelo volumétrico creíble, anatomía facial específica de 12 años, ropa con patrones y pruebas de deformación en movimiento con GPU real. **Estado: parcial, no finalizada.**

## Seguimiento 06.1: edad continua

Implementación parcial: vista anual 12–80, morphs interpolados y evolución corporal conectados al mismo rig. Pendiente: revisión visual real, reconstrucción anatómica y validación de materiales, prendas, cabello, expresiones y locomoción a lo largo de todas las edades. La etapa 06.1 permanece abierta.

06.1 sigue en implementación parcial tras incorporar objetivos macro anatómicos CC0 para edades 12–80; la aceptación depende de revisar capturas del HTML y deformación en movimiento.

06.1 permanece en implementación parcial: se corrigió la profundidad fija de la camiseta sobre el pecho juvenil, se suavizaron normales y se amplió el encuadre del editor. Falta aceptación visual de silueta, pelo, prendas y deformación en movimiento con GPU real.
